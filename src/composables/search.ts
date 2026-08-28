/** Shared keyword-filter predicates for word-table pages. */

/** Lowercase and trim a search query; empty result means "no filter". */
export function normalizeQuery(input: string): string {
  return input.toLowerCase().trim()
}

/** Case-insensitive substring match; an empty query matches everything. */
export function textMatches(text: string, query: string): boolean {
  if (!query)
    return true
  return text.toLowerCase().includes(query)
}
