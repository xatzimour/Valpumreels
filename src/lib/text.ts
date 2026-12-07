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
