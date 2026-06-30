import data from "./monologues.json";

export interface TextSnippet {
  id: string;
  title: string;
  source: string;
  text: string;
}

/**
 * The curated custom-text library. Intentionally trivial to swap: the actual
 * content lives entirely in ./monologues.json. Replace that file's `snippets`
 * with real public-domain text and this loader needs no changes.
 */
export const CURATED_SNIPPETS: TextSnippet[] = data.snippets;
