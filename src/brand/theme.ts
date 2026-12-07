import { loadFont } from "@remotion/google-fonts/Manrope";

// Η Manrope υποστηρίζει ελληνικούς χαρακτήρες.
const { fontFamily } = loadFont("normal", {
  weights: ["400", "600", "800"],
  subsets: ["latin", "greek"],
});

// TODO: Ενημέρωση χρωμάτων όταν έρθει το λογότυπο της Valpum.
export const theme = {
  fontFamily,
  colors: {
    bg: "#0B0F1A", // σκούρο φόντο "ντοκιμαντέρ"
    bgSoft: "#141A2B",
    primary: "#3B82F6", // κύριο χρώμα brand (placeholder)
    accent: "#F59E0B", // χρώμα έμφασης (placeholder)
    text: "#F8FAFC",
    textMuted: "#94A3B8",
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
  type: {
    headline: 96,
    title: 72,
    body: 48,
    caption: 56,
  },
} as const;
