import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";
import { SHOP } from "./shared";

const W = 920;
const H = 900;

/** Τα δίκτυα σαν πάγκος σε εμπορικό κέντρο: πολύς κόσμος, ξένοι κανόνες. */
export const Explain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const standAt = useWordFrame("δίκτυα", 28);
  const mallAt = useWordFrame("εμπορικό", 115);
  const crowdAt = useWordFrame("περνάει", 157);
  const rulesAt = useWordFrame("κανόνες", 206);
  const notAt = useWordFrame("δικοί", 248);

  const stand = spring({
    frame: frame - standAt + 4,
    fps,
    config: { damping: 12 },
  });
  const mall = spring({
    frame: frame - mallAt + 4,
    fps,
    config: { damping: 200 },
  });
  const rules = spring({
    frame: frame - rulesAt + 2,
    fps,
    config: { damping: 14 },
  });
  const notMine = spring({
    frame: frame - notAt,
    fps,
    config: { damping: 10 },
  });
  const intro = spring({ frame, fps, config: { damping: 200 } });

  const shops = Array.from({ length: 8 }, (_, i) => ({
    x: (i % 4) * (W / 4) + 20,
    y: i < 4 ? 30 : H - 230,
  }));

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingTop: theme.safe.top - 20,
      }}
    >
      <div
        style={{
          fontSize: 60,
          fontWeight: 800,
          color: theme.colors.text,
          opacity: intro,
          textAlign: "center",
        }}
      >
        Τα κοινωνικά δίκτυα{" "}
        <span style={{ color: theme.colors.accent }}>=</span> ένας πάγκος
      </div>
      <div style={{ position: "relative", width: W, height: H, marginTop: 50 }}>
        {/* εμπορικό κέντρο */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 36,
            border: `3px solid ${theme.colors.textMuted}55`,
            background: `${theme.colors.bgSoft}AA`,
            opacity: mall,
            transform: `scale(${interpolate(mall, [0, 1], [1.15, 1])})`,
          }}
        />
        {shops.map((s, i) => {
          const p = spring({
            frame: frame - mallAt - i * 2,
            fps,
            config: { damping: 200 },
          });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: s.x,
                top: s.y,
                width: W / 4 - 40,
                height: 200,
                borderRadius: 20,
                background: `${theme.colors.text}14`,
                border: `2px solid ${theme.colors.text}22`,
                opacity: p,
              }}
            />
          );
        })}
        {/* κόσμος που περνάει */}
        {Array.from({ length: 18 }).map((_, i) => {
          const speed = 3 + random(`s${i}`) * 3;
          const dir = i % 2 ? 1 : -1;
          const start = random(`x${i}`) * W;
          const x = (((start + dir * (frame - crowdAt) * speed) % W) + W) % W;
          const y = H / 2 - 90 + random(`y${i}`) * 180;
          const show = interpolate(frame, [crowdAt - 6, crowdAt + 10], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: y + Math.sin((frame + i * 7) / 3) * 3,
                width: 26,
                height: 26,
                borderRadius: 13,
                background: theme.colors.textMuted,
                opacity: show * 0.8,
              }}
            />
          );
        })}
        {/* ο πάγκος */}
        <div
          style={{
            position: "absolute",
            left: W / 2 - 150,
            top: H / 2 - 110 + 190,
            width: 300,
            height: 140,
            borderRadius: 18,
            background: theme.colors.primary,
            color: theme.colors.onPrimary,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: 30,
            boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
            opacity: Math.min(1, stand),
            transform: `scale(${Math.max(0, stand)})`,
          }}
        >
          <div style={{ fontSize: 44 }}>🌷</div>
          {SHOP}
        </div>
        {/* οι κανόνες του κέντρου */}
        <div
          style={{
            position: "absolute",
            left: W / 2 - 330,
            top: 40,
            width: 660,
            borderRadius: 26,
            background: theme.colors.text,
            color: theme.colors.bg,
            padding: "26px 34px",
            boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
            opacity: Math.min(1, rules),
            transform: `translateY(${interpolate(Math.min(1, rules), [0, 1], [-40, 0])}px) rotate(-2deg)`,
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 800 }}>
            Κανόνες του κέντρου
          </div>
          {[
            "Ποιος σε βλέπει: αποφασίζουν αυτοί",
            "Τι δείχνεις: με τους δικούς τους όρους",
            "Αλλάζουν χωρίς να σε ρωτήσουν",
          ].map((r, i) => (
            <div
              key={r}
              style={{
                fontSize: 30,
                marginTop: 12,
                opacity: interpolate(
                  frame,
                  [rulesAt + 6 + i * 6, rulesAt + 14 + i * 6],
                  [0, 1],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  },
                ),
              }}
            >
              • {r}
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              right: -30,
              bottom: -70,
              padding: "10px 22px",
              borderRadius: 14,
              border: `5px solid ${theme.colors.danger}`,
              color: theme.colors.danger,
              background: theme.colors.text,
              fontSize: 34,
              fontWeight: 800,
              transform: `rotate(-8deg) scale(${interpolate(Math.min(1, notMine), [0, 1], [1.6, 1])})`,
              opacity: Math.min(1, notMine),
            }}
          >
            ΟΧΙ ΔΙΚΟΙ ΣΟΥ
          </div>
        </div>
      </div>
      <Sfx name="pop" at={standAt - 4} />
      <Sfx name="rise" at={mallAt - 8} volume={0.6} />
      <Sfx name="whoosh" at={crowdAt - 4} volume={0.5} />
      <Sfx name="pop" at={rulesAt - 2} />
      <Sfx name="click" at={notAt} volume={0.8} />
    </AbsoluteFill>
  );
};
