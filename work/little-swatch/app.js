'use strict';
/* Little Swatch v4: two rooms, one visit. Builds a two-lane timeline (hair chair / beauty room)
   and fits hands-and-feet services into colour processing time. Simulated; nothing is sent or stored. */

const SERVICES = [
  // hair chair: segments are [kind, minutes]; 'p' = processing (client is free for hands/feet)
  { id: 'balayage', room: 'hair', name: 'Balayage', price: 220, photo: 'balayage', segs: [['w', 60], ['p', 45], ['w', 75]], alt: 'Long, soft honey-brown balayage waves seen from behind against a pink wall.' },
  { id: 'root', room: 'hair', name: 'Root colour', price: 95, photo: 'root', segs: [['w', 30], ['p', 35], ['w', 40]], alt: 'A stylist washing a client’s hair at a basin.' },
  { id: 'gloss', room: 'hair', name: 'Gloss & toner', price: 70, photo: 'gloss', segs: [['w', 15], ['p', 20], ['w', 30]], alt: 'A stylist rinsing a client’s long hair at a basin.' },
  { id: 'cut', room: 'hair', name: 'Cut & blow-dry', price: 65, photo: 'cut', segs: [['w', 60]], alt: 'A stylist blow-drying a client’s shoulder-length hair with a round brush.' },
  { id: 'short', room: 'hair', name: 'Short or clipper cut', price: 45, photo: 'short', segs: [['w', 30]], alt: 'A barber trimming a client’s short hair with clippers.' },
  { id: 'updo', room: 'hair', name: 'Event updo', price: 85, photo: 'updo', segs: [['w', 60]], alt: 'A braided low bun with hair ornaments, seen from behind.' },
  // beauty room: during = can be done while colour processes
  { id: 'gel', room: 'beauty', name: 'Gel manicure', price: 50, photo: 'gel', min: 50, during: true, alt: 'A nail technician painting a client’s nails at a manicure table.' },
  { id: 'nailart', room: 'beauty', name: 'Gel + nail art', price: 65, photo: 'nailart', min: 65, during: true, alt: 'A hand with glossy black and tortoiseshell nail art.' },
  { id: 'pedicure', room: 'beauty', name: 'Pedicure', price: 55, photo: 'pedicure', min: 55, during: true, alt: 'Feet soaking in a pedicure bowl with orchids.' },
  { id: 'facial', room: 'beauty', name: 'Express facial', price: 70, photo: 'facial', min: 45, during: false, alt: 'A client relaxing with a cream mask during a facial.' },
  { id: 'brows', room: 'beauty', name: 'Brows & lash tint', price: 60, photo: 'brows', min: 40, during: false, alt: 'A close-up of a client with shaped brows and defined lashes having make-up applied.' }
];
const HOURS = { 2: [540, 1080], 3: [540, 1080], 4: [540, 1200], 5: [540, 1200], 6: [540, 960] };
const STEP = 5;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byId = id => SERVICES.find(s => s.id === id);
const hm = m => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'pm' : 'am'}`;
const hmS = m => `${((Math.floor(m / 60) + 11) % 12) + 1}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''}`;
const dur = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => new Date(`${s}T00:00`);
const longDate = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
const shortDate = new Intl.DateTimeFormat('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
const total = s => (s.segs ? s.segs.reduce((a, [, m]) => a + m, 0) : s.min);
const isColour = s => !!(s.segs && s.segs.some(([k]) => k === 'p'));

const state = { picks: ['balayage', 'gel'], day: null, start: 600 };

/* ---------- menus ---------- */
function card(s) {
  const li = document.createElement('li'); li.className = 'svc';
  const note = s.room === 'hair'
    ? (isColour(s) ? `<p class="svc-note process">Includes ${s.segs.find(([k]) => k === 'p')[1]} min processing</p>` : '<p class="svc-note">In the chair the whole time</p>')
    : (s.during ? '<p class="svc-note during">Can be done while you sit for colour</p>' : '<p class="svc-note">Before or after your hair</p>');
  li.innerHTML = `<img src="img/s-${s.photo}-860.webp" srcset="img/s-${s.photo}-480.webp 480w, img/s-${s.photo}-860.webp 860w" sizes="(max-width: 760px) 46vw, (max-width: 1180px) 30vw, 18vw" width="860" height="645" loading="lazy" alt="">
    <div class="svc-body"><h3></h3><p class="svc-meta"><span>${dur(total(s))}</span><b>$${s.price}${s.segs && s.id !== 'short' ? '+' : ''}</b></p>${note}
    <button type="button" class="add" aria-pressed="false">Add</button></div>`;
  li.querySelector('img').alt = s.alt;
  li.querySelector('h3').textContent = s.name;
  const btn = li.querySelector('.add');
  btn.dataset.id = s.id;
  btn.setAttribute('aria-label', `Add ${s.name} to your visit`);
  btn.addEventListener('click', () => toggle(s.id));
  return li;
}
function buildMenus() {
  ['hair', 'beauty'].forEach(room => $(`[data-menu="${room}"]`).replaceChildren(...SERVICES.filter(s => s.room === room).map(card)));
}
function toggle(id) {
  const i = state.picks.indexOf(id);
  if (i >= 0) state.picks.splice(i, 1); else state.picks.push(id);
  render();
}

/* ---------- scheduler ---------- */
function plan() {
  const S = state.start;
  const hair = state.picks.map(byId).filter(s => s.room === 'hair')
    .sort((a, b) => Number(isColour(b)) - Number(isColour(a)));          // colour before cuts and styling
  const beauty = state.picks.map(byId).filter(s => s.room === 'beauty')
    .sort((a, b) => Number(b.during) - Number(a.during) || total(b) - total(a));
  const blocks = [], allHair = [], seatedOnly = [], colourSpans = [];
  let t = S;
  hair.forEach(s => {
    const s0 = t;
    (s.segs).forEach(([k, m]) => {
      blocks.push(k === 'w' ? { lane: 'hair', cls: 'hair', start: t, end: t + m, name: s.name, sub: '' } : { lane: 'hair', cls: 'proc', start: t, end: t + m, name: 'Processing', sub: '' });
      allHair.push([t, t + m]);
      if (!isColour(s)) seatedOnly.push([t, t + m]);     // cuts and styling need you free to move
      t += m;
    });
    if (isColour(s)) colourSpans.push([s0, t]);
  });
  const hairEnd = t;
  const beautyBusy = [];
  const overlaps = (a, b, list) => list.some(([x, y]) => a < y && b > x);
  beauty.forEach(s => {
    const m = s.min;
    let x = S;
    for (; x < S + 12 * 60; x += STEP) {
      const end = x + m;
      if (s.during ? overlaps(x, end, seatedOnly) : overlaps(x, end, allHair)) continue;  // hands & feet can be done while you sit for colour; face and brows can't
      if (s.during && overlaps(x, end, allHair) && !colourSpans.some(([a, b]) => x >= a && end <= b)) continue;
      if (overlaps(x, end, beautyBusy)) continue;                           // Dani does one thing at a time
      break;
    }
    blocks.push({ lane: 'beauty', cls: 'beauty', start: x, end: x + m, name: s.name, sub: overlaps(x, x + m, allHair) ? 'during your colour' : '' });
    beautyBusy.push([x, x + m]);
  });
  const end = Math.max(hairEnd, ...beautyBusy.map(b => b[1]), S);
  const backToBack = [...hair, ...beauty].reduce((a, s) => a + total(s), 0);
  const price = [...hair, ...beauty].reduce((a, s) => a + s.price, 0);
  return { blocks, start: S, end, saved: Math.max(0, backToBack - (end - S)), price, hasColour: hair.some(isColour) };
}

/* ---------- day & start ---------- */
function openDays(n = 10) {
  const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (HOURS[d.getDay()]) out.push(new Date(d)); }
  return out;
}
function renderWhen(p) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const needPatch = p.hasColour && $('[data-first]').checked;
  const days = openDays().filter(d => !needPatch || (d - today) / 86400000 >= 2);
  if (!state.day || !days.some(d => iso(d) === state.day)) state.day = iso(days[0]);
  const daySel = $('[data-day]');
  daySel.replaceChildren(...days.map(d => { const o = document.createElement('option'); o.value = iso(d); o.textContent = shortDate.format(d); return o; }));
  daySel.value = state.day;
  const [open, close] = HOURS[fromIso(state.day).getDay()];
  const startSel = $('[data-start]');
  const starts = []; for (let m = open; m <= close - 60; m += 30) starts.push(m);
  if (!starts.includes(state.start)) state.start = starts.reduce((a, b) => (Math.abs(b - state.start) < Math.abs(a - state.start) ? b : a));
  startSel.replaceChildren(...starts.map(m => { const o = document.createElement('option'); o.value = m; o.textContent = hm(m); return o; }));
  startSel.value = String(state.start);
  $('[data-first-wrap]').hidden = !p.hasColour;
  return close;
}

/* ---------- render ---------- */
function render() {
  let p = plan();
  const close = renderWhen(p);
  p = plan();
  $$('.add').forEach(b => {
    const on = state.picks.includes(b.dataset.id);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Added' : 'Add';
    b.setAttribute('aria-label', `${on ? 'Remove' : 'Add'} ${byId(b.dataset.id).name} ${on ? 'from' : 'to'} your visit`);
  });
  const tl = $('[data-timeline]');
  $('[data-empty]').hidden = state.picks.length > 0;
  if (!state.picks.length) {
    tl.replaceChildren(); tl.style.height = '0px';
    ['[data-leave]', '[data-saved]', '[data-total]'].forEach(s => { $(s).textContent = '–'; });
    $('[data-vt-sum]').textContent = 'Add a service'; $('[data-open-book]').disabled = true; $('[data-warn]').hidden = true;
    return;
  }
  const from = Math.floor(p.start / 60) * 60, to = Math.ceil(p.end / 60) * 60;
  const span = to - from;
  const ppm = Math.max(.7, Math.min(1.5, 440 / span));
  const H = span * ppm;
  tl.style.height = `${H}px`;
  tl.style.setProperty('--hr', `${60 * ppm}px`);
  const axis = document.createElement('div'); axis.className = 't-axis';
  for (let m = from; m <= to; m += 60) { const s = document.createElement('span'); s.style.top = `${(m - from) * ppm}px`; s.textContent = hmS(m) + (m >= 720 ? 'pm' : 'am'); axis.append(s); }
  const lanes = { hair: document.createElement('div'), beauty: document.createElement('div') };
  Object.values(lanes).forEach(l => { l.className = 'lane'; });
  p.blocks.forEach(b => {
    const d = document.createElement('div');
    const h = (b.end - b.start) * ppm - 2;
    d.className = `blk ${b.cls}${h < 30 ? ' small' : ''}`;
    d.style.top = `${(b.start - from) * ppm + 1}px`; d.style.height = `${h}px`;
    d.innerHTML = '<b></b><span></span>';
    d.querySelector('b').textContent = b.name;
    d.querySelector('span').textContent = `${hmS(b.start)}–${hmS(b.end)}${b.sub ? ' · ' + b.sub : ''}`;
    lanes[b.lane].append(d);
  });
  tl.replaceChildren(axis, lanes.hair, lanes.beauty);
  const words = p.blocks.filter(b => b.cls !== 'proc').map(b => `${b.name} ${hm(b.start)} to ${hm(b.end)}${b.sub ? ', ' + b.sub : ''}`).join('; ');
  tl.setAttribute('aria-label', `Your visit on ${longDate.format(fromIso(state.day))}: ${words}. You leave at ${hm(p.end)}.`);
  $('[data-leave]').textContent = hm(p.end);
  const sv = $('[data-saved]'); sv.textContent = p.saved ? dur(p.saved) : '–'; sv.classList.toggle('good', p.saved > 0);
  $('[data-total]').textContent = `$${p.price}${p.hasColour ? '+' : ''}`;
  const n = state.picks.length;
  $('[data-vt-sum]').textContent = `${n} service${n > 1 ? 's' : ''} · out by ${hm(p.end)}${p.saved ? ` · saves ${dur(p.saved)}` : ''}`;
  const warn = $('[data-warn]');
  warn.hidden = p.end <= close;
  warn.textContent = `This visit runs past closing (${hm(close)}). Pick an earlier arrival or another day.`;
  $('[data-open-book]').disabled = p.end > close;
  state.last = p;
}

/* ---------- booking ---------- */
function initBooking() {
  $('[data-day]').addEventListener('change', e => { state.day = e.target.value; render(); });
  $('[data-start]').addEventListener('change', e => { state.start = Number(e.target.value); render(); });
  $('[data-first]').addEventListener('change', render);
  $('[data-open-book]').addEventListener('click', () => { $('#book').hidden = false; $('[data-open-book]').hidden = true; $('#b-name').focus(); });
  const name = $('#b-name'), phone = $('#b-phone');
  name.addEventListener('input', () => { $('#b-name-err').hidden = true; name.removeAttribute('aria-invalid'); });
  phone.addEventListener('input', () => { $('#b-phone-err').hidden = true; phone.removeAttribute('aria-invalid'); });
  $('#book').addEventListener('submit', e => {
    e.preventDefault();
    const bad = [];
    if (!name.value.trim()) { $('#b-name-err').hidden = false; name.setAttribute('aria-invalid', 'true'); bad.push(name); }
    if (phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) { $('#b-phone-err').hidden = false; phone.setAttribute('aria-invalid', 'true'); bad.push(phone); }
    if (bad.length) { bad[0].focus(); return; }
    const p = state.last;
    const list = p.blocks.filter((b, i, a) => b.cls !== 'proc' && a.findIndex(x => x.name === b.name && x.cls !== 'proc') === i).map(b => `${b.name} at ${hm(b.start)}${b.sub ? ' (' + b.sub + ')' : ''}`).join(', ');
    $('[data-done-title]').textContent = `See you ${longDate.format(fromIso(state.day))}, ${name.value.trim()}.`;
    let txt = `Arrive ${hm(p.start)}, leave about ${hm(p.end)}. ${list}. Estimate $${p.price}${p.hasColour ? '+' : ''}.`;
    if (p.saved) txt += ` Doing it together saves you ${dur(p.saved)}.`;
    if (p.hasColour && $('[data-first]').checked) { const d = fromIso(state.day); d.setDate(d.getDate() - 2); txt += ` Pop in for a free patch test by ${longDate.format(d)}.`; }
    $('[data-done-text]').textContent = txt;
    $('#book').hidden = true;
    const done = $('[data-done]'); done.hidden = false; done.focus();
  });
  $('[data-again]').addEventListener('click', () => {
    $('#book').reset(); $('[data-done]').hidden = true; $('[data-open-book]').hidden = false;
    state.picks = []; render(); $('#hair .add').focus();
  });
  const toggleBtn = $('[data-visit-toggle]'), visit = $('#visit');
  toggleBtn.addEventListener('click', () => { const open = !visit.classList.contains('open'); visit.classList.toggle('open', open); toggleBtn.setAttribute('aria-expanded', String(open)); });
}

buildMenus();
initBooking();
render();
