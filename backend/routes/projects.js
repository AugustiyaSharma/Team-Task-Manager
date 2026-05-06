import express from 'express';
import pool from '../config/database.js';
import { checkAuth } from '../middleware/auth.js';
import { validateProject } from '../middleware/validation.js';

const router = express.Router();

// Create project
router.post('/', checkAuth, validateProject, async (req, res, next) => {
    try {
        const { name, description } = req.body;
        const owner_id = req.session.user.id;

        const result = await pool.query(
            'INSERT INTO projects (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
            [name, description, owner_id]
        );

        // Add owner as team member
        await pool.query(
            'INSERT INTO team_members (project_id, user_id, role) VALUES ($1, $2, $3)',
            [result.rows[0].id, owner_id, 'admin']
        );

        res.status(201).json({
            message: 'Project created',
            project: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

// Get all projects for current user
router.get('/', checkAuth, async (req, res, next) => {
    try {
        const user_id = req.session.user.id;

        const result = await pool.query(
            `SELECT DISTINCT p.* FROM projects p
       LEFT JOIN team_members tm ON p.id = tm.project_id
       WHERE p.owner_id = $1 OR tm.user_id = $1
       ORDER BY p.created_at DESC`,
            [user_id]
        );

        res.status(200).json({
            projects: result.rows,
        });
    } catch (error) {
        next(error);
    }
});

// Get single project with team members
router.get('/:id', checkAuth, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user_id = req.session.user.id;

        // Get project
        const projectResult = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
        if (projectResult.rows.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const project = projectResult.rows[0];

        // Check if user has access
        const accessResult = await pool.query(
            `SELECT * FROM team_members WHERE project_id = $1 AND user_id = $2`,
            [id, user_id]
        );

        if (project.owner_id !== user_id && accessResult.rows.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Get team members with user details
        const membersResult = await pool.query(
            `SELECT tm.*, u.email, u.first_name, u.last_name FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.project_id = $1`,
            [id]
        );

        res.status(200).json({
            project,
            team_members: membersResult.rows,
        });
    } catch (error) {
        next(error);
    }
});

// Update project
router.put('/:id', checkAuth, validateProject, async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        const user_id = req.session.user.id;

        // Check if user is owner
        const projectResult = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
        if (projectResult.rows.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (projectResult.rows[0].owner_id !== user_id) {
            return res.status(403).json({ message: 'Only project owner can update' });
        }

        const result = await pool.query(
            'UPDATE projects SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
            [name, description, id]
        );

        res.status(200).json({
            message: 'Project updated',
            project: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

// Delete project
router.delete('/:id', checkAuth, async (req, res, next) => {
    try {
        const { id } = req.params;
        const user_id = req.session.user.id;

        // Check if user is owner
        const projectResult = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
        if (projectResult.rows.length === 0) {
            return res.status(404).json({ message: 'Project not found' });
        }

        if (projectResult.rows[0].owner_id !== user_id) {
            return res.status(403).json({ message: 'Only project owner can delete' });
        }

        await pool.query('DELETE FROM projects WHERE id = $1', [id]);

        res.status(200).json({ message: 'Project deleted' });
    } catch (error) {
        next(error);
    }
});

export default router;
