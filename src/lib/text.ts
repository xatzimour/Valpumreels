/**
 * Τα σενάρια μπορούν να έχουν audio tags του ElevenLabs v3, π.χ. [serious], [pause].
 * Αυτά τα κρατάμε για την ηχογράφηση, αλλά τα αφαιρούμε από υπότιτλους/εκτιμήσεις.
 */
export const stripTags = (text: string) =>
  text
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s+([,.;:!?…])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
