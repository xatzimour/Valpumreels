import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";
import { Sfx } from "../../../components/Sfx";
import { Tap } from "../../../components/Tap";
import { useWordFrame } from "../../../lib/ReelVideo";
import { LoadingScreen, RESULT_Y, ResultsScreen } from "./phone";

/** Ο Νίκος πατάει το πρώτο εστιατόριο και η σελίδα... φορτώνει. */
export const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneIn = useWordFrame("βρίσκει", 20);
  const tapAt = useWordFrame("πατάει", 82);
  const loadAt = tapAt + 8;
  const enter = spring({
    frame: frame - phoneIn + 8,
    fps,
    config: { damping: 200 },
  });
  const intro = spring({ frame, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: theme.stageOffset,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: theme.safe.top,
          opacity: intro * (1 - enter),
          fontFamily: theme.fontFamily,
          fontSize: theme.type.title,
          fontWeight: 800,
          color: theme.colors.text,
        }}
      >
        Ο Νίκος
      </div>
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [900, 0])}px) rotate(${(1 - enter) * 8}deg)`,
        }}
      >
        <PhoneMockup>
          {frame < loadAt ? (
            <ResultsScreen highlight={frame >= tapAt ? 0 : undefined} />
          ) : (
            <LoadingScreen startFrame={loadAt} />
          )}
          <Tap x={240} y={RESULT_Y[0]} at={tapAt} />
        </PhoneMockup>
      </div>
      <Sfx name="rise" at={phoneIn - 10} />
    </AbsoluteFill>
  );
};
