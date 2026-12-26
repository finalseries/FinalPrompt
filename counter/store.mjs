import { createHash, randomBytes } from "node:crypto";
import { isIPv6 } from "node:net";
import { DatabaseSync } from "node:sqlite";

/** One home often has a whole IPv6 /64, so its first four groups are the visitor. */
export function visitorFrom(address) {
  if (!isIPv6(address)) return address;
  const [head, tail] = address.toLowerCase().split("::");
  const groups = head ? head.split(":") : [];
  if (tail !== undefined) while (groups.length < 4) groups.push("0");
  return groups.slice(0, 4).map((group) => group.padStart(4, "0")).join(":");
}

/**
 * Counts copies. A visitor counts once per prompt per day. Addresses are never stored: only a
 * hash with a random salt, and both are thrown away when the day (UTC) ends.
 */
export function openStore(file, now = () => new Date()) {
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS copies (id TEXT PRIMARY KEY, count INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS today (day TEXT PRIMARY KEY, salt BLOB NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS seen (key BLOB PRIMARY KEY) STRICT;
  `);
  const readDay = db.prepare("SELECT salt FROM today WHERE day = ?");
  const startDay = db.prepare("INSERT INTO today (day, salt) VALUES (?, ?)");
  const markSeen = db.prepare("INSERT OR IGNORE INTO seen (key) VALUES (?)");
  const addOne = db.prepare(
    "INSERT INTO copies (id, count) VALUES (?, 1) ON CONFLICT (id) DO UPDATE SET count = count + 1 RETURNING count",
  );
  const readAll = db.prepare("SELECT id, count FROM copies");

  const saltOfToday = () => {
    const day = now().toISOString().slice(0, 10);
    const known = readDay.get(day);
    if (known) return known.salt;
    db.exec("DELETE FROM seen; DELETE FROM today;");
    const salt = randomBytes(32);
    startDay.run(day, salt);
    return salt;
  };

  return {
    counts: () => Object.fromEntries(readAll.all().map(({ id, count }) => [id, count])),
    /** Returns the new count, or null if this visitor already counted today. */
    add(id, visitor) {
      db.exec("BEGIN IMMEDIATE");
      try {
        const key = createHash("sha256").update(saltOfToday()).update(`${id} ${visitor}`).digest();
        const count = markSeen.run(key).changes ? addOne.get(id).count : null;
        db.exec("COMMIT");
        return count;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    close: () => db.close(),
  };
}
