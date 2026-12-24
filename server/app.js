/*
 * Campus Complaint and Maintenance Management System (CCMS) - REST API
 * CSE-494 Software Project Management - Lab Final Project
 *
 * Modules (max 3):
 *   M1. User & Access Module        - register, login, logout, role-based access
 *   M2. Complaint Module (Student)  - submit complaint, track own complaints
 *   M3. Administration Module       - view/filter complaints, update status, summary report
 * Roles (max 2): student, admin      Database: SQLite only, 4 tables
 */
import express from 'express';
import { randomBytes } from 'node:crypto';
import { hashPassword, verifyPassword } from './db.js';

export const STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export function createApp(db) {
  const app = express();
  app.use(express.json());

  const sessions = new Map(); // token -> { user_id, name, role }

  // ---------------- access control ----------------
  function auth(role) {
    return (req, res, next) => {
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      const user = sessions.get(token);
      if (!user) return res.status(401).json({ error: 'Please log in first.' });
      if (role && user.role !== role) {
        return res.status(403).json({ error: 'You are not allowed to access this resource.' });
      }
      req.user = user;
      req.token = token;
      next();
    };
  }

  // ================= M1. User & Access Module =================
  app.post('/api/register', (req, res) => {
    const full_name = (req.body.full_name || '').trim();
    const reg_no = (req.body.reg_no || '').trim().toUpperCase();
    const { password = '', confirm = '' } = req.body;

    if (!full_name || !reg_no || !password) return res.status(400).json({ error: 'All fields are required.' });
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    if (password !== confirm) return res.status(400).json({ error: 'Passwords do not match.' });
    if (db.prepare('SELECT 1 FROM users WHERE reg_no = ?').get(reg_no)) {
      return res.status(409).json({ error: 'This registration number is already registered.' });
    }
    db.prepare("INSERT INTO users (full_name, reg_no, password, role) VALUES (?,?,?, 'student')")
      .run(full_name, reg_no, hashPassword(password));
    res.status(201).json({ message: 'Registration successful. Please log in.' });
  });

  app.post('/api/login', (req, res) => {
    const username = (req.body.reg_no || '').trim();
    const password = req.body.password || '';
    const user = db.prepare('SELECT * FROM users WHERE reg_no = ? OR reg_no = ?')
      .get(username, username.toUpperCase());
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid registration number or password.' });
    }
    const token = randomBytes(24).toString('hex');
    const session = { user_id: user.user_id, name: user.full_name, role: user.role };
    sessions.set(token, session);
    res.json({ token, user: session });
  });

  app.post('/api/logout', auth(), (req, res) => {
    sessions.delete(req.token);
    res.json({ message: 'You have been logged out.' });
  });

  app.get('/api/categories', auth(), (_req, res) => {
    res.json(db.prepare('SELECT * FROM categories ORDER BY category_id').all());
  });

  // ================= M2. Complaint Module (Student) =================
  app.get('/api/my-complaints', auth('student'), (req, res) => {
    res.json(db.prepare(
      `SELECT c.*, cat.name AS category FROM complaints c
       JOIN categories cat ON cat.category_id = c.category_id
       WHERE c.student_id = ? ORDER BY c.complaint_id DESC`).all(req.user.user_id));
  });

  app.post('/api/complaints', auth('student'), (req, res) => {
    const category_id = Number(req.body.category_id);
    const location = (req.body.location || '').trim();
    const title = (req.body.title || '').trim();
    const description = (req.body.description || '').trim();
    const priority = req.body.priority || 'Medium';

    if (!db.prepare('SELECT 1 FROM categories WHERE category_id = ?').get(category_id)) {
      return res.status(400).json({ error: 'Please select a valid category.' });
    }
    if (!location || !title || !description) {
      return res.status(400).json({ error: 'Location, title and description are required.' });
    }
    if (description.length < 10) return res.status(400).json({ error: 'Description must be at least 10 characters.' });
    if (!PRIORITIES.includes(priority)) return res.status(400).json({ error: 'Invalid priority.' });

    const { lastInsertRowid } = db.prepare(
      `INSERT INTO complaints (student_id, category_id, location, title, description, priority)
       VALUES (?,?,?,?,?,?)`).run(req.user.user_id, category_id, location, title, description, priority);
    const id = Number(lastInsertRowid);
    db.prepare(`INSERT INTO status_history (complaint_id, old_status, new_status, remarks, changed_by)
                VALUES (?, NULL, 'Pending', 'Complaint submitted', ?)`).run(id, req.user.user_id);
    res.status(201).json({ message: `Complaint #${id} submitted successfully.`, complaint_id: id });
  });

  app.get('/api/complaints/:id', auth(), (req, res) => {
    const c = db.prepare(
      `SELECT c.*, cat.name AS category, u.full_name AS student_name, u.reg_no
       FROM complaints c
       JOIN categories cat ON cat.category_id = c.category_id
       JOIN users u ON u.user_id = c.student_id
       WHERE c.complaint_id = ?`).get(Number(req.params.id));
    if (!c) return res.status(404).json({ error: 'Complaint not found.' });
    // a student may only see their own complaints
    if (req.user.role === 'student' && c.student_id !== req.user.user_id) {
      return res.status(403).json({ error: 'You are not allowed to view this complaint.' });
    }
    const history = db.prepare(
      `SELECT h.*, u.full_name AS changed_by_name FROM status_history h
       JOIN users u ON u.user_id = h.changed_by
       WHERE h.complaint_id = ? ORDER BY h.history_id`).all(c.complaint_id);
    res.json({ complaint: c, history });
  });

  // ================= M3. Administration Module =================
  app.get('/api/admin/complaints', auth('admin'), (req, res) => {
    const { status = '', category = '', q = '' } = req.query;
    let sql = `SELECT c.*, cat.name AS category, u.full_name AS student_name, u.reg_no
               FROM complaints c
               JOIN categories cat ON cat.category_id = c.category_id
               JOIN users u ON u.user_id = c.student_id WHERE 1=1`;
    const params = [];
    if (STATUSES.includes(status)) { sql += ' AND c.status = ?'; params.push(status); }
    if (/^\d+$/.test(category)) { sql += ' AND c.category_id = ?'; params.push(Number(category)); }
    if (q.trim()) {
      sql += ' AND (c.title LIKE ? OR c.location LIKE ? OR u.reg_no LIKE ?)';
      const like = `%${q.trim()}%`;
      params.push(like, like, like);
    }
    sql += ' ORDER BY c.complaint_id DESC';
    res.json(db.prepare(sql).all(...params));
  });

  app.put('/api/admin/complaints/:id/status', auth('admin'), (req, res) => {
    const id = Number(req.params.id);
    const { status = '', remarks = '' } = req.body;
    const c = db.prepare('SELECT * FROM complaints WHERE complaint_id = ?').get(id);
    if (!c) return res.status(404).json({ error: 'Complaint not found.' });
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status value.' });
    if (status === c.status) return res.status(400).json({ error: 'Status is unchanged.' });

    db.prepare("UPDATE complaints SET status = ?, updated_at = datetime('now','localtime') WHERE complaint_id = ?")
      .run(status, id);
    db.prepare(`INSERT INTO status_history (complaint_id, old_status, new_status, remarks, changed_by)
                VALUES (?,?,?,?,?)`).run(id, c.status, status, remarks.trim() || null, req.user.user_id);
    res.json({ message: `Complaint #${id} updated to '${status}'.` });
  });

  app.get('/api/admin/summary', auth('admin'), (_req, res) => {
    const total = db.prepare('SELECT COUNT(*) AS n FROM complaints').get().n;
    const by_status = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const r of db.prepare('SELECT status, COUNT(*) AS n FROM complaints GROUP BY status').all()) {
      by_status[r.status] = r.n;
    }
    const by_category = db.prepare(
      `SELECT cat.name, COUNT(c.complaint_id) AS total,
              SUM(CASE WHEN c.status = 'Resolved' THEN 1 ELSE 0 END) AS resolved
       FROM categories cat LEFT JOIN complaints c ON c.category_id = cat.category_id
       GROUP BY cat.category_id ORDER BY total DESC, cat.name`).all();
    const by_priority = db.prepare('SELECT priority, COUNT(*) AS n FROM complaints GROUP BY priority').all();
    const resolution_rate = total ? Math.round((1000 * by_status.Resolved) / total) / 10 : 0;
    res.json({ total, by_status, by_category, by_priority, resolution_rate });
  });

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }));
  return app;
}
