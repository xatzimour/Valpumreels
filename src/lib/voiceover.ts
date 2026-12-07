import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { staticFile } from "remotion";
import { stripTags } from "./text";
import type { ReelScript, WordCaption } from "./types";

/**
 * Ροή: πρώτα η φωνή, μετά το βίντεο.
 *
 *   public/voices/<reel>/full.mp3      η ενιαία ηχογράφηση (ElevenLabs)
 *   public/voices/<reel>/timings.json  πού ξεκινά/τελειώνει κάθε σκηνή
 *                                      (φτιάχνεται με: npm run split -- <reel>)
 *
 * Η φωνή παίζει συνεχόμενα σε όλο το βίντεο και οι σκηνές αλλάζουν
 * ακριβώς στα σημεία του timings.json.
 * Χωρίς ηχογράφηση: εκτιμώμενη διάρκεια από το κείμενο (για προεπισκόπηση).
 */
export const VOICES_DIR = "voices";

export type SceneTiming = {
  id: string;
  /** διάρκεια της σκηνής στη φωνή (frames) */
  durationInFrames: number;
  captions: WordCaption[];
};

export type ReelTimings = {
  /** true αν υπάρχει full.mp3 + timings.json */
  hasAudio: boolean;
  scenes: SceneTiming[];
};

export type TimingsFile = {
  duration: number;
  scenes: Array<{
    id: string;
    start: number;
    end: number;
    /** χρόνοι λέξεων (ms από την αρχή της σκηνής), από το npm run split */
    words?: Array<{ text: string; startMs: number; endMs: number }>;
  }>;
};

export const fullVoiceFile = (reelId: string) =>
  staticFile(`${VOICES_DIR}/${reelId}/full.mp3`);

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
  tailSeconds = 0.25,
): WordCaption[] => {
  const words = stripTags(text).split(/\s+/).filter(Boolean);
  const weight = (w: string) => w.length + 2 + (/[.,;:!?…»]$/.test(w) ? 5 : 0);
  const total = words.reduce((s, w) => s + weight(w), 0);
  const usable = Math.max(0.1, durationSeconds - leadInSeconds - tailSeconds);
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

const estimated = (script: ReelScript, fps: number): ReelTimings => ({
  hasAudio: false,
  scenes: script.scenes.map((scene) => {
    const words = stripTags(scene.narration).split(/\s+/).length;
    return {
      id: scene.id,
      durationInFrames: Math.ceil((words / 2.6 + 0.4) * fps),
      captions: [],
    };
  }),
});

export const getReelTimings = async (
  script: ReelScript,
  fps: number,
): Promise<ReelTimings> => {
  let file: TimingsFile;
  try {
    const res = await fetch(staticFile(`${VOICES_DIR}/${script.id}/timings.json`));
    if (!res.ok) return estimated(script, fps);
    file = await res.json();
    // βεβαιώσου ότι υπάρχει και ο ήχος
    await getAudioDuration(fullVoiceFile(script.id));
  } catch {
    return estimated(script, fps);
  }

  // Όρια σε frames, ώστε το άθροισμα να είναι ακριβώς η διάρκεια της φωνής.
  const frameAt = (s: number) => Math.round(s * fps);
  return {
    hasAudio: true,
    scenes: script.scenes.map((scene, i) => {
      const t = file.scenes.find((x) => x.id === scene.id) ?? file.scenes[i];
      const start = i === 0 ? 0 : t.start;
      const end = i === script.scenes.length - 1 ? file.duration : t.end;
      return {
        id: scene.id,
        durationInFrames: frameAt(end) - frameAt(start),
        captions: t.words?.length
          ? t.words.map((w) => ({
              ...w,
              timestampMs: Math.round((w.startMs + w.endMs) / 2),
              confidence: null,
            }))
          : estimateCaptions(scene.narration, end - start),
      };
    }),
  };
};
