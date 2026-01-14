const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/tasks - Get all tasks with optional filters
router.get('/', (req, res) => {
  try {
    const { user_id, is_completed } = req.query;

    let query = `
      SELECT
        t.id,
        t.project_id,
        p.name as project_name,
        t.user_id,
        u.name as user_name,
        t.content,
        t.is_completed,
        t.created_at,
        t.completed_at
      FROM tasks t
      JOIN projects p ON t.project_id = p.id
      JOIN users u ON t.user_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (user_id) {
      query += ' AND t.user_id = ?';
      params.push(parseInt(user_id));
    }

    if (is_completed !== undefined) {
      query += ' AND t.is_completed = ?';
      params.push(parseInt(is_completed));
    }

    query += ' ORDER BY t.created_at DESC';

    const tasks = db.prepare(query).all(...params);
    res.json({ data: tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// POST /api/tasks - Create a new task
router.post('/', (req, res) => {
  try {
    const { project_id, user_id, content } = req.body;

    // Validate required fields
    if (!project_id || !user_id || !content || content.trim() === '') {
      return res.status(400).json({ error: 'project_id, user_id, and content are required' });
    }

    // Verify project exists
    const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(project_id);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Verify user exists
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(user_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Insert task
    const result = db.prepare(
      'INSERT INTO tasks (project_id, user_id, content) VALUES (?, ?, ?)'
    ).run(project_id, user_id, content.trim());

    // Get the created task with full details
    const newTask = db.prepare(`
      SELECT
        t.id,
        t.project_id,
        p.name as project_name,
        t.user_id,
        u.name as user_name,
        t.content,
        t.is_completed,
        t.created_at,
        t.completed_at
      FROM tasks t
      JOIN projects p ON t.project_id = p.id
      JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ data: newTask });
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// PATCH /api/tasks/:id - Update a task
router.patch('/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);
    const { content, is_completed, project_id } = req.body;

    // Check if task exists
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updates = [];
    const params = [];

    if (content !== undefined && content.trim() !== '') {
      updates.push('content = ?');
      params.push(content.trim());
    }

    if (project_id !== undefined) {
      // Verify project exists
      const project = db.prepare('SELECT id FROM projects WHERE id = ?').get(project_id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      updates.push('project_id = ?');
      params.push(project_id);
    }

    if (is_completed !== undefined) {
      updates.push('is_completed = ?');
      params.push(is_completed ? 1 : 0);

      // Update completed_at timestamp
      if (is_completed) {
        updates.push('completed_at = CURRENT_TIMESTAMP');
      } else {
        updates.push('completed_at = NULL');
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields to update' });
    }

    params.push(taskId);
    const updateQuery = `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`;
    db.prepare(updateQuery).run(...params);

    // Get updated task with full details
    const updatedTask = db.prepare(`
      SELECT
        t.id,
        t.project_id,
        p.name as project_name,
        t.user_id,
        u.name as user_name,
        t.content,
        t.is_completed,
        t.created_at,
        t.completed_at
      FROM tasks t
      JOIN projects p ON t.project_id = p.id
      JOIN users u ON t.user_id = u.id
      WHERE t.id = ?
    `).get(taskId);

    res.json({ data: updatedTask });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', (req, res) => {
  try {
    const taskId = parseInt(req.params.id);

    // Check if task exists
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    db.prepare('DELETE FROM tasks WHERE id = ?').run(taskId);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

module.exports = router;
