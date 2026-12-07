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
import { DOMAIN, SHOP } from "./shared";

/** Η ιστοσελίδα = το δικό σου κατάστημα, με δική σου ταμπέλα. */
export const ExplainSite: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const siteAt = useWordFrame("ιστοσελίδα", 9);
  const storeAt = useWordFrame("κατάστημα", 60);
  const items: { icon: IconName; text: string; at: number }[] = [
    {
      icon: "house",
      text: "Δική σου διεύθυνση",
      at: useWordFrame("διεύθυνση", 113),
    },
    {
      icon: "book",
      text: "Δικές σου πληροφορίες",
      at: useWordFrame("πληροφορίες", 143),
    },
    {
      icon: "search",
      text: "Σε βρίσκουν όταν σε ψάχνουν",
      at: useWordFrame("βρίσκουν", 196),
    },
  ];
  const build = spring({
    frame: frame - siteAt + 4,
    fps,
    config: { damping: 200 },
  });
  const sign = spring({ frame: frame - storeAt, fps, config: { damping: 12 } });
  const light = interpolate(frame, [storeAt, storeAt + 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingTop: theme.safe.top,
      }}
    >
      {/* το κατάστημα */}
      <div
        style={{
          width: 760,
          position: "relative",
          opacity: build,
          transform: `translateY(${interpolate(build, [0, 1], [60, 0])}px)`,
        }}
      >
        <div
          style={{
            height: 120,
            borderRadius: "28px 28px 0 0",
            background: theme.colors.primary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: theme.colors.onPrimary,
            fontWeight: 800,
            fontSize: 44,
            boxShadow: `0 0 ${60 * light}px ${theme.colors.primary}`,
            transform: `scale(${interpolate(Math.min(1, sign), [0, 1], [0.6, 1])})`,
            opacity: Math.min(1, sign),
          }}
        >
          {DOMAIN}
        </div>
        <div
          style={{
            height: 360,
            background: theme.colors.bgSoft,
            border: `3px solid ${theme.colors.primary}66`,
            borderTop: "none",
            borderRadius: "0 0 28px 28px",
            display: "flex",
            gap: 30,
            padding: 40,
          }}
        >
          <div
            style={{
              flex: 1.3,
              borderRadius: 18,
              background: `linear-gradient(180deg, ${theme.colors.accent}${Math.round(40 + light * 60).toString(16)}, transparent)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 90,
            }}
          >
            🌷
          </div>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 18,
              justifyContent: "center",
            }}
          >
            <div
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: theme.colors.text,
              }}
            >
              {SHOP}
            </div>
            {[90, 70, 80].map((w, i) => (
              <div
                key={i}
                style={{
                  height: 18,
                  width: `${w}%`,
                  borderRadius: 9,
                  background: `${theme.colors.text}30`,
                }}
              />
            ))}
            <div
              style={{
                marginTop: 8,
                alignSelf: "flex-start",
                padding: "12px 22px",
                borderRadius: 12,
                background: theme.colors.primary,
                color: theme.colors.onPrimary,
                fontWeight: 800,
                fontSize: 24,
              }}
            >
              Παραγγελία
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          marginTop: 50,
          width: 860,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {items.map((it) => {
          const p = spring({
            frame: frame - it.at + 3,
            fps,
            config: { damping: 14 },
          });
          return (
            <div
              key={it.text}
              style={{
                height: 104,
                borderRadius: 24,
                background: theme.colors.bgSoft,
                border: `2px solid ${theme.colors.primary}55`,
                display: "flex",
                alignItems: "center",
                gap: 26,
                padding: "0 30px",
                opacity: Math.min(1, p),
                transform: `translateX(${interpolate(Math.min(1, p), [0, 1], [-60, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: theme.colors.primary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <LineIcon
                  name={it.icon}
                  size={38}
                  color={theme.colors.onPrimary}
                />
              </div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 700,
                  color: theme.colors.text,
                  flex: 1,
                }}
              >
                {it.text}
              </div>
              <div
                style={{
                  fontSize: 44,
                  color: theme.colors.success,
                  fontWeight: 800,
                }}
              >
                ✓
              </div>
            </div>
          );
        })}
      </div>
      <Sfx name="rise" at={siteAt - 8} />
      <Sfx name="shimmer" at={storeAt} volume={0.7} />
      {items.map((it) => (
        <Sfx key={it.text} name="ding" at={it.at - 3} volume={0.8} />
      ))}
    </AbsoluteFill>
  );
};
