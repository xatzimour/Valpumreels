import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Sfx } from "./Sfx";

type Point = { x: number; y: number; at: number; click?: boolean };

/**
 * Δείκτης ποντικιού που κινείται ανάμεσα σε σημεία (σε frames)
 * και κάνει "κλικ" όπου click=true. Χρήσιμο για αναπαράσταση χρήστη.
 */
export const Cursor: React.FC<{ path: Point[] }> = ({ path }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let x = path[0].x;
  let y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const p = spring({
      frame: frame - a.at,
      fps,
      durationInFrames: Math.max(1, b.at - a.at),
      config: { damping: 200 },
    });
    x = interpolate(p, [0, 1], [x, b.x]);
    y = interpolate(p, [0, 1], [y, b.y]);
  }

  const clickScale = path
    .filter((p) => p.click)
    .reduce((s, p) => {
      const d = frame - p.at;
      return d >= 0 && d < 8 ? interpolate(d, [0, 3, 8], [1, 0.8, 1]) : s;
    }, 1);

  return (
    <>
      {path
        .filter((p) => p.click)
        .map((p) => (
          <Sfx key={p.at} name="click" at={p.at} />
        ))}
      <svg
        width={56}
        height={56}
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `scale(${clickScale})`,
          transformOrigin: "top left",
          filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.5))",
        }}
      >
        <path
          d="M4 2 L4 19 L8.5 14.5 L11.5 21 L14 20 L11 13.5 L17 13.5 Z"
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
};
