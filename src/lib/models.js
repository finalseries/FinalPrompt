/**
 * @typedef {{ date: string, name: string }} Release
 * @typedef {{ lab: string, source: string, lines: Release[][] }} Lab
 * @typedef {{ then: string, now: string }} Model
 * @typedef {{ lab: string, source: string, models: Model[] }} LabModels
 */

/**
 * The newest release of every line on the day a prompt was posted, and what that line is at today.
 *
 * @param {Lab[]} labs
 * @param {string} published
 * @returns {LabModels[]}
 */
export function modelsAt(labs, published) {
  const day = published.slice(0, 10);
  return labs.map(({ lab, source, lines }) => ({
    lab,
    source,
    models: lines.flatMap((line) => {
      const then = line.findLast((release) => release.date <= day);
      return then ? [{ then: then.name, now: /** @type {Release} */ (line.at(-1)).name }] : [];
    }),
  }));
}
