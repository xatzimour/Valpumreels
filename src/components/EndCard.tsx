import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { brand } from "../brand/brand";
import { Logo } from "../brand/Logo";
import { theme } from "../brand/theme";
import { Sfx } from "./Sfx";

/**
 * Κλείσιμο κάθε reel: λογότυπο + τι κάνει η Valpum, ήρεμα, χωρίς αφήγηση.
 * Τα κείμενα αλλάζουν στο src/brand/brand.ts.
 */
export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = (delay: number) =>
    spring({
      frame: frame - delay,
      fps,
      config: { damping: 200 },
      durationInFrames: 30,
    });

  const logo = enter(0);
  const line = enter(10);
  const tag = enter(16);
  const services = enter(30);

  const rise = (p: number) => ({
    opacity: p,
    transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontFamily: theme.fontFamily,
        paddingBottom: 120,
      }}
    >
      <div
        style={{
          opacity: logo,
          transform: `scale(${interpolate(logo, [0, 1], [0.92, 1])})`,
          filter: `blur(${interpolate(logo, [0, 1], [8, 0])}px)`,
        }}
      >
        <Logo height={380} />
      </div>

      <div
        style={{
          width: interpolate(line, [0, 1], [0, 280]),
          height: 4,
          borderRadius: 2,
          background: theme.colors.primary,
          margin: "56px 0 48px",
        }}
      />

      <div style={{ ...rise(tag), textAlign: "center", lineHeight: 1.15 }}>
        <div
          style={{ fontSize: 68, fontWeight: 800, color: theme.colors.text }}
        >
          {brand.tagline[0]}
        </div>
        <div
          style={{ fontSize: 68, fontWeight: 800, color: theme.colors.primary }}
        >
          {brand.tagline[1]}
        </div>
      </div>

      {brand.services.length ? (
        <div
          style={{
            ...rise(services),
            marginTop: 40,
            fontSize: 38,
            fontWeight: 600,
            letterSpacing: 1,
            color: theme.colors.textMuted,
          }}
        >
          {brand.services.join("  ·  ")}
        </div>
      ) : null}

      <Sfx name="pop" at={16} volume={0.5} />
    </AbsoluteFill>
  );
};
