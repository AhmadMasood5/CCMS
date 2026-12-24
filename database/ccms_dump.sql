BEGIN TRANSACTION;
CREATE TABLE categories (
    category_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL UNIQUE
);
INSERT INTO "categories" VALUES(1,'Classroom');
INSERT INTO "categories" VALUES(2,'Laboratory');
INSERT INTO "categories" VALUES(3,'Furniture');
INSERT INTO "categories" VALUES(4,'Electricity');
INSERT INTO "categories" VALUES(5,'Internet Connectivity');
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
INSERT INTO "complaints" VALUES(1,2,4,'Block A, Room 12','Ceiling fan not working','The ceiling fan in room A-12 has not worked since Monday.','High','Resolved','2026-12-19 15:02:13','2026-12-19 15:02:13');
INSERT INTO "complaints" VALUES(2,2,5,'Library, 1st floor','Wi-Fi keeps disconnecting','Campus Wi-Fi disconnects every few minutes in the library.','High','In Progress','2026-12-19 15:02:14','2026-12-19 15:02:14');
INSERT INTO "complaints" VALUES(3,3,2,'Lab 3 (Software Lab)','Five PCs not booting','PCs 7 to 11 in Lab 3 do not boot; displays show no signal.','Medium','Pending','2026-12-19 15:02:14','2026-12-19 15:02:14');
INSERT INTO "complaints" VALUES(4,3,3,'Block B, Room 5','Broken chairs','Around 6 chairs in B-5 are broken and unsafe to sit on.','Low','Resolved','2026-12-19 15:02:14','2026-12-19 15:02:14');
INSERT INTO "complaints" VALUES(5,4,1,'Block C, Room 2','Multimedia projector dim','The projector in C-2 is very dim and slides are unreadable.','Medium','Rejected','2026-12-19 15:02:14','2026-12-19 15:02:14');
INSERT INTO "complaints" VALUES(6,4,4,'Lab 1','Power sockets sparking','Two wall sockets near the instructor desk spark when used.','High','In Progress','2026-12-19 15:02:14','2026-12-19 15:02:14');
CREATE TABLE status_history (
    history_id   INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL REFERENCES complaints(complaint_id),
    old_status   TEXT,
    new_status   TEXT    NOT NULL,
    remarks      TEXT,
    changed_by   INTEGER NOT NULL REFERENCES users(user_id),
    changed_at   TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);
INSERT INTO "status_history" VALUES(1,1,NULL,'Pending','Complaint submitted',2,'2026-12-19 15:02:13');
INSERT INTO "status_history" VALUES(2,1,'Pending','Resolved','Fan capacitor replaced',1,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(3,2,NULL,'Pending','Complaint submitted',2,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(4,2,'Pending','In Progress','Access point under inspection',1,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(5,3,NULL,'Pending','Complaint submitted',3,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(6,4,NULL,'Pending','Complaint submitted',3,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(7,4,'Pending','Resolved','Chairs replaced from store',1,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(8,5,NULL,'Pending','Complaint submitted',4,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(9,5,'Pending','Rejected','Duplicate of earlier complaint',1,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(10,6,NULL,'Pending','Complaint submitted',4,'2026-12-19 15:02:14');
INSERT INTO "status_history" VALUES(11,6,'Pending','In Progress','Electrician assigned',1,'2026-12-19 15:02:14');
CREATE TABLE users (
    user_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name   TEXT    NOT NULL,
    reg_no      TEXT    NOT NULL UNIQUE,          -- registration no. or admin username
    password    TEXT    NOT NULL,                 -- salted hash (werkzeug)
    role        TEXT    NOT NULL CHECK (role IN ('student', 'admin')),
    created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
);
INSERT INTO "users" VALUES(1,'System Administrator','admin','b1426866ff583db2cafccf1cdc173dd8:5641500977f93f55c2ef87a5ff5042d0d7bcda7432213dba431f550582f33f42031f243a8887935425595332fe5ab68fb36a9c49449369a1b5f8858d3b715ba5','admin','2026-12-19 15:02:13');
INSERT INTO "users" VALUES(2,'Ali Raza','FA23-BSE-001','1fe02029c296fd162e52e6fa6ed4e3e0:5ebfd65430af28c2991c4e20697bfa085c1a7d7f328dad24628e04e3fbdfc526e7910d11e6dd67597e11e21809e1519183996b051678290fedf2741f0ba50302','student','2026-12-19 15:02:13');
INSERT INTO "users" VALUES(3,'Ayesha Khan','FA23-BSE-002','022e575c71c85a5bbc15e0f68dd2da0c:b2e285e0be1fc4c3ed63d3a6d19250f9c7b94c58126466884945e59b7c638804f053941359e5c75ffef12ca994d743a8b72fc8d2711a63eaea8a69b3e24463fa','student','2026-12-19 15:02:13');
INSERT INTO "users" VALUES(4,'Hamza Tariq','FA23-BSE-003','607ef6d742fa220fb0425d7aa61d007a:d0345e54f6590c779a0a5760958ae2fbc60696495b7a9497d5cb5d24928c715524357388faf4bd75f26d56889cec897d214ce9b700ff270dd092309e4fe4299b','student','2026-12-19 15:02:13');
DELETE FROM "sqlite_sequence";
INSERT INTO "sqlite_sequence" VALUES('categories',5);
INSERT INTO "sqlite_sequence" VALUES('users',4);
INSERT INTO "sqlite_sequence" VALUES('complaints',6);
INSERT INTO "sqlite_sequence" VALUES('status_history',11);
COMMIT;
