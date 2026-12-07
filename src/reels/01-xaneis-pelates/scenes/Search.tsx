import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";

const QUERY = "κομμωτήριο κοντά μου";

export const Search: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const typed = QUERY.slice(0, Math.max(0, Math.floor((frame - 15) / 2)));
  const caretOn = Math.floor(frame / 8) % 2 === 0;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `translateY(${(1 - enter) * 600}px) rotate(${(1 - enter) * 8}deg)` }}>
        <PhoneMockup>
          <div style={{ padding: "120px 30px", fontFamily: theme.fontFamily }}>
            <div
              style={{
                border: "3px solid #CBD5E1",
                borderRadius: 999,
                padding: "22px 30px",
                fontSize: 30,
                color: "#0F172A",
                display: "flex",
                gap: 14,
              }}
            >
              <span>🔍</span>
              <span>
                {typed}
                <span style={{ opacity: caretOn ? 1 : 0, color: theme.colors.primary }}>|</span>
              </span>
            </div>
          </div>
        </PhoneMockup>
      </div>
    </AbsoluteFill>
  );
};
