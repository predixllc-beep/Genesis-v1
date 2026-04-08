import Database from 'better-sqlite3';

const db = new Database('predix.db');

db.pragma('journal_mode = WAL');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS markets (
    id TEXT PRIMARY KEY,
    title TEXT,
    question TEXT,
    yes_pool REAL DEFAULT 10000,
    no_pool REAL DEFAULT 10000,
    total_volume REAL DEFAULT 0,
    status TEXT DEFAULT 'OPEN'
  );

  CREATE TABLE IF NOT EXISTS wallets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    balance REAL DEFAULT 1000 CHECK (balance >= 0)
  );

  CREATE TABLE IF NOT EXISTS positions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    market_id TEXT NOT NULL,
    position TEXT NOT NULL,
    amount REAL NOT NULL,
    entry_price REAL,
    status TEXT DEFAULT 'OPEN'
  );

  CREATE TABLE IF NOT EXISTS trades (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    market_id TEXT NOT NULL,
    side TEXT NOT NULL,
    amount REAL NOT NULL,
    price REAL NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    market_id TEXT NOT NULL,
    side TEXT NOT NULL,
    position TEXT NOT NULL,
    price REAL NOT NULL,
    amount REAL NOT NULL,
    filled REAL DEFAULT 0,
    status TEXT DEFAULT 'OPEN'
  );
`);

export default db;

