/* ==========================================================================
   announcements.js — Notice board (announcements.html)
   ========================================================================== */
(function () {
  'use strict';

  function render() {
    const list = document.getElementById('announcements-list');
    if (!list) return;
    const rows = DB.all('announcements').slice().reverse();
    if (!rows.length) {
      list.innerHTML = '<li class="empty">No announcements yet.</li>';
      return;
    }
    list.innerHTML = rows.map(function (a) {
      return '<li class="notice">' +
        '<div class="notice__head">' +
          '<strong>' + escapeHtml(a.title) + '</strong>' +
          '<button class="btn btn--danger btn--sm" data-delete="' + a.id + '">Delete</button>' +
        '</div>' +
        '<p>' + escapeHtml(a.body) + '</p>' +
        '<div class="notice__meta"><time class="muted">' + formatDate(a.date) + '</time>' +
          '<span class="badge badge--muted">' + escapeHtml(a.audience) + '</span></div>' +
      '</li>';
    }).join('');
  }

  function addAnnouncement(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      title: [required('Title is required')],
      body: [required('Message is required')]
    });
    if (!ok) return;
    DB.add('announcements', {
      title: form.title.value.trim(),
      body: form.body.value.trim(),
      audience: form.audience.value,
      date: form.date.value || new Date().toISOString().slice(0, 10)
    });
    toast('Announcement posted');
    form.reset();
    render();
  }

  function handleClick(event) {
    const delBtn = event.target.closest('[data-delete]');
    if (!delBtn) return;
    confirmDialog('Delete announcement?', 'This action cannot be undone.', function () {
      DB.remove('announcements', delBtn.dataset.delete);
      toast('Announcement deleted');
      render();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    render();
    const form = document.getElementById('announcement-form');
    if (form) {
      const dateInput = form.querySelector('[name="date"]');
      if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
      form.addEventListener('submit', addAnnouncement);
    }
    const list = document.getElementById('announcements-list');
    if (list) list.addEventListener('click', handleClick);
  });
})();