const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool using the DATABASE_URL env var (standard Railway PostgreSQL format)
// Falls back to individual PG* vars if DATABASE_URL is not set
const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_URL.includes('localhost')
          ? false
          : { rejectUnauthorized: false }
      }
    : {
        host:     process.env.PGHOST     || 'localhost',
        port:     parseInt(process.env.PGPORT || '5432', 10),
        database: process.env.PGDATABASE || 'bot',
        user:     process.env.PGUSER     || 'postgres',
        password: process.env.PGPASSWORD || ''
      }
);

/**
 * Initialise the players table if it does not already exist.
 * Call once at startup before the bot logs in.
 */
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS players (
      user_id   TEXT        PRIMARY KEY,
      username  TEXT        NOT NULL,
      level     INTEGER     NOT NULL DEFAULT 1,
      xp        INTEGER     NOT NULL DEFAULT 0,
      coins     INTEGER     NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  console.log('✅ Database initialised — players table ready.');
}

/**
 * Upsert a player row (insert on first seen, update username on conflict).
 * Returns the full player row.
 * @param {string} userId
 * @param {string} username
 */
async function ensurePlayer(userId, username) {
  const { rows } = await pool.query(
    `INSERT INTO players (user_id, username)
     VALUES ($1, $2)
     ON CONFLICT (user_id) DO UPDATE
       SET username   = EXCLUDED.username,
           updated_at = NOW()
     RETURNING *`,
    [userId, username]
  );
  return rows[0];
}

/**
 * Fetch a single player by Discord user ID.
 * Returns the row or null if not found.
 * @param {string} userId
 */
async function getPlayer(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM players WHERE user_id = $1',
    [userId]
  );
  return rows[0] || null;
}

/**
 * Fetch all players ordered by coins descending.
 * @param {number} [limit=10]
 */
async function getAllPlayers(limit = 10) {
  const { rows } = await pool.query(
    'SELECT * FROM players ORDER BY coins DESC LIMIT $1',
    [limit]
  );
  return rows;
}

/**
 * Add (or subtract) coins from a player.
 * Returns the updated row.
 * @param {string} userId
 * @param {number} amount  — may be negative to subtract
 */
async function updateCoins(userId, amount) {
  const { rows } = await pool.query(
    `UPDATE players
     SET coins      = coins + $2,
         updated_at = NOW()
     WHERE user_id = $1
     RETURNING *`,
    [userId, amount]
  );
  return rows[0] || null;
}

/**
 * Set a player's coins to an exact value.
 * Returns the updated row.
 * @param {string} userId
 * @param {number} amount
 */
async function setCoins(userId, amount) {
  const { rows } = await pool.query(
    `UPDATE players
     SET coins      = $2,
         updated_at = NOW()
     WHERE user_id = $1
     RETURNING *`,
    [userId, amount]
  );
  return rows[0] || null;
}

/**
 * Reset a player's coins, xp, and level back to defaults.
 * Returns the updated row.
 * @param {string} userId
 */
async function resetPlayer(userId) {
  const { rows } = await pool.query(
    `UPDATE players
     SET coins      = 0,
         xp         = 0,
         level      = 1,
         updated_at = NOW()
     WHERE user_id = $1
     RETURNING *`,
    [userId]
  );
  return rows[0] || null;
}

module.exports = { pool, initDb, ensurePlayer, getPlayer, getAllPlayers, updateCoins, setCoins, resetPlayer };
