import { interpolate, interpolateColors } from "remotion";
import { theme } from "../brand/theme";

/**
 * Μετρητής ταχύτητας (ημικύκλιο). value: 0–100.
 * Το χρώμα πάει από κόκκινο → πορτοκαλί → πράσινο.
 */
export const Gauge: React.FC<{
  value: number;
  size?: number;
  label?: string;
}> = ({ value, size = 560, label }) => {
  const stroke = size * 0.07;
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const half = Math.PI * r;
  const color = interpolateColors(
    value,
    [0, 50, 85, 100],
    [
      theme.colors.danger,
      "#F59E0B",
      theme.colors.success,
      theme.colors.success,
    ],
  );
  const angle = interpolate(value, [0, 100], [-90, 90]);
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  return (
    <div
      style={{
        width: size,
        height: size / 2 + 150,
        position: "relative",
        fontFamily: theme.fontFamily,
      }}
    >
      <svg
        width={size}
        height={size / 2 + stroke}
        style={{ overflow: "visible" }}
      >
        <path
          d={arc}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={arc}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * half} ${half * 2}`}
        />
        <g transform={`rotate(${angle} ${cx} ${cy})`}>
          <line
            x1={cx}
            y1={cy}
            x2={cx}
            y2={cy - r + stroke * 1.2}
            stroke={theme.colors.text}
            strokeWidth={8}
            strokeLinecap="round"
          />
        </g>
        <circle cx={cx} cy={cy} r={16} fill={theme.colors.text} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: size / 2 + 40,
          width: "100%",
          textAlign: "center",
          fontSize: 96,
          fontWeight: 800,
          color,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {Math.round(value)}
      </div>
      {label ? (
        <div
          style={{
            position: "absolute",
            top: size / 2 + 160,
            width: "100%",
            textAlign: "center",
            fontSize: 40,
            fontWeight: 600,
            color: theme.colors.textMuted,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};
