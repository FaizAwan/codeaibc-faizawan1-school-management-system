/* Login page — validation, show/hide password, loading + error states.
   Demo credentials match login.html: admin@northwood.school / demo1234 */
(function () {
  'use strict';

  var form = document.getElementById('login-form');
  if (!form) { return; }

  var submit = document.getElementById('login-submit');
  var errorBox = document.getElementById('login-error');
  var pwInput = form.elements.password;

  /* Show / hide password (button uses data-action="toggle-password") */
  var toggle = document.querySelector('[data-action="toggle-password"]');
  if (toggle && pwInput) {
    toggle.addEventListener('click', function () {
      var isPw = pwInput.type === 'password';
      pwInput.type = isPw ? 'text' : 'password';
      toggle.setAttribute('aria-pressed', isPw ? 'true' : 'false');
      toggle.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
      pwInput.focus();
    });
  }

  /* Fill demo credentials (button uses data-action="fill-demo") */
  var hint = document.querySelector('[data-action="fill-demo"]');
  if (hint) {
    hint.addEventListener('click', function (e) {
      e.preventDefault();
      form.elements.email.value = 'admin@northwood.school';
      form.elements.password.value = 'demo1234';
      window.SMS.setFieldError(form.elements.email, '');
      window.SMS.setFieldError(form.elements.password, '');
    });
  }

  /* Submit */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (errorBox) { errorBox.textContent = ''; }

    var ok = window.SMS.validateForm(form, {
      email: 'email',
      password: function (v) { return v && v.length >= 6 ? '' : 'Password must be at least 6 characters.'; }
    });
    if (!ok) { return; }

    submit.classList.add('is-loading');
    submit.disabled = true;

    /* Simulated async auth */
    setTimeout(function () {
      var email = form.elements.email.value.trim().toLowerCase();
      var pw = form.elements.password.value;

      if (email === 'admin@northwood.school' && pw === 'demo1234') {
        window.DB.signIn(email, pw);
        window.location.href = 'index.html';
      } else {
        submit.classList.remove('is-loading');
        submit.disabled = false;
        if (errorBox) {
          errorBox.textContent = 'Incorrect email or password. Use the demo credentials below.';
        }
        form.elements.password.focus();
      }
    }, 700);
  });
})();