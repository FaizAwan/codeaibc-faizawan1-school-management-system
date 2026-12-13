/* teachers.js — matches teachers.html: table #teachers-tbody, pager
   #teachers-pager, search #t-search, filter #t-status, modal
   #teacher-modal with fields name, subject, email, phone, status. */
(function () {
  'use strict';

  var state = { page: 1, perPage: 8, query: '', status: '', sortKey: '', sortDir: 1 };
  var editingId = null;

  function filtered() {
    var q = state.query.trim().toLowerCase();
    var rows = window.DB.all('teachers').filter(function (t) {
      var matchQ = !q ||
        String(t.name).toLowerCase().includes(q) ||
        String(t.email).toLowerCase().includes(q) ||
        String(t.subject).toLowerCase().includes(q);
      var matchS = !state.status || t.status === state.status;
      return matchQ && matchS;
    });
    if (state.sortKey) {
      rows = rows.slice().sort(function (a, b) {
        var x = a[state.sortKey], y = b[state.sortKey];
        return String(x).localeCompare(String(y)) * state.sortDir;
      });
    }
    return rows;
  }

  function render() {
    var tbody = document.getElementById('teachers-tbody');
    if (!tbody) { return; }
    var rows = filtered();
    var start = (state.page - 1) * state.perPage;
    var pageRows = rows.slice(start, start + state.perPage);

    if (!pageRows.length) {
      tbody.innerHTML = emptyRow(5, 'No teachers found.', 'Try a different search or filter.');
    } else {
      tbody.innerHTML = pageRows.map(function (t) {
        return '<tr>' +
          '<td><div class="cell-user"><span class="avatar">' + escapeHtml(initials(t.name)) + '</span>' + escapeHtml(t.name) + '</div></td>' +
          '<td>' + escapeHtml(t.subject || '—') + '</td>' +
          '<td>' + escapeHtml(t.email || '—') + '<br><span class="muted">' + escapeHtml(t.phone || '') + '</span></td>' +
          '<td><span class="badge badge--' + (t.status === 'active' ? 'success' : 'muted') + '">' + escapeHtml(t.status) + '</span></td>' +
          '<td class="cell-actions">' +
            '<button class="btn btn--ghost btn--sm" data-edit="' + t.id + '">Edit</button>' +
            '<button class="btn btn--danger btn--sm" data-delete="' + t.id + '">Delete</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    renderPagination(document.getElementById('teachers-pager'), rows.length, state.page, state.perPage, function (p) {
      state.page = p;
      render();
    });
  }

  function openForm(teacher) {
    editingId = teacher ? teacher.id : null;
    var title = document.getElementById('teacher-modal-title');
    if (title) { title.textContent = teacher ? 'Edit teacher' : 'Add teacher'; }
    var form = document.getElementById('teacher-form');
    if (!form) { return; }
    form.reset();
    if (teacher) {
      form.name.value = teacher.name || '';
      form.subject.value = teacher.subject || '';
      form.email.value = teacher.email || '';
      form.phone.value = teacher.phone || '';
      form.status.value = teacher.status || 'active';
    }
    openModal('teacher-modal');
  }

  function submitForm(event) {
    event.preventDefault();
    var form = event.target;
    var ok = validateForm(form, {
      name: [required('Name is required')],
      subject: [required('Subject is required')],
      email: [required('Email is required'), email()]
    });
    if (!ok) { return; }

    var payload = {
      name: form.name.value.trim(),
      subject: form.subject.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      status: form.status.value
    };

    if (editingId) {
      window.DB.update('teachers', editingId, payload);
      toast('Teacher updated');
    } else {
      window.DB.add('teachers', payload);
      toast('Teacher added');
    }
    closeModal('teacher-modal');
    render();
  }

  function handleTableClick(event) {
    var editBtn = event.target.closest('[data-edit]');
    var delBtn = event.target.closest('[data-delete]');
    if (editBtn) {
      var teacher = window.DB.all('teachers').find(function (t) { return String(t.id) === editBtn.dataset.edit; });
      if (teacher) { openForm(teacher); }
    }
    if (delBtn) {
      var id = delBtn.dataset.delete;
      confirmDialog('Delete teacher?', 'This action cannot be undone.', function () {
        window.DB.remove('teachers', id);
        toast('Teacher deleted');
        render();
      });
    }
  }

  function initSort() {
    document.querySelectorAll('#teachers-table .th-sort').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.dataset.sort;
        if (state.sortKey === key) { state.sortDir = -state.sortDir; }
        else { state.sortKey = key; state.sortDir = 1; }
        render();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    initSort();

    var addBtn = document.querySelector('[data-action="add-teacher"]');
    if (addBtn) { addBtn.addEventListener('click', function () { openForm(null); }); }

    var form = document.getElementById('teacher-form');
    if (form) { form.addEventListener('submit', submitForm); }

    var body = document.getElementById('teachers-tbody');
    if (body) { body.addEventListener('click', handleTableClick); }

    var search = document.getElementById('t-search');
    if (search) {
      search.addEventListener('input', function () {
        state.query = search.value;
        state.page = 1;
        render();
      });
    }

    var statusFilter = document.getElementById('t-status');
    if (statusFilter) {
      statusFilter.addEventListener('change', function () {
        state.status = statusFilter.value;
        state.page = 1;
        render();
      });
    }
  });
})();