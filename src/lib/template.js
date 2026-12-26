export const PLACEHOLDER = /\{\{([a-z][a-z0-9_]*)\}\}/g;

/**
 * @typedef {{ text: string, name?: string }} Segment
 * @param {string} body
 * @param {Record<string, string>} values
 * @returns {Segment[]}
 */
export function segments(body, values) {
  /** @type {Segment[]} */
  const result = [];
  let end = 0;
  for (const match of body.matchAll(PLACEHOLDER)) {
    if (match.index > end) result.push({ text: body.slice(end, match.index) });
    result.push({ text: values[match[1]] ?? match[0], name: match[1] });
    end = match.index + match[0].length;
  }
  if (end < body.length) result.push({ text: body.slice(end) });
  return result;
}

/**
 * @param {string} body
 * @param {Record<string, string>} values
 */
export function render(body, values) {
  return segments(body, values)
    .map((segment) => segment.text)
    .join("");
}
