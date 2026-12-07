import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";
import { Sfx, TypingSfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";

const QUERY = "κομμωτήριο κοντά μου";

export const Search: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const phoneIn = useWordFrame("πιάνει", 20);
  const typeAt = useWordFrame("κομμωτήριο", 60, 1); // η 2η φορά: «κομμωτήριο κοντά μου»
  // πληκτρολόγηση στον ρυθμό που ακούγεται η φράση (~0.9s)
  const typed = QUERY.slice(
    0,
    Math.floor(
      interpolate(frame, [typeAt - 4, typeAt + 28], [0, QUERY.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  const enter = spring({
    frame: frame - phoneIn + 8,
    fps,
    config: { damping: 200 },
  });
  const intro = spring({ frame, fps, config: { damping: 200 } });
  const caretOn = Math.floor(frame / 8) % 2 === 0;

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
          position: "absolute",
          top: theme.safe.top,
          opacity: intro * (1 - enter),
          fontFamily: theme.fontFamily,
          fontSize: theme.type.title,
          fontWeight: 800,
          color: theme.colors.text,
        }}
      >
        Η Μαρία
      </div>
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [900, 0])}px) rotate(${(1 - enter) * 8}deg)`,
        }}
      >
        <PhoneMockup>
          <div style={{ padding: "120px 30px", fontFamily: theme.fontFamily }}>
            <div
              style={{
                border: `3px solid ${frame >= typeAt - 4 ? theme.colors.primary : "#CBD5E1"}`,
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
                <span
                  style={{
                    opacity: caretOn ? 1 : 0,
                    color: theme.colors.primary,
                  }}
                >
                  |
                </span>
              </span>
            </div>
          </div>
        </PhoneMockup>
      </div>
      <Sfx name="rise" at={phoneIn - 10} />
      <TypingSfx from={typeAt - 4} to={typeAt + 28} chars={QUERY.length} />
    </AbsoluteFill>
  );
};
