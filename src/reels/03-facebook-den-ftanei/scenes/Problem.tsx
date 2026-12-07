import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";
import { FB, IG, PlatformChip, SHOP } from "./shared";

const ink = "#0F172A";

/** Το μαγαζί ζει μόνο μέσα σε μια σελίδα στα δίκτυα — και για καιρό «δουλεύει». */
export const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneAt = useWordFrame("επιχειρήσεις", 14);
  const fbAt = useWordFrame("facebook", 101);
  const igAt = useWordFrame("instagram", 117);
  const likesAt = useWordFrame("αρκετό", 157);
  const okAt = useWordFrame("φτάνει", 210);
  const phone = spring({
    frame: frame - phoneAt + 6,
    fps,
    config: { damping: 200 },
  });
  const fb = spring({ frame: frame - fbAt + 3, fps, config: { damping: 12 } });
  const ig = spring({ frame: frame - igAt + 3, fps, config: { damping: 12 } });
  const likes = Math.round(
    interpolate(frame, [likesAt, okAt + 10], [12, 248], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const ok = spring({ frame: frame - okAt, fps, config: { damping: 12 } });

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
          transform: `translateY(${interpolate(phone, [0, 1], [900, 0])}px)`,
        }}
      >
        <PhoneMockup width={480}>
          <div style={{ fontFamily: theme.fontFamily, color: ink }}>
            <div
              style={{
                height: 230,
                background: "linear-gradient(135deg,#F9A8D4,#C084FC)",
              }}
            />
            <div style={{ padding: "0 28px", marginTop: -60 }}>
              <div
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  background: "#FFFFFF",
                  border: "6px solid #FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 60,
                  boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
                }}
              >
                🌷
              </div>
              <div style={{ fontSize: 36, fontWeight: 800, marginTop: 14 }}>
                {SHOP}
              </div>
              <div style={{ fontSize: 24, color: "#64748B", marginTop: 4 }}>
                Ανθοπωλείο · Σελίδα
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 8,
                  marginTop: 26,
                }}
              >
                {Array.from({ length: 9 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      aspectRatio: "1",
                      borderRadius: 10,
                      background: `hsl(${300 + random(`p${i}`) * 80}, 70%, ${78 + random(`l${i}`) * 10}%)`,
                    }}
                  />
                ))}
              </div>
              <div
                style={{
                  marginTop: 24,
                  fontSize: 30,
                  fontWeight: 800,
                  color: "#E11D48",
                }}
              >
                ♥ {likes}{" "}
                <span
                  style={{ color: "#64748B", fontWeight: 600, fontSize: 24 }}
                >
                  αντιδράσεις
                </span>
              </div>
            </div>
          </div>
        </PhoneMockup>
      </div>
      <PlatformChip
        label="Facebook"
        color={FB}
        style={{
          position: "absolute",
          left: 60,
          top: 330,
          opacity: Math.min(1, fb),
          transform: `scale(${fb})`,
        }}
      />
      <PlatformChip
        label="Instagram"
        color={IG}
        style={{
          position: "absolute",
          right: 60,
          top: 470,
          opacity: Math.min(1, ig),
          transform: `scale(${ig})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 200,
          opacity: Math.min(1, ok),
          transform: `scale(${interpolate(Math.min(1, ok), [0, 1], [0.7, 1])})`,
          fontFamily: theme.fontFamily,
          fontWeight: 800,
          fontSize: 46,
          color: theme.colors.text,
          background: theme.colors.bgSoft,
          border: `2px solid ${theme.colors.success}`,
          padding: "14px 30px",
          borderRadius: 999,
        }}
      >
        ✓ Φαίνεται να φτάνει
      </div>
      <Sfx name="rise" at={phoneAt - 10} />
      <Sfx name="pop" at={fbAt - 3} />
      <Sfx name="pop" at={igAt - 3} />
      {[0, 8, 16, 24].map((d) => (
        <Sfx key={d} name="tick" at={likesAt + d} volume={0.7} />
      ))}
      <Sfx name="ding" at={okAt} />
    </AbsoluteFill>
  );
};
