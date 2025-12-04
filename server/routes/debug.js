const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

// Debug endpoint to check date formats in database
router.get('/check-dates', (req, res) => {
  const db = getDatabase();
  const today = new Date().toISOString().slice(0, 10);
  
  // Get a few recent tenders to see their date formats
  db.all(
    `SELECT id, tender_id, created_at, published_date, 
            strftime('%Y-%m-%d', created_at) as created_date_formatted
     FROM tenders 
     ORDER BY created_at DESC 
     LIMIT 10`,
    [],
    (err, rows) => {
      if (err) {
        console.error('Error checking dates:', err);
        return res.status(500).json({ error: 'Failed to check dates' });
      }
      
      // Also count today's tenders with different methods
      db.get(
        `SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN created_at LIKE ? THEN 1 END) as today_like,
          COUNT(CASE WHEN strftime('%Y-%m-%d', created_at) = ? THEN 1 END) as today_strftime,
          COUNT(CASE WHEN DATE(created_at) = DATE(?) THEN 1 END) as today_date
         FROM tenders`,
        [`${today}%`, today, today],
        (err2, counts) => {
          if (err2) {
            console.error('Error counting dates:', err2);
          }
          
          res.json({
            today,
            sampleTenders: rows,
            counts: counts || {},
            message: 'Check the sample tenders to see date formats'
          });
        }
      );
    }
  );
});

module.exports = router;

