// Use an international number (digits only) to route drafts to a business.
const recipient = '';
const $ = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const navToggle = $('.toggle');
function toggleMenu(show) {
  navToggle.setAttribute('aria-expanded', String(show));
  $('.links').classList.toggle('open', show);
}
navToggle.onclick = () => {
  const show = navToggle.getAttribute('aria-expanded') === 'false';
  toggleMenu(show);
  if (show) $('.links a').focus({ preventScroll: true });
};
document.addEventListener('focusin', (event) => {
  if (!event.target.closest('.links,.toggle')) toggleMenu(false);
});
document.addEventListener('click', (event) => {
  if (!navToggle.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('.links').classList.contains('open')) {
    toggleMenu(false);
    navToggle.focus();
  }
});
const modal = $('#request');
const form = $('form', modal);
all('dialog').forEach((dialog) => {
  $('.close', dialog).onclick = () => dialog.close();
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
function draft(lines) {
  const body = lines.filter(Boolean).join('\n');
  window.open(
    'https://wa.me/' + recipient + '?text=' + encodeURIComponent(body),
    '_blank',
    'noopener,noreferrer',
  );
}
const slides = all('.slides img');
let index = 0;
all('.switch button').forEach(
  (arrow, n) =>
    (arrow.onclick = () => {
      slides[index].classList.remove('current');
      index = (index + (n ? 1 : -1) + slides.length) % slides.length;
      slides[index].classList.add('current');
      $('#number').textContent = '0' + (index + 1);
    }),
);
function title() {
  $('#req').textContent = form.elements.plan.selectedIndex ? 'Membership enquiry' : 'Book a free trial';
}
form.elements.plan.onchange = title;
function openRequest(plan = 'Free trial', slot = '') {
  form.elements.plan.value = plan;
  form.elements.slot.value = slot;
  title();
  modal.showModal();
}
all('[data-visit],[data-plan]').forEach(
  (button) => (button.onclick = () => openRequest(button.dataset.plan)),
);
const days = all('.days button');
function showSchedule(day) {
  days.forEach((d) => d.setAttribute('aria-pressed', d === day));
  const week = [
    'Lower body',
    'Upper body',
    'Full body',
    'Lower body',
    'Upper body',
    'Full body',
    'Fundamentals',
  ];
  const n = days.indexOf(day);
  const sessions =
    n === 6
      ? [
          ['8:00 am', 'Strength basics', 50],
          ['10:00 am', 'Conditioning', 40],
        ]
      : [
          [n === 5 ? '7:00 am' : '6:00 am', 'Strength · ' + week[n], 60],
          ['8:30 am', 'Conditioning', 45],
          ['5:30 pm', 'Strength basics', 50],
          ['7:00 pm', 'Strength · ' + week[n], 60],
        ];
  $('#classes').replaceChildren(
    ...sessions.map(([time, workout, length]) => {
      const line = document.createElement('div');
      line.className = 'session';
      line.innerHTML =
        '<b>' +
        time +
        '</b><strong>' +
        workout +
        '</strong><span>' +
        length +
        ' min</span><button>Try class ↗</button>';
      $('button', line).onclick = () =>
        openRequest('Free trial', day.textContent + ' ' + time + ' · ' + workout);
      return line;
    }),
  );
}
days.forEach((day) => (day.onclick = () => showSchedule(day)));
const today = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Asia/Kolkata' }).format(
  new Date(),
);
showSchedule(days.find((day) => day.textContent === today) || days[0]);
form.onsubmit = (e) => {
  e.preventDefault();
  const { person, plan, slot } = form.elements;
  draft([
    '[Demo] Hi REP/LAB, I’m ' + person.value.trim() + '.',
    plan.selectedIndex
      ? 'Please send membership details for ' + plan.value + '.'
      : 'Can I book a free trial?',
    slot.value.trim() && 'Preferred time: ' + slot.value.trim(),
  ]);
};
