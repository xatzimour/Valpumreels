import { Audio } from "@remotion/media";
import { fade } from "@remotion/transitions/fade";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { createContext, Fragment, useContext } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../brand/theme";
import { Captions } from "../components/Captions";
import { EndCard } from "../components/EndCard";
import { ReelBackground } from "../components/ReelBackground";
import { Sfx } from "../components/Sfx";
import type { ReelScript, WordCaption } from "./types";
import { fullVoiceFile, getReelTimings, ReelTimings } from "./voiceover";

export const TRANSITION_FRAMES = 10;
/** Διάρκεια του κλεισίματος με το λογότυπο (μετά τη φωνή). */
export const END_CARD_SECONDS = 2.5;

export type ReelProps = {
  timings: ReelTimings;
  showCaptions: boolean;
};

/** Κάθε reel αντιστοιχίζει id σκηνής → React component. */
export type SceneMap = Record<string, React.FC>;

// ——— Συγχρονισμός με τη φωνή μέσα στις σκηνές ———

const SceneWordsContext = createContext<WordCaption[]>([]);

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Επιστρέφει το frame (μέσα στη σκηνή) όπου ακούγεται μια λέξη,
 * ώστε τα animations να «πέφτουν» πάνω στη φωνή.
 * Π.χ. const click = useWordFrame("ραντεβού", 40) // 40 = αν δεν υπάρχει φωνή ακόμα
 * Αν η λέξη ακούγεται πολλές φορές: useWordFrame("κομμωτήριο", 60, 1) για τη 2η.
 */
export const useWordFrame = (word: string, fallback: number, nth = 0) => {
  const words = useContext(SceneWordsContext);
  const { fps } = useVideoConfig();
  const w = words.filter((c) => norm(c.text).startsWith(norm(word)))[nth];
  return w ? Math.round((w.startMs / 1000) * fps) : fallback;
};

const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const w = interpolate(frame, [0, durationInFrames - 1], [0, 100]);
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        height: 10,
        width: `${w}%`,
        background: theme.colors.primary,
      }}
    />
  );
};

/**
 * Διάρκειες ακολουθιών ώστε η σκηνή i να ξεκινά (οπτικά) ακριβώς
 * όταν ξεκινά το κομμάτι της στη φωνή, παρά τις επικαλύψεις των μεταβάσεων.
 */
const sequenceDurations = (t: ReelTimings, fps: number) => [
  ...t.scenes.map((s) => s.durationInFrames + TRANSITION_FRAMES),
  Math.round(END_CARD_SECONDS * fps),
];

export type ReelOptions = {
  /** Σκηνές χωρίς υπότιτλους (π.χ. όταν το κείμενο φαίνεται ήδη στην οθόνη). */
  noCaptions?: string[];
};

/** Σε ποιο frame ξεκινά κάθε σκηνή (και στο τέλος, το λογότυπο). */
const sceneStarts = (t: ReelTimings) => {
  const out = [0];
  for (const s of t.scenes) out.push(out[out.length - 1] + s.durationInFrames);
  return out;
};

const makeReelComponent = (
  script: ReelScript,
  scenes: SceneMap,
  options: ReelOptions,
) => {
  const Reel: React.FC<ReelProps> = ({ timings, showCaptions }) => {
    const { fps } = useVideoConfig();
    const durations = sequenceDurations(timings, fps);
    return (
      <AbsoluteFill style={{ fontFamily: theme.fontFamily }}>
        <ReelBackground />
        <TransitionSeries>
          {timings.scenes.map((t, i) => {
            const Scene = scenes[t.id];
            return (
              <Fragment key={t.id}>
                {i > 0 ? (
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={linearTiming({
                      durationInFrames: TRANSITION_FRAMES,
                    })}
                  />
                ) : null}
                <TransitionSeries.Sequence
                  name={t.id}
                  durationInFrames={durations[i]}
                >
                  <SceneWordsContext.Provider value={t.captions}>
                    {Scene ? <Scene /> : <MissingScene id={t.id} />}
                  </SceneWordsContext.Provider>
                  {showCaptions &&
                  t.captions.length &&
                  !options.noCaptions?.includes(t.id) ? (
                    <Captions captions={t.captions} />
                  ) : null}
                </TransitionSeries.Sequence>
              </Fragment>
            );
          })}
          <TransitionSeries.Transition
            presentation={fade()}
            timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
          />
          <TransitionSeries.Sequence
            name="end-card"
            durationInFrames={durations[durations.length - 1]}
          >
            <EndCard />
          </TransitionSeries.Sequence>
        </TransitionSeries>
        {/* Η φωνή παίζει ενιαία από την αρχή ως το τέλος. */}
        {timings.hasAudio ? <Audio src={fullVoiceFile(script.id)} /> : null}
        {/* Αυτόματα εφέ: whoosh σε κάθε αλλαγή σκηνής, λάμψη στο λογότυπο του τέλους. */}
        {sceneStarts(timings).map((start, i) =>
          i === 0 ? null : <Sfx key={i} name="whoosh" at={start - 6} />,
        )}
        <Sfx name="shimmer" at={sceneStarts(timings)[timings.scenes.length]} />
        <ProgressBar />
      </AbsoluteFill>
    );
  };
  return Reel;
};

const MissingScene: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill
    style={{
      justifyContent: "center",
      alignItems: "center",
      color: theme.colors.danger,
      fontSize: 48,
    }}
  >
    Λείπει σκηνή: {id}
  </AbsoluteFill>
);

/**
 * Δημιουργεί την <Composition> ενός reel.
 * Η διάρκεια βγαίνει από την ηχογράφηση (full.mp3 + timings.json).
 */
export const makeReel = (
  script: ReelScript,
  scenes: SceneMap,
  options: ReelOptions = {},
) => {
  const Component = makeReelComponent(script, scenes, options);

  const calculateMetadata: CalculateMetadataFunction<ReelProps> = async ({
    props,
  }) => {
    const fps = theme.video.fps;
    const timings = await getReelTimings(script, fps);
    const d = sequenceDurations(timings, fps);
    const total =
      d.reduce((s, x) => s + x, 0) - TRANSITION_FRAMES * (d.length - 1);
    return { durationInFrames: total, props: { ...props, timings } };
  };

  const ReelComposition: React.FC = () => (
    <Composition
      id={script.id}
      component={Component}
      width={theme.video.width}
      height={theme.video.height}
      fps={theme.video.fps}
      durationInFrames={300}
      defaultProps={{
        timings: { hasAudio: false, scenes: [] },
        showCaptions: true,
      }}
      calculateMetadata={calculateMetadata}
    />
  );
  return ReelComposition;
};
