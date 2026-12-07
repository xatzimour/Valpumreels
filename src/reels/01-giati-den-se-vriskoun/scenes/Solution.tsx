import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { BrowserMockup } from "../../../components/BrowserMockup";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";

/** Η ιστοσελίδα "χτίζεται" μπλοκ-μπλοκ πάνω στη φωνή. */
const BLOCKS = [
  { h: 90, w: "60%", c: theme.colors.bg },
  { h: 300, w: "100%", c: theme.colors.primary },
  { h: 160, w: "47%", c: "#E2E8F0" },
  { h: 160, w: "47%", c: "#E2E8F0" },
  { h: 100, w: "100%", c: theme.colors.accent },
];

const Badge: React.FC<{
  text: string;
  at: number;
  top: number;
  side: "left" | "right";
}> = ({ text, at, top, side }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 12 } });
  return (
    <div
      style={{
        position: "absolute",
        top,
        [side]: 50,
        transform: `scale(${p}) rotate(${side === "left" ? -4 : 4}deg)`,
        background: theme.colors.primary,
        color: theme.colors.onPrimary,
        fontFamily: theme.fontFamily,
        fontWeight: 800,
        fontSize: 52,
        padding: "18px 34px",
        borderRadius: 22,
        boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
      }}
    >
      {text}
    </div>
  );
};

export const Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fastAt = useWordFrame("γρήγορο", 10);
  const orgAt = useWordFrame("οργανωμένο", 30);
  const worthAt = useWordFrame("παρουσιάζει", 70);
  const glow = spring({
    frame: frame - worthAt,
    fps,
    config: { damping: 200 },
  });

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
          boxShadow: `0 0 ${interpolate(glow, [0, 1], [0, 120])}px ${theme.colors.primary}88`,
          borderRadius: 32,
        }}
      >
        <BrowserMockup url="το-κομμωτήριό-σου.gr" height={1000}>
          <div
            style={{ padding: 40, display: "flex", flexWrap: "wrap", gap: 30 }}
          >
            {BLOCKS.map((b, i) => {
              const p = spring({
                frame: frame - fastAt - i * 7,
                fps,
                config: { damping: 14 },
              });
              return (
                <div
                  key={i}
                  style={{
                    width: b.w,
                    height: b.h,
                    borderRadius: 20,
                    background: b.c,
                    opacity: Math.min(1, p),
                    transform: `translateY(${interpolate(p, [0, 1], [-120, 0])}px) scale(${interpolate(p, [0, 1], [0.8, 1])})`,
                  }}
                />
              );
            })}
          </div>
        </BrowserMockup>
      </div>
      <Badge text="⚡ Γρήγορο" at={fastAt} top={theme.safe.top} side="left" />
      <Badge
        text="🧭 Οργανωμένο"
        at={orgAt}
        top={theme.safe.top + 110}
        side="right"
      />
      {BLOCKS.map((_, i) => (
        <Sfx key={i} name="pop" at={fastAt + i * 7} volume={0.55} />
      ))}
      <Sfx name="pop" at={fastAt} />
      <Sfx name="pop" at={orgAt} />
      <Sfx name="shimmer" at={worthAt} volume={0.8} />
    </AbsoluteFill>
  );
};
