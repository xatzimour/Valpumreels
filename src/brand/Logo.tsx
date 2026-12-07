import { Img, staticFile } from "remotion";
import { theme } from "./theme";

// Το λογότυπο (χρυσό, διάφανο φόντο). Πρωτότυπο: brand/valpum-logo-original.svg
const LOGO_FILE: string | null = "brand/logo.svg";

export const Logo: React.FC<{ height?: number }> = ({ height = 120 }) => {
  if (LOGO_FILE) {
    return <Img src={staticFile(LOGO_FILE)} style={{ height }} />;
  }

  return (
    <div
      style={{
        fontFamily: theme.fontFamily,
        fontWeight: 800,
        fontSize: height * 0.6,
        color: theme.colors.text,
        letterSpacing: -1,
      }}
    >
      valpum<span style={{ color: theme.colors.primary }}>.</span>
    </div>
  );
};
