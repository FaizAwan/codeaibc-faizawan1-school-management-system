/* ==========================================================================
   classes.js — Class list, add / edit / delete (classes.html)
   ========================================================================== */
(function () {
  'use strict';

  let editingId = null;

  function render() {
    const tbody = document.getElementById('classes-body');
    if (!tbody) return;
    const rows = DB.all('classes');
    if (!rows.length) {
      tbody.innerHTML = emptyRow(6, 'No classes yet.');
      return;
    }
    tbody.innerHTML = rows.map(function (c) {
      const count = DB.all('students').filter(function (s) {
        return String(s.classId) === String(c.id);
      }).length;
      return '<tr>' +
        '<td><strong>' + escapeHtml(c.name) + '</strong></td>' +
        '<td>' + escapeHtml(c.section || '—') + '</td>' +
        '<td>' + escapeHtml(c.room || '—') + '</td>' +
        '<td>' + escapeHtml(DB.teacherName(c.teacherId)) + '</td>' +
        '<td>' + count + ' / ' + (c.capacity || '—') + '</td>' +
        '<td class="cell-actions">' +
          '<button class="btn btn--ghost btn--sm" data-edit="' + c.id + '">Edit</button>' +
          '<button class="btn btn--danger btn--sm" data-delete="' + c.id + '">Delete</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function renderTeacherOptions(selected) {
    const select = document.getElementById('class-teacher');
    if (!select) return;
    select.innerHTML = '<option value="">Select teacher</option>' +
      DB.all('teachers').map(function (t) {
        return '<option value="' + t.id + '"' + (String(t.id) === String(selected) ? ' selected' : '') + '>' +
          escapeHtml(t.name) + '</option>';
      }).join('');
  }

  function openForm(cls) {
    editingId = cls ? cls.id : null;
    const title = document.getElementById('class-modal-title');
    if (title) title.textContent = cls ? 'Edit class' : 'Add class';
    const form = document.getElementById('class-form');
    if (!form) return;
    form.reset();
    renderTeacherOptions(cls ? cls.teacherId : '');
    if (cls) {
      form.name.value = cls.name || '';
      form.section.value = cls.section || '';
      form.room.value = cls.room || '';
      form.capacity.value = cls.capacity || '';
      form.fee.value = cls.fee || '';
    }
    openModal('class-modal');
  }

  function submitForm(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      name: [required('Class name is required')],
      capacity: [number('Capacity must be a number')]
    });
    if (!ok) return;

    const payload = {
      name: form.name.value.trim(),
      section: form.section.value.trim(),
      room: form.room.value.trim(),
      teacherId: Number(form.teacherId.value) || null,
      capacity: Number(form.capacity.value) || 0,
      fee: Number(form.fee.value) || 0
    };

    if (editingId) {
      DB.update('classes', editingId, payload);
      toast('Class updated');
    } else {
      DB.add('classes', payload);
      toast('Class added');
    }
    closeModal('class-modal');
    render();
  }

  function handleTableClick(event) {
    const editBtn = event.target.closest('[data-edit]');
    const delBtn = event.target.closest('[data-delete]');
    if (editBtn) {
      const cls = DB.all('classes').find(function (c) { return String(c.id) === editBtn.dataset.edit; });
      if (cls) openForm(cls);
    }
    if (delBtn) {
      const id = delBtn.dataset.delete;
      confirmDialog('Delete class?', 'Students in this class will keep their record but lose the class link.', function () {
        DB.remove('classes', id);
        toast('Class deleted');
        render();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();

    const addBtn = document.getElementById('add-class');
    if (addBtn) addBtn.addEventListener('click', function () { openForm(null); });

    const form = document.getElementById('class-form');
    if (form) form.addEventListener('submit', submitForm);

    const body = document.getElementById('classes-body');
    if (body) body.addEventListener('click', handleTableClick);
  });
})();