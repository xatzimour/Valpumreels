import { AbsoluteFill } from "remotion";
import { Logo } from "../../../brand/Logo";
import { theme } from "../../../brand/theme";
import { KineticText } from "../../../components/KineticText";

export const Hook: React.FC = () => (
  <AbsoluteFill
    style={{ justifyContent: "center", alignItems: "center", padding: theme.safe.x, gap: 40 }}
  >
    <div style={{ position: "absolute", top: theme.safe.top }}>
      <Logo height={240} />
    </div>
    <KineticText text="Χάνεις *πελάτες* κάθε μέρα." />
    <KineticText
      text="Και δεν το ξέρεις."
      delay={30}
      fontSize={theme.type.title}
      color={theme.colors.textMuted}
    />
  </AbsoluteFill>
);
