// Automated test cases for CCMS.  Run: npm test
// Each test starts the API on a random port with a fresh in-memory SQLite database.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, initDb } from '../server/db.js';
import { createApp } from '../server/app.js';

let server, base;

beforeEach(async () => {
  const db = openDb(':memory:');
  initDb(db, 'test-admin-password');
  server = createApp(db).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
afterEach(() => new Promise((r) => server.close(r)));

// ---- helpers ----
async function call(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
}
const register = (reg_no = 'FA23-BSE-001', password = 'secret123') =>
  call('/register', { method: 'POST', body: { full_name: 'Test Student', reg_no, password, confirm: password } });
const login = async (reg_no, password) =>
  (await call('/login', { method: 'POST', body: { reg_no, password } }));
const studentToken = async () => { await register(); return (await login('FA23-BSE-001', 'secret123')).body.token; };
const complaint = (over = {}) => ({
  category_id: 4, location: 'Block A, Room 12', title: 'Fan not working', priority: 'High',
  description: 'The ceiling fan in room 12 is not working since Monday.', ...over,
});

// ---- TC-01: student registration and login (positive) ----
test('TC-01 student can register and log in', async () => {
  const r = await register();
  assert.equal(r.status, 201);
  assert.match(r.body.message, /Registration successful/);
  const l = await login('FA23-BSE-001', 'secret123');
  assert.equal(l.status, 200);
  assert.equal(l.body.user.role, 'student');
});

// ---- TC-02: student submits a complaint (positive) ----
test('TC-02 student can submit a complaint', async () => {
  const token = await studentToken();
  const r = await call('/complaints', { method: 'POST', body: complaint(), token });
  assert.equal(r.status, 201);
  assert.equal(r.body.message, 'Complaint #1 submitted successfully.');
  const mine = await call('/my-complaints', { token });
  assert.equal(mine.body[0].title, 'Fan not working');
  assert.equal(mine.body[0].status, 'Pending');
});

// ---- TC-03: admin updates complaint status (positive) ----
test('TC-03 admin can update complaint status', async () => {
  const token = await studentToken();
  await call('/complaints', { method: 'POST', body: complaint(), token });
  const admin = (await login('admin', 'test-admin-password')).body.token;
  const r = await call('/admin/complaints/1/status',
    { method: 'PUT', body: { status: 'Resolved', remarks: 'Fan replaced' }, token: admin });
  assert.equal(r.status, 200);
  assert.equal(r.body.message, "Complaint #1 updated to 'Resolved'.");
  const d = await call('/complaints/1', { token: admin });
  assert.equal(d.body.complaint.status, 'Resolved');
  assert.equal(d.body.history.at(-1).remarks, 'Fan replaced'); // history recorded
});

// ---- TC-04: admin summary report counts complaints (positive) ----
test('TC-04 summary report shows correct totals', async () => {
  const token = await studentToken();
  await call('/complaints', { method: 'POST', body: complaint(), token });
  await call('/complaints', { method: 'POST', body: complaint({ category_id: 5, title: 'WiFi down', location: 'Library' }), token });
  const admin = (await login('admin', 'test-admin-password')).body.token;
  const r = await call('/admin/summary', { token: admin });
  assert.equal(r.status, 200);
  assert.equal(r.body.total, 2);
  assert.equal(r.body.by_status.Pending, 2);
});

// ---- TC-05 (NEGATIVE): login with wrong password is rejected ----
test('TC-05 invalid login is rejected', async () => {
  await register();
  const r = await login('FA23-BSE-001', 'wrongpass');
  assert.equal(r.status, 401);
  assert.equal(r.body.error, 'Invalid registration number or password.');
});

// ---- TC-06 (NEGATIVE): too short description is rejected ----
test('TC-06 invalid complaint input is rejected', async () => {
  const token = await studentToken();
  const r = await call('/complaints', { method: 'POST', body: complaint({ description: 'short' }), token });
  assert.equal(r.status, 400);
  assert.equal(r.body.error, 'Description must be at least 10 characters.');
});

// ---- TC-07 (NEGATIVE): student cannot use admin functions ----
test('TC-07 student is blocked from admin pages', async () => {
  const token = await studentToken();
  const r = await call('/admin/complaints', { token });
  assert.equal(r.status, 403);
});
