// Resets the database and loads demo data for the presentation.  Run: npm run seed
import 'dotenv/config';
import { openDb, initDb, hashPassword } from './db.js';

const students = [['Ali Raza', 'FA23-BSE-001'], ['Ayesha Khan', 'FA23-BSE-002'], ['Hamza Tariq', 'FA23-BSE-003']];
// [student idx, category_id, location, title, description, priority, final status, remark]
const complaints = [
  [0, 4, 'Block A, Room 12', 'Ceiling fan not working', 'The ceiling fan in room A-12 has not worked since Monday.', 'High', 'Resolved', 'Fan capacitor replaced'],
  [0, 5, 'Library, 1st floor', 'Wi-Fi keeps disconnecting', 'Campus Wi-Fi disconnects every few minutes in the library.', 'High', 'In Progress', 'Access point under inspection'],
  [1, 2, 'Lab 3 (Software Lab)', 'Five PCs not booting', 'PCs 7 to 11 in Lab 3 do not boot; displays show no signal.', 'Medium', 'Pending', null],
  [1, 3, 'Block B, Room 5', 'Broken chairs', 'Around 6 chairs in B-5 are broken and unsafe to sit on.', 'Low', 'Resolved', 'Chairs replaced from store'],
  [2, 1, 'Block C, Room 2', 'Multimedia projector dim', 'The projector in C-2 is very dim and slides are unreadable.', 'Medium', 'Rejected', 'Duplicate of earlier complaint'],
  [2, 4, 'Lab 1', 'Power sockets sparking', 'Two wall sockets near the instructor desk spark when used.', 'High', 'In Progress', 'Electrician assigned'],
];

const db = openDb();
initDb(db, process.env.ADMIN_PASSWORD);
const ids = students.map(([name, reg]) => Number(
  db.prepare("INSERT INTO users (full_name, reg_no, password, role) VALUES (?,?,?, 'student')")
    .run(name, reg, hashPassword('student123')).lastInsertRowid));

for (const [s, cat, loc, title, desc, pri, status, remark] of complaints) {
  const cid = Number(db.prepare(
    'INSERT INTO complaints (student_id, category_id, location, title, description, priority) VALUES (?,?,?,?,?,?)')
    .run(ids[s], cat, loc, title, desc, pri).lastInsertRowid);
  db.prepare("INSERT INTO status_history (complaint_id, old_status, new_status, remarks, changed_by) VALUES (?, NULL, 'Pending', 'Complaint submitted', ?)")
    .run(cid, ids[s]);
  if (status !== 'Pending') {
    db.prepare('UPDATE complaints SET status = ? WHERE complaint_id = ?').run(status, cid);
    db.prepare("INSERT INTO status_history (complaint_id, old_status, new_status, remarks, changed_by) VALUES (?, 'Pending', ?, ?, 1)")
      .run(cid, status, remark);
  }
}
db.close();
console.log('Demo data loaded. Admin: admin / ADMIN_PASSWORD | Students: FA23-BSE-001..003 / student123');
