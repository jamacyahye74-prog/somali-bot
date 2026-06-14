const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Database features will be unavailable.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost')
    ? false
    : { rejectUnauthorized: false },
});

/**
 * Creates the players table if it does not already exist.
 * Called once at bot startup.
 */
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS players (
      id            SERIAL PRIMARY KEY,
      user_id       TEXT        NOT NULL UNIQUE,
      username      TEXT        NOT NULL,
      discriminator TEXT        NOT NULL DEFAULT '0',
      joined_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      level         INTEGER     NOT NULL DEFAULT 1,
      xp            INTEGER     NOT NULL DEFAULT 0,
      coins         INTEGER     NOT NULL DEFAULT 200,
      updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  console.log('✅ Database initialised — players table ready.');
}

/**
 * Inserts a new player row when they join the guild.
 * If the player already exists (rejoining), updates their username/discriminator
 * and refreshes joined_at so the latest join is always recorded.
 *
 * @param {object} member - Discord.js GuildMember object
 * @returns {Promise<object>} The inserted/updated player row
 */
async function addPlayer(member) {
  const { id: userId, username, discriminator } = member.user;

  const { rows } = await pool.query(
    `INSERT INTO players (user_id, username, discriminator, joined_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (user_id) DO UPDATE
       SET username      = EXCLUDED.username,
           discriminator = EXCLUDED.discriminator,
           joined_at     = EXCLUDED.joined_at,
           updated_at    = NOW()
     RETURNING *`,
    [userId, username, discriminator ?? '0']
  );

  return rows[0];
}

module.exports = { pool, initDb, addPlayer };
