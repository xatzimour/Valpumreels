import { createTikTokStyleCaptions } from "@remotion/captions";
import { useMemo } from "react";
import {
  AbsoluteFill,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { theme } from "../brand/theme";
import type { WordCaption } from "../lib/types";

/** Οι υπότιτλοι προηγούνται ελάχιστα της φωνής: το μάτι το αντιλαμβάνεται ως «ακριβώς πάνω». */
const LEAD_MS = 80;

/**
 * Υπότιτλοι τύπου TikTok: σελίδες λίγων λέξεων,
 * η λέξη που ακούγεται τώρα τονίζεται με το χρώμα έμφασης.
 */
export const Captions: React.FC<{
  captions: WordCaption[];
  /** πόσα ms "χωράει" μία σελίδα υποτίτλων */
  combineWithinMs?: number;
  bottom?: number;
}> = ({ captions, combineWithinMs = 900, bottom = theme.safe.bottom }) => {
  const { fps } = useVideoConfig();
  const { pages } = useMemo(
    () =>
      createTikTokStyleCaptions({
        captions,
        combineTokensWithinMilliseconds: combineWithinMs,
      }),
    [captions, combineWithinMs],
  );

  return (
    <AbsoluteFill>
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const from = Math.max(
          0,
          Math.floor(((page.startMs - LEAD_MS) / 1000) * fps),
        );
        const until = next
          ? Math.floor(((next.startMs - LEAD_MS) / 1000) * fps)
          : Math.ceil(((page.startMs + page.durationMs) / 1000) * fps);
        if (until <= from) return null;
        return (
          <Sequence
            key={i}
            from={from}
            durationInFrames={until - from}
            layout="none"
          >
            <CaptionPage page={page} bottom={bottom} startFrame={from} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const CaptionPage: React.FC<{
  page: ReturnType<typeof createTikTokStyleCaptions>["pages"][number];
  bottom: number;
  startFrame: number;
}> = ({ page, bottom, startFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  // χρόνος της φωνής τώρα (+ το μικρό προβάδισμα)
  const nowMs = ((startFrame + frame) / fps) * 1000 + LEAD_MS;

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: bottom,
        paddingLeft: theme.safe.x,
        paddingRight: theme.safe.x,
      }}
    >
      <div
        style={{
          fontFamily: theme.fontFamily,
          fontWeight: 800,
          fontSize: theme.type.caption,
          lineHeight: 1.2,
          textAlign: "center",
          color: theme.colors.text,
          textShadow: "0 6px 24px rgba(0,0,0,0.8)",
          transform: `scale(${0.85 + pop * 0.15})`,
          whiteSpace: "pre-wrap",
        }}
      >
        {page.tokens.map((t) => {
          const active = nowMs >= t.fromMs && nowMs < t.toMs;
          return (
            <span
              key={t.fromMs}
              style={{
                color: active ? theme.colors.accent : theme.colors.text,
              }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
