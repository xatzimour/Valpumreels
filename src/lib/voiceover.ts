import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { staticFile } from "remotion";
import { stripTags } from "./text";
import type { ReelScript, WordCaption } from "./types";

/**
 * Οι ηχογραφήσεις μπαίνουν στο:
 *   public/voices/<reel-id>/<scene-id>.mp3
 * π.χ. public/voices/01-xaneis-pelates/01-hook.mp3
 *
 * Προαιρετικά: <scene-id>.captions.json με ακριβείς χρόνους λέξεων.
 * Αν δεν υπάρχει, οι υπότιτλοι μοιράζονται αυτόματα πάνω στη διάρκεια του ήχου.
 */
export const VOICES_DIR = "voices";

export type SceneTiming = {
  id: string;
  durationInFrames: number;
  /** true αν υπάρχει ήδη ηχογράφηση */
  hasAudio: boolean;
  captions: WordCaption[];
};

export const voiceFile = (reelId: string, sceneId: string) =>
  staticFile(`${VOICES_DIR}/${reelId}/${sceneId}.mp3`);

const getAudioDuration = async (src: string) => {
  const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(src) });
  return input.computeDuration();
};

/**
 * Εκτιμώμενοι υπότιτλοι: μοιράζει τις λέξεις του κειμένου στη διάρκεια
 * του ήχου, ανάλογα με το μήκος κάθε λέξης και τις παύσεις στη στίξη.
 */
export const estimateCaptions = (
  text: string,
  durationSeconds: number,
  leadInSeconds = 0.1,
): WordCaption[] => {
  const words = stripTags(text).split(/\s+/).filter(Boolean);
  const weight = (w: string) => w.length + 2 + (/[.,;:!?…]$/.test(w) ? 5 : 0);
  const total = words.reduce((s, w) => s + weight(w), 0);
  const usable = Math.max(0.1, durationSeconds - leadInSeconds - 0.15);
  let t = leadInSeconds;
  return words.map((w, i) => {
    const d = (weight(w) / total) * usable;
    const start = t;
    t += d;
    return {
      text: (i ? " " : "") + w,
      startMs: Math.round(start * 1000),
      endMs: Math.round(t * 1000),
      timestampMs: Math.round(((start + t) / 2) * 1000),
      confidence: null,
    };
  });
};

/**
 * Υπολογίζει τη διάρκεια κάθε σκηνής από την ηχογράφησή της.
 * Αν δεν υπάρχει ακόμα ήχος, εκτιμά τη διάρκεια από το κείμενο
 * (~2.6 λέξεις/δευτ.), ώστε να δουλεύουμε τα visuals πριν τη φωνή.
 */
export const getSceneTimings = async (
  script: ReelScript,
  fps: number,
  /** "αέρας" μετά από κάθε σκηνή, σε δευτερόλεπτα */
  paddingSeconds = 0.35,
): Promise<SceneTiming[]> => {
  return Promise.all(
    script.scenes.map(async (scene) => {
      let seconds: number;
      try {
        seconds = await getAudioDuration(voiceFile(script.id, scene.id));
      } catch {
        const words = stripTags(scene.narration).split(/\s+/).length;
        return {
          id: scene.id,
          durationInFrames: Math.ceil((words / 2.6 + paddingSeconds) * fps),
          hasAudio: false,
          captions: [],
        };
      }

      let captions: WordCaption[] | null = null;
      try {
        const res = await fetch(
          staticFile(`${VOICES_DIR}/${script.id}/${scene.id}.captions.json`),
        );
        if (res.ok) captions = await res.json();
      } catch {
        // δεν υπάρχουν ακριβείς υπότιτλοι
      }

      return {
        id: scene.id,
        durationInFrames: Math.ceil((seconds + paddingSeconds) * fps),
        hasAudio: true,
        captions: captions ?? estimateCaptions(scene.narration, seconds),
      };
    }),
  );
};
