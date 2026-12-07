/**
 * Κόβει μία ενιαία ηχογράφηση σε σκηνές.
 *
 * 1. Στο ElevenLabs επικολλάς ΟΛΟ το κείμενο του reel (ενότητα «Ενιαία ηχογράφηση»
 *    στο content/scripts/<reel>.md). Ανάμεσα στις σκηνές υπάρχει [long pause].
 * 2. Ανεβάζεις το mp3 ως public/voices/<reel>/full.mp3
 * 3. npm run split -- <reel>
 *
 * Το script βρίσκει τις μεγαλύτερες σιωπές (όσες σκηνές - 1), κόβει στη μέση τους
 * και γράφει public/voices/<reel>/<scene-id>.mp3 για κάθε σκηνή.
 *
 * Επιλογές:
 *   --min-silence=0.5   ελάχιστη διάρκεια σιωπής σε δευτ. (προεπιλογή 0.5)
 *   --noise=-35         όριο σιωπής σε dB (προεπιλογή -35)
 *   --cuts=3.2,7.9,...  χειροκίνητα σημεία κοπής (δευτ.), αν η αυτόματη ανίχνευση αστοχήσει
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { ReelScript } from "../src/lib/types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const reelId = process.argv[2];
const arg = (name: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];

if (!reelId || reelId.startsWith("--")) {
  console.error("Χρήση: npm run split -- <reel-id>");
  process.exit(1);
}

const { script } = (await import(
  pathToFileURL(path.join(ROOT, "src/reels", reelId, "script.ts")).href
)) as { script: ReelScript };

const dir = path.join(ROOT, "public/voices", reelId);
const full = ["full.mp3", "full.wav", "full.m4a"]
  .map((f) => path.join(dir, f))
  .find((f) => existsSync(f));
if (!full) {
  console.error(`Δεν βρέθηκε public/voices/${reelId}/full.mp3`);
  process.exit(1);
}

// ffmpeg του Remotion (υπάρχει πάντα), αλλιώς του συστήματος.
const ffmpeg = (args: string[]) => {
  const r = spawnSync("npx", ["remotion", "ffmpeg", "-hide_banner", ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (r.status !== 0) throw new Error(r.stderr || "ffmpeg failed");
  return r.stderr;
};

const n = script.scenes.length;
const info = ffmpeg(["-i", full, "-af", "silencedetect=noise=-90dB:d=0.01", "-f", "null", "-"]);
const total = Number(/Duration: (\d+):(\d+):([\d.]+)/.exec(info)!.slice(1).reduce(
  (s, v, i) => s + Number(v) * [3600, 60, 1][i],
  0,
));

// Κάθε σκηνή: [αρχή, τέλος] σε δευτερόλεπτα.
let segments: Array<[number, number]>;
const LEAD = 0.08; // λίγος «αέρας» πριν τη φωνή
const TAIL = 0.2; // και μετά

const manual = arg("cuts");
if (manual) {
  const cuts = manual.split(",").map(Number);
  if (cuts.length !== n - 1) {
    console.error(`Χρειάζονται ${n - 1} σημεία κοπής, δόθηκαν ${cuts.length}.`);
    process.exit(1);
  }
  const b = [0, ...cuts, total];
  segments = script.scenes.map((_, i) => [b[i], b[i + 1]]);
} else {
  const noise = arg("noise") ?? "-35";
  const minSilence = arg("min-silence") ?? "0.5";
  const out = ffmpeg([
    "-i", full, "-af", `silencedetect=noise=${noise}dB:d=${minSilence}`, "-f", "null", "-",
  ]);
  const starts = [...out.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...out.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const all = starts.map((st, i) => ({ start: st, end: ends[i] ?? total }));
  const head = all.find((x) => x.start <= 0.2);
  const tail = all.find((x) => x.end >= total - 0.2);
  const inner = all.filter((x) => x !== head && x !== tail);

  if (inner.length < n - 1) {
    console.error(
      `Βρέθηκαν ${inner.length} παύσεις, χρειάζονται ${n - 1}.\n` +
        `Δοκίμασε --min-silence=0.35 ή βάλε [long pause] ανάμεσα στις σκηνές, ή --cuts=...`,
    );
    process.exit(1);
  }
  const chosen = [...inner]
    .sort((a, b) => b.end - b.start - (a.end - a.start))
    .slice(0, n - 1)
    .sort((a, b) => a.start - b.start);

  const voiceStart = head ? head.end : 0;
  const voiceEnd = tail ? tail.start : total;
  segments = script.scenes.map((_, i) => {
    const from = i === 0 ? voiceStart : chosen[i - 1].end;
    const to = i === n - 1 ? voiceEnd : chosen[i].start;
    return [Math.max(0, from - LEAD), Math.min(total, to + TAIL)];
  });
}

script.scenes.forEach((scene, i) => {
  const [from, to] = segments[i];
  ffmpeg([
    "-y", "-i", full, "-ss", from.toFixed(3), "-to", to.toFixed(3),
    "-c:a", "libmp3lame", "-q:a", "2",
    path.join(dir, `${scene.id}.mp3`),
  ]);
  const words = scene.narration.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim().slice(0, 50);
  console.log(`✓ ${scene.id}.mp3  ${from.toFixed(2)}s → ${to.toFixed(2)}s  «${words}…»`);
});

console.log(
  "\nΆκου τα κομμάτια· αν κάποιο κόπηκε λάθος, ξανατρέξε με --cuts=<δευτ.,δευτ.,...>",
);
