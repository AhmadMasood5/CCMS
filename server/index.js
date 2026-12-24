// Starts the API and serves the built React app (dist/) on http://localhost:5000
import express from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, initDb, isInitialised } from './db.js';
import { createApp } from './app.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = openDb();
if (!isInitialised(db)) {
  initDb(db);
  console.log('Database created (default admin: admin / admin123).');
}

const app = createApp(db);
const dist = path.join(root, 'dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  // send index.html for React Router pages
  app.use((req, res, next) => (req.method === 'GET' ? res.sendFile(path.join(dist, 'index.html')) : next()));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CCMS running at http://localhost:${PORT}`));
