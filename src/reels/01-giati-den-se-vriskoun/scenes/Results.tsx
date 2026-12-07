import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { Sfx } from "../../../components/Sfx";
import { useWordFrame } from "../../../lib/ReelVideo";
import { SearchResults } from "./SearchResults";

export const COMPETITORS = [
  { name: "Studio Hair", rating: "4.8" },
  { name: "Bella Κομμωτήριο", rating: "4.6" },
  { name: "Hair Lab", rating: "4.5" },
];

export const Results: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const listAt = useWordFrame("τρεις", 8);
  const missingAt = useWordFrame("γειτονιάς", 45);
  const notAt = useWordFrame("δεν", 80);

  const ghost = spring({
    frame: frame - missingAt,
    fps,
    config: { damping: 200 },
  });
  const fadeOut = interpolate(frame, [notAt, notAt + 20], [1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: theme.stageOffset,
      }}
    >
      <SearchResults items={COMPETITORS} from={listAt - 6}>
        <div
          style={{
            opacity: ghost * fadeOut,
            transform: `translateY(${interpolate(ghost, [0, 1], [20, 0])}px)`,
            border: "3px dashed #94A3B8",
            borderRadius: 24,
            padding: "26px 24px",
            fontSize: 27,
            fontWeight: 600,
            color: "#64748B",
            textAlign: "center",
            fontFamily: theme.fontFamily,
          }}
        >
          Το κομμωτήριο της γειτονιάς
        </div>
      </SearchResults>
      {COMPETITORS.map((c, i) => (
        <Sfx key={c.name} name="tick" at={listAt - 6 + i * 7} />
      ))}
      <Sfx name="pop" at={missingAt} volume={0.6} />
    </AbsoluteFill>
  );
};
