import { createRegistrationSession, getSession } from './auth.js';

if (getSession()?.user) window.location.replace('dashboard.html');
const form = document.querySelector('#signup-form');
const error = document.querySelector('#signup-error');
const submit = document.querySelector('#signup-submit');
const fields = Object.fromEntries([...form.querySelectorAll('input')].map(input => [input.name, input]));

function fieldError(name, message) {
  fields[name].setAttribute('aria-invalid', String(Boolean(message)));
  document.querySelector(`#${fields[name].id}-error`).textContent = message;
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  error.hidden = true;
  const firstName = fields.firstName.value.trim();
  const email = fields.email.value.trim().toLowerCase();
  const password = fields.password.value;
  const messages = {
    firstName: firstName ? '' : 'Enter your first name.',
    email: email && fields.email.validity.valid ? '' : 'Enter a valid email address.',
    password: password.length >= 8 ? '' : 'Use at least eight characters.',
    confirmPassword: fields.confirmPassword.value === password && password ? '' : 'Passwords do not match.',
  };
  Object.entries(messages).forEach(([name, message]) => fieldError(name, message));
  const invalid = Object.keys(messages).find(name => messages[name]);
  if (invalid) { fields[invalid].focus(); return; }
  submit.disabled = true;
  submit.textContent = 'Creating account…';
  try {
    await createRegistrationSession(firstName, email, password);
    window.location.assign('calculator.html');
  } catch (problem) {
    error.textContent = problem.message || 'Could not create your account. Please try again.';
    error.hidden = false;
    submit.disabled = false;
    submit.textContent = 'Create account';
  }
});
