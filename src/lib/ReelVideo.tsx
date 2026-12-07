import { Audio } from "@remotion/media";
import { fade } from "@remotion/transitions/fade";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { Fragment } from "react";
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
import { ReelBackground } from "../components/ReelBackground";
import type { ReelScript } from "./types";
import { getSceneTimings, SceneTiming, voiceoverFile } from "./voiceover";

export const TRANSITION_FRAMES = 10;

export type ReelProps = {
  timings: SceneTiming[];
  showCaptions: boolean;
};

/** Κάθε reel αντιστοιχίζει id σκηνής → React component. */
export type SceneMap = Record<string, React.FC>;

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

const makeReelComponent = (script: ReelScript, scenes: SceneMap) => {
  const Reel: React.FC<ReelProps> = ({ timings, showCaptions }) => (
    <AbsoluteFill style={{ fontFamily: theme.fontFamily }}>
      <ReelBackground />
      <TransitionSeries>
        {timings.map((t, i) => {
          const Scene = scenes[t.id];
          return (
            <Fragment key={t.id}>
              {i > 0 ? (
                <TransitionSeries.Transition
                  presentation={fade()}
                  timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
                />
              ) : null}
              <TransitionSeries.Sequence name={t.id} durationInFrames={t.durationInFrames}>
                {Scene ? <Scene /> : <MissingScene id={t.id} />}
                {t.hasAudio ? <Audio src={voiceoverFile(script.id, t.id)} /> : null}
                {showCaptions && t.captions.length ? (
                  <Captions captions={t.captions} />
                ) : null}
              </TransitionSeries.Sequence>
            </Fragment>
          );
        })}
      </TransitionSeries>
      <ProgressBar />
    </AbsoluteFill>
  );
  return Reel;
};

const MissingScene: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill
    style={{ justifyContent: "center", alignItems: "center", color: theme.colors.danger, fontSize: 48 }}
  >
    Λείπει σκηνή: {id}
  </AbsoluteFill>
);

/**
 * Δημιουργεί την <Composition> ενός reel.
 * Η διάρκεια βγαίνει αυτόματα από τα mp3 του ElevenLabs.
 */
export const makeReel = (script: ReelScript, scenes: SceneMap) => {
  const Component = makeReelComponent(script, scenes);

  const calculateMetadata: CalculateMetadataFunction<ReelProps> = async ({ props }) => {
    const timings = await getSceneTimings(script, theme.video.fps);
    const total =
      timings.reduce((s, t) => s + t.durationInFrames, 0) -
      TRANSITION_FRAMES * Math.max(0, timings.length - 1);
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
      defaultProps={{ timings: [], showCaptions: true }}
      calculateMetadata={calculateMetadata}
    />
  );
  return ReelComposition;
};
