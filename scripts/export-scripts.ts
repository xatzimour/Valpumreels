/**
 * Βγάζει όλα τα σενάρια (src/reels/<id>/script.ts) σε αναγνώσιμα έγγραφα:
 *   content/scripts/<id>.md   ένα ανά reel, έτοιμο για ηχογράφηση στο ElevenLabs
 *   content/scripts/README.md λίστα όλων των reels
 *
 * Χρήση: npm run scripts
 */
import { mkdirSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { stripTags } from "../src/lib/text.ts";
import type { ReelScript } from "../src/lib/types.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const reelsDir = path.join(ROOT, "src/reels");
const outDir = path.join(ROOT, "content/scripts");
mkdirSync(outDir, { recursive: true });

const WORDS_PER_SECOND = 2.6;

const reels: ReelScript[] = [];
for (const dir of readdirSync(reelsDir).sort()) {
  const file = path.join(reelsDir, dir, "script.ts");
  if (!existsSync(file)) continue;
  const { script } = (await import(pathToFileURL(file).href)) as { script: ReelScript };
  reels.push(script);
}

const seconds = (r: ReelScript) =>
  Math.round(
    r.scenes.reduce((s, sc) => s + stripTags(sc.narration).split(/\s+/).length, 0) / WORDS_PER_SECOND,
  );

for (const r of reels) {
  const lines: string[] = [];
  lines.push(`# ${r.title}`, "");
  lines.push(`**id:** \`${r.id}\` · **διάρκεια:** ~${seconds(r)}″ · **σκηνές:** ${r.scenes.length}`, "");
  if (r.idea) lines.push(`> ${r.idea}`, "");

  lines.push("## Ενιαία ηχογράφηση (όλο μαζί)", "");
  lines.push(
    "Μοντέλο **Eleven v3**. Επικόλλησε όλο το κείμενο σε **μία** παραγωγή. Τα tags σε [αγκύλες] δεν εκφωνούνται.",
    `Ανέβασε το αρχείο ως \`public/voices/${r.id}/full.mp3\`. Οι σκηνές κόβονται αυτόματα στα \`[long pause]\`.`,
    "",
    "```text",
    r.scenes.map((s) => s.narration).join(" [long pause]\n\n"),
    "```",
    "",
  );

  lines.push("## Σκηνές (για αναφορά ή ξεχωριστές ηχογραφήσεις)", "");
  lines.push(
    `Αν ηχογραφήσεις κάθε σκηνή χωριστά, ανέβασε τα αρχεία στο \`public/voices/${r.id}/\` με αυτά τα ονόματα.`,
    "",
  );
  r.scenes.forEach((s) => {
    lines.push(`### \`${s.id}.mp3\``, "");
    lines.push("```text", s.narration, "```", "");
    if (s.visual) lines.push(`🎬 *${s.visual}*`, "");
  });

  lines.push("## Όλο το κείμενο μαζί (χωρίς tags)", "", "```text");
  lines.push(r.scenes.map((s) => stripTags(s.narration)).join("\n\n"));
  lines.push("```", "");

  if (r.postCaption || r.hashtags?.length) {
    lines.push("## Περιγραφή ανάρτησης", "", "```text");
    if (r.postCaption) lines.push(r.postCaption);
    if (r.hashtags?.length) lines.push("", r.hashtags.map((h) => `#${h}`).join(" "));
    lines.push("```", "");
  }
  writeFileSync(path.join(outDir, `${r.id}.md`), lines.join("\n"));
}

const index = [
  "# Σενάρια reels",
  "",
  "Αυτόματα από τα `src/reels/*/script.ts` — **μην τα επεξεργάζεσαι εδώ**, τρέξε `npm run scripts` μετά από αλλαγές.",
  "",
  "| Reel | Τίτλος | Διάρκεια | Σκηνές |",
  "|------|--------|----------|--------|",
  ...reels.map(
    (r) => `| [\`${r.id}\`](./${r.id}.md) | ${r.title} | ~${seconds(r)}″ | ${r.scenes.length} |`,
  ),
  "",
];
writeFileSync(path.join(outDir, "README.md"), index.join("\n"));
console.log(`✓ ${reels.length} σενάρια → content/scripts/`);
