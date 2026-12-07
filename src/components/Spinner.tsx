import { useCurrentFrame } from "remotion";
import { theme } from "../brand/theme";

/** Κύκλος φόρτωσης που γυρίζει. */
export const Spinner: React.FC<{
  size?: number;
  color?: string;
  track?: string;
}> = ({
  size = 120,
  color = theme.colors.primary,
  track = "rgba(148,163,184,0.25)",
}) => {
  const frame = useCurrentFrame();
  const stroke = size * 0.09;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      style={{ transform: `rotate(${frame * 9}deg)` }}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={track}
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${c * 0.28} ${c}`}
      />
    </svg>
  );
};
