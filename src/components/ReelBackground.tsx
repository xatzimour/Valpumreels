import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { theme } from "../brand/theme";

/**
 * Κινηματογραφικό φόντο: σκούρο gradient που "αναπνέει",
 * διακριτικό πλέγμα και βινιέτα. Κάτω από κάθε σκηνή.
 */
export const ReelBackground: React.FC<{ glow?: string }> = ({
  glow = theme.colors.primary,
}) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 900], [0, 120]);
  const pulse = 0.18 + Math.sin(frame / 40) * 0.04;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${30 + Math.sin(frame / 90) * 8}%, ${glow}${Math.round(
            pulse * 255,
          )
            .toString(16)
            .padStart(2, "0")} 0%, transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${theme.colors.text}08 1px, transparent 1px), linear-gradient(90deg, ${theme.colors.text}08 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0px ${drift}px`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.65) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
