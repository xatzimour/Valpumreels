import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../brand/theme";

/**
 * Τίτλος που εμφανίζεται λέξη-λέξη (ανεβαίνει + ξεθολώνει).
 * Λέξεις μέσα σε *αστερίσκους* βάφονται με το χρώμα έμφασης.
 */
export const KineticText: React.FC<{
  text: string;
  fontSize?: number;
  delay?: number;
  stagger?: number;
  align?: "left" | "center";
  color?: string;
}> = ({
  text,
  fontSize = theme.type.headline,
  delay = 0,
  stagger = 4,
  align = "center",
  color = theme.colors.text,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  return (
    <div
      style={{
        fontFamily: theme.fontFamily,
        fontWeight: 800,
        fontSize,
        lineHeight: 1.08,
        letterSpacing: -1,
        color,
        textAlign: align,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: fontSize * 0.25,
      }}
    >
      {words.map((raw, i) => {
        const highlighted = raw.startsWith("*") && raw.endsWith("*");
        const word = raw.replace(/\*/g, "");
        const p = spring({
          frame: frame - delay - i * stagger,
          fps,
          config: { damping: 200 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`,
              filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
              color: highlighted ? theme.colors.accent : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
