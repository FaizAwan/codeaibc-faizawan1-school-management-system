/* ==========================================================================
   fees.js — Fee records and payment status (fees.html)
   ========================================================================== */
(function () {
  'use strict';

  function renderStudentOptions() {
    const select = document.getElementById('fee-student');
    if (!select) return;
    select.innerHTML = '<option value="">Select student</option>' +
      DB.all('students').map(function (s) {
        return '<option value="' + s.id + '">' + escapeHtml(s.name) + '</option>';
      }).join('');
  }

  function renderSummary() {
    const el = document.getElementById('fee-summary');
    if (!el) return;
    const fees = DB.all('fees');
    const paid = fees.filter(function (f) { return f.status === 'paid'; })
      .reduce(function (sum, f) { return sum + (Number(f.amount) || 0); }, 0);
    const due = fees.filter(function (f) { return f.status !== 'paid'; })
      .reduce(function (sum, f) { return sum + (Number(f.amount) || 0); }, 0);
    el.innerHTML =
      '<div class="stat"><span class="stat__label">Collected</span><strong class="stat__value">' + formatMoney(paid) + '</strong></div>' +
      '<div class="stat"><span class="stat__label">Pending</span><strong class="stat__value">' + formatMoney(due) + '</strong></div>';
  }

  function render() {
    const tbody = document.getElementById('fees-body');
    if (!tbody) return;
    const rows = DB.all('fees').slice().reverse();
    if (!rows.length) {
      tbody.innerHTML = emptyRow(6, 'No fee records yet.');
      return;
    }
    tbody.innerHTML = rows.map(function (f) {
      return '<tr>' +
        '<td>' + escapeHtml(DB.studentName(f.studentId)) + '</td>' +
        '<td>' + escapeHtml(f.term || '—') + '</td>' +
        '<td>' + formatMoney(f.amount) + '</td>' +
        '<td>' + formatDate(f.dueDate) + '</td>' +
        '<td><span class="badge badge--' + (f.status === 'paid' ? 'success' : 'warning') + '">' + escapeHtml(f.status) + '</span></td>' +
        '<td class="cell-actions">' +
          (f.status === 'paid' ? '' : '<button class="btn btn--ghost btn--sm" data-pay="' + f.id + '">Mark paid</button>') +
          '<button class="btn btn--danger btn--sm" data-delete="' + f.id + '">Delete</button>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function addFee(event) {
    event.preventDefault();
    const form = event.target;
    const ok = validateForm(form, {
      studentId: [required('Choose a student')],
      amount: [required('Amount is required'), number('Amount must be a number')]
    });
    if (!ok) return;
    DB.add('fees', {
      studentId: Number(form.studentId.value),
      term: form.term.value,
      amount: Number(form.amount.value),
      dueDate: form.dueDate.value,
      status: form.status.value
    });
    toast('Fee record added');
    form.reset();
    render();
    renderSummary();
  }

  function handleClick(event) {
    const payBtn = event.target.closest('[data-pay]');
    const delBtn = event.target.closest('[data-delete]');
    if (payBtn) {
      DB.update('fees', payBtn.dataset.pay, { status: 'paid', paidDate: new Date().toISOString().slice(0, 10) });
      toast('Marked as paid');
      render();
      renderSummary();
    }
    if (delBtn) {
      confirmDialog('Delete fee record?', 'This action cannot be undone.', function () {
        DB.remove('fees', delBtn.dataset.delete);
        toast('Record deleted');
        render();
        renderSummary();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderStudentOptions();
    render();
    renderSummary();

    const form = document.getElementById('fee-form');
    if (form) form.addEventListener('submit', addFee);

    const body = document.getElementById('fees-body');
    if (body) body.addEventListener('click', handleClick);
  });
})();