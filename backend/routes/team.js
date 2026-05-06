import express from 'express';
import pool from '../config/database.js';
import { checkAuth } from '../middleware/auth.js';

const router = express.Router();

// Add team member
router.post('/:projectId/members', checkAuth, async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const { user_email, role } = req.body;
        const owner_id = req.session.user.id;

        // Verify project owner
        const projectResult = await pool.query(
            'SELECT * FROM projects WHERE id = $1 AND owner_id = $2',
            [projectId, owner_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Only project owner can add members' });
        }

        // Find user by email
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [user_email]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user_id = userResult.rows[0].id;

        // Check if already member
        const memberCheck = await pool.query(
            'SELECT * FROM team_members WHERE project_id = $1 AND user_id = $2',
            [projectId, user_id]
        );

        if (memberCheck.rows.length > 0) {
            return res.status(400).json({ message: 'User already a member' });
        }

        const result = await pool.query(
            'INSERT INTO team_members (project_id, user_id, role) VALUES ($1, $2, $3) RETURNING *',
            [projectId, user_id, role || 'member']
        );

        res.status(201).json({
            message: 'Team member added',
            member: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

// Get team members
router.get('/:projectId/members', checkAuth, async (req, res, next) => {
    try {
        const { projectId } = req.params;
        const user_id = req.session.user.id;

        // Check access
        const projectResult = await pool.query(
            `SELECT p.* FROM projects p
       LEFT JOIN team_members tm ON p.id = tm.project_id
       WHERE p.id = $1 AND (p.owner_id = $2 OR tm.user_id = $2)`,
            [projectId, user_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const result = await pool.query(
            `SELECT tm.*, u.email, u.first_name, u.last_name FROM team_members tm
       JOIN users u ON tm.user_id = u.id
       WHERE tm.project_id = $1`,
            [projectId]
        );

        res.status(200).json({
            members: result.rows,
        });
    } catch (error) {
        next(error);
    }
});

// Remove team member
router.delete('/:projectId/members/:userId', checkAuth, async (req, res, next) => {
    try {
        const { projectId, userId } = req.params;
        const owner_id = req.session.user.id;

        // Verify project owner
        const projectResult = await pool.query(
            'SELECT * FROM projects WHERE id = $1 AND owner_id = $2',
            [projectId, owner_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Only project owner can remove members' });
        }

        await pool.query(
            'DELETE FROM team_members WHERE project_id = $1 AND user_id = $2',
            [projectId, userId]
        );

        res.status(200).json({ message: 'Team member removed' });
    } catch (error) {
        next(error);
    }
});

// Update team member role
router.put('/:projectId/members/:userId', checkAuth, async (req, res, next) => {
    try {
        const { projectId, userId } = req.params;
        const { role } = req.body;
        const owner_id = req.session.user.id;

        // Verify project owner
        const projectResult = await pool.query(
            'SELECT * FROM projects WHERE id = $1 AND owner_id = $2',
            [projectId, owner_id]
        );

        if (projectResult.rows.length === 0) {
            return res.status(403).json({ message: 'Only project owner can update roles' });
        }

        const result = await pool.query(
            'UPDATE team_members SET role = $1 WHERE project_id = $2 AND user_id = $3 RETURNING *',
            [role, projectId, userId]
        );

        res.status(200).json({
            message: 'Role updated',
            member: result.rows[0],
        });
    } catch (error) {
        next(error);
    }
});

export default router;
