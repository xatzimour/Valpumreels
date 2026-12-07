import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { LineIcon, type IconName } from "../../../components/LineIcon";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";

/** Τρεις συνηθισμένες αιτίες: εμφανίζονται τη στιγμή που ακούγονται. */
export const Explain: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const listAt = useWordFrame("τρία", 80);
  const causes: { icon: IconName; title: string; note: string; at: number }[] =
    [
      {
        icon: "image",
        title: "Βαριές φωτογραφίες",
        note: "4,8 MB η καθεμία",
        at: useWordFrame("φωτογραφίες", 107),
      },
      {
        icon: "server",
        title: "Αργό hosting",
        note: "ο διακομιστής αργεί να απαντήσει",
        at: useWordFrame("hosting", 185),
      },
      {
        icon: "puzzle",
        title: "Περιττά πρόσθετα",
        note: "14 πρόσθετα, τα 9 δεν χρειάζονται",
        at: useWordFrame("πρόσθετα", 220),
      },
    ];
  const title = spring({ frame, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingTop: theme.safe.top,
      }}
    >
      <div
        style={{
          fontSize: theme.type.title,
          fontWeight: 800,
          color: theme.colors.text,
          textAlign: "center",
          lineHeight: 1.1,
          opacity: title,
          transform: `translateY(${interpolate(title, [0, 1], [30, 0])}px)`,
        }}
      >
        Γιατί <span style={{ color: theme.colors.accent }}>αργεί</span>
        <br />
        μια ιστοσελίδα;
      </div>
      <div
        style={{
          marginTop: 80,
          display: "flex",
          flexDirection: "column",
          gap: 34,
          width: 900,
        }}
      >
        {causes.map((c, i) => {
          const slot = spring({
            frame: frame - listAt - i * 4,
            fps,
            config: { damping: 200 },
          });
          const p = spring({
            frame: frame - c.at + 3,
            fps,
            config: { damping: 14 },
          });
          const on = frame >= c.at - 3;
          return (
            <div
              key={c.title}
              style={{
                height: 190,
                borderRadius: 30,
                padding: "0 40px",
                display: "flex",
                alignItems: "center",
                gap: 36,
                opacity: slot,
                background: on ? theme.colors.bgSoft : "rgba(255,255,255,0.04)",
                border: `2px solid ${on ? theme.colors.primary : "rgba(255,255,255,0.1)"}`,
                transform: `scale(${on ? interpolate(p, [0, 1], [0.94, 1]) : 1})`,
              }}
            >
              <div
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: 26,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: on
                    ? theme.colors.primary
                    : "rgba(255,255,255,0.08)",
                  fontSize: 52,
                  fontWeight: 800,
                  color: on ? theme.colors.onPrimary : theme.colors.textMuted,
                }}
              >
                {on ? (
                  <LineIcon
                    name={c.icon}
                    size={62}
                    color={theme.colors.onPrimary}
                  />
                ) : (
                  i + 1
                )}
              </div>
              <div
                style={{
                  opacity: on ? Math.min(1, p) : 0,
                  transform: `translateX(${interpolate(Math.min(1, p), [0, 1], [-30, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontSize: 50,
                    fontWeight: 800,
                    color: theme.colors.text,
                  }}
                >
                  {c.title}
                </div>
                <div
                  style={{
                    fontSize: 32,
                    color: theme.colors.textMuted,
                    marginTop: 6,
                  }}
                >
                  {c.note}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Sfx name="rise" at={listAt - 6} volume={0.6} />
      {causes.map((c) => (
        <Sfx key={c.title} name="pop" at={c.at - 3} />
      ))}
    </AbsoluteFill>
  );
};
