'use strict';
/* Spruce Dog Grooming: simulated booking. Nothing is sent, stored or tracked.
 *
 * BUSINESS DETAILS — change these when reusing the layout (also listed in index.html):
 *   Hours: Tuesday–Saturday, 8:00 am – 5:00 pm (see START_TIMES, openDays, closingMinutes).
 *   Closed Sunday–Monday. Walk-in nails are copy-only (Tue & Sat 8–10 am).
 *   Prices in CAD, illustrative; GST added at the till in the copy, not calculated here.
 */
const PRICES = {
  full: { small: 75, medium: 90, large: 110, giant: 135 },
  bath: { small: 60, medium: 70, large: 85, giant: 105 },
  puppy: 45,
  nails: 18
};
const MINUTES = {
  full: { small: 120, medium: 150, large: 180, giant: 210 },
  bath: { small: 75, medium: 90, large: 105, giant: 120 },
  puppy: 45,
  nails: 15
};
const ADDONS = {
  deshed: { label: 'Deshed treatment', price: 20, minutes: 20 },
  paws: { label: 'Winter paw care', price: 12, minutes: 10 },
  teeth: { label: 'Teeth brushing', price: 10, minutes: 5 }
};
const SERVICE_NAMES = { full: 'Full groom', bath: 'Bath & tidy', puppy: 'Puppy first groom', nails: 'Nail trim' };
const SIZE_NAMES = { small: 'Small', medium: 'Medium', large: 'Large', giant: 'Giant' };
const DOODLE_FEE = 15;
const START_TIMES = ['08:00', '09:00', '10:30', '12:00', '13:30', '15:00'];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- Helpers ---------- */
const money = (n, plus) => `$${n}${plus ? '+' : ''}`;
function duration(min) {
  const h = Math.floor(min / 60), m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}
function about(min) { return `about ${duration(min)}`; }
function toMinutes(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }
function clock(min) {
  const h = Math.floor(min / 60), m = min % 60, suffix = h >= 12 ? 'pm' : 'am';
  const hh = ((h + 11) % 12) + 1;
  return `${hh}:${String(m).padStart(2, '0')} ${suffix}`;
}
function isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
const dayFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'short' });
const monthFmt = new Intl.DateTimeFormat('en-CA', { month: 'short' });
const longFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
const shortFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });

/* Small deterministic hash so the simulated calendar looks the same on every load of a given day. */
function hash(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ---------- Simulated schedule ---------- */
function openDays(count = 12) {
  const days = [];
  const d = new Date(); d.setHours(0, 0, 0, 0);
  while (days.length < count) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd >= 2 && wd <= 6) days.push(new Date(d)); // Tuesday=2 through Saturday=6
  }
  return days;
}
function closingMinutes(date) { return 17 * 60; } // 5:00 pm every open day, including Saturday
function visitMinutes(s) {
  if (!s.service) return 0;
  let m = typeof MINUTES[s.service] === 'number' ? MINUTES[s.service] : MINUTES[s.service][s.size || 'small'];
  for (const a of s.addons) m += ADDONS[a].minutes;
  return m;
}
function slotsFor(date, minutesNeeded) {
  const close = closingMinutes(date), key = isoDate(date);
  return START_TIMES.map(t => {
    const start = toMinutes(t);
    const fits = start + minutesNeeded <= close;
    const booked = hash(key + t) % 10 < 4;
    return { time: t, start, end: start + minutesNeeded, available: fits && !booked, reason: !fits ? 'too late' : booked ? 'booked' : '' };
  });
}

/* ---------- Pricing ---------- */
function priceFor(service, size, coat) {
  if (service === 'puppy' || service === 'nails') return { amount: PRICES[service], plus: false };
  const base = PRICES[service][size || 'small'];
  const doodle = coat === 'Curly or doodle' ? DOODLE_FEE : 0;
  return { amount: base + doodle, plus: size === 'giant' };
}

/* ---------- Price section ---------- */
function initPriceTable() {
  const radios = $$('input[name="price-size"]');
  const update = size => {
    for (const svc of ['full', 'bath']) {
      const el = $(`[data-price="${svc}"]`);
      const next = money(PRICES[svc][size], size === 'giant');
      if (el.textContent !== next) {
        el.textContent = next;
        el.classList.remove('is-updated'); void el.offsetWidth; el.classList.add('is-updated');
      }
      $(`[data-time="${svc}"]`).textContent = about(MINUTES[svc][size]);
    }
  };
  radios.forEach(r => r.addEventListener('change', () => update(r.value)));
  update(($('input[name="price-size"]:checked') || radios[0]).value);
}

/* ---------- Hero: next opening ---------- */
let preferred = null;
function initNextOpening() {
  const need = MINUTES.full.small;
  for (const day of openDays()) {
    const slot = slotsFor(day, need).find(s => s.available);
    if (slot) {
      preferred = { date: isoDate(day), time: slot.time };
      $('[data-next-when]').textContent = `${shortFmt.format(day)} · ${clock(slot.start)}`;
      break;
    }
  }
  $('[data-book-next]').addEventListener('click', () => { if (preferred) state.preferred = { ...preferred }; });
}

/* ---------- Booking ---------- */
const state = { step: 1, size: null, service: null, coat: 'Not sure', addons: [], date: null, time: null, preferred: null, dogName: '' };
const form = $('#booking-form');
const booker = $('[data-booker]');
const steps = $$('.step', form);
const stepLabels = $$('[data-step-label]', booker);
const confirmation = $('[data-confirmation]');
const summary = $('[data-summary]');

function readForm() {
  const fd = new FormData(form);
  state.dogName = (fd.get('dogName') || '').trim();
  state.size = fd.get('size');
  state.coat = fd.get('coat');
  state.service = fd.get('service');
  state.addons = fd.getAll('addon');
  state.date = fd.get('date');
  state.time = fd.get('time');
}

function updateServicePrices() {
  for (const svc of ['full', 'bath']) {
    const p = priceFor(svc, state.size, state.coat);
    $(`[data-svc-price="${svc}"]`).textContent = money(p.amount, p.plus);
  }
}

function estimate() {
  if (!state.service) return null;
  const p = priceFor(state.service, state.size, state.coat);
  let total = p.amount;
  for (const a of state.addons) total += ADDONS[a].price;
  return { total, plus: p.plus };
}

function renderSummary() {
  const sum = key => $(`[data-sum="${key}"]`, summary);
  const dog = [state.dogName, state.size ? `${SIZE_NAMES[state.size].toLowerCase()} dog` : ''].filter(Boolean).join(', ');
  sum('dog').textContent = dog || '–';
  sum('service').textContent = state.service ? [SERVICE_NAMES[state.service], ...state.addons.map(a => ADDONS[a].label.toLowerCase())].join(' + ') : '–';
  if (state.date && state.time) {
    const d = new Date(`${state.date}T00:00`);
    sum('when').textContent = `${shortFmt.format(d)}, ${clock(toMinutes(state.time))}`;
  } else sum('when').textContent = '–';
  const min = visitMinutes(state);
  sum('duration').textContent = min ? (state.time ? `${duration(min)} · pick-up around ${clock(toMinutes(state.time) + min)}` : about(min)) : '–';
  const est = estimate();
  sum('total').textContent = est ? money(est.total, est.plus) : '–';
}

function renderDays() {
  const wrap = $('[data-days]');
  const need = visitMinutes(state) || MINUTES.full.small;
  const days = openDays();
  wrap.replaceChildren();
  let chosen = state.date;
  if (!chosen && state.preferred) chosen = state.preferred.date;
  const anyFree = d => slotsFor(d, need).some(s => s.available);
  if (!chosen || !days.some(d => isoDate(d) === chosen && anyFree(d))) {
    const first = days.find(anyFree); chosen = first ? isoDate(first) : null;
  }
  days.forEach(d => {
    const id = `day-${isoDate(d)}`;
    const free = anyFree(d);
    const label = document.createElement('label');
    label.className = 'day';
    label.innerHTML = `<input type="radio" name="date" id="${id}" value="${isoDate(d)}"${free ? '' : ' disabled'}><span><small>${dayFmt.format(d)}</small><b>${d.getDate()}</b><small>${monthFmt.format(d)}</small></span>`;
    const input = label.firstElementChild;
    input.setAttribute('aria-label', `${longFmt.format(d)}${free ? '' : ', fully booked'}`);
    if (isoDate(d) === chosen) input.checked = true;
    input.addEventListener('change', () => { state.date = input.value; state.time = null; renderTimes(); renderSummary(); });
    wrap.append(label);
  });
  state.date = chosen;
  renderTimes();
}

function renderTimes() {
  const wrap = $('[data-times]');
  wrap.replaceChildren();
  if (!state.date) { wrap.innerHTML = '<p class="no-slots">No openings in the next two weeks. Please call us.</p>'; return; }
  const need = visitMinutes(state) || MINUTES.full.small;
  const date = new Date(`${state.date}T00:00`);
  const slots = slotsFor(date, need);
  let keep = state.time;
  if (!keep && state.preferred && state.preferred.date === state.date) keep = state.preferred.time;
  if (!slots.some(s => s.time === keep && s.available)) keep = null;
  slots.forEach(s => {
    const label = document.createElement('label');
    label.className = 'slot';
    const sub = s.available ? `pick-up ~${clock(s.end).replace(':00', '')}` : s.reason === 'booked' ? 'booked' : 'too late';
    label.innerHTML = `<input type="radio" name="time" value="${s.time}"${s.available ? '' : ' disabled'}><span>${clock(s.start)}<small>${sub}</small></span>`;
    const input = label.firstElementChild;
    input.setAttribute('aria-label', `${clock(s.start)}, ${s.available ? `pick-up around ${clock(s.end)}` : s.reason === 'booked' ? 'already booked' : 'too late in the day for this service'}`);
    if (s.time === keep) input.checked = true;
    input.addEventListener('change', () => { state.time = input.value; clearError('time-error'); renderSummary(); });
    wrap.append(label);
  });
  state.time = keep;
  const big = state.size === 'large' || state.size === 'giant';
  $('[data-time-hint]').textContent = `Drop-off times that fit a ${duration(need)} visit before closing.${big ? ' Larger dogs need a morning drop-off.' : ''}`;
  renderSummary();
}

/* Validation */
function showError(id, field) {
  const el = document.getElementById(id); el.hidden = false;
  if (field) field.setAttribute('aria-invalid', 'true');
}
function clearError(id) {
  const el = document.getElementById(id); if (!el) return;
  el.hidden = true;
  $$(`[aria-describedby~="${id}"]`).forEach(f => f.removeAttribute('aria-invalid'));
  const group = el.closest('.choice-group'); if (group) group.classList.remove('has-error');
}
function validate(step) {
  readForm();
  const problems = [];
  if (step === 1) {
    if (!state.dogName) { showError('dog-name-error', $('#dog-name')); problems.push($('#dog-name')); }
    if (!state.size) { showError('size-error'); $('#size-error').closest('.choice-group').classList.add('has-error'); problems.push($('input[name="size"]')); }
  }
  if (step === 2 && !state.service) { showError('service-error'); $('#service-error').closest('.choice-group').classList.add('has-error'); problems.push($('input[name="service"]')); }
  if (step === 3 && !state.time) { showError('time-error'); problems.push($('input[name="time"]:not(:disabled)') || $('input[name="date"]:checked')); }
  if (step === 4) {
    const name = $('#owner-name'), phone = $('#owner-phone'), vacc = form.elements.vaccines;
    if (!name.value.trim()) { showError('owner-name-error', name); problems.push(name); }
    const digits = phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
    if (digits.length !== 10) { showError('owner-phone-error', phone); problems.push(phone); }
    if (!vacc.checked) { showError('vaccines-error', vacc); problems.push(vacc); }
  }
  if (problems[0]) problems[0].focus();
  return problems.length === 0;
}

function goTo(step, { focus = true } = {}) {
  state.step = step;
  steps.forEach(s => { s.hidden = Number(s.dataset.step) !== step; });
  stepLabels.forEach(li => {
    const n = Number(li.dataset.stepLabel);
    li.classList.toggle('is-done', n < step);
    if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  if (step === 2) updateServicePrices();
  if (step === 3) renderDays();
  if (focus) {
    const current = steps[step - 1];
    current.setAttribute('tabindex', '-1');
    current.focus({ preventScroll: true });
    const top = booker.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.5) booker.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
}

form.addEventListener('click', e => {
  if (e.target.closest('[data-next]')) { if (validate(state.step)) goTo(state.step + 1); }
  if (e.target.closest('[data-back]')) goTo(state.step - 1);
});
form.addEventListener('change', e => {
  readForm();
  const n = e.target.name;
  if (n === 'size') clearError('size-error');
  if (n === 'service') clearError('service-error');
  if (n === 'vaccines') clearError('vaccines-error');
  if (n === 'size' || n === 'coat') updateServicePrices();
  if (n === 'service' && (state.service === 'puppy' || state.service === 'nails')) {
    $$('input[name="addon"]').forEach(a => { if (a.value === 'deshed') { a.checked = false; } });
    readForm();
  }
  $$('input[name="addon"][value="deshed"]').forEach(a => { a.disabled = state.service === 'puppy' || state.service === 'nails'; });
  renderSummary();
});
form.addEventListener('input', e => {
  if (e.target.id === 'dog-name') { clearError('dog-name-error'); readForm(); renderSummary(); }
  if (e.target.id === 'owner-name') clearError('owner-name-error');
  if (e.target.id === 'owner-phone') clearError('owner-phone-error');
});
form.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT' && state.step < 4) {
    e.preventDefault();
    if (validate(state.step)) goTo(state.step + 1);
  }
});

let lastBooking = null;
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!validate(4)) return;
  const fd = new FormData(form);
  const start = toMinutes(state.time), min = visitMinutes(state), date = new Date(`${state.date}T00:00`);
  const est = estimate();
  const ref = `SPR-${(hash(state.date + state.time + state.dogName) % 9000) + 1000}`;
  lastBooking = { ref, date: state.date, start, min, dog: state.dogName, service: SERVICE_NAMES[state.service] };
  $('[data-confirm-title]').textContent = `See you and ${state.dogName} on ${longFmt.format(date)}.`;
  const rows = [
    ['Reference', `${ref} (demo)`],
    ['Drop-off', `${clock(start)}, ${longFmt.format(date)}`],
    ['Pick-up', `around ${clock(start + min)}. We'll text you.`],
    ['Service', [SERVICE_NAMES[state.service], ...state.addons.map(a => ADDONS[a].label.toLowerCase())].join(' + ')],
    ['Estimate', `${money(est.total, est.plus)} + GST, confirmed at drop-off`],
    ['Text to', (fd.get('phone') || '').trim()]
  ];
  const dl = $('[data-confirm-list]');
  dl.replaceChildren(...rows.flatMap(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; return [dt, dd]; }));
  form.hidden = true;
  summary.hidden = true;
  confirmation.hidden = false;
  stepLabels.forEach(li => { li.classList.add('is-done'); li.removeAttribute('aria-current'); });
  confirmation.focus({ preventScroll: true });
  booker.scrollIntoView({ behavior: 'auto', block: 'start' });
});

$('[data-restart]').addEventListener('click', () => {
  form.reset();
  Object.assign(state, { step: 1, size: null, service: null, coat: 'Not sure', addons: [], date: null, time: null, preferred: null, dogName: '' });
  $$('.error', form).forEach(el => { el.hidden = true; });
  $$('[aria-invalid]', form).forEach(el => el.removeAttribute('aria-invalid'));
  confirmation.hidden = true; form.hidden = false; summary.hidden = false;
  renderSummary();
  goTo(1);
});

$('[data-ics]').addEventListener('click', () => {
  if (!lastBooking) return;
  const b = lastBooking;
  const stamp = (date, minutes) => `${date.replace(/-/g, '')}T${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`;
  const escapeICS = value => String(value).replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//One Studio//Spruce demo//EN', 'BEGIN:VEVENT',
    `UID:${b.ref}-${b.date}@spruce-demo.invalid`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;TZID=America/Edmonton:${stamp(b.date, b.start)}`, `DTEND;TZID=America/Edmonton:${stamp(b.date, b.start + b.min)}`,
    `SUMMARY:${escapeICS(b.dog)} at Spruce Dog Grooming (demo)`,
    `DESCRIPTION:${b.service}. Drop-off at ${clock(b.start)}. Demo booking from a One Studio concept site. No real appointment exists.`,
    'LOCATION:Bridgeland\\, Calgary (fictional)', 'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `spruce-${b.ref.toLowerCase()}.ics` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ---------- Page chrome ---------- */
function initChrome() {
  const header = $('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const bar = $('.mobile-bar');
  if ('IntersectionObserver' in window && bar) {
    // Only show the floating Call / Book bar when neither the hero's own button nor the booking form is on screen.
    const visible = new Set();
    bar.classList.add('is-hidden');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      bar.classList.toggle('is-hidden', visible.size > 0);
    }, { threshold: 0.02 });
    io.observe($('.hero'));
    io.observe($('#book'));
  }
}

initPriceTable();
initNextOpening();
renderSummary();
goTo(1, { focus: false });
initChrome();
