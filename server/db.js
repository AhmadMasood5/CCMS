// Database layer - SQLite only (Node's built-in node:sqlite), 4 tables
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DB_PATH = path.join(here, '..', 'database', 'ccms.db');

// ---- password hashing (salted scrypt) ----
export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const test = scryptSync(password, salt, 64);
  return timingSafeEqual(test, Buffer.from(hash, 'hex'));
}

// ---- open / initialise ----
export function openDb(file = process.env.DB_PATH
  ? (path.isAbsolute(process.env.DB_PATH) ? process.env.DB_PATH : path.resolve(here, '..', process.env.DB_PATH))
  : DEFAULT_DB_PATH) {
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON');
  return db;
}

export function initDb(db, adminPassword) {
  if (!adminPassword) throw new Error('ADMIN_PASSWORD is required.');
  db.exec(readFileSync(path.join(here, 'schema.sql'), 'utf8'));
  db.prepare('INSERT INTO users (full_name, reg_no, password, role) VALUES (?,?,?,?)')
    .run('System Administrator', 'admin', hashPassword(adminPassword), 'admin');
}

export function isInitialised(db) {
  return !!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
}
