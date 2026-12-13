/* ============================================================
   app.js — App shell: theme, sidebar, toasts, modals, helpers.
   Every helper is also exposed as a GLOBAL function so page
   scripts can call formatMoney(), escapeHtml(), toast(), etc.
   directly (this was the cause of the "formatMoney is not
   defined" error: helpers were previously locked inside the
   window.SMS namespace only).
   ============================================================ */

var D = window.DB;

/* ---------- Theme ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
}

function initTheme() {
  var saved = (D && D.settings && D.settings().theme) || 'light';
  applyTheme(saved);
  var btn = document.getElementById('theme-toggle') ||
    document.querySelector('[data-action="toggle-theme"]');
  if (btn) {
    btn.addEventListener('click', function () {
      var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      if (D && D.toggle) { D.toggle('theme'); }
    });
  }
}

/* ---------- Sidebar drawer ---------- */
function initSidebar() {
  var sidebar = document.getElementById('sidebar');
  var overlay = document.getElementById('sidebar-overlay') ||
    document.querySelector('.overlay[data-action="close-sidebar"]');
  var toggleBtn = document.getElementById('menu-toggle') ||
    document.getElementById('sidebar-toggle') ||
    document.querySelector('[data-action="toggle-sidebar"]');
  if (!sidebar || !toggleBtn) { return; }

  function open() {
    sidebar.classList.add('is-open');
    if (overlay) { overlay.classList.add('is-open'); overlay.hidden = false; }
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    sidebar.classList.remove('is-open');
    if (overlay) { overlay.classList.remove('is-open'); overlay.hidden = true; }
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  toggleBtn.addEventListener('click', function () {
    sidebar.classList.contains('is-open') ? close() : open();
  });
  if (overlay) { overlay.addEventListener('click', close); }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sidebar.classList.contains('is-open')) { close(); }
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1024) { close(); }
  });
}

/* ---------- Active nav highlighting ---------- */
function initActiveNav() {
  var page = document.body.getAttribute('data-page');
  if (!page) { return; }
  document.querySelectorAll('.sidebar__link, .nav-link').forEach(function (link) {
    var href = link.getAttribute('href') || '';
    var file = href.split('/').pop().replace('.html', '');
    if (file === page || (page === 'dashboard' && file === 'index')) {
      link.setAttribute('aria-current', 'page');
      link.classList.add('is-active');
    }
  });
}

/* ---------- Toasts ---------- */
function toast(message, type, timeout) {
  var region = document.getElementById('toast-region');
  if (!region) { return; }
  var el = document.createElement('div');
  el.className = 'toast toast--' + (type || 'info');
  el.setAttribute('role', 'status');
  el.textContent = message;
  region.appendChild(el);
  setTimeout(function () {
    el.style.opacity = '0';
    el.style.transform = 'translateX(20px)';
    setTimeout(function () { el.remove(); }, 200);
  }, timeout || 3000);
}

/* ---------- Confirm dialog ----------
   Supports both markup variants used in this project:
   - #confirm-body (app-style) or #confirm-text / #confirm-desc
   - close via [data-modal-close], [data-close] or [data-action="close-modal"] */
var confirmState = null;

function confirmDialog(title, message, onConfirm) {
  var modal = document.getElementById('confirm-modal');
  if (!modal) { return; }
  var titleEl = document.getElementById('confirm-title');
  var bodyEl = document.getElementById('confirm-body') ||
    document.getElementById('confirm-text') ||
    document.getElementById('confirm-desc');
  var ok = document.getElementById('confirm-ok');
  if (titleEl) { titleEl.textContent = title || 'Are you sure?'; }
  if (bodyEl) { bodyEl.textContent = message || ''; }
  confirmState = { onConfirm: onConfirm };
  openModal(modal);
  if (ok) { ok.focus(); }
}

function initConfirm() {
  var modal = document.getElementById('confirm-modal');
  if (!modal) { return; }
  var ok = document.getElementById('confirm-ok');
  if (ok) {
    ok.addEventListener('click', function () {
      var cb = confirmState && confirmState.onConfirm;
      closeModal(modal);
      if (typeof cb === 'function') { cb(); }
    });
  }
}

/* ---------- Generic modal open/close with focus trap ---------- */
var lastFocus = null;

function openModal(target) {
  var modal = typeof target === 'string' ? document.getElementById(target) : target;
  if (!modal) { return; }
  lastFocus = document.activeElement;
  modal.hidden = false;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  var focusable = modal.querySelectorAll('input,select,textarea,button,[href]');
  if (focusable.length) { focusable[0].focus(); }
  modal.addEventListener('keydown', trapFocus);
  document.addEventListener('keydown', onEsc);
}

function closeModal(target) {
  var modal = typeof target === 'string' ? document.getElementById(target) : target;
  if (!modal) { return; }
  modal.classList.remove('is-open');
  modal.hidden = true;
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  modal.removeEventListener('keydown', trapFocus);
  document.removeEventListener('keydown', onEsc);
  if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
}

function trapFocus(e) {
  if (e.key !== 'Tab') { return; }
  var modal = e.currentTarget;
  var focusable = modal.querySelectorAll('input,select,textarea,button,[href]');
  if (!focusable.length) { return; }
  var first = focusable[0];
  var last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function onEsc(e) {
  if (e.key === 'Escape') {
    var open = document.querySelector('.modal.is-open');
    if (open) { closeModal(open); }
  }
}

function initModalDismiss() {
  document.querySelectorAll('.modal').forEach(function (modal) {
    modal.addEventListener('click', function (e) {
      // Click on the backdrop itself (or an explicit close control) closes it.
      if (e.target === modal || e.target.classList.contains('modal__backdrop') ||
          e.target.closest('[data-modal-close], [data-close], [data-action="close-modal"]')) {
        closeModal(modal);
      }
    });
  });
}

/* ---------- Validation helpers ----------
   required()/email()/number()/phone() return validator functions so
   page scripts can write rules like: name: [required('Name is required')] */
function required(message) {
  return function (v) {
    return v && String(v).trim() ? '' : (message || 'This field is required.');
  };
}

function email(message) {
  return function (v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim())
      ? '' : (message || 'Enter a valid email address.');
  };
}

function number(message) {
  return function (v) {
    return v !== '' && !isNaN(Number(v)) ? '' : (message || 'Enter a number.');
  };
}

function phone(message) {
  return function (v) {
    if (!v) { return ''; } // optional field
    return /^[+\d][\d\s()-]{6,}$/.test(String(v)) ? '' : (message || 'Enter a valid phone number.');
  };
}

function setFieldError(input, message) {
  if (!input) { return; }
  var field = input.closest('.field');
  var err = field && (field.querySelector('.error-msg') || field.querySelector('.error'));
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    if (err) { err.textContent = message; err.classList.add('is-visible'); }
  } else {
    input.removeAttribute('aria-invalid');
    if (err) { err.textContent = ''; err.classList.remove('is-visible'); }
  }
}

function validateForm(form, rules) {
  var valid = true;
  Object.keys(rules).forEach(function (name) {
    var input = form.elements[name];
    if (!input || input.type === 'hidden') { return; }
    var rule = rules[name];
    var checks = Array.isArray(rule) ? rule : [rule];
    var msg = '';
    for (var i = 0; i < checks.length && !msg; i++) {
      var check = checks[i];
      if (typeof check === 'function') { msg = check(input.value, input) || ''; }
      else if (check === 'email') { msg = email()(input.value); }
      else if (check === 'required') { msg = required()(input.value); }
      else if (check === 'number') { msg = number()(input.value); }
      else if (check === 'phone') { msg = phone()(input.value); }
    }
    setFieldError(input, msg);
    if (msg) { valid = false; }
  });
  return valid;
}

/* ---------- Formatting ---------- */
function formatDate(iso) {
  if (!iso) { return '—'; }
  var d = new Date(iso);
  if (isNaN(d.getTime())) { return iso; }
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatMoney(n) {
  var num = Number(n) || 0;
  return '$' + num.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function initials(name) {
  if (!name) { return '?'; }
  return name.split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toUpperCase();
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ---------- Pagination ----------
   Signature used by page scripts:
   renderPagination(container, total, page, perPage, onChange) */
function renderPagination(container, total, page, perPage, onChange) {
  if (!container) { return; }
  var pages = Math.max(1, Math.ceil(total / perPage));
  var start = total === 0 ? 0 : (page - 1) * perPage + 1;
  var end = Math.min(total, page * perPage);
  var html = '<p class="pagination__info">Showing <strong>' + start + '–' + end +
    '</strong> of <strong>' + total + '</strong></p><div class="pagination__controls">';
  html += '<button class="page-btn" data-page="' + (page - 1) + '"' +
    (page <= 1 ? ' disabled' : '') + ' aria-label="Previous page">‹</button>';
  for (var p = 1; p <= pages; p++) {
    if (pages > 7 && p > 2 && p < pages - 1 && Math.abs(p - page) > 1) {
      if (p === 3) { html += '<span class="muted" aria-hidden="true">…</span>'; }
      continue;
    }
    html += '<button class="page-btn" data-page="' + p + '"' +
      (p === page ? ' aria-current="page"' : '') + '>' + p + '</button>';
  }
  html += '<button class="page-btn" data-page="' + (page + 1) + '"' +
    (page >= pages ? ' disabled' : '') + ' aria-label="Next page">›</button></div>';
  container.innerHTML = html;
  container.querySelectorAll('.page-btn[data-page]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = Number(btn.getAttribute('data-page'));
      if (target >= 1 && target <= pages && target !== page) { onChange(target); }
    });
  });
}

/* ---------- Loading skeleton ---------- */
function showSkeleton(tbody, cols, rows) {
  if (!tbody) { return; }
  var html = '';
  for (var r = 0; r < (rows || 5); r++) {
    html += '<tr>';
    for (var c = 0; c < cols; c++) {
      html += '<td><div class="skeleton" style="width:' + (60 + Math.random() * 40) + '%"></div></td>';
    }
    html += '</tr>';
  }
  tbody.innerHTML = html;
}

/* ---------- Empty state row ---------- */
function emptyRow(cols, title, message) {
  return '<tr><td colspan="' + cols + '" class="empty">' +
    '<strong>' + escapeHtml(title || 'Nothing here yet') + '</strong><br>' +
    '<span class="muted">' + escapeHtml(message || 'Try adjusting your filters.') + '</span>' +
    '</td></tr>';
}

/* ---------- Auth guard ---------- */
function requireAuth() {
  if (D && D.isSignedIn && !D.isSignedIn()) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/* ---------- Sign out (id + data-action variants) ---------- */
function initSignOut() {
  var btn = document.getElementById('sign-out') ||
    document.querySelector('[data-action="logout"]');
  if (!btn) { return; }
  btn.addEventListener('click', function (e) {
    e.preventDefault();
    if (D && D.signOut) { D.signOut(); }
    window.location.href = 'login.html';
  });
}

/* ---------- User chip ---------- */
function initUserChip() {
  var chip = document.querySelector('.user-chip');
  if (!chip || !D) { return; }
  var u = D.user() || { name: 'Admin User' };
  var av = chip.querySelector('[data-user-avatar]');
  var nm = chip.querySelector('[data-user-name]');
  if (av) { av.textContent = initials(u.name); }
  if (nm) { nm.textContent = u.name; }
  // Fill any [data-user-name] placeholders in the page body too.
  document.querySelectorAll('[data-user-name]').forEach(function (el) {
    if (!nm || el !== nm) { el.textContent = u.name; }
  });
}

/* ---------- Generic data-action dispatcher ---------- */
function initDataActions() {
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) { return; }
    var action = el.getAttribute('data-action');
    if (action === 'toggle-theme') { return; } // handled in initTheme
    if (action === 'logout') { return; }       // handled in initSignOut
    if (action === 'close-sidebar') { return; } // handled in initSidebar
    if (action === 'close-modal') {
      var modal = el.closest('.modal');
      if (modal) { closeModal(modal); }
    }
  });
}

/* ---------- Boot ---------- */
document.addEventListener('DOMContentLoaded', function () {
  initTheme();
  initSidebar();
  initActiveNav();
  initConfirm();
  initModalDismiss();
  initSignOut();
  initUserChip();
  initDataActions();
});

/* ---------- Public API (namespace + globals) ---------- */
window.SMS = {
  toast: toast,
  confirm: confirmDialog,
  openModal: openModal,
  closeModal: closeModal,
  validateForm: validateForm,
  setFieldError: setFieldError,
  formatDate: formatDate,
  formatMoney: formatMoney,
  initials: initials,
  escapeHtml: escapeHtml,
  renderPagination: renderPagination,
  showSkeleton: showSkeleton,
  emptyRow: emptyRow,
  requireAuth: requireAuth,
  applyTheme: applyTheme
};