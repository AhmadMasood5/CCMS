-- Campus Complaint and Maintenance Management System (CCMS)
-- Database: SQLite (single database type)  |  Tables: 4 (limit = 5)

DROP TABLE IF EXISTS status_history;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- 1. users : holds both roles (student / admin)  -> max 2 user roles
CREATE TABLE users (
    user_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name   TEXT    NOT NULL,
    reg_no      TEXT    NOT NULL UNIQUE,          -- registration no. or admin username
    password    TEXT    NOT NULL,                 -- salted hash (werkzeug)
    role        TEXT    NOT NULL CHECK (role IN ('student', 'admin')),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 2. categories : facility types a complaint can be about
CREATE TABLE categories (
    category_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL UNIQUE
);

-- 3. complaints : the core business entity
CREATE TABLE complaints (
    complaint_id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id   INTEGER NOT NULL REFERENCES users(user_id),
    category_id  INTEGER NOT NULL REFERENCES categories(category_id),
    location     TEXT    NOT NULL,
    title        TEXT    NOT NULL,
    description  TEXT    NOT NULL,
    priority     TEXT    NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
    status       TEXT    NOT NULL DEFAULT 'Pending'
                 CHECK (status IN ('Pending', 'In Progress', 'Resolved', 'Rejected')),
    created_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime')),
    updated_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- 4. status_history : audit trail of every status change (additional feature #2)
CREATE TABLE status_history (
    history_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL REFERENCES complaints(complaint_id),
    old_status   TEXT,
    new_status   TEXT    NOT NULL,
    remarks      TEXT,
    changed_by   INTEGER NOT NULL REFERENCES users(user_id),
    changed_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);

INSERT INTO categories (name) VALUES
    ('Classroom'), ('Laboratory'), ('Furniture'), ('Electricity'), ('Internet Connectivity');
