import { AbsoluteFill, Still } from "remotion";
import { Logo } from "../brand/Logo";
import { theme } from "../brand/theme";
import type { ReelScript } from "../lib/types";
import { LineIcon } from "./LineIcon";

/**
 * Εξώφυλλο reel (1080×1920), μινιμαλ.
 * Το σημαντικό περιεχόμενο μένει στο κεντρικό 1080×1440, ώστε να φαίνεται
 * σωστά και στο πλέγμα του προφίλ (Instagram 3:4).
 */
export const Thumbnail: React.FC<{ script: ReelScript }> = ({ script }) => {
  const cover = script.cover!;
  const num = script.id.slice(0, 2);
  const words = cover.title.split(" ");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.bg,
        fontFamily: theme.fontFamily,
        alignItems: "center",
      }}
    >
      {/* απαλή λάμψη + βινιέτα */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, ${theme.colors.glow}55 0%, transparent 55%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      <div style={{ position: "absolute", top: 300 }}>
        <Logo height={150} />
      </div>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 110px",
          paddingTop: 60,
        }}
      >
        <div
          style={{
            width: 210,
            height: 210,
            borderRadius: 105,
            border: `2px solid ${theme.colors.primary}55`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 64,
          }}
        >
          <LineIcon name={cover.icon} size={104} color={theme.colors.primary} />
        </div>

        <div
          style={{
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: 6,
            color: theme.colors.primary,
            marginBottom: 34,
          }}
        >
          {num} · {cover.kicker}
        </div>

        <div
          style={{
            fontSize: 104,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: -2,
            color: theme.colors.text,
            textAlign: "center",
          }}
        >
          {words.map((w, i) => {
            const accent = w.startsWith("*");
            return (
              <span
                key={i}
                style={{ color: accent ? theme.colors.primary : undefined }}
              >
                {w.replace(/\*/g, "")}
                {i < words.length - 1 ? " " : ""}
              </span>
            );
          })}
        </div>

        <div
          style={{
            width: 120,
            height: 4,
            borderRadius: 2,
            background: theme.colors.primary,
            marginTop: 60,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** <Still> για το εξώφυλλο ενός reel. id: thumb-<reel-id> */
export const makeThumbnail = (script: ReelScript) => {
  const Comp: React.FC = () => <Thumbnail script={script} />;
  const ThumbnailStill: React.FC = () => (
    <Still
      id={`thumb-${script.id}`}
      component={Comp}
      width={theme.video.width}
      height={theme.video.height}
    />
  );
  return ThumbnailStill;
};
