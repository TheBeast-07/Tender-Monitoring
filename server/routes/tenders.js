const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');
const { scrapeTenders } = require('../services/scraper');

// Get all tenders
router.get('/', (req, res) => {
  const db = getDatabase();
  const { limit = 50, offset = 0, status } = req.query;
  
  let query = 'SELECT * FROM tenders';
  const params = [];
  
  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));
  
  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching tenders:', err);
      return res.status(500).json({ error: 'Failed to fetch tenders' });
    }
    res.json(rows);
  });
});

// Get tender by ID
router.get('/:id', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.get('SELECT * FROM tenders WHERE id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error fetching tender:', err);
      return res.status(500).json({ error: 'Failed to fetch tender' });
    }
    
    if (!row) {
      return res.status(404).json({ error: 'Tender not found' });
    }
    
    res.json(row);
  });
});

// Get statistics
router.get('/stats/summary', (req, res) => {
  const db = getDatabase();
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD format
  
  // Count today's tenders: either published_date matches today OR created_at is today
  // (created_at = today means it was scraped today, so it's a new tender)
  db.get(
    `SELECT 
      COUNT(*) as total,
      COUNT(CASE WHEN status = 'Active' THEN 1 END) as active,
      COUNT(CASE WHEN 
        created_at LIKE ? OR
        strftime('%Y-%m-%d', created_at) = ? OR
        (published_date IS NOT NULL AND published_date != '' AND published_date = ?)
      THEN 1 END) as today
     FROM tenders`,
    [`${today}%`, today, today],
    (err, row) => {
      if (err) {
        console.error('Error fetching stats:', err);
        return res.status(500).json({ error: 'Failed to fetch statistics' });
      }
      res.json(row);
    }
  );
});

// Get tenders by date (YYYY-MM-DD) - shows tenders uploaded/scraped on that date
router.get('/by-date', (req, res) => {
  const db = getDatabase();
  const { date } = req.query;
  
  const targetDate = date || new Date().toISOString().slice(0, 10);
  
  console.log(`[by-date] Querying tenders for date: ${targetDate}`);
  
  // Match tenders where created_at date matches (tenders scraped/uploaded on that date)
  // Use LIKE to match the date part of the datetime string (format: YYYY-MM-DD HH:MM:SS)
  db.all(
    `SELECT * FROM tenders 
     WHERE 
       created_at LIKE ? OR
       strftime('%Y-%m-%d', created_at) = ? OR
       (published_date IS NOT NULL AND published_date != '' AND published_date = ?)
     ORDER BY created_at DESC`,
    [`${targetDate}%`, targetDate, targetDate],
    (err, rows) => {
      if (err) {
        console.error('Error fetching tenders by date:', err);
        return res.status(500).json({ error: 'Failed to fetch tenders by date' });
      }
      console.log(`[by-date] Found ${rows.length} tenders for date ${targetDate}`);
      res.json({ date: targetDate, count: rows.length, tenders: rows });
    }
  );
});

// Manual trigger for scraper (for testing)
router.post('/scrape', async (req, res) => {
  try {
    const result = await scrapeTenders();
    res.json({ 
      success: true, 
      message: 'Scraping completed',
      total: result.total,
      new: result.new
    });
  } catch (error) {
    console.error('Manual scrape error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Scraping failed', 
      message: error.message 
    });
  }
});

module.exports = router;

