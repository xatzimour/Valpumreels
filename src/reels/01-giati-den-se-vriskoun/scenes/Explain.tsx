import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";

/**
 * Η Google «διαβάζει» ένα site: τρεις πληροφορίες κουμπώνουν πάνω του
 * τη στιγμή που ακούγονται.
 */
export const Explain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardAt = useWordFrame("google", 25);
  const chips = [
    { label: "Τι κάνεις", icon: "💼", at: useWordFrame("κάνουν", 70) },
    { label: "Πού βρίσκεσαι", icon: "📍", at: useWordFrame("βρίσκονται", 95) },
    { label: "Πώς σε βρίσκουν", icon: "📞", at: useWordFrame("βρεις", 120) },
  ];

  const card = spring({ frame: frame - cardAt, fps, config: { damping: 200 } });
  const scan = interpolate(frame - cardAt, [10, 70], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingBottom: theme.stageOffset,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: theme.safe.top,
          fontSize: theme.type.title,
          fontWeight: 800,
          color: theme.colors.text,
          opacity: spring({ frame, fps, config: { damping: 200 } }),
        }}
      >
        Τι «διαβάζει» η{" "}
        <span style={{ color: theme.colors.accent }}>Google</span>
      </div>

      <div
        style={{
          width: 620,
          height: 760,
          borderRadius: 32,
          background: theme.colors.bgSoft,
          border: `2px solid ${theme.colors.primary}55`,
          opacity: card,
          transform: `scale(${interpolate(card, [0, 1], [0.9, 1])})`,
          position: "relative",
          overflow: "hidden",
          padding: 40,
          display: "flex",
          flexDirection: "column",
          gap: 26,
        }}
      >
        {[70, 100, 85, 60, 90].map((w, i) => (
          <div
            key={i}
            style={{
              height: i === 0 ? 50 : 26,
              width: `${w}%`,
              borderRadius: 12,
              background:
                i === 0 ? theme.colors.primary : `${theme.colors.text}22`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${scan}%`,
            height: 6,
            background: theme.colors.accent,
            boxShadow: `0 0 30px ${theme.colors.accent}`,
            opacity: scan > 0 && scan < 100 ? 1 : 0,
          }}
        />
        <div
          style={{
            marginTop: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {chips.map((c) => {
            const p = spring({
              frame: frame - c.at + 3,
              fps,
              config: { damping: 14 },
            });
            return (
              <div
                key={c.label}
                style={{
                  opacity: Math.min(1, p),
                  transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px)`,
                  background: theme.colors.primary,
                  color: theme.colors.onPrimary,
                  fontWeight: 800,
                  fontSize: 40,
                  padding: "18px 28px",
                  borderRadius: 18,
                  display: "flex",
                  gap: 18,
                }}
              >
                <span>{c.icon}</span>
                <span>{c.label}</span>
                <span style={{ marginLeft: "auto" }}>✓</span>
              </div>
            );
          })}
        </div>
      </div>
      <Sfx name="rise" at={cardAt - 6} />
      <Sfx name="scan" at={cardAt + 8} />
      {chips.map((c) => (
        <Sfx key={c.label} name="pop" at={c.at - 3} />
      ))}
    </AbsoluteFill>
  );
};
