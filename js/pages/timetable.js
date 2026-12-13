/* ==========================================================================
   timetable.js — Weekly timetable builder (timetable.html)
   ========================================================================== */
(function () {
  'use strict';

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const PERIODS = ['09:00', '10:00', '11:00', '12:00', '13:00'];

  function renderClassOptions() {
    const select = document.getElementById('tt-class');
    if (!select) return;
    select.innerHTML = '<option value="">Select class</option>' +
      DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
  }

  function renderGrid(classId) {
    const wrap = document.getElementById('timetable-grid');
    if (!wrap) return;
    if (!classId) {
      wrap.innerHTML = '<p class="muted">Choose a class to view its timetable.</p>';
      return;
    }
    const rows = DB.all('timetable').filter(function (r) {
      return String(r.classId) === String(classId);
    });
    let html = '<table class="table"><thead><tr><th>Time</th>';
    DAYS.forEach(function (d) { html += '<th>' + d + '</th>'; });
    html += '</tr></thead><tbody>';
    PERIODS.forEach(function (p) {
      html += '<tr><td>' + p + '</td>';
      DAYS.forEach(function (d) {
        const cell = rows.find(function (r) { return r.day === d && r.period === p; });
        html += '<td>' + escapeHtml(cell ? DB.subjectName(cell.subjectId) : '—') + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';
    wrap.innerHTML = html;
  }

  function renderSubjectOptions() {
    const select = document.getElementById('tt-subject');
    if (!select) return;
    select.innerHTML = '<option value="">Select subject</option>' +
      DB.all('subjects').map(function (s) {
        return '<option value="' + s.id + '">' + escapeHtml(s.name) + '</option>';
      }).join('');
  }

  function renderDayOptions() {
    const select = document.getElementById('tt-day');
    if (!select) return;
    select.innerHTML = DAYS.map(function (d) {
      return '<option value="' + d + '">' + d + '</option>';
    }).join('');
  }

  function renderPeriodOptions() {
    const select = document.getElementById('tt-period');
    if (!select) return;
    select.innerHTML = PERIODS.map(function (p) {
      return '<option value="' + p + '">' + p + '</option>';
    }).join('');
  }

  function addSlot(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      classId: [required('Choose a class')],
      subjectId: [required('Choose a subject')]
    });
    if (!ok) return;
    const db = DB.load();
    if (!Array.isArray(db.timetable)) db.timetable = [];
    db.timetable = db.timetable.filter(function (r) {
      return !(String(r.classId) === String(form.classId.value) && r.day === form.day.value && r.period === form.period.value);
    });
    db.timetable.push({
      id: DB.nextId(db.timetable),
      classId: Number(form.classId.value),
      subjectId: Number(form.subjectId.value),
      day: form.day.value,
      period: form.period.value
    });
    DB.save(db);
    toast('Slot added');
    renderGrid(form.classId.value);
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderClassOptions();
    renderSubjectOptions();
    renderDayOptions();
    renderPeriodOptions();

    const classSelect = document.getElementById('tt-class');
    if (classSelect) classSelect.addEventListener('change', function () { renderGrid(classSelect.value); });

    const form = document.getElementById('slot-form');
    if (form) form.addEventListener('submit', addSlot);
  });
})();