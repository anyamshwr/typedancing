/**
 * Common-word pool for the timed modes. The typing surface streams an effectively
 * endless run of these so a fast typist never runs out before the clock does.
 */
const WORD_POOL = [
  "the", "and", "for", "you", "that", "with", "have", "this", "from", "they",
  "what", "your", "when", "make", "like", "time", "just", "know", "take", "into",
  "year", "good", "some", "them", "than", "then", "look", "only", "come", "over",
  "think", "also", "back", "after", "work", "first", "well", "even", "want", "because",
  "these", "give", "most", "music", "sound", "song", "dance", "night", "light", "heart",
  "river", "ocean", "color", "paper", "quiet", "story", "field", "cloud", "stone", "glass",
  "morning", "window", "letter", "garden", "summer", "winter", "yellow", "silver", "simple", "future",
  "memory", "shadow", "smile", "voice", "dream", "happy", "world", "people", "always", "never",
];

/** Build a shuffled stream of `count` words joined by single spaces. */
export function makeWordStream(count = 320): string {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    out.push(WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)]);
  }
  return out.join(" ");
}

/** Shorter, looser snippets for "speed practice" — meant to be repeated. */
export function makePracticeSnippet(): string {
  return makeWordStream(24);
}
