import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { Gauge } from "../../../components/Gauge";
import { LineIcon } from "../../../components/LineIcon";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";

/** Η λύση: τρία τικ και ο μετρητής ταχύτητας ανεβαίνει στο πράσινο. */
export const Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const steps = [
    { text: "Εικόνες στο σωστό μέγεθος", at: useWordFrame("εικόνες", 16) },
    { text: "Αξιόπιστο hosting", at: useWordFrame("hosting", 88) },
    { text: "Χωρίς περιττά βάρη", at: useWordFrame("βάρη", 174) },
  ];
  const openAt = useWordFrame("ανοίγει", 209);
  const fastAt = useWordFrame("αμέσως", 242);
  const staysAt = useWordFrame("μένει", 298);
  const gaugeIn = spring({
    frame: frame - openAt + 10,
    fps,
    config: { damping: 200 },
  });
  const value = interpolate(frame, [openAt, fastAt + 6], [8, 96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const stays = spring({
    frame: frame - staysAt + 4,
    fps,
    config: { damping: 14 },
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingTop: theme.safe.top - 40,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 22,
          width: 860,
        }}
      >
        {steps.map((s) => {
          const p = spring({
            frame: frame - s.at + 3,
            fps,
            config: { damping: 14 },
          });
          return (
            <div
              key={s.text}
              style={{
                height: 110,
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "0 34px",
                borderRadius: 24,
                background: theme.colors.bgSoft,
                border: `2px solid ${theme.colors.primary}55`,
                opacity: Math.min(1, p),
                transform: `translateX(${interpolate(Math.min(1, p), [0, 1], [-60, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  background: theme.colors.success,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${p})`,
                }}
              >
                <LineIcon name="check" size={40} color="#FFFFFF" />
              </div>
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 700,
                  color: theme.colors.text,
                }}
              >
                {s.text}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 70,
          opacity: gaugeIn,
          transform: `scale(${interpolate(gaugeIn, [0, 1], [0.85, 1])})`,
          position: "relative",
        }}
      >
        <Gauge
          value={value}
          size={520}
          label={frame >= fastAt ? "ανοίγει σε 0,9″" : "ταχύτητα"}
        />
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 580,
            transform: `translateX(-50%) scale(${interpolate(Math.min(1, stays), [0, 1], [0.6, 1])})`,
            opacity: Math.min(1, stays),
            whiteSpace: "nowrap",
            background: theme.colors.primary,
            color: theme.colors.onPrimary,
            fontSize: 44,
            fontWeight: 800,
            padding: "16px 34px",
            borderRadius: 999,
          }}
        >
          Ο επισκέπτης μένει ✓
        </div>
      </div>
      {steps.map((s) => (
        <Sfx key={s.text} name="ding" at={s.at - 3} volume={0.8} />
      ))}
      <Sfx name="rise" at={openAt - 8} />
      <Sfx name="success" at={fastAt + 4} />
      <Sfx name="pop" at={staysAt - 4} />
    </AbsoluteFill>
  );
};
