/* ==========================================================================
   data.js — Local data layer for the School Management System
   All data lives in localStorage so the app works without a backend.
   Every page loads this file first, then js/app.js, then its own page script.
   ========================================================================== */

const DB_KEY = 'sms_db_v1';
const SESSION_KEY = 'sms_session_v1';

/* ---------- Seed data (first run, or after a reset) ---------- */
function seed() {
  return {
    students: [
      { id: 1, name: 'Aarav Sharma', email: 'aarav.sharma@example.com', phone: '9876543210', classId: 1, roll: 'S-001', gender: 'Male', dob: '2012-04-11', guardian: 'Rakesh Sharma', address: '12 Rose Lane, Pune', status: 'active' },
      { id: 2, name: 'Diya Patel', email: 'diya.patel@example.com', phone: '9876500011', classId: 1, roll: 'S-002', gender: 'Female', dob: '2012-07-02', guardian: 'Nilesh Patel', address: '4 Lake View, Surat', status: 'active' },
      { id: 3, name: 'Kabir Singh', email: 'kabir.singh@example.com', phone: '9812345678', classId: 2, roll: 'S-003', gender: 'Male', dob: '2011-01-19', guardian: 'Manpreet Singh', address: '88 Green Park, Delhi', status: 'active' },
      { id: 4, name: 'Ananya Rao', email: 'ananya.rao@example.com', phone: '9900112233', classId: 2, roll: 'S-004', gender: 'Female', dob: '2011-09-30', guardian: 'Suresh Rao', address: '5 Hill Road, Bengaluru', status: 'active' },
      { id: 5, name: 'Ishaan Verma', email: 'ishaan.verma@example.com', phone: '9765432109', classId: 3, roll: 'S-005', gender: 'Male', dob: '2010-03-25', guardian: 'Alok Verma', address: '21 Park Street, Kolkata', status: 'active' },
      { id: 6, name: 'Meera Nair', email: 'meera.nair@example.com', phone: '9845098450', classId: 3, roll: 'S-006', gender: 'Female', dob: '2010-11-08', guardian: 'Rajan Nair', address: '9 Marine Drive, Kochi', status: 'inactive' },
      { id: 7, name: 'Rohan Gupta', email: 'rohan.gupta@example.com', phone: '9701234567', classId: 1, roll: 'S-007', gender: 'Male', dob: '2012-06-14', guardian: 'Vikram Gupta', address: '33 MG Road, Jaipur', status: 'active' },
      { id: 8, name: 'Sara Khan', email: 'sara.khan@example.com', phone: '9654321098', classId: 2, roll: 'S-008', gender: 'Female', dob: '2011-12-21', guardian: 'Imran Khan', address: '7 Charminar Rd, Hyderabad', status: 'active' }
    ],
    teachers: [
      { id: 1, name: 'Priya Menon', email: 'priya.menon@example.com', phone: '9811122233', subject: 'Mathematics', qualification: 'M.Sc, B.Ed', joinDate: '2018-06-01', status: 'active' },
      { id: 2, name: 'Arjun Desai', email: 'arjun.desai@example.com', phone: '9822233344', subject: 'Science', qualification: 'M.Sc Physics', joinDate: '2019-07-15', status: 'active' },
      { id: 3, name: 'Neha Joshi', email: 'neha.joshi@example.com', phone: '9833344455', subject: 'English', qualification: 'M.A English', joinDate: '2020-04-20', status: 'active' },
      { id: 4, name: 'Rahul Iyer', email: 'rahul.iyer@example.com', phone: '9844455566', subject: 'Social Studies', qualification: 'M.A History', joinDate: '2017-08-10', status: 'active' },
      { id: 5, name: 'Kavya Reddy', email: 'kavya.reddy@example.com', phone: '9855566677', subject: 'Computer Science', qualification: 'B.Tech, MCA', joinDate: '2021-01-05', status: 'active' }
    ],
    classes: [
      { id: 1, name: 'Grade 6', section: 'A', room: 'R-101', teacherId: 1, capacity: 40, fee: 4500 },
      { id: 2, name: 'Grade 7', section: 'A', room: 'R-102', teacherId: 2, capacity: 40, fee: 5000 },
      { id: 3, name: 'Grade 8', section: 'B', room: 'R-201', teacherId: 3, capacity: 35, fee: 5500 }
    ],
    subjects: [
      { id: 1, name: 'Mathematics', classId: 1, teacherId: 1 },
      { id: 2, name: 'Science', classId: 1, teacherId: 2 },
      { id: 3, name: 'English', classId: 2, teacherId: 3 },
      { id: 4, name: 'Social Studies', classId: 2, teacherId: 4 },
      { id: 5, name: 'Computer Science', classId: 3, teacherId: 5 }
    ],
    attendance: [],
    results: [],
    fees: [],
    timetable: [],
    announcements: [
      { id: 1, title: 'Mid-term exams start next Monday', body: 'Please check the timetable page for the full exam schedule.', date: '2024-09-02', audience: 'all' },
      { id: 2, title: 'Annual sports day', body: 'Sports day will be held on 25th September. Register with your class teacher.', date: '2024-09-10', audience: 'students' }
    ],
    settings: {
      schoolName: 'Springfield Public School',
      academicYear: '2024-2025',
      theme: 'light',
      currency: '₹'
    },
    user: null
  };
}

/* ---------- Internal helpers ---------- */
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(DB_KEY);
  } catch (err) {
    raw = null;
  }
  if (!raw) {
    const fresh = seed();
    save(fresh);
    return fresh;
  }
  try {
    const parsed = JSON.parse(raw);
    // Merge with seed so newly added collections always exist.
    return Object.assign(seed(), parsed);
  } catch (err) {
    const fresh = seed();
    save(fresh);
    return fresh;
  }
}

function save(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    /* storage full or unavailable — ignore */
  }
  return db;
}

/* ---------- Generic collection helpers ---------- */
function all(collection) {
  const db = load();
  return Array.isArray(db[collection]) ? db[collection] : [];
}

function add(collection, item) {
  const db = load();
  if (!Array.isArray(db[collection])) db[collection] = [];
  item.id = nextId(db[collection]);
  db[collection].push(item);
  save(db);
  return item;
}

function update(collection, id, patch) {
  const db = load();
  const list = db[collection] || [];
  const idx = list.findIndex(function (row) { return String(row.id) === String(id); });
  if (idx === -1) return null;
  list[idx] = Object.assign({}, list[idx], patch, { id: list[idx].id });
  save(db);
  return list[idx];
}

function remove(collection, id) {
  const db = load();
  const list = db[collection] || [];
  const next = list.filter(function (row) { return String(row.id) !== String(id); });
  db[collection] = next;
  save(db);
  return next.length !== list.length;
}

function nextId(list) {
  return list.reduce(function (max, row) {
    return Math.max(max, Number(row.id) || 0);
  }, 0) + 1;
}

/* ---------- Attendance ---------- */
function saveAttendance(date, classId, records) {
  const db = load();
  if (!Array.isArray(db.attendance)) db.attendance = [];
  // Replace any existing records for this date + class with fresh ones.
  db.attendance = db.attendance.filter(function (row) {
    return !(row.date === date && String(row.classId) === String(classId));
  });
  Object.keys(records).forEach(function (studentId) {
    db.attendance.push({
      id: nextId(db.attendance),
      date: date,
      classId: Number(classId),
      studentId: Number(studentId),
      status: records[studentId]
    });
  });
  save(db);
  return true;
}

function attendanceFor(date, classId) {
  return all('attendance').filter(function (row) {
    return row.date === date && String(row.classId) === String(classId);
  });
}

function attendanceRate(studentId) {
  const rows = all('attendance').filter(function (r) {
    return String(r.studentId) === String(studentId);
  });
  if (!rows.length) return null;
  const present = rows.filter(function (r) { return r.status === 'present'; }).length;
  return Math.round((present / rows.length) * 100);
}

/* ---------- Results ---------- */
function saveResult(payload) {
  const db = load();
  if (!Array.isArray(db.results)) db.results = [];
  const existing = db.results.find(function (r) {
    return String(r.studentId) === String(payload.studentId) &&
      String(r.subjectId) === String(payload.subjectId) &&
      r.term === payload.term;
  });
  if (existing) {
    Object.assign(existing, payload);
  } else {
    payload.id = nextId(db.results);
    db.results.push(payload);
  }
  save(db);
  return payload;
}

function gradeFor(percent) {
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'B';
  if (percent >= 60) return 'C';
  if (percent >= 50) return 'D';
  if (percent >= 40) return 'E';
  return 'F';
}

/* ---------- Settings & session ---------- */
function saveSettings(patch) {
  const db = load();
  db.settings = Object.assign({}, db.settings, patch);
  save(db);
  return db.settings;
}

function settings() {
  return load().settings || seed().settings;
}

function saveUser(user) {
  const db = load();
  db.user = user;
  save(db);
  try {
    if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else localStorage.removeItem(SESSION_KEY);
  } catch (err) { /* ignore */ }
  return user;
}

function user() {
  const db = load();
  if (db.user) return db.user;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function isSignedIn() {
  return !!user();
}

function signIn(email, password) {
  const name = email ? email.split('@')[0].replace(/[._-]+/g, ' ') : 'Admin User';
  const pretty = name.split(' ').map(function (w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
  const account = {
    name: pretty || 'Admin User',
    email: email || 'admin@northwood.school',
    role: 'Administrator',
    signedInAt: new Date().toISOString()
  };
  saveUser(account);
  return account;
}

function signOut() {
  saveUser(null);
}

/* ---------- Lookup helpers ---------- */
function className(id) {
  const row = all('classes').find(function (c) { return String(c.id) === String(id); });
  return row ? row.name + ' - ' + row.section : '—';
}

function teacherName(id) {
  const row = all('teachers').find(function (t) { return String(t.id) === String(id); });
  return row ? row.name : '—';
}

function studentName(id) {
  const row = all('students').find(function (s) { return String(s.id) === String(id); });
  return row ? row.name : '—';
}

function subjectName(id) {
  const row = all('subjects').find(function (s) { return String(s.id) === String(id); });
  return row ? row.name : '—';
}

/* ---------- Theme toggle + full reset ---------- */
function toggle(key) {
  const current = settings();
  const next = Object.assign({}, current);
  next[key] = current[key] === 'dark' ? 'light' : 'dark';
  saveSettings(next);
  return next[key];
}

function reset() {
  const fresh = seed();
  save(fresh);
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (err) { /* ignore */ }
  return fresh;
}

/* Expose a single global namespace so page scripts can use it. */
window.DB = {
  seed: seed,
  load: load,
  save: save,
  all: all,
  add: add,
  update: update,
  remove: remove,
  nextId: nextId,
  saveAttendance: saveAttendance,
  attendanceFor: attendanceFor,
  attendanceRate: attendanceRate,
  saveResult: saveResult,
  gradeFor: gradeFor,
  saveSettings: saveSettings,
  settings: settings,
  saveUser: saveUser,
  user: user,
  isSignedIn: isSignedIn,
  signIn: signIn,
  signOut: signOut,
  className: className,
  teacherName: teacherName,
  studentName: studentName,
  subjectName: subjectName,
  toggle: toggle,
  reset: reset
};