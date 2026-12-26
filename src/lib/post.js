const POST_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{15,20})$/;
const X_EPOCH = 1288834974657n;

/**
 * An X post id holds the time the post was made, so nobody has to write the date down.
 *
 * @param {unknown} url
 */
export function parsePostUrl(url) {
  const match = typeof url === "string" ? POST_URL.exec(url) : null;
  if (!match) return null;
  return {
    handle: match[1].toLowerCase(),
    id: match[2],
    published: new Date(Number((BigInt(match[2]) >> 22n) + X_EPOCH)).toISOString(),
  };
}

/** @type {[number, string][]} */
const UNITS = [
  [60, "分鐘"],
  [60 * 24, "小時"],
  [60 * 24 * 60, "天"],
  [60 * 24 * 730, "個月"],
  [Infinity, "年"],
];
const MINUTES = [1, 60, 60 * 24, 60 * 24 * 30.44, 60 * 24 * 365.25];

/**
 * @param {string} published
 * @param {number} now
 */
export function elapsed(published, now) {
  const minutes = Math.max(0, (now - Date.parse(published)) / 60000);
  if (minutes < 1) return "剛剛";
  const unit = UNITS.findIndex(([limit]) => minutes < limit);
  return `${Math.floor(minutes / MINUTES[unit])} ${UNITS[unit][1]}前`;
}
