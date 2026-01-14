const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/users - Get all users
router.get('/', (req, res) => {
  try {
    const users = db.prepare('SELECT id, name FROM users ORDER BY id').all();
    res.json({ data: users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

module.exports = router;
