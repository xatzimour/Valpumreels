import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";

export type ResultItem = { name: string; rating: string; highlight?: boolean };

/** Λίστα αποτελεσμάτων αναζήτησης μέσα σε κινητό. */
export const SearchResults: React.FC<{
  items: ResultItem[];
  /** frame όπου αρχίζουν να εμφανίζονται */
  from?: number;
  children?: React.ReactNode;
}> = ({ items, from = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <PhoneMockup>
      <div
        style={{
          padding: "110px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 22,
          fontFamily: theme.fontFamily,
        }}
      >
        <div style={{ fontSize: 22, color: "#64748B", marginBottom: 4 }}>
          🔍 κομμωτήριο κοντά μου
        </div>
        {items.map((r, i) => {
          const p = spring({
            frame: frame - from - i * 7,
            fps,
            config: { damping: 200 },
          });
          return (
            <div
              key={r.name}
              style={{
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [80, 0])}px)`,
                background: r.highlight ? theme.colors.bg : "#F1F5F9",
                border: r.highlight
                  ? `3px solid ${theme.colors.primary}`
                  : "3px solid transparent",
                boxShadow: r.highlight
                  ? `0 0 40px ${theme.colors.primary}88`
                  : "none",
                borderRadius: 24,
                padding: "26px 24px",
                display: "flex",
                justifyContent: "space-between",
                fontSize: 27,
                fontWeight: 600,
                color: r.highlight ? theme.colors.primary : "#0F172A",
              }}
            >
              <span>{r.name}</span>
              <span
                style={{ color: r.highlight ? theme.colors.accent : "#F59E0B" }}
              >
                ★ {r.rating}
              </span>
            </div>
          );
        })}
        {children}
      </div>
    </PhoneMockup>
  );
};
