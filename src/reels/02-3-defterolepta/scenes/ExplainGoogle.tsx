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

const SITES = [
  { name: "Μεζεδοπωλείο Λιμάνι", time: 6.4 },
  { name: "Γεύσεις του Κάμπου", time: 0.8 },
  { name: "Ψητοπωλείο Αγορά", time: 4.9 },
  { name: "Ταβέρνα Ο Θανάσης", time: 1.1 },
];
const ROW = 150;
const fastFirst = [...SITES].sort((a, b) => a.time - b.time);

/** Η Google μετράει πόσο γρήγορα ανοίγει κάθε σελίδα και ανεβάζει τις γρήγορες. */
export const ExplainGoogle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const googleAt = useWordFrame("google", 80);
  const speedAt = useWordFrame("ταχύτητα", 132);
  const reorderAt = useWordFrame("ιστοσελίδες", 205);
  const head = spring({
    frame: frame - googleAt + 4,
    fps,
    config: { damping: 200 },
  });
  const intro = spring({ frame, fps, config: { damping: 200 } });
  const move = spring({
    frame: frame - reorderAt + 4,
    fps,
    config: { damping: 200 },
    durationInFrames: 24,
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingTop: theme.safe.top,
      }}
    >
      <div style={{ position: "relative", height: 200, width: "100%" }}>
        <div
          style={{
            position: "absolute",
            width: "100%",
            textAlign: "center",
            fontSize: theme.type.title,
            fontWeight: 800,
            lineHeight: 1.1,
            color: theme.colors.text,
            opacity: intro * (1 - head),
          }}
        >
          Δεν το προσέχουν
          <br />
          μόνο οι επισκέπτες
        </div>
        <div
          style={{
            position: "absolute",
            width: "100%",
            textAlign: "center",
            fontSize: theme.type.title,
            fontWeight: 800,
            lineHeight: 1.1,
            color: theme.colors.text,
            opacity: head,
            transform: `translateY(${interpolate(head, [0, 1], [30, 0])}px)`,
          }}
        >
          Η <span style={{ color: theme.colors.accent }}>Google</span> μετράει
          <br />
          την ταχύτητα
        </div>
      </div>
      <div
        style={{
          position: "relative",
          width: 900,
          height: ROW * SITES.length,
          marginTop: 70,
        }}
      >
        {SITES.map((s, i) => {
          const target = fastFirst.indexOf(s);
          const y = interpolate(move, [0, 1], [i * ROW, target * ROW]);
          const timeIn = spring({
            frame: frame - speedAt - i * 5,
            fps,
            config: { damping: 14 },
          });
          const slow = s.time > 3;
          const dim = slow ? interpolate(move, [0, 1], [1, 0.45]) : 1;
          const shownRank = move > 0.5 ? target + 1 : i + 1;
          return (
            <div
              key={s.name}
              style={{
                position: "absolute",
                top: y,
                left: 0,
                right: 0,
                height: ROW - 24,
                borderRadius: 26,
                background: theme.colors.bgSoft,
                border: `2px solid ${!slow && move > 0.5 ? theme.colors.success : "rgba(255,255,255,0.1)"}`,
                display: "flex",
                alignItems: "center",
                gap: 30,
                padding: "0 36px",
                opacity: dim,
              }}
            >
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 800,
                  color: theme.colors.primary,
                  width: 50,
                }}
              >
                {shownRank}
              </div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 700,
                  color: theme.colors.text,
                  flex: 1,
                }}
              >
                {s.name}
              </div>
              <div
                style={{
                  opacity: Math.min(1, timeIn),
                  transform: `scale(${interpolate(timeIn, [0, 1], [0.5, 1])})`,
                  fontSize: 38,
                  fontWeight: 800,
                  padding: "10px 22px",
                  borderRadius: 999,
                  color: "#FFFFFF",
                  background: slow ? theme.colors.danger : theme.colors.success,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {s.time.toFixed(1).replace(".", ",")}″
              </div>
            </div>
          );
        })}
      </div>
      <Sfx name="rise" at={googleAt - 6} volume={0.6} />
      {SITES.map((s, i) => (
        <Sfx key={s.name} name="tick" at={speedAt + i * 5} volume={0.8} />
      ))}
      <Sfx name="whoosh" at={reorderAt - 6} />
    </AbsoluteFill>
  );
};
