/* ==========================================================================
   profile.js — Signed-in user profile (profile.html)
   ========================================================================== */
(function () {
  'use strict';

  function fill() {
    const u = DB.user() || { name: 'Admin User', email: 'admin@school.test', role: 'Administrator' };
    setText('profile-name', u.name);
    setText('profile-email', u.email);
    setText('profile-role', u.role);
    const avatar = document.getElementById('profile-avatar');
    if (avatar) avatar.textContent = initials(u.name);
    const form = document.getElementById('profile-form');
    if (form) {
      form.name.value = u.name || '';
      form.email.value = u.email || '';
      form.role.value = u.role || 'Administrator';
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function save(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      name: [required('Name is required')],
      email: [required('Email is required'), email()]
    });
    if (!ok) return;
    DB.saveUser({
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      role: form.role.value,
      signedInAt: (DB.user() && DB.user().signedInAt) || new Date().toISOString()
    });
    toast('Profile updated');
    fill();
  }

  document.addEventListener('DOMContentLoaded', function () {
    fill();
    const form = document.getElementById('profile-form');
    if (form) form.addEventListener('submit', save);
  });
})();