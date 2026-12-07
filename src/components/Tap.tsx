import { interpolate, useCurrentFrame } from "remotion";
import { Sfx } from "./Sfx";

/** «Πάτημα» δαχτύλου σε οθόνη αφής: κύκλος που σβήνει + ήχος. */
export const Tap: React.FC<{
  x: number;
  y: number;
  at: number;
  sound?: boolean;
}> = ({ x, y, at, sound = true }) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  const visible = d >= -6 && d < 18;
  const press = interpolate(d, [-6, 0, 4], [0, 1, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ripple = interpolate(d, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <>
      {sound ? <Sfx name="click" at={at} volume={0.7} /> : null}
      {visible ? (
        <>
          <div
            style={{
              position: "absolute",
              left: x - 40,
              top: y - 40,
              width: 80,
              height: 80,
              borderRadius: 40,
              background: "rgba(15,23,42,0.28)",
              transform: `scale(${press})`,
              opacity:
                d < 6
                  ? 1
                  : interpolate(d, [6, 14], [1, 0], {
                      extrapolateRight: "clamp",
                    }),
            }}
          />
          <div
            style={{
              position: "absolute",
              left: x - 70,
              top: y - 70,
              width: 140,
              height: 140,
              borderRadius: 70,
              border: "4px solid rgba(15,23,42,0.35)",
              transform: `scale(${0.4 + ripple * 0.8})`,
              opacity: d >= 0 ? 1 - ripple : 0,
            }}
          />
        </>
      ) : null}
    </>
  );
};
