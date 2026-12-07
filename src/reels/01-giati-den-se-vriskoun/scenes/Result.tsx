import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { useWordFrame } from "../../../lib/ReelVideo";
import { COMPETITORS } from "./Results";
import { SearchResults } from "./SearchResults";

/** Ξανά η ίδια αναζήτηση — αυτή τη φορά η επιχείρησή σου είναι πρώτη. */
export const Result: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const youAt = useWordFrame("εσένα", 40);
  const zoom = spring({ frame: frame - youAt, fps, config: { damping: 200 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: theme.stageOffset,
      }}
    >
      <div style={{ transform: `scale(${1 + zoom * 0.08})` }}>
        <SearchResults
          from={Math.max(0, youAt - 30)}
          items={[
            { name: "Το κομμωτήριό σου", rating: "4.9", highlight: true },
            ...COMPETITORS.slice(0, 2),
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};
