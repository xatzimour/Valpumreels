/**
 * Χωρίζει την ενιαία ηχογράφηση σε σκηνές (χωρίς να κόβει το αρχείο).
 *
 *   1. Ανεβάζεις public/voices/<reel>/full.mp3 (όλο το κείμενο σε μία παραγωγή ElevenLabs)
 *   2. npm run split -- <reel>
 *
 * Βρίσκει όλες τις φυσικές παύσεις της φωνής και, για κάθε αλλαγή σκηνής, διαλέγει
 * την παύση που ταιριάζει καλύτερα με το σημείο όπου «πρέπει» να τελειώνει η σκηνή
 * (με βάση το μήκος του κειμένου). Γράφει public/voices/<reel>/timings.json.
 *
 * Επιλογές:
 *   --cuts=3.2,7.9,...  χειροκίνητα σημεία αλλαγής σκηνής (δευτ.)
 *   --noise=-38         όριο σιωπής σε dB
 *   --wave=<αρχείο.png> εικόνα κυματομορφής με τα σημεία κοπής (για έλεγχο)
 */
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stripTags } from "../src/lib/text.ts";
import type { ReelScript } from "../src/lib/types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const reelId = process.argv[2];
const arg = (name: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

if (!reelId || reelId.startsWith("--")) {
  console.error("Χρήση: npm run split -- <reel-id>");
  process.exit(1);
}

const { script } = (await import(
  pathToFileURL(path.join(ROOT, "src/reels", reelId, "script.ts")).href
)) as { script: ReelScript };

const dir = path.join(ROOT, "public/voices", reelId);
const full = path.join(dir, "full.mp3");
if (!existsSync(full)) {
  console.error(`Δεν βρέθηκε public/voices/${reelId}/full.mp3`);
  process.exit(1);
}

// Το ffmpeg που έρχεται με το Remotion.
const ffmpeg = (args: string[]) => {
  const r = spawnSync("npx", ["remotion", "ffmpeg", "-hide_banner", ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed");
  return r.stderr;
};

const probe = ffmpeg(["-i", full, "-f", "null", "-"]);
const [h, m, s] = /Duration: (\d+):(\d+):([\d.]+)/.exec(probe)!.slice(1).map(Number);
const total = h * 3600 + m * 60 + s;
const n = script.scenes.length;

type Silence = { start: number; end: number };
const detect = (noise: string, d: number): Silence[] => {
  const out = ffmpeg(["-i", full, "-af", `silencedetect=noise=${noise}dB:d=${d}`, "-f", "null", "-"]);
  const st = [...out.matchAll(/silence_start: (-?[\d.]+)/g)].map((x) => Math.max(0, Number(x[1])));
  const en = [...out.matchAll(/silence_end: ([\d.]+)/g)].map((x) => Number(x[1]));
  return st.map((a, i) => ({ start: a, end: en[i] ?? total }));
};

const noise = arg("noise") ?? "-38";
const silences = detect(noise, 0.12);
const head = silences.find((x) => x.start <= 0.05);
const tail = silences.find((x) => x.end >= total - 0.05);
const voiceStart = head ? head.end : 0;
const voiceEnd = tail ? tail.start : total;
const pauses = silences.filter((x) => x !== head && x !== tail);

let cuts: number[];
const manual = arg("cuts");
if (manual) {
  cuts = manual.split(",").map(Number);
} else {
  if (pauses.length < n - 1) {
    console.error(`Βρέθηκαν ${pauses.length} παύσεις, χρειάζονται ${n - 1}. Δοκίμασε --noise=-32 ή --cuts=...`);
    process.exit(1);
  }
  // Αναμενόμενα όρια σκηνών, αναλογικά με το κείμενο.
  const weight = (t: string) => {
    const w = stripTags(t);
    return w.length + (w.match(/[.,;:!?…]/g)?.length ?? 0) * 6;
  };
  const weights = script.scenes.map((x) => weight(x.narration));
  const sum = weights.reduce((a, b) => a + b, 0);
  const span = voiceEnd - voiceStart;
  let acc = 0;
  const expected = weights.slice(0, -1).map((w) => {
    acc += w;
    return voiceStart + (acc / sum) * span;
  });

  // Δυναμικός προγραμματισμός: διάλεξε n-1 παύσεις με σειρά, ελαχιστοποιώντας
  // την απόσταση από τα αναμενόμενα σημεία, με προτίμηση στις μεγαλύτερες παύσεις.
  const P = pauses.length;
  const K = n - 1;
  const cost = (k: number, p: number) => {
    const mid = (pauses[p].start + pauses[p].end) / 2;
    const len = pauses[p].end - pauses[p].start;
    return Math.abs(mid - expected[k]) / span * 10 - Math.min(len, 1) * 3;
  };
  const dp: number[][] = Array.from({ length: K }, () => Array(P).fill(Infinity));
  const from: number[][] = Array.from({ length: K }, () => Array(P).fill(-1));
  for (let p = 0; p < P; p++) dp[0][p] = cost(0, p);
  for (let k = 1; k < K; k++) {
    for (let p = k; p < P; p++) {
      for (let q = k - 1; q < p; q++) {
        const v = dp[k - 1][q] + cost(k, p);
        if (v < dp[k][p]) {
          dp[k][p] = v;
          from[k][p] = q;
        }
      }
    }
  }
  let best = -1;
  for (let p = 0; p < P; p++) if (best < 0 || dp[K - 1][p] < dp[K - 1][best]) best = p;
  const chosen: number[] = [];
  for (let k = K - 1, p = best; k >= 0; p = from[k][p], k--) chosen.unshift(p);
  // Κόψε λίγο πριν ξεκινήσει η επόμενη φράση: η νέα σκηνή εμφανίζεται μαζί με τη φωνή.
  cuts = chosen.map((p) => Math.max(pauses[p].start, pauses[p].end - 0.15));
}

if (cuts.length !== n - 1) {
  console.error(`Χρειάζονται ${n - 1} σημεία, βρέθηκαν ${cuts.length}.`);
  process.exit(1);
}

const bounds = [0, ...cuts, total];
const timings = {
  duration: Number(total.toFixed(3)),
  voiceStart: Number(voiceStart.toFixed(3)),
  voiceEnd: Number(voiceEnd.toFixed(3)),
  scenes: script.scenes.map((sc, i) => ({
    id: sc.id,
    start: Number(bounds[i].toFixed(3)),
    end: Number(bounds[i + 1].toFixed(3)),
  })),
};
writeFileSync(path.join(dir, "timings.json"), JSON.stringify(timings, null, 2) + "\n");

console.log(`Φωνή: ${total.toFixed(2)}s, ${pauses.length} παύσεις\n`);
timings.scenes.forEach((t, i) => {
  const txt = stripTags(script.scenes[i].narration).slice(0, 45);
  console.log(`${t.id.padEnd(16)} ${t.start.toFixed(2).padStart(6)} → ${t.end.toFixed(2).padStart(6)}  «${txt}…»`);
});
console.log(`\n✓ public/voices/${reelId}/timings.json`);

const wave = arg("wave");
if (wave) {
  const W = 2400;
  const lines = cuts
    .map((c) => `drawbox=x=${Math.round((c / total) * W)}:y=0:w=3:h=300:color=red@1:t=fill`)
    .join(",");
  // Χρειάζεται το ffmpeg του συστήματος (του Remotion δεν έχει showwavespic).
  const r = spawnSync("ffmpeg", [
    "-loglevel", "error", "-y", "-i", full, "-filter_complex",
    `showwavespic=s=${W}x300:colors=white,${lines}`,
    "-frames:v", "1", wave,
  ]);
  console.log(r.status === 0 ? `✓ κυματομορφή: ${wave}` : "⚠ δεν βρέθηκε ffmpeg συστήματος για την κυματομορφή");
}
