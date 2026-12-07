import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";

const RESULTS = ["Studio Hair ★4.8", "Bella Κομμωτήριο ★4.6", "Hair Lab ★4.5"];

export const Results: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const missing = spring({ frame: frame - 45, fps, config: { damping: 10 } });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <PhoneMockup>
        <div
          style={{
            padding: "110px 26px",
            display: "flex",
            flexDirection: "column",
            gap: 22,
            fontFamily: theme.fontFamily,
          }}
        >
          {RESULTS.map((r, i) => {
            const p = spring({ frame: frame - i * 8, fps, config: { damping: 200 } });
            return (
              <div
                key={r}
                style={{
                  opacity: p,
                  transform: `translateX(${interpolate(p, [0, 1], [80, 0])}px)`,
                  background: "#F1F5F9",
                  borderRadius: 24,
                  padding: "28px 24px",
                  fontSize: 28,
                  fontWeight: 600,
                  color: "#0F172A",
                }}
              >
                {r}
              </div>
            );
          })}
          <div
            style={{
              opacity: missing,
              transform: `scale(${missing})`,
              border: `4px dashed ${theme.colors.danger}`,
              borderRadius: 24,
              padding: "28px 24px",
              fontSize: 28,
              fontWeight: 800,
              color: theme.colors.danger,
              textAlign: "center",
            }}
          >
            ✕ Η επιχείρησή σου
          </div>
        </div>
      </PhoneMockup>
    </AbsoluteFill>
  );
};
