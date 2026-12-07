import { loadFont } from "@remotion/google-fonts/Manrope";

// Η Manrope υποστηρίζει ελληνικούς χαρακτήρες.
const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "800"],
  subsets: ["latin", "greek"],
});

// Χρώματα Valpum: χρυσό λογοτύπου + σκούρο μωβ.
export const theme = {
  fontFamily,
  colors: {
    bg: "#1A0D2B", // σκούρο μωβ (κύριο φόντο)
    bgSoft: "#2A1645", // μωβ για κάρτες/επίπεδα
    glow: "#6A3FA0", // φωτεινό μωβ για λάμψεις στο φόντο
    primary: "#D5AB71", // χρυσό του λογοτύπου
    accent: "#F2D29B", // ανοιχτό χρυσό για τονισμό λέξεων
    onPrimary: "#1A0D2B", // κείμενο πάνω σε χρυσό
    text: "#FBF7F0",
    textMuted: "#B9A9CC",
    danger: "#EF4444",
    success: "#22C55E",
  },
  // Κάθετο reel 9:16
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  // Ασφαλής περιοχή: το Instagram/TikTok καλύπτει πάνω/κάτω με UI.
  safe: {
    x: 80,
    top: 220,
    bottom: 380,
  },
  /** Πόσο ψηλότερα κεντράρονται κινητά/browsers, ώστε να μένει χώρος για υπότιτλους. */
  stageOffset: 300,
  type: {
    headline: 96,
    title: 72,
    body: 48,
    caption: 56,
  },
} as const;
