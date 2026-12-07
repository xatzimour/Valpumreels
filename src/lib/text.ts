/**
 * Κείμενο αφήγησης:
 *  - [tag]            audio tags του ElevenLabs v3 (π.χ. [calm]) — δεν εκφωνούνται.
 *  - {Γραφή|Προφορά}  ξένες λέξεις: στους υπότιτλους φαίνεται η «Γραφή»,
 *                     στο ElevenLabs πάει η «Προφορά» στα ελληνικά, π.χ. {Google|Γκούγκλ}.
 */
const FOREIGN = /\{([^|}]*)\|([^}]*)\}/g;

const tidy = (text: string) =>
  text
    .replace(/\s+([,.;:!?…])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** Για το ElevenLabs: κρατά τα tags, ξένες λέξεις στην ελληνική προφορά. */
export const toSpoken = (text: string) => text.replace(FOREIGN, "$2");

/** Για υπότιτλους/εμφάνιση: χωρίς tags, ξένες λέξεις με τη σωστή γραφή. */
export const stripTags = (text: string) =>
  tidy(text.replace(FOREIGN, "$1").replace(/\[[^\]]*\]/g, " "));

/**
 * Οι λέξεις της αφήγησης όπως φαίνονται στους υπότιτλους (text)
 * και όπως εκφωνούνται (spoken), ζευγαρωμένες.
 */
export const captionWords = (text: string) =>
  tidy(
    text
      .replace(/\[[^\]]*\]/g, " ")
      .replace(FOREIGN, (m) => m.replace(/\s/g, "\ue000")),
  )
    .split(" ")
    .filter(Boolean)
    .map((tok) => ({
      text: tok.replace(FOREIGN, "$1").replace(/\ue000/g, " "),
      spoken: tok.replace(FOREIGN, "$2").replace(/\ue000/g, " "),
    }));

/**
 * Πόσες συλλαβές έχει (περίπου) μια λέξη όπως εκφωνείται.
 * Ελληνικά: δίψηφα φωνήεντα = 1, άτονο «ι» πριν από φωνήεν = συνίζηση (Γιατί → 2).
 */
export const syllables = (word: string) => {
  let s = word.toLowerCase().normalize("NFD");
  s = s.replace(/[ιυ]̈/g, "#"); // διαλυτικά: ξεχωριστή συλλαβή
  s = s.replace(/ι(?=[αεηοωυ])/g, "j"); // συνίζηση: μια, Γιατί, εστιατόριο
  s = s.replace(/[̀-ͯ]/g, "");
  s = s.replace(/ου|αι|ει|οι|υι|αυ|ευ|ηυ/g, "#");
  const greek = (s.match(/[αεηιουω#]/g) ?? []).length;
  const latin = (s.match(/[aeiouy]+/g) ?? []).length;
  const digits = (s.match(/\d/g) ?? []).length * 2;
  return Math.max(1, greek + latin + digits);
};
