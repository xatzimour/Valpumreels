import type { IconName } from "../components/LineIcon";

// Κοινοί τύποι, χωρίς εξαρτήσεις από Remotion,
// ώστε να τους χρησιμοποιεί και το scripts/generate-voiceover.ts.

export type ScriptScene = {
  /** Μοναδικό id της σκηνής, π.χ. "01-hook". Γίνεται και όνομα αρχείου ήχου. */
  id: string;
  /**
   * Το κείμενο που θα πει ο αφηγητής (ElevenLabs).
   * Μπορεί να περιέχει audio tags του Eleven v3 σε αγκύλες, π.χ. [serious], [pause].
   * Οι αγγλικοί όροι γράφονται στα αγγλικά (site, SEO, domain), όχι φωνητικά.
   */
  narration: string;
  /** Σημειώσεις για το τι δείχνουμε (για εμάς, δεν εκφωνείται). */
  visual?: string;
};

export type ReelScript = {
  /** Το id του reel = όνομα φακέλου και id της Composition. */
  id: string;
  title: string;
  /** Η ιδέα / τι μαθαίνει ο θεατής, σε μία πρόταση. */
  idea?: string;
  /** Εξώφυλλο: μικρή ετικέτα, τίτλος (*λέξη* = χρυσό), εικονίδιο. */
  cover?: { kicker: string; title: string; icon: IconName };
  /** Κείμενα ανάρτησης ανά πλατφόρμα. */
  social?: {
    instagram: string;
    tiktok: string;
    facebook: string;
    youtubeTitle: string;
    youtube: string;
    linkedin: string;
  };
  hashtags?: string[];
  scenes: ScriptScene[];
};

/** Συμβατό με τον τύπο Caption του @remotion/captions. */
export type WordCaption = {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
};
