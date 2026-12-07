import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../../brand/theme";
import { BrowserMockup } from "../../../components/BrowserMockup";
import { Cursor } from "../../../components/Cursor";

const CLICK_AT = 55;

export const Decision: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const booked = spring({ frame: frame - CLICK_AT - 6, fps, config: { damping: 12 } });
  const pressed = frame >= CLICK_AT && frame < CLICK_AT + 6;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative" }}>
        <BrowserMockup url="studiohair.gr">
          <div style={{ padding: 50, fontFamily: theme.fontFamily, color: "#0F172A" }}>
            <div style={{ fontSize: 56, fontWeight: 800 }}>Studio Hair</div>
            <div style={{ fontSize: 30, color: "#64748B", marginTop: 10 }}>
              Κούρεμα · Χρώμα · Styling
            </div>
            {["Κούρεμα — 15€", "Βαφή — 35€", "Χτένισμα — 20€"].map((t) => (
              <div
                key={t}
                style={{ fontSize: 32, padding: "22px 0", borderBottom: "2px solid #E2E8F0" }}
              >
                {t}
              </div>
            ))}
            <div
              style={{
                marginTop: 50,
                background: theme.colors.primary,
                color: theme.colors.onPrimary,
                fontSize: 36,
                fontWeight: 800,
                textAlign: "center",
                padding: "30px 0",
                borderRadius: 20,
                transform: `scale(${pressed ? 0.96 : 1})`,
              }}
            >
              Κλείσε ραντεβού
            </div>
            <div
              style={{
                marginTop: 40,
                textAlign: "center",
                fontSize: 40,
                fontWeight: 800,
                color: theme.colors.success,
                opacity: booked,
                transform: `translateY(${interpolate(booked, [0, 1], [20, 0])}px)`,
              }}
            >
              ✓ Το ραντεβού κλείστηκε
            </div>
          </div>
        </BrowserMockup>
        <Cursor
          path={[
            { x: 820, y: 1000, at: 0 },
            { x: 450, y: 780, at: CLICK_AT, click: true },
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
