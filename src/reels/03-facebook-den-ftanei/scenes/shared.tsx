import { theme } from "../../../brand/theme";

export const SHOP = "Ανθοπωλείο Μυρτώ";
export const DOMAIN = "anthopoleio-myrto.gr";

/** Ουδέτερο «σήμα» πλατφόρμας (χωρίς λογότυπα τρίτων). */
export const PlatformChip: React.FC<{
  label: string;
  color: string;
  style?: React.CSSProperties;
}> = ({ label, color, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 14,
      padding: "14px 26px",
      borderRadius: 999,
      background: theme.colors.bgSoft,
      border: `2px solid ${color}`,
      fontFamily: theme.fontFamily,
      fontSize: 38,
      fontWeight: 800,
      color: theme.colors.text,
      ...style,
    }}
  >
    <span
      style={{ width: 18, height: 18, borderRadius: 9, background: color }}
    />
    {label}
  </div>
);

export const FB = "#4F7BE8";
export const IG = "#D9548F";
