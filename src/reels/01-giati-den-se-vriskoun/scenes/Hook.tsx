import { AbsoluteFill } from "remotion";
import { Logo } from "../../../brand/Logo";
import { theme } from "../../../brand/theme";
import { KineticText } from "../../../components/KineticText";
import { useWordFrame } from "../../../lib/ReelVideo";

export const Hook: React.FC = () => {
  const second = useWordFrame("ενώ", 45);
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: theme.safe.x,
        gap: 50,
      }}
    >
      <div style={{ position: "absolute", top: theme.safe.top }}>
        <Logo height={220} />
      </div>
      <KineticText
        text="Γιατί κάποιες επιχειρήσεις τις βρίσκεις *αμέσως*"
        fontSize={84}
        stagger={3}
      />
      <KineticText
        text="κι άλλες μένουν *αόρατες;*"
        delay={second}
        fontSize={84}
        stagger={4}
        color={theme.colors.textMuted}
      />
    </AbsoluteFill>
  );
};
