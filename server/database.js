const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../database.db');

let db = null;

function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        reject(err);
        return;
      }
      
      console.log('Connected to SQLite database');
      
      // Create tables
      db.serialize(() => {
        db.run(`
          CREATE TABLE IF NOT EXISTS tenders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tender_id TEXT UNIQUE NOT NULL,
            sr_no TEXT,
            title TEXT NOT NULL,
            description TEXT,
            organization TEXT,
            location TEXT,
            category TEXT,
            published_date TEXT,
            closing_date TEXT,
            opening_date TEXT,
            status TEXT,
            url TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `, (err) => {
          if (err) {
            console.error('Error creating tenders table:', err);
            reject(err);
            return;
          }
        });
        
        // Add new columns if they don't exist (for existing databases)
        db.run('ALTER TABLE tenders ADD COLUMN sr_no TEXT', (err) => {
          if (err && !String(err.message).includes('duplicate column')) {
            // Ignore if column already exists
          }
        });
        db.run('ALTER TABLE tenders ADD COLUMN location TEXT', (err) => {
          if (err && !String(err.message).includes('duplicate column')) {
            // Ignore if column already exists
          }
        });
        db.run('ALTER TABLE tenders ADD COLUMN published_date TEXT', (err) => {
          if (err && !String(err.message).includes('duplicate column')) {
            // Ignore if column already exists
          }
        });
        
        db.run(`
          CREATE TABLE IF NOT EXISTS notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            tender_id INTEGER,
            type TEXT NOT NULL,
            message TEXT NOT NULL,
            email_sent BOOLEAN DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (tender_id) REFERENCES tenders(id)
          )
        `, (err) => {
          if (err) {
            console.error('Error creating notifications table:', err);
            reject(err);
            return;
          }
        });
        
        db.run(`
          CREATE INDEX IF NOT EXISTS idx_tender_id ON tenders(tender_id)
        `);
        
        resolve();
      });
    });
  });
}

function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

function closeDatabase() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('Database connection closed');
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  initDatabase,
  getDatabase,
  closeDatabase
};

