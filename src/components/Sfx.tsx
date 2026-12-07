import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";

/**
 * Ηχητικά εφέ από το public/sfx/ (φτιάχνονται με: python3 scripts/make-sfx.py).
 * Οι εντάσεις είναι χαμηλές ώστε η φωνή να μένει πάντα μπροστά.
 */
export const SFX = {
  whoosh: 0.35,
  rise: 0.3,
  pop: 0.32,
  tick: 0.3,
  key1: 0.4,
  key2: 0.4,
  key3: 0.4,
  click: 0.45,
  success: 0.3,
  ding: 0.25,
  shimmer: 0.28,
  scan: 0.22,
} as const;

export type SfxName = keyof typeof SFX;

/** Γενική ένταση όλων των εφέ (1 = όπως ορίζονται πάνω). */
export const SFX_MASTER = 1;

/** Παίζει ένα εφέ στο frame `at` (μέσα στη σκηνή/sequence όπου βρίσκεται). */
export const Sfx: React.FC<{ name: SfxName; at?: number; volume?: number }> = ({
  name,
  at = 0,
  volume = 1,
}) => (
  <Sequence
    from={Math.max(0, Math.round(at))}
    layout="none"
    name={`sfx:${name}`}
  >
    <Audio
      src={staticFile(`sfx/${name}.wav`)}
      volume={SFX[name] * volume * SFX_MASTER}
    />
  </Sequence>
);

/** Ήχοι πληκτρολόγησης: ένα «κλικ» για κάθε χαρακτήρα που γράφεται. */
export const TypingSfx: React.FC<{
  from: number;
  to: number;
  chars: number;
}> = ({ from, to, chars }) => {
  const keys = ["key1", "key2", "key3"] as const;
  return (
    <>
      {Array.from({ length: chars }).map((_, i) => {
        // τα κενά δεν ακούγονται τόσο: παραλείπουμε κάθε 5ο για φυσικό ρυθμό
        if (i % 5 === 4) return null;
        const at = from + ((to - from) * i) / chars;
        return <Sfx key={i} name={keys[(i * 7) % 3]} at={at} />;
      })}
    </>
  );
};
