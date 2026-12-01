'use strict';
/* Little Swatch v3: a try-on mirror and the salon's appointment book.
   The mirror recolours a stock photo in the browser (no uploads, nothing leaves the page).
   Booking is simulated; nothing is sent, stored or tracked. */

/* ---------------- data ---------------- */
const SHADES = [
  { id: 'golden', name: 'Golden blonde', hex: '#d9be86', light: true },
  { id: 'honey', name: 'Honey', hex: '#c99555' },
  { id: 'rosegold', name: 'Rose gold', hex: '#d39a8e', fashion: true },
  { id: 'caramel', name: 'Caramel', hex: '#a8723f' },
  { id: 'copper', name: 'Copper', hex: '#b4532a' },
  { id: 'auburn', name: 'Auburn', hex: '#7a3322' },
  { id: 'espresso', name: 'Espresso', hex: '#3b2b24' },
  { id: 'black', name: 'Soft black', hex: '#1f1b1a' },
  { id: 'silver', name: 'Silver', hex: '#a9a49d', light: true },
  { id: 'lilac', name: 'Lilac', hex: '#b4a3d8', fashion: true }
];
const TECHS = [
  { id: 'balayage', name: 'Balayage', note: 'Painted through the lengths, soft at the root.' },
  { id: 'all', name: 'All over', note: 'One colour from root to tip.' },
  { id: 'highlights', name: 'Highlights', note: 'Lifts the strands that catch the light.' },
  { id: 'gloss', name: 'Gloss', note: 'A sheer tint for shine and tone.' }
];
const LENGTHS = { short: 0, shoulder: .1, long: .2, xl: .35 };
const SERVICES = {
  cut: { name: 'Cut & blow-dry', price: 65, min: 60, hair: true },
  shortcut: { name: 'Short or clipper cut', price: 45, min: 30, hair: true, fixed: true },
  curly: { name: 'Curly cut', price: 85, min: 90, hair: true },
  blowout: { name: 'Blowout', price: 55, min: 45, hair: true },
  gloss: { name: 'Gloss & toner', price: 70, min: 60, colour: true, hair: true },
  root: { name: 'Root colour', price: 95, min: 90, colour: true, hair: true },
  blend: { name: 'Grey blending', price: 110, min: 105, colour: true, hair: true },
  allover: { name: 'All-over colour', price: 120, min: 120, colour: true, hair: true },
  partial: { name: 'Partial highlights', price: 150, min: 150, colour: true, hair: true },
  balayage: { name: 'Balayage', price: 200, min: 180, colour: true, hair: true },
  fullhl: { name: 'Full highlights', price: 210, min: 180, colour: true, hair: true },
  consult: { name: 'Colour consultation', price: 0, min: 30, colour: true, hair: true, fixed: true },
  brows: { name: 'Brow shape & tint', price: 44, min: 30, fixed: true },
  lash: { name: 'Lash lift & tint', price: 85, min: 60, fixed: true },
  gel: { name: 'Gel manicure', price: 50, min: 60, fixed: true },
  pedi: { name: 'Classic pedicure', price: 55, min: 60, fixed: true },
  facial: { name: 'Express facial', price: 70, min: 45, fixed: true }
};
const STAFF = [
  { id: 'mel', name: 'Mel', role: 'Colour', does: s => SERVICES[s].hair },
  { id: 'jo', name: 'Jo', role: 'Cuts & grey', does: s => SERVICES[s].hair && s !== 'fullhl' },
  { id: 'sasha', name: 'Sasha', role: 'Cuts & styling', does: s => SERVICES[s].hair && !['blend', 'fullhl', 'balayage', 'consult'].includes(s) },
  { id: 'dani', name: 'Dani', role: 'Beauty room', does: s => !SERVICES[s].hair }
];
const HOURS = { 2: [540, 1080], 3: [540, 1080], 4: [540, 1200], 5: [540, 1200], 6: [540, 960] };
const HAIR_NOW = '#5b3d2a';

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const roundTo = (n, step) => Math.round(n / step) * step;
const hm = m => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'pm' : 'am'}`;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = s => new Date(`${s}T00:00`);
const longDate = new Intl.DateTimeFormat('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
const wd = new Intl.DateTimeFormat('en-CA', { weekday: 'short' });
const mon = new Intl.DateTimeFormat('en-CA', { month: 'short' });
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const FRAC = { 0: '', 15: '¼', 30: '½', 45: '¾' };
const hoursNum = min => `${Math.floor(min / 60) || ''}${FRAC[min % 60] ?? ':' + String(min % 60).padStart(2, '0')}`;
const duration = min => (min < 60 ? `${min} min` : `${hoursNum(min)} hour${min === 60 ? '' : 's'}`);
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function textOn(hex) {
  const L = hexRgb(hex).map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  return .2126 * L[0] + .7152 * L[1] + .0722 * L[2] > .3 ? '#231c1e' : '#ffffff';
}
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function quote(id, len) {
  const s = SERVICES[id], add = s.fixed ? 0 : (LENGTHS[len] ?? 0);
  const low = roundTo(s.price * (1 + add), 5);
  const high = s.colour && s.price ? roundTo(low * 1.2, 5) : low;
  const min = roundTo(s.min * (1 + add * .8), 15);
  return { low, high, min, max: s.colour && s.price ? min + 30 : min };
}
const priceText = q => (q.low === 0 ? 'Free' : q.high > q.low ? `$${q.low}–${q.high}` : `$${q.low}`);
const timeText = q => (q.max > q.min && q.min >= 60 ? `${hoursNum(q.min)}–${hoursNum(q.max)} hours` : duration(q.max));
const staffFor = s => STAFF.filter(p => p.does(s));
const whoText = s => { const n = staffFor(s).map(p => p.name); return n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} or ${n[n.length - 1]}`; };

/* ---------------- the look → a service ---------------- */
function serviceFor(shade, tech) {
  if (tech === 'gloss') return { s: 'gloss' };
  if (shade.fashion) return { s: 'consult', note: `${shade.name} needs lightened hair underneath first, so it starts with a free consultation and strand test.` };
  if (shade.light && tech === 'all') return { s: 'consult', note: 'Going this light all over usually takes two or three visits to keep hair healthy. It starts with a free consultation.' };
  if (tech === 'balayage') return { s: 'balayage' };
  if (tech === 'highlights') return { s: shade.light ? 'fullhl' : 'partial' };
  return { s: 'allover' };
}
const lookName = (shade, tech) => (tech === 'all' ? `All-over ${shade.name.toLowerCase()}` : `${shade.name} ${tech}`);

/* ---------------- mirror engine ---------------- */
const canvas = $('[data-canvas]');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const engine = { ready: false };
const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
async function initEngine() {
  const [photo, mask] = await Promise.all([loadImage('img/mirror.webp'), loadImage('img/mirror-mask.png')]);
  const W = canvas.width, H = canvas.height;
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.drawImage(mask, 0, 0, W, H);
  const m = o.getImageData(0, 0, W, H).data;
  ctx.drawImage(photo, 0, 0, W, H);
  const base = ctx.getImageData(0, 0, W, H);
  const idx = [], alpha = [], lum = [], yr = [];
  let sum = 0, wsum = 0;
  for (let i = 0, p = 0; i < W * H; i++, p += 4) {
    const a = m[p] / 255;
    if (a < .02) continue;
    const L = (.299 * base.data[p] + .587 * base.data[p + 1] + .114 * base.data[p + 2]) / 255;
    idx.push(p); alpha.push(a); lum.push(L); yr.push(Math.floor(i / W) / H);
    sum += L * a; wsum += a;
  }
  Object.assign(engine, { ready: true, base, idx: Int32Array.from(idx), alpha: Float32Array.from(alpha), lum: Float32Array.from(lum), yr: Float32Array.from(yr), mean: sum / wsum, out: new ImageData(new Uint8ClampedArray(base.data), W, H) });
}
const ss = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
function paint(shade, tech) {
  if (!engine.ready) return;
  const { idx, alpha, lum, yr, mean, base, out } = engine;
  const d = out.data;
  d.set(base.data);
  const t = hexRgb(shade.hex);
  const tl = .299 * t[0] + .587 * t[1] + .114 * t[2];
  const contrast = tl > .62 ? .8 : tl > .4 ? .92 : 1.15;
  const light = tl > .55;
  for (let k = 0; k < idx.length; k++) {
    const y = yr[k], L = lum[k];
    let w;
    if (tech === 'all') w = .94 * (light ? ss(.04, .2, y) : 1);
    else if (tech === 'balayage') w = ss(.24, .6, y) * .94;
    else if (tech === 'highlights') w = ss(mean - .03, mean + .14, L) * .7 * ss(.05, .18, y);
    else w = .32;
    w *= alpha[k];
    if (w < .004) continue;
    const f = Math.min(1, Math.max(0, tl + (L - mean) * contrast)) / Math.max(tl, .001);
    const p = idx[k];
    for (let c = 0; c < 3; c++) d[p + c] = d[p + c] * (1 - w) + Math.min(1, t[c] * f) * 255 * w;
  }
  ctx.putImageData(out, 0, 0);
}

/* ---------------- state ---------------- */
const state = { shade: SHADES[1], tech: 'balayage', len: 'long', service: 'balayage', note: '', fromLook: true, day: null, pick: null };
const svcSel = $('[data-service]');
const sheet = $('[data-sheet]');
const blockName = () => (state.fromLook && SERVICES[state.service].colour ? lookName(state.shade, state.tech) : SERVICES[state.service].name);

function setLookColours() {
  const svc = SERVICES[state.service];
  const a = svc.hair ? HAIR_NOW : '#a86a74';
  const b = state.fromLook && svc.colour ? state.shade.hex : svc.hair ? '#8a6a52' : '#e3b9bf';
  const root = document.documentElement.style;
  root.setProperty('--look-a', a); root.setProperty('--look-b', b); root.setProperty('--look-t', textOn(b));
}

function renderLook() {
  const { s, note } = serviceFor(state.shade, state.tech);
  state.service = s; state.note = note || ''; state.fromLook = true;
  const q = quote(s, state.len);
  $('[data-look-name]').textContent = lookName(state.shade, state.tech);
  $('[data-look-service]').textContent = SERVICES[s].name;
  $('[data-look-time]').textContent = timeText(q);
  $('[data-look-price]').textContent = priceText(q);
  $('[data-look-who]').textContent = whoText(s);
  $('[data-look-note]').textContent = state.note || 'Includes a wash and blow-dry. Your colourist confirms the plan in a free ten-minute chat first.';
  paint(state.shade, state.tech);
  canvas.setAttribute('aria-label', `The same hair with ${lookName(state.shade, state.tech).toLowerCase()}.`);
  setLookColours();
  syncBook();
}

function buildMirror() {
  $('[data-techniques]').replaceChildren(...TECHS.map(t => {
    const l = document.createElement('label'); l.className = 'tech';
    l.innerHTML = `<input type="radio" name="tech" value="${t.id}"><span></span>`;
    const sp = l.querySelector('span'); sp.textContent = t.name;
    const sm = document.createElement('small'); sm.textContent = t.note; sp.append(sm);
    l.firstElementChild.checked = t.id === state.tech;
    l.firstElementChild.addEventListener('change', () => { state.tech = t.id; renderLook(); });
    return l;
  }));
  const n = SHADES.length;
  $('[data-shades]').replaceChildren(...SHADES.map((s, i) => {
    const l = document.createElement('label'); l.className = 'tuft';
    const x = (i - (n - 1) / 2) / ((n - 1) / 2);
    l.style.setProperty('--arc', String(Math.round(-x * x * 26 + 26)));
    l.style.setProperty('--rot', String(Math.round(x * 9)));
    l.style.setProperty('--c', s.hex);
    l.innerHTML = `<input type="radio" name="shade" value="${s.id}"><span class="lock" aria-hidden="true"></span><span class="nm"></span>`;
    l.querySelector('.nm').textContent = s.name;
    l.firstElementChild.checked = s === state.shade;
    l.firstElementChild.addEventListener('change', () => { state.shade = s; renderLook(); });
    return l;
  }));
  $('[data-length]').addEventListener('change', e => { state.len = e.target.value; renderLook(); });
  const cmp = $('[data-compare]'), frame = $('[data-frame]');
  const setCut = v => frame.style.setProperty('--cut', `${v}%`);
  cmp.addEventListener('input', () => setCut(cmp.value));
  setCut(cmp.value);
  $('[data-take-look]').addEventListener('click', () => { renderLook(); });
}

/* ---------------- the book ---------------- */
function buildServiceSelect() {
  const groups = [['Colour', s => SERVICES[s].colour], ['Cuts & styling', s => SERVICES[s].hair && !SERVICES[s].colour], ['Beauty room', s => !SERVICES[s].hair]];
  svcSel.replaceChildren(...groups.map(([label, f]) => {
    const g = document.createElement('optgroup'); g.label = label;
    Object.keys(SERVICES).filter(f).forEach(id => { const o = document.createElement('option'); o.value = id; o.textContent = SERVICES[id].name; g.append(o); });
    return g;
  }));
  svcSel.addEventListener('change', () => { state.service = svcSel.value; state.fromLook = false; setLookColours(); syncBook(); });
  $$('input[name="first"]').forEach(r => r.addEventListener('change', () => syncBook()));
}
const isFirstColour = () => SERVICES[state.service].colour && state.service !== 'consult' && $('input[name="first"]:checked').value === 'yes';
function openDays(n = 6) {
  const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (HOURS[d.getDay()]) out.push(new Date(d)); }
  return out;
}
const daysFromToday = d => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((d - t) / 86400000); };

/* A believable day: each column filled with other clients, a lunch, and some gaps. */
const HAIR_JOBS = ['Cut', 'Colour', 'Blowout', 'Root colour', 'Curly cut', 'Gloss', 'Highlights', 'Cut'];
const BEAUTY_JOBS = ['Brows', 'Gel nails', 'Facial', 'Lash lift', 'Pedicure'];
function dayBookings(dayIso, staff) {
  const [open, close] = HOURS[fromIso(dayIso).getDay()];
  const beauty = staff.id === 'dani', jobs = beauty ? BEAUTY_JOBS : HAIR_JOBS;
  const lunch = 12 * 60 + (hash(dayIso + staff.id + 'l') % 3) * 30;
  const out = [{ start: lunch, end: lunch + 30, label: 'Lunch' }];
  let t = open, k = 0;
  while (t < close) {
    const h = hash(dayIso + staff.id + k++);
    t += [0, 0, 0, 30, 30, 60, 120][h % 7];
    if (t >= close) break;
    if (t >= lunch && t < lunch + 30) t = lunch + 30;
    const len = beauty ? [30, 45, 60][(h >> 4) % 3] : [45, 60, 90, 120, 150][(h >> 4) % 5];
    let end = Math.min(close, roundTo(t + len, 15));
    if (t < lunch && end > lunch) end = lunch;                       // finish before lunch
    if (end - t < 30) { t = lunch + 30; continue; }
    out.push({ start: t, end, label: jobs[(h >> 8) % jobs.length] });
    t = end;
  }
  return out.sort((a, b) => a.start - b.start);
}
function freeStarts(dayIso, staff, need) {
  const [open, close] = HOURS[fromIso(dayIso).getDay()];
  const bookings = dayBookings(dayIso, staff), out = [];
  for (let t = open; t + need <= close; t += 30) if (!bookings.some(b => t < b.end && t + need > b.start)) out.push(t);
  return out;
}
const needMinutes = () => quote(state.service, state.len).max;

function renderDays() {
  const minOff = isFirstColour() ? 2 : 1;
  const days = openDays();
  const usable = d => daysFromToday(d) >= minOff;
  if (!state.day || !days.some(d => iso(d) === state.day && usable(d))) state.day = iso(days.find(usable));
  $('[data-days]').replaceChildren(...days.map(d => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'day'; b.setAttribute('role', 'tab');
    b.innerHTML = `<b>${wd.format(d)} ${d.getDate()}</b><small>${mon.format(d)}${usable(d) ? '' : ' · patch test first'}</small>`;
    b.disabled = !usable(d);
    b.setAttribute('aria-selected', String(iso(d) === state.day));
    b.setAttribute('aria-label', `${longDate.format(d)}${usable(d) ? '' : ', too soon for a first colour'}`);
    b.addEventListener('click', () => { state.day = iso(d); state.pick = null; $('#pencil').hidden = true; renderDays(); });
    return b;
  }));
  const rule = $('[data-patch-rule]');
  rule.hidden = !isFirstColour();
  rule.textContent = 'First colour with us: the book starts two days out, so there’s time for a free five-minute patch test.';
  renderSheet();
}

function renderSheet() {
  const s = state.service, people = staffFor(s), need = needMinutes();
  const [open, close] = HOURS[fromIso(state.day).getDay()];
  const rows = (close - open) / 30;
  const slotPx = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--slot')) || 30;
  sheet.style.setProperty('--cols', people.length);
  const kids = [];
  const th = document.createElement('div'); th.className = 'col-head time'; th.innerHTML = '&nbsp;'; kids.push(th);
  people.forEach(p => { const h = document.createElement('div'); h.className = 'col-head'; h.innerHTML = '<span></span><small></small>'; h.firstChild.textContent = p.name; h.lastChild.textContent = p.role; kids.push(h); });
  const times = document.createElement('div'); times.className = 'times'; times.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < rows; i++) { const sp = document.createElement('span'); sp.textContent = i % 2 === 0 ? hm(open + i * 30).replace(':00', '') : ''; times.append(sp); }
  kids.push(times);
  const label = blockName();
  people.forEach(p => {
    const col = document.createElement('div'); col.className = 'col'; col.style.height = `${rows * slotPx}px`;
    col.setAttribute('role', 'group'); col.setAttribute('aria-label', `${p.name}'s column`);
    dayBookings(state.day, p).forEach(b => {
      const d = document.createElement('div'); d.className = 'taken'; d.setAttribute('aria-hidden', 'true');
      d.style.top = `${(b.start - open) / 30 * slotPx + 1}px`; d.style.height = `${(b.end - b.start) / 30 * slotPx - 2}px`;
      d.textContent = b.label; col.append(d);
    });
    const starts = freeStarts(state.day, p, need);
    const ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.hidden = true; ghost.style.height = `${need / 30 * slotPx - 2}px`; col.append(ghost);
    starts.forEach(t => {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'slot';
      btn.style.top = `${(t - open) / 30 * slotPx}px`;
      btn.setAttribute('aria-label', `${label} with ${p.name} at ${hm(t)}, until ${hm(t + need)}`);
      const show = () => { ghost.hidden = false; ghost.style.top = `${(t - open) / 30 * slotPx + 1}px`; };
      btn.addEventListener('mouseenter', show); btn.addEventListener('focus', show);
      btn.addEventListener('mouseleave', () => { ghost.hidden = true; }); btn.addEventListener('blur', () => { ghost.hidden = true; });
      btn.addEventListener('click', () => place(p, t));
      col.append(btn);
    });
    if (state.pick && state.pick.day === state.day && state.pick.staff === p.id) {
      const m = document.createElement('div'); m.className = 'mine';
      m.style.top = `${(state.pick.t - open) / 30 * slotPx + 1}px`; m.style.height = `${need / 30 * slotPx - 2}px`;
      m.innerHTML = '<b></b><span></span>';
      m.querySelector('b').textContent = label;
      m.querySelector('span').textContent = `${hm(state.pick.t)} – ${hm(state.pick.t + need)}`;
      col.append(m);
    }
    if (!starts.length) { const n = document.createElement('p'); n.className = 'fine'; n.style.cssText = 'position:absolute;top:8px;left:8px;right:8px;background:#fff;padding:4px;border-radius:4px;z-index:2'; n.textContent = 'No gap long enough this day.'; col.append(n); }
    kids.push(col);
  });
  sheet.replaceChildren(...kids);
}

function place(p, t) {
  state.pick = { day: state.day, staff: p.id, t };
  renderSheet();
  const need = needMinutes(), q = quote(state.service, state.len);
  $('[data-pencil-line]').textContent = `${blockName()} with ${p.name}, ${longDate.format(fromIso(state.day))}, ${hm(t)} to ${hm(t + need)} · ${priceText(q)}`;
  const patch = $('[data-patch]');
  if (isFirstColour()) {
    const last = fromIso(state.day); last.setDate(last.getDate() - 2);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const c = HOURS[today.getDay()];
    patch.hidden = false;
    patch.textContent = last.getTime() === today.getTime()
      ? `Patch test: pop in today, before we close${c ? ' at ' + hm(c[1]) : ''}. Five minutes, free, no appointment needed.`
      : `Patch test: pop in any time we're open, up to ${longDate.format(last)}. Five minutes, free, no appointment needed.`;
  } else patch.hidden = true;
  $('#pencil').hidden = false; $('[data-inked]').hidden = true;
  $('#p-name').focus({ preventScroll: true });
  $('#pencil').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'nearest' });
}

function syncBook() {
  if (svcSel.value !== state.service) svcSel.value = state.service;
  $('[data-first]').hidden = !(SERVICES[state.service].colour && state.service !== 'consult');
  $('[data-block-label]').textContent = `${blockName()} · ${duration(needMinutes())}`;
  state.pick = null;
  $('#pencil').hidden = true;
  renderDays();
}

/* request */
let last = null;
$('#p-name').addEventListener('input', e => { $('#p-name-err').hidden = true; e.target.removeAttribute('aria-invalid'); });
$('#p-phone').addEventListener('input', e => { $('#p-phone-err').hidden = true; e.target.removeAttribute('aria-invalid'); });
$('#pencil').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#p-name'), phone = $('#p-phone'), bad = [];
  if (!name.value.trim()) { $('#p-name-err').hidden = false; name.setAttribute('aria-invalid', 'true'); bad.push(name); }
  const digits = phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (digits.length !== 10) { $('#p-phone-err').hidden = false; phone.setAttribute('aria-invalid', 'true'); bad.push(phone); }
  if (bad.length) { bad[0].focus(); return; }
  last = { day: state.pick.day, t: state.pick.t, min: needMinutes(), label: blockName() };
  $('[data-inked-title]').textContent = `Pencilled in, ${name.value.trim()}.`;
  $('[data-inked-text]').textContent = `${$('[data-pencil-line]').textContent}. We'd text ${phone.value.trim()} to confirm.${isFirstColour() ? ' ' + $('[data-patch]').textContent : ''}`;
  $('#pencil').hidden = true;
  const ink = $('[data-inked]'); ink.hidden = false; ink.focus({ preventScroll: true });
  ink.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'nearest' });
});
$('[data-again]').addEventListener('click', () => {
  $('#pencil').reset(); $$('.error').forEach(x => { x.hidden = true; }); $$('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
  $('[data-inked]').hidden = true; state.pick = null; renderSheet(); svcSel.focus();
});
$('[data-ics]').addEventListener('click', () => {
  if (!last) return;
  const stamp = m => `${last.day.replace(/-/g, '')}T${String(Math.floor(m / 60)).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//One Studio//Little Swatch demo//EN', 'BEGIN:VEVENT',
    `UID:ls-${last.day}-${last.t}@little-swatch-demo.invalid`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART:${stamp(last.t)}`, `DTEND:${stamp(last.t + last.min)}`, `SUMMARY:${last.label} at Little Swatch (demo)`,
    'DESCRIPTION:Demo booking from a One Studio concept site. No real appointment exists.', 'LOCATION:Marda Loop\\, Calgary (fictional)', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'little-swatch-appointment.ics' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
});

/* ---------------- salon ---------------- */
function buildSalon() {
  const groups = [['Colour', s => SERVICES[s].colour && s !== 'consult'], ['Cuts & styling', s => SERVICES[s].hair && !SERVICES[s].colour], ['Beauty room', s => !SERVICES[s].hair]];
  $('[data-price-book]').replaceChildren(...groups.map(([label, f]) => {
    const d = document.createElement('div'); d.innerHTML = '<h3></h3><ul role="list"></ul>'; d.firstChild.textContent = label;
    d.lastChild.replaceChildren(...Object.keys(SERVICES).filter(f).map(s => { const li = document.createElement('li'); li.innerHTML = '<span></span><span></span>'; li.children[0].textContent = SERVICES[s].name; li.children[1].textContent = `${SERVICES[s].fixed ? '' : 'from '}$${SERVICES[s].price}`; return li; }));
    return d;
  }));
  const ids = ['mel', 'jo', 'sasha', 'dani'];
  $$('.people li').forEach((li, i) => {
    const g = $(`.station[data-station="${ids[i]}"]`);
    li.addEventListener('mouseenter', () => g.classList.add('lit'));
    li.addEventListener('mouseleave', () => g.classList.remove('lit'));
  });
}

/* ---------------- start ---------------- */
buildMirror();
buildServiceSelect();
buildSalon();
renderLook();
initEngine().then(() => paint(state.shade, state.tech)).catch(() => {
  $('.glass-cap').textContent = 'The colour preview could not load in this browser. Services, prices and booking still work.';
});
