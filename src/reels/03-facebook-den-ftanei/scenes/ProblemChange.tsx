import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { Sfx, TypingSfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";
import { SHOP } from "./shared";

const BARS = [72, 80, 76, 88, 84, 92];
const AFTER = [40, 30, 26, 22, 20, 18];
const QUERY = SHOP.toLowerCase();

/** Ο αλγόριθμος αλλάζει (οι προβολές πέφτουν) — και στη Google δεν υπάρχει τίποτα επίσημο. */
export const ProblemChange: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const changeAt = useWordFrame("αλλάζει", 28);
  const lessAt = useWordFrame("λιγότερο", 126);
  const orAt = useWordFrame("ή", 160);
  const searchAt = useWordFrame("ψάχνει", 196);
  const nothingAt = useWordFrame("τίποτα", 237);
  const officialAt = useWordFrame("επίσημο", 251);

  const intro = spring({ frame, fps, config: { damping: 200 } });
  const drop = spring({
    frame: frame - changeAt,
    fps,
    config: { damping: 200 },
    durationInFrames: 50,
  });
  const less = spring({ frame: frame - lessAt, fps, config: { damping: 12 } });
  const swap = spring({
    frame: frame - orAt + 6,
    fps,
    config: { damping: 200 },
  });
  const typed = QUERY.slice(
    0,
    Math.floor(
      interpolate(frame, [searchAt, searchAt + 24], [0, QUERY.length], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }),
    ),
  );
  const results = spring({
    frame: frame - nothingAt + 4,
    fps,
    config: { damping: 200 },
  });
  const none = spring({
    frame: frame - officialAt,
    fps,
    config: { damping: 12 },
  });

  return (
    <AbsoluteFill
      style={{ alignItems: "center", fontFamily: theme.fontFamily }}
    >
      {/* Α: γράφημα προβολών */}
      <div
        style={{
          position: "absolute",
          top: theme.safe.top,
          width: 900,
          opacity: intro * (1 - swap),
          transform: `translateY(${-swap * 80}px)`,
        }}
      >
        <div
          style={{
            fontSize: 56,
            fontWeight: 800,
            color: theme.colors.text,
            textAlign: "center",
          }}
        >
          Πόσοι βλέπουν τις{" "}
          <span style={{ color: theme.colors.accent }}>αναρτήσεις</span>
        </div>
        <div
          style={{
            marginTop: 60,
            height: 620,
            borderRadius: 32,
            background: theme.colors.bgSoft,
            padding: "50px 50px 40px",
            display: "flex",
            alignItems: "flex-end",
            gap: 30,
            position: "relative",
          }}
        >
          {BARS.map((b, i) => {
            const h =
              interpolate(drop, [0, 1], [b, AFTER[i]]) *
              interpolate(intro, [0, 1], [0.2, 1]);
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  borderRadius: 14,
                  background:
                    drop > 0.3 ? theme.colors.danger : theme.colors.primary,
                  opacity: drop > 0.3 ? 0.85 : 1,
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              right: 40,
              top: 30,
              fontSize: 72,
              fontWeight: 800,
              color: theme.colors.danger,
              opacity: Math.min(1, less),
              transform: `scale(${Math.max(0, less)})`,
            }}
          >
            ↓ −70%
          </div>
        </div>
        <div
          style={{
            marginTop: 30,
            textAlign: "center",
            fontSize: 40,
            fontWeight: 700,
            color: theme.colors.textMuted,
            opacity: drop,
          }}
        >
          Ο αλγόριθμος άλλαξε
        </div>
      </div>

      {/* Β: αναζήτηση χωρίς επίσημο αποτέλεσμα */}
      <div
        style={{
          position: "absolute",
          top: theme.safe.top + 40,
          width: 900,
          opacity: swap,
          transform: `translateY(${(1 - swap) * 80}px)`,
        }}
      >
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 999,
            padding: "26px 36px",
            fontSize: 40,
            color: "#0F172A",
            display: "flex",
            gap: 18,
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          }}
        >
          <span>🔍</span>
          <span>
            {typed}
            <span
              style={{
                color: theme.colors.primary,
                opacity: Math.floor(frame / 8) % 2 ? 1 : 0,
              }}
            >
              |
            </span>
          </span>
        </div>
        <div
          style={{
            marginTop: 36,
            background: "#FFFFFF",
            borderRadius: 32,
            padding: 40,
            display: "flex",
            flexDirection: "column",
            gap: 26,
            opacity: results,
          }}
        >
          {[
            "Κατάλογος επιχειρήσεων · σελίδα 3",
            "Σχόλιο σε φόρουμ (2019)",
            "Χάρτης · χωρίς ωράριο",
          ].map((r) => (
            <div
              key={r}
              style={{
                fontSize: 34,
                color: "#64748B",
                borderBottom: "2px solid #F1F5F9",
                paddingBottom: 20,
              }}
            >
              {r}
            </div>
          ))}
          <div
            style={{
              border: `3px dashed ${theme.colors.danger}`,
              borderRadius: 20,
              padding: "24px 20px",
              textAlign: "center",
              fontSize: 36,
              fontWeight: 800,
              color: theme.colors.danger,
              opacity: Math.min(1, none),
              transform: `scale(${interpolate(Math.min(1, none), [0, 1], [0.85, 1])})`,
            }}
          >
            Καμία επίσημη ιστοσελίδα
          </div>
        </div>
      </div>
      <Sfx name="whoosh" at={changeAt - 4} volume={0.6} />
      <Sfx name="pop" at={lessAt} />
      <Sfx name="whoosh" at={orAt - 6} />
      <TypingSfx from={searchAt} to={searchAt + 24} chars={QUERY.length} />
      <Sfx name="tick" at={nothingAt - 2} />
      <Sfx name="pop" at={officialAt} />
    </AbsoluteFill>
  );
};
