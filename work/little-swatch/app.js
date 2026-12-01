'use strict';
/* Little Swatch: shade finder and simulated appointment request. Nothing is sent, stored or tracked. */

const NOW = [
  { id: 'blonde', name: 'Blonde', c: 'plat' },
  { id: 'lightbrown', name: 'Light brown', c: 'honey' },
  { id: 'darkbrown', name: 'Dark brown', c: 'esp' },
  { id: 'black', name: 'Black', c: 'black' },
  { id: 'red', name: 'Red or copper', c: 'copper' },
  { id: 'grey', name: 'Grey or silver', c: 'ash' }
];
const GOALS = [
  { id: 'refresh', name: 'Same, but shinier', to: null },
  { id: 'lighter', name: 'Lighter, sun-kissed', to: 'honey' },
  { id: 'blonder', name: 'Bright blonde', to: 'plat' },
  { id: 'darker', name: 'Darker and richer', to: 'esp' },
  { id: 'copper', name: 'Copper or red', to: 'copper' },
  { id: 'grey', name: 'Cover or blend grey', to: 'ash' },
  { id: 'pastel', name: 'Pastel or fashion colour', to: 'lilac' },
  { id: 'nocolour', name: 'No colour, just a cut', to: null }
];
const LENGTHS = [
  { id: 'short', name: 'Short', add: 0 },
  { id: 'shoulder', name: 'Shoulder', add: .1 },
  { id: 'long', name: 'Long', add: .2 },
  { id: 'xl', name: 'Extra long', add: .35 }
];
/* min = minutes in the chair at short length; price = from-price at short length */
const SERVICES = {
  cut: { name: 'Cut & blow-dry', price: 65, min: 60, colour: false, hair: true, desc: 'A wash, a consultation, a cut and a blow-dry finish.' },
  shortcut: { name: 'Short or clipper cut', price: 45, min: 30, colour: false, hair: true, fixed: true, desc: 'A tidy cut for short hair, finished and styled.' },
  curly: { name: 'Curly cut', price: 85, min: 90, colour: false, hair: true, desc: 'Cut dry, curl by curl, then defined.' },
  blowout: { name: 'Blowout', price: 55, min: 45, colour: false, hair: true, desc: 'A wash and a smooth, bouncy blow-dry.' },
  gloss: { name: 'Gloss & toner', price: 70, min: 60, colour: true, hair: true, desc: 'Adds shine and tunes the tone of your current colour. Fades gently over 6–8 weeks.' },
  root: { name: 'Root colour', price: 95, min: 90, colour: true, hair: true, desc: 'Colours regrowth to match the rest of your hair.' },
  blend: { name: 'Grey blending', price: 110, min: 105, colour: true, hair: true, desc: 'Soft lowlights and highlights so grey grows out without a hard line.' },
  allover: { name: 'All-over colour', price: 120, min: 120, colour: true, hair: true, desc: 'One even colour from root to tip.' },
  partial: { name: 'Partial highlights', price: 150, min: 150, colour: true, hair: true, desc: 'Fine highlights around your face and parting.' },
  balayage: { name: 'Balayage', price: 200, min: 180, colour: true, hair: true, desc: 'Hand-painted lightness through the lengths, soft at the root so it grows out gently.' },
  fullhl: { name: 'Full highlights', price: 210, min: 180, colour: true, hair: true, desc: 'Foils all over for brighter, even blonde.' },
  consult: { name: 'Colour consultation', price: 0, min: 20, colour: true, hair: true, fixed: true, desc: 'Big changes start with a free 20-minute chat and a strand test, so we can plan the lift safely.' },
  brows: { name: 'Brow shape & tint', price: 44, min: 30, colour: false, hair: false, fixed: true, desc: 'Wax, tidy and tint.' },
  lash: { name: 'Lash lift & tint', price: 85, min: 60, colour: false, hair: false, fixed: true, desc: 'A lift that lasts six to eight weeks.' },
  gel: { name: 'Gel manicure', price: 50, min: 60, colour: false, hair: false, fixed: true, desc: 'Shape, cuticle care and gel colour.' },
  pedi: { name: 'Classic pedicure', price: 55, min: 60, colour: false, hair: false, fixed: true, desc: 'Soak, shape, polish.' },
  facial: { name: 'Express facial', price: 70, min: 45, colour: false, hair: false, fixed: true, desc: 'Cleanse, exfoliate, mask and moisturise.' }
};
const STAFF = [
  { id: 'any', name: 'First available' },
  { id: 'mel', name: 'Mel', does: s => SERVICES[s].hair },
  { id: 'jo', name: 'Jo', does: s => SERVICES[s].hair },
  { id: 'sasha', name: 'Sasha', does: s => SERVICES[s].hair && !['blend', 'fullhl'].includes(s) },
  { id: 'dani', name: 'Dani', does: s => !SERVICES[s].hair }
];
const HOURS = { 2: [540, 1080], 3: [540, 1080], 4: [540, 1200], 5: [540, 1200], 6: [540, 960] }; // Tue–Sat
const SWATCH = { plat: '#ece3cf', honey: '#c99555', copper: '#b4532a', esp: '#3b2b24', rose: '#d9939b', ash: '#9a958e', lilac: '#b4a3d8', black: '#1f1b1a' };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const roundTo = (n, step) => Math.round(n / step) * step;
const hm = m => { const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h >= 12 ? 'pm' : 'am'}`; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => new Date(`${s}T00:00`);
const longDate = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
const wd = new Intl.DateTimeFormat('en-CA', { weekday: 'short' });
const mon = new Intl.DateTimeFormat('en-CA', { month: 'short' });
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const FRAC = { 0: '', 15: '¼', 30: '½', 45: '¾' };
function hoursNum(min) { const h = Math.floor(min / 60), m = min % 60; return `${h || (m ? '' : '0')}${FRAC[m] ?? `:${String(m).padStart(2, '0')}`}`; }
function duration(min) {
  if (min < 60) return `${min} min`;
  return `${hoursNum(min)} hour${min === 60 ? '' : 's'}`;
}

/* ---------- pricing ---------- */
function quote(serviceId, lengthId) {
  const s = SERVICES[serviceId];
  const L = LENGTHS.find(l => l.id === lengthId) || LENGTHS[0];
  const add = s.fixed ? 0 : L.add;
  const low = roundTo(s.price * (1 + add), 5);
  const high = s.colour && s.price ? roundTo(low * 1.2, 5) : low;
  const min = roundTo(s.min * (1 + add * .8), 15);
  const maxMin = s.colour && s.price ? min + 30 : min;
  return { low, high, min, maxMin };
}
function priceText(q) { return q.low === 0 ? 'Free' : q.high > q.low ? `$${q.low}–${q.high}` : `$${q.low}`; }
function timeText(q) { return q.maxMin > q.min && q.min >= 60 ? `${hoursNum(q.min)}–${hoursNum(q.maxMin)} hours` : duration(q.maxMin > q.min ? q.maxMin : q.min); }

/* ---------- shade finder ---------- */
function suggest(now, goal) {
  const darkStart = ['darkbrown', 'black'].includes(now);
  switch (goal) {
    case 'refresh': return { s: 'gloss' };
    case 'lighter': return { s: darkStart || now === 'red' ? 'balayage' : 'partial' };
    case 'blonder':
      if (now === 'blonde') return { s: 'fullhl' };
      if (darkStart) return { s: 'consult', note: 'Going from dark to bright blonde usually takes two or three visits to keep your hair healthy, so we start with a free consultation and strand test.' };
      return { s: 'fullhl', note: 'From brown, bright blonde may need a second visit. Your stylist will plan it with you.' };
    case 'darker': return { s: 'allover' };
    case 'copper': return { s: now === 'red' ? 'gloss' : 'allover' };
    case 'grey': return { s: now === 'grey' ? 'blend' : 'root', note: now === 'grey' ? null : 'If you have more than a little grey, grey blending grows out softer than full coverage. Ask about it at your consult.' };
    case 'pastel': return { s: 'consult', note: 'Pastels need pre-lightened hair, so we plan them at a free consultation first.' };
    default: return { s: now === 'black' || now === 'darkbrown' ? 'cut' : 'cut' };
  }
}

const finder = $('#finder');
function buildFinder() {
  $('[data-now]').replaceChildren(...NOW.map((n, i) => {
    const l = document.createElement('label'); l.className = 'sw';
    l.innerHTML = `<input type="radio" name="now" value="${n.id}"${i === 2 ? ' checked' : ''}><span class="chip" style="background:${SWATCH[n.c]}"></span><span class="name"></span>`;
    l.querySelector('.name').textContent = n.name;
    return l;
  }));
  $('[data-goals]').replaceChildren(...GOALS.map((g, i) => {
    const l = document.createElement('label'); l.className = 'goal';
    l.innerHTML = `<input type="radio" name="goal" value="${g.id}"${i === 1 ? ' checked' : ''}><span><i class="split"></i><span></span></span>`;
    l.querySelector('span span').textContent = g.name;
    return l;
  }));
  $('[data-lengths]').replaceChildren(...LENGTHS.map((L, i) => {
    const l = document.createElement('label'); l.className = 'len';
    l.innerHTML = `<input type="radio" name="flen" value="${L.id}"${i === 1 ? ' checked' : ''}><span>${L.name}</span>`;
    return l;
  }));
  finder.addEventListener('change', renderResult);
  renderResult();
}

let lastSuggestion = null;
function renderResult() {
  const fd = new FormData(finder);
  const now = fd.get('now'), goal = fd.get('goal'), len = fd.get('flen');
  const nowSw = SWATCH[NOW.find(n => n.id === now).c];
  // goal chips show "from → to"
  $$('.goal').forEach(g => {
    const G = GOALS.find(x => x.id === g.querySelector('input').value);
    const i = g.querySelector('i');
    i.style.setProperty('--from', nowSw);
    i.style.setProperty('--to', G.to ? SWATCH[G.to] : nowSw);
  });
  const { s, note } = suggest(now, goal);
  const svc = SERVICES[s];
  const q = quote(s, len);
  lastSuggestion = { s, len };
  $('[data-r-name]').textContent = svc.name;
  $('[data-r-desc]').textContent = svc.desc;
  $('[data-r-time]').textContent = timeText(q);
  $('[data-r-price]').textContent = priceText(q);
  const notes = [];
  if (note) notes.push(note);
  if (svc.colour && s !== 'consult') notes.push('New colour clients: a free five-minute patch test at least 48 hours before.');
  if (s !== 'consult' && svc.price) notes.push('Price includes a wash and blow-dry; add a cut for $45.');
  $('[data-r-note]').textContent = notes.join(' ');
  const to = GOALS.find(x => x.id === goal).to;
  $('[data-result-chips]').innerHTML = `<i style="background:${nowSw}"></i><i style="background:${to ? SWATCH[to] : nowSw}"></i>`;
}

$('[data-use-result]').addEventListener('click', () => {
  if (!lastSuggestion) return;
  svcSel.value = lastSuggestion.s;
  lenSel.value = lastSuggestion.len;
  onServiceChange();
  $('#book').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  setTimeout(() => svcSel.focus({ preventScroll: true }), 400);
});

/* ---------- booking ---------- */
const booking = $('#booking');
const confirmBox = $('[data-confirm]');
const svcSel = $('[data-b-service]'), lenSel = $('[data-b-length]');
const state = { who: 'any', day: null, time: null };

function buildServiceSelect() {
  const groups = [['Hair', s => SERVICES[s].hair && !SERVICES[s].colour], ['Colour', s => SERVICES[s].colour], ['Beauty', s => !SERVICES[s].hair]];
  svcSel.replaceChildren(...groups.map(([label, f]) => {
    const og = document.createElement('optgroup'); og.label = label;
    Object.keys(SERVICES).filter(f).forEach(id => { const o = document.createElement('option'); o.value = id; o.textContent = SERVICES[id].name; og.append(o); });
    return og;
  }));
  svcSel.value = 'cut';
}

function svcMinutes() { return quote(svcSel.value, lenSel.value).maxMin; }
function isFirstColour() { return SERVICES[svcSel.value].colour && svcSel.value !== 'consult' && $('input[name="firstcolour"]:checked').value === 'yes'; }

function renderWho() {
  const s = svcSel.value;
  const people = STAFF.filter(p => p.id === 'any' || p.does(s));
  if (!people.some(p => p.id === state.who)) state.who = 'any';
  $('[data-b-who]').replaceChildren(...people.map(p => {
    const l = document.createElement('label'); l.className = 'pill';
    l.innerHTML = `<input type="radio" name="who" value="${p.id}"><span>${p.name}</span>`;
    const i = l.firstElementChild; i.checked = p.id === state.who;
    i.addEventListener('change', () => { state.who = p.id; renderTimes(); });
    return l;
  }));
}

function openDays() {
  const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < 12) { d.setDate(d.getDate() + 1); if (HOURS[d.getDay()]) out.push(new Date(d)); }
  return out;
}
function minDayOffset() { return isFirstColour() ? 2 : 1; }
function slotsFor(day) {
  const [open, close] = HOURS[day.getDay()];
  const need = svcMinutes();
  const out = [];
  for (let t = open; t + need <= close; t += 30) {
    const key = iso(day) + t + svcSel.value.slice(0, 2);
    const free = state.who === 'any' ? hash(key) % 10 >= 4 : hash(key + state.who) % 10 >= 6;
    out.push({ t, free });
  }
  return out;
}

function renderDays() {
  const wrap = $('[data-b-days]');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const minOff = minDayOffset();
  const days = openDays();
  const usable = d => Math.round((d - today) / 86400000) >= minOff && slotsFor(d).some(s => s.free);
  if (!state.day || !days.some(d => iso(d) === state.day && usable(d))) { const f = days.find(usable); state.day = f ? iso(f) : null; state.time = null; }
  wrap.replaceChildren(...days.map(d => {
    const l = document.createElement('label'); l.className = 'day';
    const ok = usable(d);
    l.innerHTML = `<input type="radio" name="bday" value="${iso(d)}"${ok ? '' : ' disabled'}><span><small>${wd.format(d)}</small><b>${d.getDate()}</b><small>${mon.format(d)}</small></span>`;
    const i = l.firstElementChild;
    i.setAttribute('aria-label', `${longDate.format(d)}${ok ? '' : Math.round((d - today) / 86400000) < minOff ? ', too soon for a first colour (patch test needs 48 hours)' : ', fully booked'}`);
    i.checked = iso(d) === state.day;
    i.addEventListener('change', () => { state.day = i.value; state.time = null; renderTimes(); });
    return l;
  }));
  renderTimes();
}

function renderTimes() {
  const wrap = $('[data-b-times]');
  if (!state.day) { wrap.innerHTML = '<p class="no-times">No openings in the next two weeks for this service. Please call us.</p>'; renderSummary(); return; }
  const slots = slotsFor(fromIso(state.day));
  if (!slots.some(s => s.free && s.t === state.time)) state.time = null;
  wrap.replaceChildren(...slots.map(s => {
    const l = document.createElement('label'); l.className = 'slot';
    l.innerHTML = `<input type="radio" name="btime" value="${s.t}"${s.free ? '' : ' disabled'}><span>${hm(s.t).replace(' ', ' ')}</span>`;
    const i = l.firstElementChild;
    i.setAttribute('aria-label', `${hm(s.t)}${s.free ? '' : ', taken'}`);
    i.checked = s.t === state.time;
    i.addEventListener('change', () => { state.time = s.t; $('#time-error').hidden = true; renderSummary(); });
    return l;
  }));
  renderSummary();
}

function patchBy(dayIso) {
  const appt = fromIso(dayIso);
  const last = new Date(appt); last.setDate(last.getDate() - 2);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (last.getTime() === today.getTime()) {
    const close = HOURS[today.getDay()];
    return { short: `today, before ${close ? hm(close[1]) : 'close'}`, long: `today, before we close at ${close ? hm(close[1]) : 'closing time'}` };
  }
  return { short: `by ${longDate.format(last)}`, long: `any time we're open, up to ${longDate.format(last)}` };
}
function renderSummary() {
  const s = svcSel.value, q = quote(s, lenSel.value);
  $('[data-b-price]').textContent = priceText(q);
  const who = STAFF.find(p => p.id === state.who).name;
  const sum = $('[data-b-summary]');
  sum.textContent = state.day && state.time != null
    ? `${SERVICES[s].name} with ${who === 'First available' ? 'the first available stylist' : who}, ${longDate.format(fromIso(state.day))} at ${hm(state.time)}. About ${timeText(q)}.`
    : `${SERVICES[s].name}: about ${timeText(q)}. Pick a day and time.`;
  const patch = $('[data-patch]');
  if (isFirstColour() && state.day) {
    patch.hidden = false;
    patch.textContent = `Patch test: pop in ${patchBy(state.day).long}. It takes five minutes, it's free, and you don't need an appointment.`;
  } else patch.hidden = true;
}

function onServiceChange() {
  const s = SERVICES[svcSel.value];
  $('[data-length-field]').hidden = !s.hair || s.fixed;
  $('[data-first-colour]').hidden = !(s.colour && svcSel.value !== 'consult');
  renderWho(); renderDays();
}
svcSel.addEventListener('change', onServiceChange);
lenSel.addEventListener('change', () => renderDays());
$$('input[name="firstcolour"]').forEach(r => r.addEventListener('change', () => renderDays()));
$('#b-name').addEventListener('input', e => { $('#b-name-error').hidden = true; e.target.removeAttribute('aria-invalid'); });
$('#b-phone').addEventListener('input', e => { $('#b-phone-error').hidden = true; e.target.removeAttribute('aria-invalid'); });

let last = null;
booking.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#b-name'), phone = $('#b-phone');
  const problems = [];
  if (state.time == null) { $('#time-error').hidden = false; problems.push($('input[name="btime"]:not(:disabled)') || svcSel); }
  if (!name.value.trim()) { $('#b-name-error').hidden = false; name.setAttribute('aria-invalid', 'true'); problems.push(name); }
  const digits = phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (digits.length !== 10) { $('#b-phone-error').hidden = false; phone.setAttribute('aria-invalid', 'true'); problems.push(phone); }
  if (problems.length) { problems[0].focus(); return; }
  const s = svcSel.value, q = quote(s, lenSel.value), day = fromIso(state.day);
  const who = STAFF.find(p => p.id === state.who).name;
  last = { s, day: state.day, t: state.time, min: q.maxMin, name: name.value.trim() };
  $('[data-c-title]').textContent = `${name.value.trim()}, you're pencilled in for ${longDate.format(day)}.`;
  const rows = [
    ['Service', SERVICES[s].name],
    ['With', who],
    ['When', `${hm(state.time)}, about ${timeText(q)}`],
    ['Estimate', `${priceText(q)}, confirmed at your consult`],
    ['Text to', phone.value.trim()]
  ];
  if (isFirstColour()) rows.push(['Patch test', `Drop in ${patchBy(state.day).short}`]);
  $('[data-c-list]').replaceChildren(...rows.flatMap(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; return [dt, dd]; }));
  booking.hidden = true; confirmBox.hidden = false;
  confirmBox.focus({ preventScroll: true });
  confirmBox.scrollIntoView({ block: 'start' });
});

$('[data-restart]').addEventListener('click', () => {
  booking.reset(); state.who = 'any'; state.day = null; state.time = null;
  $$('.error', booking).forEach(e => { e.hidden = true; });
  $$('[aria-invalid]', booking).forEach(e => e.removeAttribute('aria-invalid'));
  svcSel.value = 'cut'; lenSel.value = 'shoulder';
  confirmBox.hidden = true; booking.hidden = false;
  onServiceChange(); svcSel.focus();
});

$('[data-ics]').addEventListener('click', () => {
  if (!last) return;
  const stamp = m => `${last.day.replace(/-/g, '')}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//One Studio//Little Swatch demo//EN', 'BEGIN:VEVENT',
    `UID:ls-${last.day}-${last.t}@little-swatch-demo.invalid`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART:${stamp(last.t)}`, `DTEND:${stamp(last.t + last.min)}`,
    `SUMMARY:${SERVICES[last.s].name} at Little Swatch (demo)`,
    'DESCRIPTION:Demo booking from a One Studio concept site. No real appointment exists.',
    'LOCATION:Marda Loop\\, Calgary (fictional)', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'little-swatch-appointment.ics' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ---------- mobile bar ---------- */
(function () {
  const bar = $('.mobile-bar');
  if (!bar || !('IntersectionObserver' in window)) { if (bar) bar.classList.remove('is-hidden'); return; }
  const vis = new Set();
  const io = new IntersectionObserver(es => { es.forEach(e => (e.isIntersecting ? vis.add(e.target) : vis.delete(e.target))); bar.classList.toggle('is-hidden', vis.size > 0); }, { threshold: .02 });
  io.observe($('.hero')); io.observe($('#book'));
})();

buildFinder();
buildServiceSelect();
onServiceChange();
