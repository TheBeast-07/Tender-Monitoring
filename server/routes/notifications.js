const express = require('express');
const router = express.Router();
const { getDatabase } = require('../database');

// Get all notifications
router.get('/', (req, res) => {
  const db = getDatabase();
  const { limit = 50, offset = 0 } = req.query;
  
  const query = `
    SELECT n.*, t.title as tender_title, t.url as tender_url
    FROM notifications n
    LEFT JOIN tenders t ON n.tender_id = t.id
    ORDER BY n.created_at DESC
    LIMIT ? OFFSET ?
  `;
  
  db.all(query, [parseInt(limit), parseInt(offset)], (err, rows) => {
    if (err) {
      console.error('Error fetching notifications:', err);
      return res.status(500).json({ error: 'Failed to fetch notifications' });
    }
    res.json(rows);
  });
});

// Get unread notifications count
router.get('/unread/count', (req, res) => {
  const db = getDatabase();
  
  db.get(
    `SELECT COUNT(*) as count FROM notifications WHERE email_sent = 0`,
    [],
    (err, row) => {
      if (err) {
        console.error('Error fetching unread count:', err);
        return res.status(500).json({ error: 'Failed to fetch unread count' });
      }
      res.json({ count: row.count });
    }
  );
});

// Mark notification as read
router.put('/:id/read', (req, res) => {
  const db = getDatabase();
  const { id } = req.params;
  
  db.run(
    'UPDATE notifications SET email_sent = 1 WHERE id = ?',
    [id],
    function(err) {
      if (err) {
        console.error('Error updating notification:', err);
        return res.status(500).json({ error: 'Failed to update notification' });
      }
      res.json({ success: true, affectedRows: this.changes });
    }
  );
});

module.exports = router;

