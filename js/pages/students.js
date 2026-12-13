/* students.js — matches students.html: table #students-tbody, pager
   #students-pager, search #s-search, filters #s-class / #s-status,
   modal #student-modal with fields name, id, classId, status,
   guardian, guardianEmail, dob, phone. */
(function () {
  'use strict';

  var state = { page: 1, perPage: 8, query: '', classId: '', status: '', sortKey: '', sortDir: 1 };
  var editingId = null;

  function filtered() {
    var q = state.query.trim().toLowerCase();
    var rows = window.DB.all('students').filter(function (s) {
      var matchQ = !q ||
        String(s.name).toLowerCase().includes(q) ||
        String(s.guardian).toLowerCase().includes(q) ||
        String(s.id).toLowerCase().includes(q);
      var matchC = !state.classId || String(s.classId) === String(state.classId);
      var matchS = !state.status || s.status === state.status;
      return matchQ && matchC && matchS;
    });
    if (state.sortKey) {
      rows = rows.slice().sort(function (a, b) {
        var x = a[state.sortKey], y = b[state.sortKey];
        if (typeof x === 'number' && typeof y === 'number') { return (x - y) * state.sortDir; }
        return String(x).localeCompare(String(y)) * state.sortDir;
      });
    }
    return rows;
  }

  function renderClassFilter() {
    var select = document.getElementById('s-class');
    if (!select) { return; }
    var current = select.value;
    select.innerHTML = '<option value="">All classes</option>' +
      window.DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '">' + escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
    select.value = current;
  }

  function renderClassOptions(selected) {
    var select = document.getElementById('f-class');
    if (!select) { return; }
    select.innerHTML = '<option value="">Select class</option>' +
      window.DB.all('classes').map(function (c) {
        return '<option value="' + c.id + '"' +
          (String(c.id) === String(selected) ? ' selected' : '') + '>' +
          escapeHtml(c.name + ' - ' + c.section) + '</option>';
      }).join('');
  }

  function render() {
    var tbody = document.getElementById('students-tbody');
    if (!tbody) { return; }
    var rows = filtered();
    var start = (state.page - 1) * state.perPage;
    var pageRows = rows.slice(start, start + state.perPage);

    if (!pageRows.length) {
      tbody.innerHTML = emptyRow(6, 'No students found.', 'Try a different search or filter.');
    } else {
      tbody.innerHTML = pageRows.map(function (s) {
        return '<tr>' +
          '<td><div class="cell-user"><span class="avatar">' + escapeHtml(initials(s.name)) + '</span>' + escapeHtml(s.name) + '</div></td>' +
          '<td>' + escapeHtml(s.id) + '</td>' +
          '<td>' + escapeHtml(window.DB.className(s.classId)) + '</td>' +
          '<td>' + escapeHtml(s.guardian || '—') + '</td>' +
          '<td><span class="badge badge--' + (s.status === 'active' ? 'success' : 'muted') + '">' + escapeHtml(s.status) + '</span></td>' +
          '<td class="cell-actions">' +
            '<button class="btn btn--ghost btn--sm" data-edit="' + s.id + '">Edit</button>' +
            '<button class="btn btn--danger btn--sm" data-delete="' + s.id + '">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    renderPagination(document.getElementById('students-pager'), rows.length, state.page, state.perPage, function (p) {
      state.page = p;
      render();
    });
  }

  function openForm(student) {
    editingId = student ? student.id : null;
    var title = document.getElementById('student-modal-title');
    if (title) { title.textContent = student ? 'Edit student' : 'Add student'; }
    var form = document.getElementById('student-form');
    if (!form) { return; }
    form.reset();
    renderClassOptions(student ? student.classId : '');
    if (student) {
      document.getElementById('f-id').value = student.id;
      document.getElementById('f-name').value = student.name || '';
      document.getElementById('f-status').value = student.status || 'active';
      document.getElementById('f-guardian').value = student.guardian || '';
      document.getElementById('f-guardian-email').value = student.guardianEmail || student.email || '';
      document.getElementById('f-dob').value = student.dob || '';
      document.getElementById('f-phone').value = student.phone || '';
    }
    openModal('student-modal');
  }

  function submitForm(event) {
    event.preventDefault();
    var form = event.target;
    var ok = validateForm(form, {
      name: [required('Name is required')],
      classId: [required('Class is required')],
      guardian: [required('Guardian name is required')],
      guardianEmail: [required('Guardian email is required'), email()]
    });
    if (!ok) { return; }

    var idField = document.getElementById('f-id');
    var payload = {
      name: document.getElementById('f-name').value.trim(),
      classId: Number(document.getElementById('f-class').value) || null,
      status: document.getElementById('f-status').value,
      guardian: document.getElementById('f-guardian').value.trim(),
      guardianEmail: document.getElementById('f-guardian-email').value.trim(),
      dob: document.getElementById('f-dob').value,
      phone: document.getElementById('f-phone').value.trim()
    };

    if (editingId) {
      window.DB.update('students', editingId, payload);
      toast('Student updated');
    } else {
      payload.id = idField && idField.value.trim() ? idField.value.trim() : String(window.DB.nextId(window.DB.all('students')));
      payload.email = payload.guardianEmail;
      window.DB.add('students', payload);
      toast('Student added');
    }
    closeModal('student-modal');
    render();
  }

  function handleTableClick(event) {
    var editBtn = event.target.closest('[data-edit]');
    var delBtn = event.target.closest('[data-delete]');
    if (editBtn) {
      var student = window.DB.all('students').find(function (s) { return String(s.id) === editBtn.dataset.edit; });
      if (student) { openForm(student); }
    }
    if (delBtn) {
      var id = delBtn.dataset.delete;
      confirmDialog('Delete student?', 'This action cannot be undone.', function () {
        window.DB.remove('students', id);
        toast('Student deleted');
        render();
      });
    }
  }

  function initSort() {
    document.querySelectorAll('#students-table .th-sort').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.sort;
        if (state.sortKey === key) { state.sortDir = -state.sortDir; }
        else { state.sortKey = key; state.sortDir = 1; }
        render();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderClassFilter();
    render();
    initSort();

    var addBtn = document.querySelector('[data-action="add-student"]');
    if (addBtn) { addBtn.addEventListener('click', function () { openForm(null); }); }

    var form = document.getElementById('student-form');
    if (form) { form.addEventListener('submit', submitForm); }

    var body = document.getElementById('students-tbody');
    if (body) { body.addEventListener('click', handleTableClick); }

    var search = document.getElementById('s-search');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value;
        state.page = 1;
        render();
      });
    }

    var classFilter = document.getElementById('s-class');
    if (classFilter) {
      classFilter.addEventListener('change', function () {
        state.classId = classFilter.value;
        state.page = 1;
        render();
      });
    }

    var statusFilter = document.getElementById('s-status');
    if (statusFilter) {
      statusFilter.addEventListener('change', function () {
        state.status = statusFilter.value;
        state.page = 1;
        render();
      });
    }
  });
})();