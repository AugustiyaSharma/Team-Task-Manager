import express from 'express';
import pool from '../config/database.js';
import { checkAuth } from '../middleware/auth.js';

const router = express.Router();

// Get dashboard data
router.get('/', checkAuth, async (req, res, next) => {
    try {
        const user_id = req.session.user.id;

        // Get all tasks the user can access: owned projects, assigned tasks, or team-member projects
        const tasksResult = await pool.query(
            `SELECT t.*, p.name as project_name, u.email, u.first_name, u.last_name
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       LEFT JOIN users u ON t.assignee_id = u.id
             WHERE t.assignee_id = $1
                    OR p.owner_id = $1
                    OR EXISTS (
                            SELECT 1
                            FROM team_members tm
                            WHERE tm.project_id = p.id
                                AND tm.user_id = $1
                    )
       ORDER BY 
         CASE 
           WHEN t.status = 'todo' THEN 1
           WHEN t.status = 'in_progress' THEN 2
           ELSE 3
         END,
         t.due_date ASC`,
            [user_id]
        );

        const tasks = tasksResult.rows;

        // Calculate statistics
        const stats = {
            total: tasks.length,
            todo: tasks.filter(t => t.status === 'todo').length,
            in_progress: tasks.filter(t => t.status === 'in_progress').length,
            done: tasks.filter(t => t.status === 'done').length,
            overdue: tasks.filter(t => {
                if (!t.due_date || t.status === 'done') return false;
                return new Date(t.due_date) < new Date();
            }).length,
        };

        // Group tasks by status
        const groupedTasks = {
            todo: tasks.filter(t => t.status === 'todo'),
            in_progress: tasks.filter(t => t.status === 'in_progress'),
            done: tasks.filter(t => t.status === 'done'),
        };

        res.status(200).json({
            stats,
            tasks: groupedTasks,
            recentTasks: tasks.slice(0, 10),
        });
    } catch (error) {
        next(error);
    }
});

export default router;
