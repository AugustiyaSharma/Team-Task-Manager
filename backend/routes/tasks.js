import express from 'express';
import pool from '../config/database.js';
import { checkAuth } from '../middleware/auth.js';
import { validateTask } from '../middleware/validation.js';

const router = express.Router();

// Create task in project
router.post('/:projectId/tasks', checkAuth, validateTask, async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const { title, description, status, assignee_id, due_date } = req.body;
        const user_id = req.session.user.id;

        // Check if user has access to project
        const projectResult = await pool.query(
            `SELECT * FROM projects WHERE id = $1 AND owner_id = $2`,
            [projectId, user_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const result = await pool.query(
            `INSERT INTO tasks (project_id, title, description, status, assignee_id, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [projectId, title, description || null, status || 'todo', assignee_id || null, due_date || null]
        );

        res.status(201).json({
            message: 'Task created',
            task: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

// Get tasks for a project
router.get('/:projectId/tasks', checkAuth, async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const { status } = req.query;
        const user_id = req.session.user.id;

        // Check if user has access to project
        const projectResult = await pool.query(
            `SELECT p.* FROM projects p
       LEFT JOIN team_members tm ON p.id = tm.project_id
       WHERE p.id = $1 AND (p.owner_id = $2 OR tm.user_id = $2)`,
            [projectId, user_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        let query = `SELECT t.*, u.email, u.first_name, u.last_name FROM tasks t
                 LEFT JOIN users u ON t.assignee_id = u.id
                 WHERE t.project_id = $1`;
        let params = [projectId];

        if (status) {
            query += ` AND t.status = $${params.length + 1}`;
            params.push(status);
        }

        query += ` ORDER BY t.created_at DESC`;

        const result = await pool.query(query, params);

        res.status(200).json({
            tasks: result.rows,
        });
    } catch (error) {
        next(error);
    }
});

// Update task
router.put('/task/:id', checkAuth, validateTask, async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, description, status, assignee_id, due_date } = req.body;
        const user_id = req.session.user.id;

        // Check if user has access
        const taskResult = await pool.query(`SELECT * FROM tasks WHERE id = $1`, [id]);
        if (taskResult.rows.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const task = taskResult.rows[0];

        // Verify project access
        const projectResult = await pool.query(
            `SELECT * FROM projects WHERE id = $1 AND owner_id = $2`,
            [task.project_id, user_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const result = await pool.query(
            `UPDATE tasks SET title = $1, description = $2, status = $3, assignee_id = $4, due_date = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6 RETURNING *`,
            [title, description, status, assignee_id, due_date, id]
        );

        res.status(200).json({
            message: 'Task updated',
            task: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

// Delete task
router.delete('/task/:id', checkAuth, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user_id = req.session.user.id;

        // Check if user has access
        const taskResult = await pool.query(`SELECT * FROM tasks WHERE id = $1`, [id]);
        if (taskResult.rows.length === 0) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const task = taskResult.rows[0];

        // Verify project access
        const projectResult = await pool.query(
            `SELECT * FROM projects WHERE id = $1 AND owner_id = $2`,
            [task.project_id, user_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await pool.query(`DELETE FROM tasks WHERE id = $1`, [id]);

        res.status(200).json({ message: 'Task deleted' });
    } catch (error) {
        next(error);
    }
});

export default router;
