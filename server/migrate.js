const { Pool } = require('pg')
const fs = require('fs')
const path = require('path')
require('dotenv').config()

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const db = require('./db/db')

async function migrate() {
  await db.query(`
    ALTER TABLE sessions 
    ADD COLUMN IF NOT EXISTS rubric_text TEXT,
    ADD COLUMN IF NOT EXISTS total_marks INTEGER DEFAULT 100
  `)
  console.log('Columns added!')
  process.exit(0)
}

migrate().catch(err => {
  console.error(err.message)
  process.exit(1)
})
const runMigrations = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS migrations_log (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      ran_at TIMESTAMPTZ DEFAULT now()
    )
  `)

  const migrationsDir = path.join(__dirname, 'migrations')
  const files = fs.readdirSync(migrationsDir).sort()

  for (const file of files) {
    const alreadyRan = await pool.query(
      'SELECT id FROM migrations_log WHERE filename = $1',
      [file]
    )

    if (alreadyRan.rows.length > 0) {
      console.log(`Skipping (already ran): ${file}`)
      continue
    }

    const filePath = path.join(migrationsDir, file)
    const sql = fs.readFileSync(filePath, 'utf8')
    console.log(`Running migration: ${file}`)
    await pool.query(sql)
    await pool.query('INSERT INTO migrations_log (filename) VALUES ($1)', [file])
    console.log(`✓ Done: ${file}`)
  }

  console.log('All migrations completed!')
  await pool.end()
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err.message)
  process.exit(1)
})
