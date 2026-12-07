import { AbsoluteFill } from "remotion";
import { theme } from "../../../brand/theme";
import { PhoneMockup } from "../../../components/PhoneMockup";
import { Sfx } from "../../../components/Sfx";
import { Tap } from "../../../components/Tap";
import { useWordFrame } from "../../../lib/ReelVideo";
import {
  BACK,
  LoadingScreen,
  MenuScreen,
  RESULT_Y,
  ResultsScreen,
} from "./phone";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

/** Πατάει «πίσω», ανοίγει το επόμενο αποτέλεσμα, και αυτό φορτώνει αμέσως. */
export const ProblemLeave: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const backAt = useWordFrame("πίσω", 97);
  const openAt = useWordFrame("ανοίγει", 115);
  const fastAt = useWordFrame("αμέσως", 226);
  const loaded = openAt + 20;
  // η προηγούμενη σκηνή έδειχνε ήδη ~5,6″ φόρτωσης όταν τελείωσε
  const badge = spring({ frame: frame - fastAt, fps, config: { damping: 12 } });

  let screen: React.ReactNode;
  if (frame < backAt + 4)
    screen = <LoadingScreen startFrame={0} offsetSeconds={5.6} />;
  else if (frame < openAt + 6)
    screen = <ResultsScreen highlight={frame >= openAt ? 1 : undefined} />;
  else screen = <MenuScreen appear={openAt + 12} />;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: theme.stageOffset,
      }}
    >
      <PhoneMockup>
        {screen}
        <Tap x={BACK.x} y={BACK.y} at={backAt} />
        <Tap x={240} y={RESULT_Y[1]} at={openAt} />
      </PhoneMockup>
      <div
        style={{
          position: "absolute",
          top: 1180,
          right: 170,
          opacity: Math.min(1, badge),
          transform: `scale(${interpolate(badge, [0, 1], [0.6, 1])})`,
          background: theme.colors.success,
          color: "#FFFFFF",
          fontFamily: theme.fontFamily,
          fontWeight: 800,
          fontSize: 48,
          padding: "16px 30px",
          borderRadius: 999,
          boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
        }}
      >
        ✓ 0,8″
      </div>
      <Sfx name="whoosh" at={backAt + 2} volume={0.5} />
      <Sfx name="pop" at={loaded - 6} volume={0.6} />
      <Sfx name="success" at={fastAt} />
    </AbsoluteFill>
  );
};
