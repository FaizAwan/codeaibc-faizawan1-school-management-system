/* ==========================================================================
   attendance.js — Daily attendance register (attendance.html)
   ========================================================================== */
(function () {
  'use strict';

  let currentClassId = '';

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function renderClassOptions() {
    const select = document.getElementById('attendance-class');
    if (!select) return;
    select.innerHTML = '<option value="">Select class</option>' +
      DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
  }

  function renderRegister() {
    const tbody = document.getElementById('attendance-body');
    const dateInput = document.getElementById('attendance-date');
    if (!tbody) return;
    if (!currentClassId) {
      tbody.innerHTML = emptyRow(4, 'Choose a class to mark attendance.');
      return;
    }
    const date = dateInput ? dateInput.value : today();
    const students = DB.all('students').filter(function (s) {
      return String(s.classId) === String(currentClassId);
    });
    if (!students.length) {
      tbody.innerHTML = emptyRow(4, 'No students in this class.');
      return;
    }
    const existing = DB.attendanceFor(date, currentClassId);
    tbody.innerHTML = students.map(function (s) {
      const record = existing.find(function (r) { return String(r.studentId) === String(s.id); });
      const status = record ? record.status : 'present';
      return '<tr>' +
        '<td><div class="cell-user"><span class="avatar">' + escapeHtml(initials(s.name)) + '</span>' + escapeHtml(s.name) + '</div></td>' +
        '<td>' + escapeHtml(s.roll || '—') + '</td>' +
        '<td>' +
          '<select class="input input--sm" data-student="' + s.id + '">' +
            '<option value="present"' + (status === 'present' ? ' selected' : '') + '>Present</option>' +
            '<option value="absent"' + (status === 'absent' ? ' selected' : '') + '>Absent</option>' +
            '<option value="late"' + (status === 'late' ? ' selected' : '') + '>Late</option>' +
          '</select>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function save() {
    if (!currentClassId) {
      toast('Select a class first');
      return;
    }
    const dateInput = document.getElementById('attendance-date');
    const date = dateInput ? dateInput.value : today();
    const selects = document.querySelectorAll('#attendance-body [data-student]');
    const records = {};
    selects.forEach(function (sel) {
      records[sel.dataset.student] = sel.value;
    });
    DB.saveAttendance(date, currentClassId, records);
    toast('Attendance saved for ' + formatDate(date));
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderClassOptions();
    const dateInput = document.getElementById('attendance-date');
    if (dateInput) dateInput.value = today();

    const classSelect = document.getElementById('attendance-class');
    if (classSelect) {
      classSelect.addEventListener('change', function () {
        currentClassId = classSelect.value;
        renderRegister();
      });
    }

    if (dateInput) dateInput.addEventListener('change', renderRegister);

    const saveBtn = document.getElementById('save-attendance');
    if (saveBtn) saveBtn.addEventListener('click', save);
  });
})();