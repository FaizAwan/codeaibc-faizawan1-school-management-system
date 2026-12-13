/* ==========================================================================
   settings.js — App settings, theme, data reset (settings.html)
   ========================================================================== */
(function () {
  'use strict';

  function fill() {
    const s = DB.settings();
    const form = document.getElementById('settings-form');
    if (!form) return;
    form.schoolName.value = s.schoolName || '';
    form.academicYear.value = s.academicYear || '';
    form.currency.value = s.currency || '₹';
    form.theme.value = s.theme || 'light';
  }

  function save(event) {
    event.preventDefault();
    const form = event.target;
    DB.saveSettings({
      schoolName: form.schoolName.value.trim(),
      academicYear: form.academicYear.value.trim(),
      currency: form.currency.value.trim() || '₹',
      theme: form.theme.value
    });
    applyTheme(DB.settings().theme);
    toast('Settings saved');
  }

  function resetData() {
    confirmDialog('Reset all data?', 'This deletes every student, teacher, class and record, then restores the demo data.', function () {
      DB.reset();
      toast('Data reset to demo values');
      fill();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    fill();
    const form = document.getElementById('settings-form');
    if (form) form.addEventListener('submit', save);
    const resetBtn = document.getElementById('reset-data');
    if (resetBtn) resetBtn.addEventListener('click', resetData);
  });
})();