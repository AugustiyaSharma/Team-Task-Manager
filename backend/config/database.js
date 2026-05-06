import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../task_manager.db');

const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
const initSchema = () => {
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            first_name TEXT,
            last_name TEXT,
            role TEXT DEFAULT 'member',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS projects (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            owner_id INTEGER NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (owner_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            status TEXT DEFAULT 'todo',
            assignee_id INTEGER,
            due_date DATE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id),
            FOREIGN KEY (assignee_id) REFERENCES users(id)
        );

        CREATE TABLE IF NOT EXISTS team_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL,
            role TEXT DEFAULT 'member',
            joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id),
            FOREIGN KEY (user_id) REFERENCES users(id),
            UNIQUE(project_id, user_id)
        );
    `);
};

initSchema();

// Helper function to convert PostgreSQL params to SQLite params
const convertParams = (sql, params) => {
    // Find all $N references and map them
    const paramMap = {};
    let maxParam = 0;
    
    const matches = sql.match(/\$(\d+)/g) || [];
    matches.forEach(match => {
        const paramNum = parseInt(match.substring(1));
        maxParam = Math.max(maxParam, paramNum);
    });
    
    // Build new params array with duplicates for repeated $N
    const newParams = [];
    for (let i = 1; i <= maxParam; i++) {
        if (i <= params.length) {
            newParams.push(params[i - 1]);
        }
    }
    
    // Convert $1, $2, etc to ?
    let sqliteQuery = sql.replace(/\$\d+/g, '?');
    
    return { sqliteQuery, newParams };
};

// Helper function to extract RETURNING columns
const getReturningColumns = (sql) => {
    if (!sql.includes('RETURNING')) return null;
    const match = sql.match(/RETURNING\s+(.*?)$/i);
    return match ? match[1].trim() : null;
};

// Helper function to get table name
const getTableName = (sql) => {
    let match = sql.match(/(?:INSERT INTO|UPDATE|DELETE FROM)\s+(\w+)/i);
    if (match) return match[1];
    
    match = sql.match(/FROM\s+(\w+)/i);
    if (match) return match[1];
    
    return 'users';
};

// Create a wrapper to make it work like pg Pool
const pool = {
    query: (sql, params = []) => {
        return new Promise((resolve, reject) => {
            try {
                const { sqliteQuery, newParams } = convertParams(sql, params);
                const hasReturning = sql.includes('RETURNING');
                const returning = getReturningColumns(sql);
                
                // Remove RETURNING clause for execution
                let execQuery = sqliteQuery;
                if (hasReturning) {
                    execQuery = sqliteQuery.split('RETURNING')[0].trim();
                }
                
                if (sql.trim().toUpperCase().startsWith('SELECT')) {
                    // SELECT query
                    const result = db.prepare(execQuery).all(...newParams);
                    resolve({ rows: result || [] });
                } else if (sql.includes('INSERT')) {
                    // INSERT query
                    const stmt = db.prepare(execQuery);
                    const info = stmt.run(...newParams);
                    
                    if (hasReturning && returning) {
                        // Fetch inserted row
                        const table = getTableName(sql);
                        const result = db.prepare(`SELECT ${returning} FROM ${table} WHERE id = ?`).all(info.lastInsertRowid);
                        resolve({ rows: result });
                    } else {
                        resolve({ rows: [] });
                    }
                } else if (sql.includes('UPDATE')) {
                    // UPDATE query
                    const stmt = db.prepare(execQuery);
                    const info = stmt.run(...newParams);
                    
                    if (hasReturning && returning) {
                        // Extract ID from WHERE clause
                        const match = sql.match(/WHERE\s+id\s*=\s*\$(\d+)/i);
                        if (match) {
                            const paramIndex = parseInt(match[1]) - 1;
                            const id = params[paramIndex];
                            const table = getTableName(sql);
                            const result = db.prepare(`SELECT ${returning} FROM ${table} WHERE id = ?`).all(id);
                            resolve({ rows: result });
                        } else {
                            resolve({ rows: [] });
                        }
                    } else {
                        resolve({ rows: [] });
                    }
                } else if (sql.includes('DELETE')) {
                    // DELETE query
                    const stmt = db.prepare(execQuery);
                    stmt.run(...newParams);
                    resolve({ rows: [] });
                } else {
                    // Other queries
                    db.prepare(execQuery).run(...newParams);
                    resolve({ rows: [] });
                }
            } catch (err) {
                console.error('Database error:', err.message, 'SQL:', sql, 'Params:', params);
                reject(err);
            }
        });
    }
};

export default pool;
