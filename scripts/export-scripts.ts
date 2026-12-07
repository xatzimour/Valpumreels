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
import { stripTags, toSpoken } from "../src/lib/text.ts";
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
  const { script } = (await import(pathToFileURL(file).href)) as {
    script: ReelScript;
  };
  reels.push(script);
}

const socialDir = path.join(ROOT, "content/social");

/** content/social/<reel>/README.md: εξώφυλλο + κείμενα ανά πλατφόρμα, έτοιμα για αντιγραφή. */
const writeSocial = (r: ReelScript) => {
  const s = r.social!;
  const tags = (n: number) =>
    (r.hashtags ?? [])
      .slice(0, n)
      .map((h) => `#${h}`)
      .join(" ");
  const block = (title: string, text: string) => [
    `## ${title}`,
    "",
    "```text",
    text,
    "```",
    "",
  ];
  const dir = path.join(socialDir, r.id);
  mkdirSync(dir, { recursive: true });
  const md = [
    `# ${r.title}`,
    "",
    `<img src="./thumbnail.jpg" width="270" alt="Εξώφυλλο">`,
    "",
    "Εξώφυλλο: `thumbnail.jpg` (1080×1920). Βίντεο: `npm run render -- " +
      r.id +
      " out/" +
      r.id +
      ".mp4`",
    "",
    ...block("Instagram (Reels)", `${s.instagram}\n\n${tags(8)}`),
    ...block("TikTok", `${s.tiktok}\n\n${tags(5)}`),
    ...block("Facebook", `${s.facebook}\n\n${tags(3)}`),
    "## YouTube Shorts",
    "",
    "**Τίτλος**",
    "",
    "```text",
    s.youtubeTitle,
    "```",
    "",
    "**Περιγραφή**",
    "",
    "```text",
    `${s.youtube}\n\n${tags(3)}`,
    "```",
    "",
    ...block("LinkedIn", `${s.linkedin}\n\n${tags(3)}`),
  ];
  writeFileSync(path.join(dir, "README.md"), md.join("\n"));
};

const seconds = (r: ReelScript) =>
  Math.round(
    r.scenes.reduce(
      (s, sc) => s + stripTags(sc.narration).split(/\s+/).length,
      0,
    ) / WORDS_PER_SECOND,
  );

for (const r of reels) {
  const lines: string[] = [];
  lines.push(`# ${r.title}`, "");
  lines.push(
    `**id:** \`${r.id}\` · **διάρκεια:** ~${seconds(r)}″ · **σκηνές:** ${r.scenes.length}`,
    "",
  );
  if (r.idea) lines.push(`> ${r.idea}`, "");

  lines.push("## Ενιαία ηχογράφηση (όλο μαζί)", "");
  lines.push(
    "Μοντέλο **Eleven v3**. Επικόλλησε όλο το κείμενο σε **μία** παραγωγή. Τα tags σε [αγκύλες] δεν εκφωνούνται.",
    `Ανέβασε το αρχείο ως \`public/voices/${r.id}/full.mp3\`. Τις σκηνές τις χωρίζουμε εμείς μετά.`,
    "",
    "```text",
    r.scenes.map((s) => toSpoken(s.narration)).join("\n\n"),
    "```",
    "",
  );

  lines.push("## Σκηνές και τι δείχνουμε", "");
  r.scenes.forEach((s) => {
    lines.push(`### ${s.id}`, "");
    lines.push("```text", toSpoken(s.narration), "```", "");
    if (s.visual) lines.push(`🎬 *${s.visual}*`, "");
  });

  lines.push("## Όλο το κείμενο μαζί (χωρίς tags)", "", "```text");
  lines.push(r.scenes.map((s) => stripTags(s.narration)).join("\n\n"));
  lines.push("```", "");

  if (r.social) {
    lines.push(
      `Κείμενα ανάρτησης και εξώφυλλο: [content/social/${r.id}](../social/${r.id}/README.md)`,
      "",
    );
    writeSocial(r);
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
    (r) =>
      `| [\`${r.id}\`](./${r.id}.md) | ${r.title} | ~${seconds(r)}″ | ${r.scenes.length} |`,
  ),
  "",
];
writeFileSync(path.join(outDir, "README.md"), index.join("\n"));
console.log(`✓ ${reels.length} σενάρια → content/scripts/`);
