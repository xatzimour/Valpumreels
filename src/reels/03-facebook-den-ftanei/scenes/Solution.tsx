import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { BrowserMockup } from "../../../components/BrowserMockup";
import { Sfx } from "../../../components/Sfx";
import { Tap } from "../../../components/Tap";
import { useWordFrame } from "../../../lib/ReelVideo";
import { DOMAIN, FB, IG, PlatformChip, SHOP } from "./shared";

const ink = "#0F172A";

/** Τα δίκτυα φέρνουν τον κόσμο → η ιστοσελίδα τον βοηθά να σε επιλέξει. */
export const Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const netAt = useWordFrame("κοινωνικά", 63);
  const bringAt = useWordFrame("φέρνουν", 102);
  const siteAt = useWordFrame("ιστοσελίδα", 147);
  const chooseAt = useWordFrame("επιλέξει", 227);

  const title = spring({ frame, fps, config: { damping: 200 } });
  const chips = spring({
    frame: frame - netAt + 4,
    fps,
    config: { damping: 12 },
  });
  const site = spring({
    frame: frame - siteAt + 6,
    fps,
    config: { damping: 200 },
  });
  const done = spring({
    frame: frame - chooseAt - 6,
    fps,
    config: { damping: 12 },
  });
  const tapAt = chooseAt - 2;

  return (
    <AbsoluteFill
      style={{ alignItems: "center", fontFamily: theme.fontFamily }}
    >
      <div
        style={{
          position: "absolute",
          top: theme.safe.top - 40,
          fontSize: 64,
          fontWeight: 800,
          color: theme.colors.text,
          opacity: title,
        }}
      >
        Ο καλύτερος{" "}
        <span style={{ color: theme.colors.accent }}>συνδυασμός</span>
      </div>
      <div
        style={{
          position: "absolute",
          top: theme.safe.top + 80,
          display: "flex",
          gap: 30,
          opacity: Math.min(1, chips),
          transform: `scale(${Math.max(0, Math.min(1.05, chips))})`,
        }}
      >
        <PlatformChip label="Facebook" color={FB} />
        <PlatformChip label="Instagram" color={IG} />
      </div>
      {/* ο κόσμος κατεβαίνει προς την ιστοσελίδα */}
      {Array.from({ length: 14 }).map((_, i) => {
        const t = (frame - bringAt - i * 5) / 40;
        if (t < 0 || frame > chooseAt + 30) return null;
        const prog = t % 1;
        const x = 540 + (random(`x${i}`) - 0.5) * 300 * (1 - prog);
        const y = 440 + prog * 300;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 13,
              top: y,
              width: 26,
              height: 26,
              borderRadius: 13,
              background: theme.colors.accent,
              opacity: Math.sin(prog * Math.PI) * 0.9,
            }}
          />
        );
      })}
      <div
        style={{
          position: "absolute",
          top: 460,
          fontSize: 80,
          color: theme.colors.primary,
          opacity: interpolate(frame, [bringAt - 4, bringAt + 8], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        ↓
      </div>
      <div
        style={{
          position: "absolute",
          top: 740,
          opacity: site,
          transform: `translateY(${interpolate(site, [0, 1], [80, 0])}px)`,
        }}
      >
        <BrowserMockup url={DOMAIN} width={820} height={560}>
          <div
            style={{
              padding: 40,
              display: "flex",
              gap: 30,
              color: ink,
              position: "relative",
              height: "100%",
            }}
          >
            <div
              style={{
                width: 260,
                height: 300,
                borderRadius: 20,
                background: "linear-gradient(135deg,#F9A8D4,#C084FC)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 100,
              }}
            >
              🌷
            </div>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ fontSize: 38, fontWeight: 800 }}>{SHOP}</div>
              <div style={{ fontSize: 26, color: "#64748B" }}>
                Ανθοδέσμες · Στολισμοί · Παράδοση
              </div>
              <div style={{ fontSize: 26, color: "#64748B" }}>
                Δευ–Σαβ 9:00–21:00
              </div>
              <div
                style={{
                  marginTop: 20,
                  alignSelf: "flex-start",
                  padding: "20px 34px",
                  borderRadius: 16,
                  background:
                    frame >= tapAt
                      ? theme.colors.success
                      : theme.colors.primary,
                  color: frame >= tapAt ? "#FFFFFF" : theme.colors.onPrimary,
                  fontWeight: 800,
                  fontSize: 32,
                }}
              >
                {frame >= tapAt ? "✓ Στάλθηκε" : "Κάνε παραγγελία"}
              </div>
            </div>
            <Tap x={500} y={330} at={tapAt} />
          </div>
        </BrowserMockup>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1330,
          opacity: Math.min(1, done),
          transform: `scale(${interpolate(Math.min(1, done), [0, 1], [0.7, 1])})`,
          background: theme.colors.primary,
          color: theme.colors.onPrimary,
          padding: "14px 34px",
          borderRadius: 999,
          fontSize: 42,
          fontWeight: 800,
        }}
      >
        Νέος πελάτης ✓
      </div>
      <Sfx name="pop" at={netAt - 4} />
      <Sfx name="whoosh" at={bringAt - 4} volume={0.6} />
      <Sfx name="rise" at={siteAt - 10} />
      <Sfx name="success" at={chooseAt + 2} />
    </AbsoluteFill>
  );
};
