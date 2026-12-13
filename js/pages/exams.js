/* ==========================================================================
   exams.js — Exam results entry and report (exams.html)
   ========================================================================== */
(function () {
  'use strict';

  function renderClassOptions() {
    const select = document.getElementById('exam-class');
    if (!select) return;
    select.innerHTML = '<option value="">Select class</option>' +
      DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
  }

  function renderStudentOptions(classId) {
    const select = document.getElementById('exam-student');
    if (!select) return;
    const students = DB.all('students').filter(function (s) {
      return !classId || String(s.classId) === String(classId);
    });
    select.innerHTML = '<option value="">Select student</option>' +
      students.map(function (s) {
        return '<option value="' + s.id + '">' + escapeHtml(s.name) + '</option>';
      }).join('');
  }

  function renderSubjectOptions() {
    const select = document.getElementById('exam-subject');
    if (!select) return;
    select.innerHTML = '<option value="">Select subject</option>' +
      DB.all('subjects').map(function (s) {
        return '<option value="' + s.id + '">' + escapeHtml(s.name) + '</option>';
      }).join('');
  }

  function renderResults() {
    const tbody = document.getElementById('results-body');
    if (!tbody) return;
    const rows = DB.all('results').slice().reverse();
    if (!rows.length) {
      tbody.innerHTML = emptyRow(6, 'No results recorded yet.');
      return;
    }
    tbody.innerHTML = rows.map(function (r) {
      const percent = r.marks && r.total ? Math.round((r.marks / r.total) * 100) : 0;
      return '<tr>' +
        '<td>' + escapeHtml(DB.studentName(r.studentId)) + '</td>' +
        '<td>' + escapeHtml(DB.subjectName(r.subjectId)) + '</td>' +
        '<td>' + escapeHtml(r.term || '—') + '</td>' +
        '<td>' + escapeHtml(String(r.marks || 0)) + ' / ' + escapeHtml(String(r.total || 0)) + '</td>' +
        '<td>' + percent + '%</td>' +
        '<td><span class="badge badge--' + (percent >= 50 ? 'success' : 'danger') + '">' + DB.gradeFor(percent) + '</span></td>' +
      '</tr>';
    }).join('');
  }

  function submitResult(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      studentId: [required('Choose a student')],
      subjectId: [required('Choose a subject')],
      marks: [required('Marks are required'), number('Marks must be a number')],
      total: [required('Total is required'), number('Total must be a number')]
    });
    if (!ok) return;

    DB.saveResult({
      studentId: Number(form.studentId.value),
      subjectId: Number(form.subjectId.value),
      term: form.term.value,
      marks: Number(form.marks.value),
      total: Number(form.total.value)
    });
    toast('Result saved');
    form.reset();
    renderResults();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderClassOptions();
    renderSubjectOptions();
    renderResults();

    const classSelect = document.getElementById('exam-class');
    if (classSelect) {
      classSelect.addEventListener('change', function () {
        renderStudentOptions(classSelect.value);
      });
    }

    const form = document.getElementById('result-form');
    if (form) form.addEventListener('submit', submitResult);
  });
})();