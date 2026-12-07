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
import {
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { captionWords, stripTags, syllables } from "../src/lib/text.ts";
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
const [h, m, s] = /Duration: (\d+):(\d+):([\d.]+)/
  .exec(probe)!
  .slice(1)
  .map(Number);
const total = h * 3600 + m * 60 + s;
const n = script.scenes.length;

type Silence = { start: number; end: number };
const detect = (noise: string, d: number): Silence[] => {
  const out = ffmpeg([
    "-i",
    full,
    "-af",
    `silencedetect=noise=${noise}dB:d=${d}`,
    "-f",
    "null",
    "-",
  ]);
  const st = [...out.matchAll(/silence_start: (-?[\d.]+)/g)].map((x) =>
    Math.max(0, Number(x[1])),
  );
  const en = [...out.matchAll(/silence_end: ([\d.]+)/g)].map((x) =>
    Number(x[1]),
  );
  return st.map((a, i) => ({ start: a, end: en[i] ?? total }));
};

const noise = arg("noise") ?? "-38";
// ——— Συλλαβές από τον ήχο: κορυφές της έντασης (περίπου μία ανά συλλαβή) ———
const syllablePeaks = (): number[] => {
  const wav = path.join(tmpdir(), `valpum-${process.pid}.wav`);
  ffmpeg([
    "-loglevel",
    "error",
    "-i",
    full,
    "-ac",
    "1",
    "-ar",
    "16000",
    "-c:a",
    "pcm_s16le",
    "-y",
    wav,
  ]);
  const buf = readFileSync(wav);
  rmSync(wav);
  const at = buf.indexOf("data") + 8;
  const pcm = new Int16Array(
    buf.buffer.slice(
      buf.byteOffset + at,
      buf.byteOffset + buf.length - ((buf.length - at) % 2),
    ),
  );
  const HOP = 160; // 10 ms
  const n = Math.floor(pcm.length / HOP);
  const db = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let e = 0;
    for (let j = i * HOP; j < (i + 1) * HOP; j++) e += (pcm[j] / 32768) ** 2;
    db[i] = 20 * Math.log10(Math.sqrt(e / HOP) + 1e-6);
  }
  const win = [0.25, 0.75, 1, 1, 1, 0.75, 0.25].map((x) => x / 5);
  const sm = db.map((_, i) =>
    win.reduce(
      (s, w, k) => s + w * db[Math.min(n - 1, Math.max(0, i + k - 3))],
      0,
    ),
  );
  const minIn = (a: number, b: number) => {
    let m = Infinity;
    for (let i = Math.max(0, a); i < Math.min(n, b); i++)
      m = Math.min(m, sm[i]);
    return m;
  };
  const out: number[] = [];
  for (let i = 2; i < n - 2; i++) {
    if (!(sm[i] >= sm[i - 1] && sm[i] > sm[i + 1] && sm[i] > Number(noise)))
      continue;
    if (sm[i] - minIn(i - 12, i) < 1.5 || sm[i] - minIn(i + 1, i + 13) < 1.5)
      continue;
    const last = out[out.length - 1];
    if (last !== undefined && i - last < 8) {
      if (sm[i] > sm[last]) out[out.length - 1] = i;
    } else out.push(i);
  }
  return out.map((i) => (i + 0.5) / 100);
};
const peaks = syllablePeaks();

// Πολύ σύντομα «κομμάτια ομιλίας» χωρίς καμία συλλαβή (ανάσα, κλικ) μετράνε ως σιωπή.
const silences = detect(noise, 0.12).reduce<Silence[]>((acc, x) => {
  const prev = acc[acc.length - 1];
  const gap = prev ? x.start - prev.end : Infinity;
  const hasSyllable =
    prev && peaks.some((t) => t > prev.end - 0.02 && t < x.start + 0.02);
  if (prev && gap < 0.25 && !hasSyllable) prev.end = x.end;
  else acc.push({ ...x });
  return acc;
}, []);
const head = silences.find((x) => x.start <= 0.05);
const tail = silences.find((x) => x.end >= total - 0.05);
const voiceStart = head ? head.end : 0;
const voiceEnd = tail ? tail.start : total;
const pauses = silences.filter((x) => x !== head && x !== tail);

// ——— Μεταγραφή με χρόνους (αν υπάρχει): ο πιο ακριβής συγχρονισμός ———
// Από το ElevenLabs → Speech to Text: εξαγωγή JSON (με λέξεις) ή SRT, στον φάκελο της φωνής.
type Timed = { text: string; start: number; end: number };
const normWord = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ς/g, "σ")
    .replace(/[^\p{L}\p{N}]/gu, "");

const readTranscript = (): Timed[] | null => {
  const files = readdirSync(dir).filter(
    (f) => /\.(json|srt|vtt)$/i.test(f) && f !== "timings.json",
  );
  if (!files.length) return null;
  const file = path.join(dir, files[0]);
  const raw = readFileSync(file, "utf8");
  console.log(`Μεταγραφή: ${files[0]}`);
  if (/\.json$/i.test(file)) {
    const j = JSON.parse(raw);
    const list: Array<{
      text: string;
      start: number;
      end: number;
      type?: string;
    }> =
      j.words ??
      j.segments?.flatMap((s: { words?: unknown[] }) => s.words ?? []) ??
      [];
    return list
      .filter((w) => (w.type ?? "word") === "word" && normWord(w.text))
      .map((w) => ({
        text: w.text,
        start: Number(w.start),
        end: Number(w.end),
      }));
  }
  // SRT / VTT: χρόνοι ανά φράση, οι λέξεις μοιράζονται με βάση τις συλλαβές
  const sec = (t: string) => {
    const [h, m, s] = t.replace(",", ".").split(":").map(Number);
    return h * 3600 + m * 60 + s;
  };
  const out: Timed[] = [];
  for (const block of raw.split(/\r?\n\r?\n/)) {
    const m = /(\d+:\d+:\d+[.,]\d+)\s*-->\s*(\d+:\d+:\d+[.,]\d+)/.exec(block);
    if (!m) continue;
    const text = block
      .slice(block.indexOf(m[0]) + m[0].length)
      .replace(/<[^>]+>/g, " ");
    const ws = text.split(/\s+/).filter((w) => normWord(w));
    const t0 = sec(m[1]);
    const t1 = sec(m[2]);
    const tot = ws.reduce((s, w) => s + syllables(w), 0);
    let c = 0;
    for (const w of ws) {
      const a = t0 + (c / tot) * (t1 - t0);
      c += syllables(w);
      out.push({ text: w, start: a, end: t0 + (c / tot) * (t1 - t0) });
    }
  }
  return out;
};

// Αντιστοίχιση λέξεων σεναρίου ↔ μεταγραφής (επιτρέπει λάθη αναγνώρισης).
const alignToTranscript = (ref: Timed[]) => {
  const flat = script.scenes.flatMap((sc, si) =>
    captionWords(sc.narration).map((w) => ({ ...w, scene: si })),
  );
  const a = flat.map((w) => normWord(w.spoken));
  const a2 = flat.map((w) => normWord(w.text)); // η μεταγραφή μπορεί να γράψει «Google»
  const b = ref.map((w) => normWord(w.text));
  const sim1 = (x: string, y: string) => {
    if (x === y) return 1;
    let p = 0;
    while (p < Math.min(x.length, y.length) && x[p] === y[p]) p++;
    return p >= 3 || p / Math.max(x.length, y.length) >= 0.5 ? 0.5 : -1;
  };
  const sim = (i: number, y: string) => Math.max(sim1(a[i], y), sim1(a2[i], y));
  const GAP = -0.6;
  const A = a.length;
  const B = b.length;
  const D = Array.from({ length: A + 1 }, (_, i) =>
    Array.from({ length: B + 1 }, (_, j) => (i + j) * GAP),
  );
  for (let i = 1; i <= A; i++)
    for (let j = 1; j <= B; j++)
      D[i][j] = Math.max(
        D[i - 1][j - 1] + sim(i - 1, b[j - 1]),
        D[i - 1][j] + GAP,
        D[i][j - 1] + GAP,
      );
  const match: Array<number | null> = Array(A).fill(null);
  for (let i = A, j = B; i > 0 && j > 0; ) {
    if (
      D[i][j] === D[i - 1][j - 1] + sim(i - 1, b[j - 1]) &&
      sim(i - 1, b[j - 1]) > 0
    ) {
      match[i - 1] = j - 1;
      i--;
      j--;
    } else if (D[i][j] === D[i - 1][j] + GAP) i--;
    else j--;
  }
  // λέξεις χωρίς ταίριασμα: ανάμεσα στους γείτονές τους
  const times = flat.map((_, i) =>
    match[i] !== null ? { ...ref[match[i]!] } : null,
  );
  for (let i = 0; i < times.length; i++) {
    if (times[i]) continue;
    let k = i;
    while (k < times.length && !times[k]) k++;
    const t0 = i > 0 ? times[i - 1]!.end : voiceStart;
    const t1 = k < times.length ? times[k]!.start : voiceEnd;
    for (let m = i; m < k; m++)
      times[m] = {
        text: flat[m].text,
        start: t0 + ((m - i) / (k - i)) * (t1 - t0),
        end: t0 + ((m - i + 1) / (k - i)) * (t1 - t0),
      };
    i = k - 1;
  }
  const matched = match.filter((x) => x !== null).length;
  console.log(`Ταίριαξαν ${matched}/${A} λέξεις με τη μεταγραφή.`);
  return flat.map((w, i) => ({
    ...w,
    start: times[i]!.start,
    end: times[i]!.end,
  }));
};

const transcript = readTranscript();
const aligned = transcript ? alignToTranscript(transcript) : null;

let cuts: number[];
const manual = arg("cuts");
if (manual) {
  cuts = manual.split(",").map(Number);
} else if (aligned) {
  // αλλαγή σκηνής λίγο πριν από την πρώτη λέξη της
  cuts = script.scenes.slice(1).map((_, k) => {
    const prev = aligned.filter((w) => w.scene === k).at(-1)!;
    const next = aligned.find((w) => w.scene === k + 1)!;
    return Math.max(prev.end, next.start - 0.15);
  });
} else {
  if (pauses.length < n - 1) {
    console.error(
      `Βρέθηκαν ${pauses.length} παύσεις, χρειάζονται ${n - 1}. Δοκίμασε --noise=-32 ή --cuts=...`,
    );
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
    return (Math.abs(mid - expected[k]) / span) * 10 - Math.min(len, 1) * 3;
  };
  const dp: number[][] = Array.from({ length: K }, () =>
    Array(P).fill(Infinity),
  );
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
  for (let p = 0; p < P; p++)
    if (best < 0 || dp[K - 1][p] < dp[K - 1][best]) best = p;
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

// Λέξεις που δεν «κόβονται» από την επόμενη (άρθρα, προθέσεις...) και λέξεις
// μπροστά από τις οποίες γίνεται συνήθως ανάσα (σύνδεσμοι).
const NO_BREAK_AFTER = new Set(
  "ο η το οι τα τον την της του των τους τις ένα ένας μια μία στη στην στο στον στα στις στους να θα δεν μην σε με από πιο ως".split(
    " ",
  ),
);
const BREAK_BEFORE = new Set(
  "και κι που όταν αλλά ή για ενώ γιατί αν ότι επειδή έτσι".split(" "),
);
const bare = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

// πόσες κορυφές έντασης βγάζει κατά μέσο όρο μία συλλαβή σε αυτή τη φωνή
const allSyllables = script.scenes.reduce(
  (s, sc) =>
    s + captionWords(sc.narration).reduce((t, w) => t + syllables(w.spoken), 0),
  0,
);
const PEAKS_PER_SYLLABLE = Math.min(
  1.2,
  Math.max(0.5, peaks.length / allSyllables),
);

const wordsForScene = (
  text: string,
  segStart: number,
  segEnd: number,
): Word[] => {
  const pairs = captionWords(text);
  const words = pairs.map((p) => p.text);
  const syl = pairs.map((p) => syllables(p.spoken));
  const W = words.length;

  const inside = silences.filter((x) => x.start > segStart && x.end < segEnd);
  const first = silences.find(
    (x) => x.start <= segStart + 0.02 && x.end > segStart,
  );
  const last = silences.find((x) => x.end >= segEnd - 0.02 && x.start < segEnd);
  const speechStart = first ? first.end : segStart;
  const speechEnd = last ? last.start : segEnd;

  // Κόστος να μπει παύση μετά τη λέξη i.
  const punct = (i: number) => /[,.;:!?…»]$/.test(words[i]);
  const breakCost = (i: number) => {
    if (punct(i)) return 0;
    if (NO_BREAK_AFTER.has(bare(words[i]))) return 3;
    if (BREAK_BEFORE.has(bare(words[i + 1] ?? ""))) return 0.2;
    return 0.6;
  };
  const SKIP_PUNCT = 0.4; // στίξη χωρίς παύση (ο αφηγητής δεν σταμάτησε)
  const skipPause = (p: Silence) => 0.15 + (p.end - p.start) * 2;
  // Ένα κομμάτι ομιλίας ταιριάζει με λέξεις όταν οι συλλαβές που ακούγονται
  // (κορυφές έντασης) είναι όσες έχουν οι λέξεις.
  const groupCost = (w0: number, w1: number, t0: number, t1: number) => {
    let s = 0;
    for (let i = w0; i <= w1; i++) s += syl[i];
    const p = peaks.filter((t) => t > t0 && t < t1).length;
    return 1.5 * Math.abs(Math.log((p + 1) / (PEAKS_PER_SYLLABLE * s + 1)));
  };

  // Δυναμικός προγραμματισμός: κάθε παύση μπαίνει ανάμεσα σε δύο λέξεις ή αγνοείται.
  // Κατάσταση (a, b): η τελευταία ομάδα τελείωσε μετά τη λέξη a, στην παύση b.
  const B = inside.length;
  const tEnd = (b: number) => (b === B ? speechEnd : inside[b].start);
  const tStart = (b: number) => (b < 0 ? speechStart : inside[b].end);
  const key = (a: number, b: number) => `${a},${b}`;
  const best = new Map<string, { cost: number; prev: string | null }>();
  best.set(key(-1, -1), { cost: 0, prev: null });
  const order: Array<[number, number]> = [[-1, -1]];
  for (let a = 0; a < W - 1; a++)
    for (let b = 0; b < B; b++) order.push([a, b]);
  order.push([W - 1, B]);
  for (const [a2, b2] of order) {
    if (a2 === -1) continue;
    let bestHere: { cost: number; prev: string | null } | null = null;
    for (const [a, b] of order) {
      if (!(a < a2 && b < b2)) continue;
      const from = best.get(key(a, b));
      if (!from) continue;
      let c = from.cost + groupCost(a + 1, a2, tStart(b), tEnd(b2));
      for (let i = a + 1; i < a2; i++) if (punct(i)) c += SKIP_PUNCT;
      for (let j = b + 1; j < b2; j++) c += skipPause(inside[j]);
      if (a2 < W - 1) c += breakCost(a2);
      if (!bestHere || c < bestHere.cost)
        bestHere = { cost: c, prev: key(a, b) };
    }
    if (bestHere) best.set(key(a2, b2), bestHere);
  }
  const anchors: Array<{ word: number; pause: Silence }> = [];
  for (
    let k = best.get(key(W - 1, B))?.prev ?? null;
    k && k !== key(-1, -1);
  ) {
    const [a, b] = k.split(",").map(Number);
    anchors.unshift({ word: a, pause: inside[b] });
    k = best.get(k)!.prev;
  }
  const skipped = inside.filter((p) => !anchors.some((x) => x.pause === p));

  // κομμάτια ομιλίας ανάμεσα στις παύσεις-άγκυρες
  const groups: Array<{ from: number; to: number; t0: number; t1: number }> =
    [];
  let wFrom = 0;
  let tFrom = speechStart;
  for (const a of anchors) {
    groups.push({ from: wFrom, to: a.word, t0: tFrom, t1: a.pause.start });
    wFrom = a.word + 1;
    tFrom = a.pause.end;
  }
  groups.push({ from: wFrom, to: W - 1, t0: tFrom, t1: speechEnd });

  // Μέσα σε κάθε κομμάτι: οι λέξεις μοιράζονται με βάση τις συλλαβές τους,
  // πάνω στις συλλαβές που ακούγονται πραγματικά (κορυφές έντασης).
  const out: Word[] = [];
  for (const g of groups) {
    const idx = Array.from({ length: g.to - g.from + 1 }, (_, k) => g.from + k);
    const S = idx.reduce((s, i) => s + syl[i], 0);
    const pk = peaks.filter((t) => t > g.t0 && t < g.t1);
    const xs = [0, ...pk.map((_, j) => (j + 0.5) / pk.length), 1];
    const ts = [g.t0, ...pk, g.t1];
    const timeAt = (u: number) => {
      if (pk.length < 2) return g.t0 + u * (g.t1 - g.t0);
      let j = 0;
      while (j < xs.length - 2 && xs[j + 1] < u) j++;
      const f = (u - xs[j]) / (xs[j + 1] - xs[j] || 1);
      return ts[j] + f * (ts[j + 1] - ts[j]);
    };
    let c = 0;
    for (const i of idx) {
      let a = timeAt(c / S);
      c += syl[i];
      let b = timeAt(c / S);
      // καμία λέξη δεν ξεκινά/τελειώνει μέσα σε σιωπή
      for (const p of skipped) {
        if (a > p.start && a < p.end) a = p.end;
        if (b > p.start && b < p.end) b = p.start;
      }
      out.push({
        text: (out.length ? " " : "") + words[i],
        startMs: Math.round((a - segStart) * 1000),
        endMs: Math.round((Math.max(a + 0.05, b) - segStart) * 1000),
      });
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
    words: aligned
      ? aligned
          .filter((w) => w.scene === i)
          .map((w, k) => ({
            text: (k ? " " : "") + w.text,
            startMs: Math.round((w.start - bounds[i]) * 1000),
            endMs: Math.round(
              (Math.max(w.end, w.start + 0.05) - bounds[i]) * 1000,
            ),
          }))
      : wordsForScene(sc.narration, bounds[i], bounds[i + 1]),
  })),
};
writeFileSync(
  path.join(dir, "timings.json"),
  JSON.stringify(timings, null, 2) + "\n",
);

console.log(`Φωνή: ${total.toFixed(2)}s, ${pauses.length} παύσεις\n`);
timings.scenes.forEach((t, i) => {
  const txt = stripTags(script.scenes[i].narration).slice(0, 45);
  console.log(
    `${t.id.padEnd(16)} ${t.start.toFixed(2).padStart(6)} → ${t.end.toFixed(2).padStart(6)}  «${txt}…»`,
  );
});
console.log(`\n✓ public/voices/${reelId}/timings.json`);

const wave = arg("wave");
if (wave) {
  const W = 2400;
  const lines = cuts
    .map(
      (c) =>
        `drawbox=x=${Math.round((c / total) * W)}:y=0:w=3:h=300:color=red@1:t=fill`,
    )
    .join(",");
  // Χρειάζεται το ffmpeg του συστήματος (του Remotion δεν έχει showwavespic).
  const r = spawnSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    full,
    "-filter_complex",
    `showwavespic=s=${W}x300:colors=white,${lines}`,
    "-frames:v",
    "1",
    wave,
  ]);
  console.log(
    r.status === 0
      ? `✓ κυματομορφή: ${wave}`
      : "⚠ δεν βρέθηκε ffmpeg συστήματος για την κυματομορφή",
  );
}
