import { Img, staticFile } from "remotion";
import { theme } from "./theme";

// Όταν προστεθεί το public/brand/logo.svg (ή .png), άλλαξε το LOGO_FILE.
// Μέχρι τότε εμφανίζεται κειμενικό placeholder.
const LOGO_FILE: string | null = null; // π.χ. "brand/logo.svg"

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
