import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Logo } from "../brand/Logo";
import { theme } from "../brand/theme";

/** Κλείσιμο κάθε reel: λογότυπο + κάλεσμα για follow. */
export const OutroCTA: React.FC<{
  line?: string;
  handle?: string;
}> = ({ line = "Κάνε follow για περισσότερα tips", handle = "@valpum" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoIn = spring({ frame, fps, config: { damping: 12 } });
  const textIn = spring({ frame: frame - 10, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        gap: 60,
        padding: theme.safe.x,
      }}
    >
      <div style={{ transform: `scale(${logoIn})` }}>
        <Logo height={420} />
      </div>
      <div
        style={{
          opacity: textIn,
          transform: `translateY(${interpolate(textIn, [0, 1], [30, 0])}px)`,
          fontFamily: theme.fontFamily,
          fontWeight: 600,
          fontSize: theme.type.body,
          color: theme.colors.text,
          textAlign: "center",
        }}
      >
        {line}
      </div>
      <div
        style={{
          opacity: textIn,
          fontFamily: theme.fontFamily,
          fontWeight: 800,
          fontSize: theme.type.title,
          color: theme.colors.onPrimary,
          background: theme.colors.primary,
          padding: "18px 48px",
          borderRadius: 999,
        }}
      >
        {handle}
      </div>
    </AbsoluteFill>
  );
};
