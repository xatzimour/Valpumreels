/**
 * Δημιουργία αφήγησης με ElevenLabs για ένα reel.
 *
 * Χρήση:
 *   npm run voice -- 01-giati-xreiazesai-site
 *   npm run voice -- 01-giati-xreiazesai-site --force   (ξαναφτιάχνει όλες τις σκηνές)
 *
 * Διαβάζει το src/reels/<id>/script.ts και γράφει στο public/voices/<id>/:
 *   <scene>.mp3            ο ήχος της σκηνής
 *   <scene>.captions.json  υπότιτλοι ανά λέξη (για animated captions)
 *   manifest.json          ποιες σκηνές υπάρχουν + hash κειμένου
 *
 * Σκηνές που δεν άλλαξε το κείμενό τους παραλείπονται (γλιτώνουμε credits).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stripTags, toSpoken } from "../src/lib/text.ts";
import type { ReelScript, WordCaption } from "../src/lib/types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");

const reelId = process.argv[2];
const force = process.argv.includes("--force");

if (!reelId || reelId.startsWith("--")) {
  console.error("Δώσε το id του reel, π.χ. npm run voice -- 01-giati-xreiazesai-site");
  process.exit(1);
}

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const modelId = process.env.ELEVENLABS_MODEL_ID || "eleven_v3";

if (!apiKey || !voiceId) {
  console.error("Λείπει ELEVENLABS_API_KEY ή ELEVENLABS_VOICE_ID στο .env (δες .env.example).");
  process.exit(1);
}

const scriptPath = path.join(ROOT, "src/reels", reelId, "script.ts");
if (!existsSync(scriptPath)) {
  console.error(`Δεν βρέθηκε ${scriptPath}`);
  process.exit(1);
}

const { script } = (await import(pathToFileURL(scriptPath).href)) as {
  script: ReelScript;
};

const outDir = path.join(ROOT, "public/voices", reelId);
mkdirSync(outDir, { recursive: true });

type Manifest = { scenes: Record<string, { hash: string; voiceId: string }> };
const manifestPath = path.join(outDir, "manifest.json");
const manifest: Manifest = existsSync(manifestPath)
  ? JSON.parse(readFileSync(manifestPath, "utf8"))
  : { scenes: {} };

type Alignment = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};

const alignmentToWords = (a: Alignment): WordCaption[] => {
  const words: WordCaption[] = [];
  let current = "";
  let start = 0;
  let end = 0;
  const flush = () => {
    if (current.trim()) {
      words.push({
        // Κενό μπροστά: έτσι δουλεύει το createTikTokStyleCaptions.
        text: (words.length ? " " : "") + current.trim(),
        startMs: Math.round(start * 1000),
        endMs: Math.round(end * 1000),
        timestampMs: Math.round(((start + end) / 2) * 1000),
        confidence: 1,
      });
    }
    current = "";
  };
  a.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      flush();
      return;
    }
    if (!current) start = a.character_start_times_seconds[i];
    current += ch;
    end = a.character_end_times_seconds[i];
  });
  flush();
  return words;
};

for (const scene of script.scenes) {
  const hash = createHash("sha1").update(`${modelId}|${scene.narration}`).digest("hex");
  const mp3 = path.join(outDir, `${scene.id}.mp3`);
  const prev = manifest.scenes[scene.id];

  if (!force && existsSync(mp3) && prev?.hash === hash && prev.voiceId === voiceId) {
    console.log(`= ${scene.id} (χωρίς αλλαγές)`);
    continue;
  }

  console.log(`→ ${scene.id}: δημιουργία ήχου...`);
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        // Τα audio tags τα καταλαβαίνει μόνο το v3.
        text: modelId.startsWith("eleven_v3")
          ? toSpoken(scene.narration)
          : stripTags(toSpoken(scene.narration)),
        model_id: modelId,
        language_code: "el",
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.8,
          style: 0.35,
          use_speaker_boost: true,
        },
      }),
    },
  );

  if (!res.ok) {
    console.error(`✗ ${scene.id}: ${res.status} ${await res.text()}`);
    process.exit(1);
  }

  const data = (await res.json()) as {
    audio_base64: string;
    alignment: Alignment | null;
    normalized_alignment: Alignment | null;
  };

  writeFileSync(mp3, Buffer.from(data.audio_base64, "base64"));
  const alignment = data.alignment ?? data.normalized_alignment;
  const captions = alignment ? alignmentToWords(alignment) : [];
  writeFileSync(
    path.join(outDir, `${scene.id}.captions.json`),
    JSON.stringify(captions, null, 2),
  );

  manifest.scenes[scene.id] = { hash, voiceId };
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`✓ ${scene.id}`);
}

console.log(`\nΈτοιμο: public/voices/${reelId}/`);
