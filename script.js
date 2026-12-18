const nav = document.querySelector('#navigation');
const toggle = document.querySelector('.toggle');
function menu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  if (open) nav.querySelector('a').focus({ preventScroll: true });
}
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', (event) => {
  if (!nav.contains(event.target) && !toggle.contains(event.target)) menu(false);
});

const form = document.querySelector('#a4ContactForm');
const statusText = form.querySelector('.status');
const submitButton = form.querySelector('button');
const project = form.elements.project;
function choose(key) {
  const option = Array.from(project.options).find((option) => option.dataset.key === key);
  if (option && key) project.value = option.value;
}
choose(new URLSearchParams(location.search).get('demo'));
document
  .querySelectorAll('[data-pick]')
  .forEach((link) => link.addEventListener('click', () => choose(link.dataset.pick)));
function feedback(message, error = false) {
  statusText.classList.toggle('error', error);
  statusText.textContent = message;
}
form.addEventListener('input', () => {
  if (!submitButton.disabled) feedback('');
});
let lastSent = 0;
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitButton.disabled || form.elements.botcheck.checked) return;
  if (Date.now() - lastSent < 10000) {
    feedback('Please wait a few seconds before sending another request.', true);
    return;
  }
  const payload = Object.fromEntries(new FormData(form));
  payload.name = payload.name.trim();
  payload.message = payload.message.trim();
  if (!payload.message) {
    form.elements.message.focus();
    feedback('Please add a few details about your project.', true);
    return;
  }
  submitButton.disabled = true;
  feedback('Sending your request…');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok || !(await response.json()).success) throw new Error('Request not accepted');
    lastSent = Date.now();
    form.reset();
    feedback('Thanks! Your request was sent. We’ll reply by email.');
  } catch {
    feedback('We couldn’t confirm delivery. Please try again or email sk@novaops.in.', true);
  } finally {
    clearTimeout(timeout);
    submitButton.disabled = false;
  }
});
