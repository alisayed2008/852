/**
 * SQLite database layer.
 * Uses better-sqlite3 for synchronous, fast, embedded storage.
 */
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const DB_DIR = path.join(__dirname, "..", "database");
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new Database(path.join(DB_DIR, "database.sqlite"));
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS donations (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    amount          REAL    NOT NULL,
    date            TEXT    NOT NULL DEFAULT (datetime('now')),
    session_id      TEXT    UNIQUE,
    country         TEXT,
    anonymous_name  TEXT
  );

  CREATE TABLE IF NOT EXISTS counters (
    key   TEXT PRIMARY KEY,
    value INTEGER NOT NULL DEFAULT 0
  );
`);

// seed counters
const seed = db.prepare("INSERT OR IGNORE INTO counters (key, value) VALUES (?, 0)");
seed.run("almost_donors");

/** Record a completed donation. Idempotent on session_id. */
function recordDonation({ amount, sessionId, country, anonymousName }) {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO donations (amount, session_id, country, anonymous_name)
    VALUES (?, ?, ?, ?)
  `);
  return stmt.run(amount, sessionId, country || null, anonymousName || null);
}

/** Bump the "almost donated" counter (checkout session created but not paid). */
function incrementAlmostDonors() {
  db.prepare(
    "UPDATE counters SET value = value + 1 WHERE key = 'almost_donors'"
  ).run();
}

/** Aggregate stats for the frontend. */
function getStats() {
  const agg = db
    .prepare(
      `SELECT COUNT(*)    AS donors,
              COALESCE(SUM(amount), 0) AS totalMoney,
              COALESCE(MAX(amount), 0) AS largestDonation,
              COALESCE(AVG(amount), 0) AS averageDonation
       FROM donations`
    )
    .get();

  const latest = db
    .prepare(
      `SELECT amount, anonymous_name, date
       FROM donations
       ORDER BY id DESC
       LIMIT 1`
    )
    .get();

  const almost = db
    .prepare("SELECT value FROM counters WHERE key = 'almost_donors'")
    .get();

  return {
    donors: agg.donors,
    almostDonors: almost ? almost.value : 0,
    totalMoney: Number(agg.totalMoney.toFixed(2)),
    largestDonation: Number(agg.largestDonation.toFixed(2)),
    averageDonation: Number(agg.averageDonation.toFixed(2)),
    latestDonation: latest
      ? {
          amount: latest.amount,
          name: latest.anonymous_name || "Anonymous Legend",
          date: latest.date,
        }
      : null,
  };
}

module.exports = {
  db,
  recordDonation,
  incrementAlmostDonors,
  getStats,
};
