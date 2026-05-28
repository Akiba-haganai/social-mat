// Basic client-side text moderation for the campus feed.
// This is a first-pass filter only — server-side admin review (`post_reports`
// table + admin moderation queue) is the real enforcement layer.

const BANNED_WORDS = [
  // Sexual / nudity
  "nude", "nudes", "porn", "pornography", "xxx", "sex", "sexting", "nsfw",
  "onlyfans", "horny",
  // Hate speech (a small starter list — extend as needed)
  "kafir", "nigger", "faggot", "tribalist",
  // Scam / illicit
  "scam", "fraud",
];

/**
 * Returns the first banned word found in `text`, or null if clean.
 * Matching is case-insensitive and word-boundary aware.
 */
export function findBannedWord(text: string): string | null {
  const lower = text.toLowerCase();
  for (const w of BANNED_WORDS) {
    const re = new RegExp(`\\b${w}\\b`, "i");
    if (re.test(lower)) return w;
  }
  return null;
}

export function isClean(text: string): boolean {
  return findBannedWord(text) === null;
}
