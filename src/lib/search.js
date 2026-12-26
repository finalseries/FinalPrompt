/** @param {string} text */
const normalize = (text) => text.normalize("NFKC").toLowerCase();

/**
 * Every word must appear in the author, the title or the text. Matches near the front of that list come first.
 *
 * @template {{ handle: string, name: string, title: string, body: string }} T
 * @param {T[]} prompts
 * @param {string} query
 * @returns {T[]}
 */
export function searchPrompts(prompts, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return prompts
    .map((prompt) => {
      const fields = [`@${prompt.handle} ${prompt.name}`, prompt.title, prompt.body].map(normalize);
      const ranks = words.map((word) => fields.findIndex((field) => field.includes(word)));
      return { prompt, found: !ranks.includes(-1), rank: ranks.reduce((sum, rank) => sum + rank, 0) };
    })
    .filter((result) => result.found)
    .sort((a, b) => a.rank - b.rank)
    .map((result) => result.prompt);
}
