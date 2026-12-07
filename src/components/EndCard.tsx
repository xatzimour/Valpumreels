import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Logo } from "../brand/Logo";
import { theme } from "../brand/theme";

/** Κλείσιμο κάθε reel: μόνο το λογότυπο, ήρεμα, χωρίς αφήγηση. */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 30,
  });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          opacity: p,
          transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`,
          filter: `blur(${interpolate(p, [0, 1], [8, 0])}px)`,
        }}
      >
        <Logo height={460} />
      </div>
      <div
        style={{
          position: "absolute",
          bottom: theme.safe.bottom,
          width: interpolate(p, [0, 1], [0, 280]),
          height: 4,
          borderRadius: 2,
          background: theme.colors.primary,
        }}
      />
    </AbsoluteFill>
  );
};
