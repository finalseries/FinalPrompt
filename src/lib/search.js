/** @param {string} text */
const normalize = (text) => text.normalize("NFKC").toLowerCase();

/**
 * Every word must appear somewhere. Matches in the title come first, then tags and summary, then the text.
 *
 * @template {{ title: string, summary: string, tags: string[], author: string, body: string }} T
 * @param {T[]} prompts
 * @param {string} query
 * @param {string | null} [tag]
 * @returns {T[]}
 */
export function searchPrompts(prompts, query, tag = null) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return prompts
    .filter((prompt) => !tag || prompt.tags.includes(tag))
    .map((prompt) => {
      const fields = [
        prompt.title,
        `${prompt.tags.join(" ")} ${prompt.summary}`,
        `${prompt.author} ${prompt.body}`,
      ].map(normalize);
      const ranks = words.map((word) => fields.findIndex((field) => field.includes(word)));
      return { prompt, found: !ranks.includes(-1), rank: ranks.reduce((sum, rank) => sum + rank, 0) };
    })
    .filter((result) => result.found)
    .sort((a, b) => a.rank - b.rank)
    .map((result) => result.prompt);
}
