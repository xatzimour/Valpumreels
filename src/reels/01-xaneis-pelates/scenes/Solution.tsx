import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../../brand/theme";
import { BrowserMockup } from "../../../components/BrowserMockup";

/** Η ιστοσελίδα "χτίζεται" μπλοκ-μπλοκ, μετά εμφανίζεται το 24/7. */
const BLOCKS = [
  { h: 90, w: "60%", c: theme.colors.bg },
  { h: 300, w: "100%", c: theme.colors.primary },
  { h: 160, w: "47%", c: "#E2E8F0" },
  { h: 160, w: "47%", c: "#E2E8F0" },
  { h: 100, w: "100%", c: theme.colors.accent },
];

export const Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const badge = spring({ frame: frame - durationInFrames * 0.55, fps, config: { damping: 12 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <BrowserMockup url="η-επιχειρηση-σου.gr" height={1000}>
        <div style={{ padding: 40, display: "flex", flexWrap: "wrap", gap: 30 }}>
          {BLOCKS.map((b, i) => {
            const p = spring({ frame: frame - 5 - i * 9, fps, config: { damping: 14 } });
            return (
              <div
                key={i}
                style={{
                  width: b.w,
                  height: b.h,
                  borderRadius: 20,
                  background: b.c,
                  opacity: p,
                  transform: `translateY(${interpolate(p, [0, 1], [-120, 0])}px) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
                }}
              />
            );
          })}
        </div>
      </BrowserMockup>
      <div
        style={{
          position: "absolute",
          top: theme.safe.top,
          right: theme.safe.x,
          transform: `scale(${badge}) rotate(${interpolate(badge, [0, 1], [-30, 8])}deg)`,
          background: theme.colors.primary,
          color: theme.colors.onPrimary,
          fontFamily: theme.fontFamily,
          fontWeight: 800,
          fontSize: 80,
          padding: "24px 40px",
          borderRadius: 28,
        }}
      >
        24/7
      </div>
    </AbsoluteFill>
  );
};
