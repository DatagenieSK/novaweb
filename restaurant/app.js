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
const dishes = all('article').map((card) => ({
  card,
  title: $('h3', card).textContent,
  price: Number(card.dataset.price),
  qty: 0,
}));
const filters = all('.tabs button');
filters.forEach(
  (filter, index) =>
    (filter.onclick = () => {
      filters.forEach((button) => button.setAttribute('aria-pressed', button === filter));
      dishes.forEach(({ card }) => (card.hidden = index !== 0 && Number(card.dataset.type) !== index));
    }),
);
const money = (value) => '₹' + value.toLocaleString('en-IN');
const addLabel = $('.stepper button:last-child').innerHTML;
let total = 0;
function connect(controls, dish) {
  const [minus, plus] = all('button', controls);
  minus.onclick = () => {
    dish.qty = Math.max(0, dish.qty - 1);
    render();
  };
  plus.onclick = () => {
    dish.qty++;
    render();
  };
}
dishes.forEach((dish) => {
  const line = document.createElement('div');
  line.className = 'row line';
  const title = document.createElement('div');
  title.textContent = dish.title;
  line.append(title, $('.stepper', dish.card).cloneNode(true));
  $('#summary').append(line);
  dish.line = line;
  connect($('.stepper', dish.card), dish);
  connect($('.stepper', line), dish);
});
function render() {
  let count = 0;
  total = 0;
  dishes.forEach(({ card, qty, price, line, title }) => {
    count += qty;
    total += qty * price;
    line.hidden = !qty;
    line.firstChild.textContent = title + ' · ' + money(price * qty);
    for (const container of [card, line]) {
      const [minus, plus] = all('button', container);
      const output = $('output', container);
      output.value = qty;
      output.hidden = minus.hidden = !qty;
      plus.innerHTML = qty ? '+' : addLabel;
    }
  });
  $('#price').textContent = money(total);
  $('#count').textContent = count;
  $('#dock').hidden = !count;
  $('#dock span').textContent = count + (count === 1 ? ' item · ' : ' items · ') + money(total);
  form.hidden = !count;
  $('#empty').hidden = !!count;
}
all('.bag').forEach((button) => (button.onclick = () => modal.showModal()));
$('#empty a').onclick = () => modal.close();
render();
form.onsubmit = (event) => {
  event.preventDefault();
  const { person, notes } = form.elements;
  draft([
    '[Demo] Hello Forno Rosso, my name is ' + person.value.trim(),
    'Please confirm my pickup order:',
    ...dishes.filter((d) => d.qty).map((d) => d.qty + ' × ' + d.title + ' — ' + money(d.price * d.qty)),
    'Total ' + money(total),
    notes.value.trim() && 'Request: ' + notes.value.trim(),
  ]);
};
