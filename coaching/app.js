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
const filters = all('.filters button');
filters.forEach(
  (button, j) =>
    (button.onclick = () => {
      filters.forEach((filter) => filter.setAttribute('aria-pressed', filter === button));
      all('article').forEach((card, n) => (card.hidden = j === 1 ? n !== 2 : j === 2 && n === 2));
    }),
);
let request;
all('[data-demo],[data-enquire]').forEach(
  (button) =>
    (button.onclick = () => {
      const { demo, enquire } = button.dataset;
      request =
        demo !== undefined
          ? 'I’d like to book a free demo class.'
          : enquire
            ? 'Please send the fee breakdown.'
            : 'I have an admission enquiry.';
      $('#req').textContent =
        demo !== undefined ? 'Book a free demo' : enquire ? 'Course fees' : 'Ask admissions';
      form.elements.course.selectedIndex = Number(demo || enquire || 3);
      modal.showModal();
    }),
);
form.onsubmit = (e) => {
  e.preventDefault();
  const { course, person, grade, note } = form.elements;
  draft([
    '[Demo] Hello Orbit Academy, I’m ' + person.value.trim() + '.',
    request,
    'Course: ' + course.value,
    grade.value,
    note.value.trim(),
  ]);
};
const questions = [
  [
    'A cyclist starts from rest and accelerates at 2 m/s² for 5 seconds. What is the final speed?',
    ['2 m/s', '5 m/s', '10 m/s', '25 m/s'],
    2,
    'Final speed = initial speed + acceleration × time. That gives 0 + 2 × 5 = 10 m/s.',
  ],
  [
    'Which cell organelle contains chlorophyll for photosynthesis?',
    ['Nucleus', 'Chloroplast', 'Ribosome', 'Mitochondrion'],
    1,
    'Chloroplasts have thylakoid membranes containing chlorophyll, which absorbs light energy.',
  ],
  [
    'A square has a perimeter of 36 cm. What is its area?',
    ['81 cm²', '9 cm²', '72 cm²', '144 cm²'],
    0,
    'All four sides are equal, so each side is 36 ÷ 4 = 9 cm. The area is 9 × 9 = 81 cm².',
  ],
];
const subjects = all('.subjects button');
function showQuestion(index) {
  const [question, options, correct, reason] = questions[index];
  subjects.forEach((b, n) => b.setAttribute('aria-pressed', n === index));
  $('#question').textContent = question;
  $('#feedback').hidden = true;
  $('#answers').replaceChildren(
    ...options.map((label, n) => {
      const answer = document.createElement('button');
      answer.textContent = label;
      answer.onclick = () => {
        all('#answers button').forEach(
          (b, j) => (b.className = j === correct ? 'correct' : j === n ? 'wrong' : ''),
        );
        $('#feedback').hidden = false;
        $('#feedback').textContent =
          (correct === n ? 'Correct! ' : 'The answer is ' + options[correct] + '. ') + reason;
      };
      return answer;
    }),
  );
}
subjects.forEach((button, n) => (button.onclick = () => showQuestion(n)));
showQuestion(0);
