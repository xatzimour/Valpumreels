import { ALL_FORMATS, Input, UrlSource } from "mediabunny";
import { staticFile } from "remotion";
import type { ReelScript, WordCaption } from "./types";

export type SceneTiming = {
  id: string;
  durationInFrames: number;
  /** true αν υπάρχει ήδη mp3 από ElevenLabs */
  hasAudio: boolean;
  captions: WordCaption[];
};

export const voiceoverFile = (reelId: string, sceneId: string) =>
  staticFile(`voiceover/${reelId}/${sceneId}.mp3`);

const getAudioDuration = async (src: string) => {
  const input = new Input({ formats: ALL_FORMATS, source: new UrlSource(src) });
  return input.computeDuration();
};

/**
 * Υπολογίζει τη διάρκεια κάθε σκηνής από το mp3 της αφήγησης.
 * Αν δεν έχει δημιουργηθεί ακόμα ήχος, εκτιμά τη διάρκεια από το κείμενο
 * (~2.6 λέξεις/δευτ.), ώστε να μπορούμε να δουλεύουμε τα visuals πριν το voiceover.
 */
export const getSceneTimings = async (
  script: ReelScript,
  fps: number,
  /** "αέρας" μετά από κάθε πρόταση, σε δευτερόλεπτα */
  paddingSeconds = 0.35,
): Promise<SceneTiming[]> => {
  return Promise.all(
    script.scenes.map(async (scene) => {
      try {
        const seconds = await getAudioDuration(voiceoverFile(script.id, scene.id));
        let captions: WordCaption[] = [];
        try {
          const res = await fetch(
            staticFile(`voiceover/${script.id}/${scene.id}.captions.json`),
          );
          if (res.ok) captions = await res.json();
        } catch {
          // χωρίς υπότιτλους
        }
        return {
          id: scene.id,
          durationInFrames: Math.ceil((seconds + paddingSeconds) * fps),
          hasAudio: true,
          captions,
        };
      } catch {
        const words = scene.narration.split(/\s+/).length;
        return {
          id: scene.id,
          durationInFrames: Math.ceil((words / 2.6 + paddingSeconds) * fps),
          hasAudio: false,
          captions: [],
        };
      }
    }),
  );
};
