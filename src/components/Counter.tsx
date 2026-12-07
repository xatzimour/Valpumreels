import { interpolate, Easing, useCurrentFrame } from "remotion";
import { theme } from "../brand/theme";

/** Αριθμός που μετράει προς τα πάνω (π.χ. "75%" των χρηστών...). */
export const Counter: React.FC<{
  to: number;
  from?: number;
  suffix?: string;
  prefix?: string;
  delay?: number;
  duration?: number;
  fontSize?: number;
  color?: string;
}> = ({
  to,
  from = 0,
  suffix = "",
  prefix = "",
  delay = 0,
  duration = 40,
  fontSize = 220,
  color = theme.colors.accent,
}) => {
  const frame = useCurrentFrame();
  const value = interpolate(frame, [delay, delay + duration], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        fontFamily: theme.fontFamily,
        fontWeight: 800,
        fontSize,
        color,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: -4,
      }}
    >
      {prefix}
      {Math.round(value).toLocaleString("el-GR")}
      {suffix}
    </div>
  );
};
