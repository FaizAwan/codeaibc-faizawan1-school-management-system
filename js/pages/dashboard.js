/* ==========================================================================
   dashboard.js — Home page widgets (index.html)
   ========================================================================== */
(function () {
  'use strict';

  function count(collection) {
    return DB.all(collection).length;
  }

  function renderStats() {
    const students = count('students');
    const teachers = count('teachers');
    const classes = count('classes');
    const fees = DB.all('fees');
    const collected = fees.reduce(function (sum, f) {
      return sum + (f.status === 'paid' ? Number(f.amount) || 0 : 0);
    }, 0);

    setText('stat-students', students);
    setText('stat-teachers', teachers);
    setText('stat-classes', classes);
    setText('stat-fees', formatMoney(collected));
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderRecentStudents() {
    const tbody = document.getElementById('recent-students');
    if (!tbody) return;
    const rows = DB.all('students').slice(-5).reverse();
    if (!rows.length) {
      tbody.innerHTML = emptyRow(4, 'No students yet.');
      return;
    }
    tbody.innerHTML = rows.map(function (s) {
      return '<tr>' +
        '<td><div class="cell-user"><span class="avatar">' + escapeHtml(initials(s.name)) + '</span>' + escapeHtml(s.name) + '</div></td>' +
        '<td>' + escapeHtml(s.roll || '—') + '</td>' +
        '<td>' + escapeHtml(DB.className(s.classId)) + '</td>' +
        '<td><span class="badge badge--' + (s.status === 'active' ? 'success' : 'muted') + '">' + escapeHtml(s.status) + '</span></td>' +
        '</tr>';
    }).join('');
  }

  function renderAnnouncements() {
    const list = document.getElementById('announcement-list');
    if (!list) return;
    const rows = DB.all('announcements').slice(0, 4);
    if (!rows.length) {
      list.innerHTML = '<li class="empty">No announcements.</li>';
      return;
    }
    list.innerHTML = rows.map(function (a) {
      return '<li class="notice">' +
        '<strong>' + escapeHtml(a.title) + '</strong>' +
        '<p class="muted">' + escapeHtml(a.body) + '</p>' +
        '<time class="muted">' + formatDate(a.date) + '</time>' +
        '</li>';
    }).join('');
  }

  function renderAttendanceSummary() {
    const el = document.getElementById('attendance-summary');
    if (!el) return;
    const students = DB.all('students');
    if (!students.length) {
      el.innerHTML = '<p class="muted">No attendance data yet.</p>';
      return;
    }
    el.innerHTML = students.slice(0, 5).map(function (s) {
      const rate = DB.attendanceRate(s.id);
      const pct = rate === null ? 0 : rate;
      return '<div class="meter">' +
        '<span class="meter__label">' + escapeHtml(s.name) + '</span>' +
        '<span class="meter__bar"><span style="width:' + pct + '%"></span></span>' +
        '<span class="meter__value">' + (rate === null ? '—' : pct + '%') + '</span>' +
        '</div>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderStats();
    renderRecentStudents();
    renderAnnouncements();
    renderAttendanceSummary();
  });
})();