import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../../../brand/theme";
import { KineticText } from "../../../components/KineticText";
import { Sfx } from "../../../components/Sfx";

/** «Φτάνει μια σελίδα στο Facebook...;» — μια σελίδα-προφίλ με ερωτηματικό. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = spring({ frame: frame - 30, fps, config: { damping: 14 } });
  const q = spring({ frame: frame - 55, fps, config: { damping: 10 } });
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
        text="Φτάνει μια σελίδα στο *Facebook* για να σε βρίσκουν οι πελάτες;"
        fontSize={80}
        stagger={3}
      />
      <div
        style={{
          position: "relative",
          width: 420,
          height: 300,
          borderRadius: 32,
          background: theme.colors.bgSoft,
          border: `2px solid ${theme.colors.primary}55`,
          opacity: Math.min(1, card),
          transform: `scale(${interpolate(Math.min(1, card), [0, 1], [0.8, 1])})`,
          padding: 36,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
          <div
            style={{
              width: 90,
              height: 90,
              borderRadius: 45,
              background: theme.colors.primary,
            }}
          />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              style={{
                width: 200,
                height: 24,
                borderRadius: 12,
                background: `${theme.colors.text}55`,
              }}
            />
            <div
              style={{
                width: 130,
                height: 18,
                borderRadius: 9,
                background: `${theme.colors.text}25`,
              }}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 100,
                borderRadius: 14,
                background: `${theme.colors.text}18`,
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            right: -40,
            top: -40,
            width: 110,
            height: 110,
            borderRadius: 55,
            background: theme.colors.primary,
            color: theme.colors.onPrimary,
            fontFamily: theme.fontFamily,
            fontWeight: 800,
            fontSize: 72,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${Math.max(0, q)})`,
          }}
        >
          ?
        </div>
      </div>
      <Sfx name="shimmer" at={2} volume={0.6} />
      <Sfx name="rise" at={26} volume={0.6} />
      <Sfx name="pop" at={55} />
    </AbsoluteFill>
  );
};
