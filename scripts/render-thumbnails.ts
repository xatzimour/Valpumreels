/**
 * Βγάζει τα εξώφυλλα όλων των reels σε content/social/<reel>/thumbnail.jpg
 *
 * Χρήση: npm run thumbnails            (όλα)
 *        npm run thumbnails -- 02      (μόνο όσα ξεκινούν με "02")
 * Επιπλέον παράμετροι (π.χ. --browser-executable=...) περνούν στο remotion still.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const filter = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "";
const extra = process.argv.slice(2).filter((a) => a.startsWith("--"));

const reels = readdirSync(path.join(ROOT, "src/reels"))
  .filter((d) => existsSync(path.join(ROOT, "src/reels", d, "script.ts")))
  .filter((d) => d.startsWith(filter))
  .sort();

for (const id of reels) {
  const dir = path.join(ROOT, "content/social", id);
  mkdirSync(dir, { recursive: true });
  const out = path.join(dir, "thumbnail.jpg");
  const r = spawnSync(
    "npx",
    [
      "remotion",
      "still",
      `thumb-${id}`,
      out,
      "--image-format=jpeg",
      "--jpeg-quality=92",
      ...extra,
    ],
    { cwd: ROOT, encoding: "utf8" },
  );
  console.log(r.status === 0 ? `✓ ${id}` : `✗ ${id}\n${r.stderr.slice(-500)}`);
}
