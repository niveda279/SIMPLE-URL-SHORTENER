const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'urls.db');
const db = new sqlite3.Database(dbPath);

// Promisified database operations
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

/**
 * Initializes the database tables
 */
async function initDb() {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS urls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      short_code TEXT UNIQUE NOT NULL,
      long_url TEXT UNIQUE NOT NULL,
      clicks INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_clicked DATETIME
    )
  `;
  await dbRun(createTableQuery);
  console.log('Database initialized successfully.');
}

/**
 * Retrieves a URL mapping by its short code
 * @param {string} shortCode 
 * @returns {Promise<object|null>}
 */
async function getUrlByShortCode(shortCode) {
  const query = 'SELECT * FROM urls WHERE short_code = ?';
  const row = await dbGet(query, [shortCode]);
  return row || null;
}

/**
 * Retrieves a URL mapping by its original long URL
 * @param {string} longUrl 
 * @returns {Promise<object|null>}
 */
async function getUrlByLongUrl(longUrl) {
  const query = 'SELECT * FROM urls WHERE long_url = ?';
  const row = await dbGet(query, [longUrl]);
  return row || null;
}

/**
 * Saves a new URL mapping
 * @param {string} longUrl 
 * @param {string} shortCode 
 * @returns {Promise<object>} The newly saved url record
 */
async function saveUrlMapping(longUrl, shortCode) {
  const query = 'INSERT INTO urls (long_url, short_code) VALUES (?, ?)';
  await dbRun(query, [longUrl, shortCode]);
  return { long_url: longUrl, short_code: shortCode, clicks: 0 };
}

/**
 * Increments the click counter and updates last clicked timestamp for a short code
 * @param {string} shortCode 
 */
async function incrementClicks(shortCode) {
  const query = `
    UPDATE urls 
    SET clicks = clicks + 1, 
        last_clicked = CURRENT_TIMESTAMP 
    WHERE short_code = ?
  `;
  await dbRun(query, [shortCode]);
}

module.exports = {
  initDb,
  getUrlByShortCode,
  getUrlByLongUrl,
  saveUrlMapping,
  incrementClicks
};
