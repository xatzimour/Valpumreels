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

// ——— Χρονισμός λέξεων: κάθε φράση (ως το κόμμα/τελεία) «δένεται» σε πραγματική παύση ———

type Word = { text: string; startMs: number; endMs: number };

const wordsForScene = (text: string, segStart: number, segEnd: number): Word[] => {
  const words = stripTags(text).split(/\s+/).filter(Boolean);
  // όρια φράσεων: μετά από λέξη με στίξη
  const phraseEnds = words
    .map((w, i) => (/[,.;:!?…»]$/.test(w) && i < words.length - 1 ? i : -1))
    .filter((i) => i >= 0);
  const wWeight = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, "").length + 1;
  const totalW = words.reduce((s, w) => s + wWeight(w), 0);

  const inside = silences.filter((x) => x.start > segStart && x.end < segEnd);
  const first = silences.find((x) => x.start <= segStart + 0.02 && x.end > segStart);
  const last = silences.find((x) => x.end >= segEnd - 0.02 && x.start < segEnd);
  const speechStart = first ? first.end : segStart;
  const speechEnd = last ? last.start : segEnd;
  const span = speechEnd - speechStart;

  // αναμενόμενη θέση κάθε ορίου φράσης (αναλογικά με τα γράμματα)
  const expectedAt = (wordIdx: number) => {
    const before = words.slice(0, wordIdx + 1).reduce((s, w) => s + wWeight(w), 0);
    return speechStart + (before / totalW) * span;
  };

  // Ευθυγράμμιση ορίων φράσεων με παύσεις. Επιτρέπεται να μείνει κόμμα χωρίς παύση
  // (ο αφηγητής δεν σταμάτησε) ή παύση χωρίς κόμμα (ανάσα/έμφαση).
  const mid = (p: Silence) => (p.start + p.end) / 2;
  const SKIP_PHRASE = 0.6;
  const skipPause = (p: Silence) => 0.15 + (p.end - p.start) * 2;
  const A = phraseEnds.length;
  const B = inside.length;
  const D = Array.from({ length: A + 1 }, () => Array(B + 1).fill(Infinity));
  const move = Array.from({ length: A + 1 }, () => Array(B + 1).fill(""));
  D[0][0] = 0;
  for (let a = 0; a <= A; a++)
    for (let b = 0; b <= B; b++) {
      if (a > 0 && D[a - 1][b] + SKIP_PHRASE < D[a][b]) {
        D[a][b] = D[a - 1][b] + SKIP_PHRASE;
        move[a][b] = "a";
      }
      if (b > 0 && D[a][b - 1] + skipPause(inside[b - 1]) < D[a][b]) {
        D[a][b] = D[a][b - 1] + skipPause(inside[b - 1]);
        move[a][b] = "b";
      }
      if (a > 0 && b > 0) {
        const c = D[a - 1][b - 1] + Math.abs(mid(inside[b - 1]) - expectedAt(phraseEnds[a - 1]));
        if (c < D[a][b]) {
          D[a][b] = c;
          move[a][b] = "m";
        }
      }
    }
  const anchors: Array<{ word: number; pause: Silence }> = [];
  for (let a = A, b = B; a > 0 || b > 0; ) {
    const mv = move[a][b];
    if (mv === "m") {
      anchors.unshift({ word: phraseEnds[a - 1], pause: inside[b - 1] });
      a--;
      b--;
    } else if (mv === "a") a--;
    else b--;
  }

  // κομμάτια ομιλίας ανάμεσα στις παύσεις-άγκυρες
  const groups: Array<{ from: number; to: number; t0: number; t1: number }> = [];
  let wFrom = 0;
  let tFrom = speechStart;
  for (const a of anchors) {
    groups.push({ from: wFrom, to: a.word, t0: tFrom, t1: a.pause.start });
    wFrom = a.word + 1;
    tFrom = a.pause.end;
  }
  groups.push({ from: wFrom, to: words.length - 1, t0: tFrom, t1: speechEnd });

  const out: Word[] = [];
  for (const g of groups) {
    const gw = words.slice(g.from, g.to + 1);
    const sum = gw.reduce((s, w) => s + wWeight(w), 0);
    let t = g.t0;
    for (const w of gw) {
      const d = (wWeight(w) / sum) * (g.t1 - g.t0);
      out.push({
        text: (out.length ? " " : "") + w,
        startMs: Math.round((t - segStart) * 1000),
        endMs: Math.round((t + d - segStart) * 1000),
      });
      t += d;
    }
  }
  return out;
};

const timings = {
  duration: Number(total.toFixed(3)),
  voiceStart: Number(voiceStart.toFixed(3)),
  voiceEnd: Number(voiceEnd.toFixed(3)),
  scenes: script.scenes.map((sc, i) => ({
    id: sc.id,
    start: Number(bounds[i].toFixed(3)),
    end: Number(bounds[i + 1].toFixed(3)),
    words: wordsForScene(sc.narration, bounds[i], bounds[i + 1]),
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
