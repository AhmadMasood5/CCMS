// Starts the API and serves the built React app (dist/) on http://localhost:5000
import 'dotenv/config';
import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, initDb, isInitialised } from './db.js';
import { createApp } from './app.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = openDb();
if (!isInitialised(db)) {
  initDb(db, process.env.ADMIN_PASSWORD);
  console.log('Database created with the configured admin account.');
}

const app = createApp(db);
const dist = path.join(root, 'dist');
if (existsSync(dist)) {
  // API routes are registered before static assets and the React fallback.
  app.use(express.static(dist));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(dist, 'index.html'));
    }
    return next();
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CCMS running at http://localhost:${PORT}`));
