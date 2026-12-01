'use strict';
/* First Batch Bakery: live oven board and simulated pickup ordering. Nothing is sent, stored or tracked. */

const OPEN_DAYS = [3, 4, 5, 6, 0];          // Wed–Sun
const WEEKEND = [6, 0];
const CLOSE = 14 * 60;                       // 2 pm
const OPEN = dow => (WEEKEND.includes(dow) ? 7 * 60 + 30 : 7 * 60);
const ORDER_CUTOFF = 18 * 60;                // order by 6 pm the day before

const OVEN = [
  { t: '07:00', label: 'Country sourdough & seeded rye' },
  { t: '07:30', label: 'Croissants & pain au chocolat' },
  { t: '09:00', label: 'Milk bread' },
  { t: '10:00', label: 'Cinnamon buns', weekendOnly: true }
];

const MENU = [
  { id: 'sourdough', name: 'Country sourdough', price: 9, note: 'Loaf, 900 g' },
  { id: 'rye', name: 'Seeded rye', price: 10, note: 'Loaf' },
  { id: 'milk', name: 'Milk bread', price: 8, note: 'Loaf, sliced on request' },
  { id: 'croissant', name: 'Butter croissant', price: 4.25 },
  { id: 'pain', name: 'Pain au chocolat', price: 4.75 },
  { id: 'bun', name: 'Cinnamon bun', price: 5, days: WEEKEND, offNote: 'Saturdays and Sundays only' },
  { id: 'pie', name: 'Saskatoon berry pie', price: 28, notice: 2, max: 2, offNote: "Needs two days' notice" }
];
const MAX = 6;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => `$${n.toFixed(2)}`;
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const clock = min => {
  const h = Math.floor(min / 60), m = min % 60, hh = ((h + 11) % 12) + 1;
  return `${hh}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'pm' : 'am'}`;
};
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => new Date(`${s}T00:00`);
const dayDiff = (a, b) => Math.round((fromIso(iso(b)) - fromIso(iso(a))) / 86400000);
const weekday = new Intl.DateTimeFormat('en-CA', { weekday: 'long' });
const wdShort = new Intl.DateTimeFormat('en-CA', { weekday: 'short' });
const monShort = new Intl.DateTimeFormat('en-CA', { month: 'short' });
const longDate = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- Today's oven ---------- */
function renderOven(now = new Date()) {
  const list = $('[data-oven-list]');
  const note = $('[data-oven-note]');
  const dayEl = $('[data-oven-day]');
  const dow = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const openToday = OPEN_DAYS.includes(dow) && mins < CLOSE;

  let target = new Date(now), live = openToday;
  if (!openToday) {
    do { target.setDate(target.getDate() + 1); } while (!OPEN_DAYS.includes(target.getDay()));
  }
  const tdow = target.getDay();
  const weekend = WEEKEND.includes(tdow);
  dayEl.textContent = live ? `Today, ${weekday.format(target)}` : `Next bake: ${weekday.format(target)}`;

  if (!live) {
    note.hidden = false;
    note.textContent = OPEN_DAYS.includes(dow)
      ? `We've closed for today. Back ${dayDiff(now, target) === 1 ? 'tomorrow' : weekday.format(target)} from ${clock(OPEN(tdow))}.`
      : `Closed today, Mondays and Tuesdays. We bake again ${weekday.format(target)} from ${clock(OPEN(tdow))}.`;
  } else if (mins < OPEN(dow)) {
    note.hidden = false;
    note.textContent = `Doors open at ${clock(OPEN(dow))}. The bakers have been in since 3:30.`;
  } else note.hidden = true;

  list.replaceChildren(...OVEN.map(row => {
    const t = toMin(row.t);
    const li = document.createElement('li');
    let status, cls = '';
    if (row.weekendOnly && !weekend) { status = 'Weekends'; cls = 'is-off'; }
    else if (!live) { status = ''; }
    else if (mins < t) {
      const diff = t - mins;
      if (diff <= 60) { status = `In ${diff} min`; cls = 'is-soon'; } else status = clock(t);
    } else if (mins < t + 180) { status = 'Out now'; cls = 'is-now'; }
    else { status = 'Going fast'; cls = 'is-late'; }
    li.className = cls;
    li.innerHTML = `<span class="oven-time">${((Math.floor(t / 60) + 11) % 12) + 1}:${String(t % 60).padStart(2, '0')}</span><span class="oven-item"></span><span class="oven-status"></span>`;
    li.children[1].textContent = row.label;
    if (status) li.children[2].textContent = status; else li.children[2].remove();
    return li;
  }));
}

/* ---------- Order slip ---------- */
const form = $('#order-form');
const receipt = $('[data-receipt]');
const state = { day: null, qty: Object.fromEntries(MENU.map(i => [i.id, 0])) };

function pickupDays(now = new Date()) {
  const days = [];
  const mins = now.getHours() * 60 + now.getMinutes();
  const d = new Date(now); d.setHours(0, 0, 0, 0);
  // the earliest pickup is tomorrow, or the day after once the 6 pm cutoff has passed
  d.setDate(d.getDate() + (mins >= ORDER_CUTOFF ? 2 : 1));
  while (days.length < 10) {
    if (OPEN_DAYS.includes(d.getDay())) days.push(new Date(d));
    d.setDate(d.getDate() + 1);
  }
  return days;
}

function availability(item, dayIso) {
  if (!dayIso) return { ok: true };
  const day = fromIso(dayIso);
  if (item.days && !item.days.includes(day.getDay())) return { ok: false, why: item.offNote };
  if (item.notice && dayDiff(new Date(), day) < item.notice) return { ok: false, why: item.offNote };
  return { ok: true };
}

function renderDays() {
  const wrap = $('[data-days]');
  const days = pickupDays();
  if (!state.day || !days.some(d => iso(d) === state.day)) {
    // default to the first weekend day, which is when most people order ahead
    const firstWeekend = days.find(d => WEEKEND.includes(d.getDay()));
    state.day = iso(firstWeekend || days[0]);
  }
  wrap.replaceChildren(...days.map(d => {
    const label = document.createElement('label');
    label.className = 'day';
    label.innerHTML = `<input type="radio" name="day" value="${iso(d)}"><span><small>${wdShort.format(d)}</small><b>${d.getDate()}</b><small>${monShort.format(d)}</small></span>`;
    const input = label.firstElementChild;
    input.setAttribute('aria-label', longDate.format(d));
    input.checked = iso(d) === state.day;
    input.addEventListener('change', () => { state.day = input.value; renderLines(); });
    return label;
  }));
}

function renderLines() {
  const ul = $('[data-lines]');
  ul.replaceChildren(...MENU.map(item => {
    const av = availability(item, state.day);
    if (!av.ok) state.qty[item.id] = 0;
    const max = item.max || MAX;
    const q = state.qty[item.id];
    const li = document.createElement('li');
    li.className = `line${av.ok ? '' : ' is-off'}${q ? ' has-qty' : ''}`;
    li.innerHTML = `
      <p class="line-name"><span></span><small></small></p>
      <p class="line-price"></p>
      <div class="stepper">
        <button type="button" data-minus>–</button>
        <output aria-live="polite">${q}</output>
        <button type="button" data-plus>+</button>
      </div>`;
    $('.line-name span', li).textContent = item.name;
    $('.line-name small', li).textContent = av.ok ? (item.note || (item.notice ? "Two days' notice" : 'Each')) : av.why;
    $('.line-price', li).textContent = money(item.price);
    const minus = $('[data-minus]', li), plus = $('[data-plus]', li), out = $('output', li);
    minus.setAttribute('aria-label', `One fewer ${item.name}`);
    plus.setAttribute('aria-label', `One more ${item.name}`);
    out.setAttribute('aria-label', `${item.name} quantity`);
    minus.disabled = !av.ok || q === 0;
    plus.disabled = !av.ok || q >= max;
    const step = delta => {
      state.qty[item.id] = Math.min(max, Math.max(0, state.qty[item.id] + delta));
      const nq = state.qty[item.id];
      out.textContent = nq;
      minus.disabled = nq === 0; plus.disabled = nq >= max;
      li.classList.toggle('has-qty', nq > 0);
      if (nq > 0) $('#items-error').hidden = true;
      renderTotal();
    };
    minus.addEventListener('click', () => step(-1));
    plus.addEventListener('click', () => step(1));
    return li;
  }));
  renderTotal();
}

function bagTotal() {
  return MENU.reduce((sum, i) => sum + i.price * state.qty[i.id], 0);
}
function bagCount() {
  return MENU.reduce((n, i) => n + state.qty[i.id], 0);
}
function renderTotal() {
  const n = bagCount();
  $('[data-total]').textContent = money(bagTotal());
  $('[data-total-label]').textContent = n ? `Your bag · ${n} item${n === 1 ? '' : 's'}` : 'Your bag';
}

function fieldError(input, id, show) {
  $(`#${id}`).hidden = !show;
  if (show) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
}

form.addEventListener('input', e => {
  if (e.target.id === 'name') fieldError(e.target, 'name-error', false);
  if (e.target.id === 'phone') fieldError(e.target, 'phone-error', false);
});

let lastOrder = null;
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name'), phone = $('#phone');
  const problems = [];
  if (!bagCount()) { $('#items-error').hidden = false; problems.push($('[data-plus]:not(:disabled)')); }
  if (!name.value.trim()) { fieldError(name, 'name-error', true); problems.push(name); }
  const digits = phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (digits.length !== 10) { fieldError(phone, 'phone-error', true); problems.push(phone); }
  if (problems.length) { problems[0].focus(); return; }

  const day = fromIso(state.day);
  const win = new FormData(form).get('window');
  const items = MENU.filter(i => state.qty[i.id] > 0);
  const ref = `FB-${(hash(state.day + win + name.value + bagCount()) % 9000) + 1000}`;
  lastOrder = { ref, day: state.day, win, name: name.value.trim() };
  $('[data-receipt-title]').textContent = `${name.value.trim()}'s bag is set for ${longDate.format(day)}, ${win}.`;
  $('[data-receipt-lines]').replaceChildren(...items.map(i => {
    const li = document.createElement('li');
    li.innerHTML = '<span></span><span></span>';
    li.children[0].textContent = `${state.qty[i.id]} × ${i.name}`;
    li.children[1].textContent = money(i.price * state.qty[i.id]);
    return li;
  }), Object.assign(document.createElement('li'), { innerHTML: `<span>Order number</span><span>${ref} (demo)</span>` }));
  $('[data-receipt-total]').textContent = money(bagTotal());
  form.hidden = true;
  receipt.hidden = false;
  receipt.focus({ preventScroll: true });
  receipt.scrollIntoView({ block: 'start' });
});

$('[data-restart]').addEventListener('click', () => {
  form.reset();
  MENU.forEach(i => { state.qty[i.id] = 0; });
  $$('.error', form).forEach(el => { el.hidden = true; });
  $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid'));
  receipt.hidden = true; form.hidden = false;
  renderDays(); renderLines();
  $('input[name="day"]:checked').focus();
});

$('[data-ics]').addEventListener('click', () => {
  if (!lastOrder) return;
  const o = lastOrder;
  const startHour = { '7–9 am': [7, 9], '9–11 am': [9, 11], '11 am–2 pm': [11, 14] }[o.win] || [9, 11];
  const stamp = h => `${o.day.replace(/-/g, '')}T${String(h).padStart(2, '0')}0000`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//One Studio//First Batch demo//EN', 'BEGIN:VEVENT',
    `UID:${o.ref}-${o.day}@first-batch-demo.invalid`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART:${stamp(startHour[0])}`, `DTEND:${stamp(startHour[1])}`,
    'SUMMARY:Pick up bakery order at First Batch (demo)',
    `DESCRIPTION:Order ${o.ref} for ${o.name}. Demo order from a One Studio concept site. No real order exists.`,
    'LOCATION:Ramsay\\, Calgary (fictional)', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `first-batch-${o.ref.toLowerCase()}.ics` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ---------- Mobile action bar ---------- */
function initBar() {
  const bar = $('.mobile-bar');
  if (!bar || !('IntersectionObserver' in window)) { if (bar) bar.classList.remove('is-hidden'); return; }
  const visible = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    bar.classList.toggle('is-hidden', visible.size > 0);
  }, { threshold: 0.02 });
  io.observe($('.hero'));
  io.observe($('#order'));
}

renderOven();
setInterval(renderOven, 60000);
renderDays();
renderLines();
initBar();
