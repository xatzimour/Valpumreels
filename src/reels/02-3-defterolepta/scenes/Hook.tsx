import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { KineticText } from "../../../components/KineticText";
import { Sfx } from "../../../components/Sfx";
import { Spinner } from "../../../components/Spinner";

/** «Πόσα δευτερόλεπτα περιμένεις...;» — ένας κύκλος φόρτωσης κι ένα χρονόμετρο που τρέχει. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const seconds = Math.floor(frame / fps);
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: theme.safe.x,
        gap: 90,
      }}
    >
      <KineticText
        text="Πόσα *δευτερόλεπτα* περιμένεις, πριν κλείσεις μια σελίδα που δεν ανοίγει;"
        fontSize={80}
        stagger={3}
      />
      <div
        style={{
          position: "relative",
          width: 300,
          height: 300,
          opacity: p,
          transform: `scale(${0.8 + 0.2 * p})`,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div style={{ position: "absolute" }}>
          <Spinner size={300} />
        </div>
        <div
          style={{
            fontFamily: theme.fontFamily,
            fontWeight: 800,
            fontSize: 110,
            color: theme.colors.text,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {seconds}″
        </div>
      </div>
      {[1, 2, 3, 4].map((s) => (
        <Sfx key={s} name="tick" at={s * fps} volume={0.8} />
      ))}
      <Sfx name="rise" at={0} volume={0.6} />
    </AbsoluteFill>
  );
};
