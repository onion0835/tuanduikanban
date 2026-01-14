const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/projects - Get all projects
router.get('/', (req, res) => {
  try {
    const projects = db.prepare('SELECT id, name FROM projects ORDER BY id').all();
    res.json({ data: projects });
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// POST /api/projects - Create a new project
router.post('/', (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Project name is required' });
    }

    const result = db.prepare('INSERT INTO projects (name) VALUES (?)').run(name.trim());
    const newProject = db.prepare('SELECT id, name FROM projects WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ data: newProject });
  } catch (error) {
    console.error('Error creating project:', error);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

module.exports = router;
