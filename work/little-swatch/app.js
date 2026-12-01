'use strict';
/* Little Swatch v2: the page is the consultation. Simulated booking; nothing is sent, stored or tracked. */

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

/* ================= v2: the page is the consultation ================= */
const PHOTO = {
  hair: ['blowdry-1100', 'A stylist blow-drying a client’s hair with a paddle brush in a bright salon.'],
  colour: ['waves-700', 'Long, soft honey-brown waves seen from behind against a pink wall.'],
  curly: ['curls-700', 'A young woman with full, defined natural curls.'],
  face: ['facial-700', 'A client relaxing in a headband while a clay mask is brushed on during a facial.'],
  nails: ['nails-700', 'Gel nails in lilac, white and silver glitter resting on a white knit sweater.']
};
const photoFor = s => (['gel', 'pedi'].includes(s) ? PHOTO.nails : ['brows', 'lash', 'facial'].includes(s) ? PHOTO.face : s === 'curly' ? PHOTO.curly : SERVICES[s].colour ? PHOTO.colour : PHOTO.hair);
const SHORTCUTS = ['cut', 'curly', 'blowout', 'shortcut', 'brows', 'lash', 'gel', 'pedi', 'facial'];
const SC_LABEL = { cut: 'Cut & blow-dry', curly: 'Curly cut', blowout: 'Blowout', shortcut: 'Short or clipper cut', brows: 'Brows', lash: 'Lash lift', gel: 'Gel nails', pedi: 'Pedicure', facial: 'Facial' };
const LEN_H = { short: 34, shoulder: 56, long: 80, xl: 100 };

function textOn(hex) {
  const n = parseInt(hex.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
  const L = [r, g, b].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  const lum = .2126 * L[0] + .7152 * L[1] + .0722 * L[2];
  return lum > .28 ? '#1c1a1a' : '#ffffff';
}
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function reveal(section, focusEl) {
  section.hidden = false;
  requestAnimationFrame(() => {
    section.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
    if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), reduce() ? 0 : 450);
  });
}

const consult = $('#consult');
const qGoal = $('#q-goal'), qLen = $('#q-len'), answer = $('#answer');
const state = { now: null, goal: null, len: null, service: null, direct: false, shown: 0 };

function strand(name, value, label, colour, extra = '') {
  const l = document.createElement('label');
  l.className = 'strand';
  l.style.setProperty('--c', colour);
  l.style.setProperty('--t', textOn(colour));
  l.innerHTML = `<input type="radio" name="${name}" value="${value}"><span class="fill"></span><span class="tick" aria-hidden="true">✓</span><span class="name"></span>${extra}`;
  l.querySelector('.name').textContent = label;
  return l;
}

function setColours() {
  const from = state.now ? SWATCH[NOW.find(n => n.id === state.now).c] : (state.service && !SERVICES[state.service].hair ? SWATCH.rose : SWATCH.esp);
  const goal = state.goal && GOALS.find(g => g.id === state.goal);
  const to = goal && goal.to ? SWATCH[goal.to] : (state.direct ? (SERVICES[state.service]?.hair ? SWATCH.honey : SWATCH.plat) : from);
  document.documentElement.style.setProperty('--from', from);
  document.documentElement.style.setProperty('--to', to);
  return { from, to };
}

function buildQuestions() {
  $('[data-now]').replaceChildren(...NOW.map(n => strand('now', n.id, n.name, SWATCH[n.c])));
  $('[data-goals]').replaceChildren(...GOALS.map(g => {
    const c = g.to ? SWATCH[g.to] : SWATCH.esp;
    const el = strand('goal', g.id, g.name, c);
    el.dataset.keep = g.to ? '' : '1';
    return el;
  }));
  $('[data-lengths]').replaceChildren(...LENGTHS.map(L => { const el = strand('len', L.id, L.name, '#000'); el.style.setProperty('--h', LEN_H[L.id] + '%'); return el; }));
  $('[data-shortcuts]').replaceChildren(...SHORTCUTS.map(s => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = SC_LABEL[s];
    b.addEventListener('click', () => chooseDirect(s));
    return b;
  }));
}

function paintGoalStrands() {
  // "keep my colour" goals are drawn in your current colour
  const from = getComputedStyle(document.documentElement).getPropertyValue('--from').trim();
  $$('[data-goals] .strand').forEach(el => { el.style.setProperty('--tf', textOn(from)); if (el.dataset.keep) { el.style.setProperty('--c', from); el.style.setProperty('--t', textOn(from)); } });
}

consult.addEventListener('change', e => {
  const { name, value } = e.target;
  if (name === 'now') {
    state.now = value; state.direct = false;
    setColours(); paintGoalStrands(); renderTracker();
    if (qGoal.hidden) reveal(qGoal, $('#q-goal-title')); else if (!answer.hidden) renderAnswer();
  }
  if (name === 'goal') {
    state.goal = value; setColours(); renderTracker();
    if (qLen.hidden) { $('#q-len .q-step').textContent = '3 of 3'; reveal(qLen, $('#q-len-title')); } else if (!answer.hidden) renderAnswer();
  }
  if (name === 'len') {
    state.len = value; renderTracker();
    const firstTime = answer.hidden;
    renderAnswer();
    if (firstTime) reveal(answer, $('#a-title'));
  }
});

function chooseDirect(s) {
  state.direct = true; state.service = s; state.now = null; state.goal = null;
  $$('input[name="now"], input[name="goal"]').forEach(i => { i.checked = false; });
  qGoal.hidden = true;
  setColours(); renderTracker();
  if (SERVICES[s].hair && !SERVICES[s].fixed) {
    $('#q-len .q-step').textContent = 'One question';
    if (state.len) { renderAnswer(); reveal(answer, $('#a-title')); }
    else { answer.hidden = true; reveal(qLen, $('#q-len-title')); }
  } else {
    qLen.hidden = true; renderAnswer(); reveal(answer, $('#a-title'));
  }
}

function renderTracker() {
  const el = $('[data-tracker]');
  const bits = [];
  const add = (label, colour, href) => { const a = document.createElement('a'); a.className = 'tk'; a.href = href; a.innerHTML = '<i></i><span></span>'; a.querySelector('i').style.background = colour; a.querySelector('span').textContent = label; bits.push(a); };
  if (state.direct) add(SC_LABEL[state.service], getComputedStyle(document.documentElement).getPropertyValue('--to'), '#q-now');
  if (state.now) add(NOW.find(n => n.id === state.now).name, SWATCH[NOW.find(n => n.id === state.now).c], '#q-now');
  if (state.goal) { const g = GOALS.find(x => x.id === state.goal); add(g.name, g.to ? SWATCH[g.to] : SWATCH[NOW.find(n => n.id === state.now).c], '#q-goal'); }
  if (state.len && (!state.direct || (SERVICES[state.service].hair && !SERVICES[state.service].fixed))) add(LENGTHS.find(l => l.id === state.len).name, '#1c1a1a', '#q-len');
  if (!bits.length) { el.textContent = 'not started'; return; }
  el.replaceChildren(...bits);
}

/* ---------- the answer ---------- */
function staffFor(s) { return STAFF.filter(p => p.id !== 'any' && p.does(s)); }
function whoText(s) {
  const n = staffFor(s).map(p => p.name);
  return n.length === 1 ? `with ${n[0]}` : `with ${n.slice(0, -1).join(', ')} or ${n[n.length - 1]}`;
}
function isFirstColour() { const s = SERVICES[state.service]; return s.colour && state.service !== 'consult' && $('input[name="first"]:checked').value === 'yes'; }

function renderAnswer() {
  let note = null;
  if (!state.direct) { const r = suggest(state.now, state.goal); state.service = r.s; note = r.note; }
  const s = state.service, svc = SERVICES[s];
  const q = quote(s, svc.fixed ? 'short' : (state.len || 'shoulder'));
  const { from, to } = setColours();
  document.documentElement.style.setProperty('--tt', textOn(to));
  $('[data-a-kicker]').textContent = state.direct ? 'You picked' : 'Your swatch says';
  $('[data-a-name]').textContent = svc.name;
  $('[data-a-time]').textContent = timeText(q);
  $('[data-a-price]').textContent = priceText(q);
  $('[data-a-who]').textContent = whoText(s);
  $('[data-a-desc]').textContent = svc.desc;
  const notes = [];
  if (note) notes.push(note);
  if (svc.hair && svc.price && !svc.fixed) notes.push('Includes a wash and blow-dry.' + (svc.colour ? ' Add a cut for $45.' : ''));
  if (svc.colour && s !== 'consult') notes.push('This is general guidance; your colourist confirms the plan and price in a free ten-minute chat before starting.');
  const n = $('[data-a-note]'); n.hidden = !notes.length; n.textContent = notes.join(' ');
  const [img, alt] = photoFor(s);
  const ph = $('[data-a-photo]'); ph.src = `img/${img}.webp`; ph.alt = alt;
  $('[data-from-label]').textContent = state.now ? NOW.find(x => x.id === state.now).name : '';
  const g = state.goal && GOALS.find(x => x.id === state.goal);
  $('[data-to-label]').textContent = g ? g.name : '';
  $('[data-first]').hidden = !(svc.colour && s !== 'consult');
  $('#book').hidden = false; $('[data-done]').hidden = true;
  state.shown = 3; state.slot = null;
  renderOpenings();
}

function openDays(n = 21) {
  const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
  while (out.length < n) { d.setDate(d.getDate() + 1); if (HOURS[d.getDay()]) out.push(new Date(d)); }
  return out;
}
function openings() {
  const s = state.service, svc = SERVICES[s];
  const need = quote(s, svc.fixed ? 'short' : (state.len || 'shoulder')).maxMin;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const minOff = isFirstColour() ? 2 : 1;
  const people = staffFor(s);
  const out = [];
  for (const day of openDays()) {
    if (Math.round((day - today) / 86400000) < minOff) continue;
    const [open, close] = HOURS[day.getDay()];
    let found = 0;
    for (let t = open; t + need <= close && found < 2; t += 30) {
      for (const p of people) {
        if (hash(iso(day) + t + p.id + s) % 10 >= 7) { out.push({ day: iso(day), t, who: p.name }); found++; break; }
      }
      if (found) t += 150; // spread the two openings across the day
    }
    if (out.length >= 9) break;
  }
  return out.slice(0, 9);
}
function renderOpenings() {
  const list = openings();
  const wrap = $('[data-openings]');
  const shown = list.slice(0, state.shown);
  if (!shown.length) { wrap.innerHTML = '<p class="fine">No openings in the next three weeks for this. Please call us.</p>'; $('[data-more]').hidden = true; renderPatch(); return; }
  wrap.replaceChildren(...shown.map(o => {
    const l = document.createElement('label'); l.className = 'ticket';
    const d = fromIso(o.day);
    const val = `${o.day}|${o.t}|${o.who}`;
    l.innerHTML = `<input type="radio" name="slot" value="${val}"><span><span></span><span></span><small></small><em aria-hidden="true">✓</em></span>`;
    const parts = l.querySelectorAll('span > span, span > small');
    parts[0].textContent = `${wd.format(d)} ${d.getDate()} ${mon.format(d)}`;
    parts[1].textContent = hm(o.t);
    parts[2].textContent = `with ${o.who}`;
    const i = l.firstElementChild;
    i.setAttribute('aria-label', `${longDate.format(d)} at ${hm(o.t)} with ${o.who}`);
    i.checked = val === state.slot;
    i.addEventListener('change', () => { state.slot = val; $('#slot-error').hidden = true; renderPatch(); });
    return l;
  }));
  $('[data-more]').hidden = state.shown >= list.length;
  renderPatch();
}
$('[data-more]').addEventListener('click', () => {
  state.shown += 3; renderOpenings();
  const items = $$('[data-openings] input'); (items[state.shown - 3] || items[items.length - 1]).focus();
});
$$('input[name="first"]').forEach(r => r.addEventListener('change', () => { state.slot = null; renderOpenings(); }));

function patchBy(dayIso) {
  const appt = fromIso(dayIso);
  const last = new Date(appt); last.setDate(last.getDate() - 2);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (last.getTime() === today.getTime()) { const c = HOURS[today.getDay()]; return { short: `today, before ${c ? hm(c[1]) : 'close'}`, long: `today, before we close at ${c ? hm(c[1]) : 'closing time'}` }; }
  return { short: `by ${longDate.format(last)}`, long: `any time we're open, up to ${longDate.format(last)}` };
}
function renderPatch() {
  const p = $('[data-patch]');
  if (isFirstColour()) {
    p.hidden = false;
    p.textContent = state.slot
      ? `Patch test: pop in ${patchBy(state.slot.split('|')[0]).long}. It takes five minutes, it's free, and you don't need an appointment.`
      : 'First colour with us: openings start two days out, so there’s time for a free five-minute patch test first.';
  } else p.hidden = true;
}

/* ---------- request ---------- */
let last = null;
$('#b-name').addEventListener('input', e => { $('#b-name-error').hidden = true; e.target.removeAttribute('aria-invalid'); });
$('#b-phone').addEventListener('input', e => { $('#b-phone-error').hidden = true; e.target.removeAttribute('aria-invalid'); });
$('#book').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#b-name'), phone = $('#b-phone'), problems = [];
  if (!state.slot) { $('#slot-error').hidden = false; problems.push($('[data-openings] input') || $('[data-more]')); }
  if (!name.value.trim()) { $('#b-name-error').hidden = false; name.setAttribute('aria-invalid', 'true'); problems.push(name); }
  const digits = phone.value.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (digits.length !== 10) { $('#b-phone-error').hidden = false; phone.setAttribute('aria-invalid', 'true'); problems.push(phone); }
  if (problems.length) { problems[0].focus(); return; }
  const [day, t, who] = state.slot.split('|');
  const s = state.service, q = quote(s, SERVICES[s].fixed ? 'short' : (state.len || 'shoulder'));
  last = { s, day, t: Number(t), min: q.maxMin };
  $('[data-done-title]').textContent = `Pencilled in, ${name.value.trim()}.`;
  let txt = `${SERVICES[s].name} with ${who}, ${longDate.format(fromIso(day))} at ${hm(Number(t))}. About ${timeText(q)}, ${priceText(q)}. We'd text ${phone.value.trim()} to confirm.`;
  if (isFirstColour()) txt += ` Drop in for your patch test ${patchBy(day).short}.`;
  $('[data-done-text]').textContent = txt;
  $('#book').hidden = true;
  const d = $('[data-done]'); d.hidden = false; d.focus({ preventScroll: true });
  d.scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'center' });
});
$('[data-again]').addEventListener('click', () => {
  Object.assign(state, { now: null, goal: null, len: null, service: null, direct: false, slot: null });
  consult.reset(); $('#book').reset();
  $$('.error').forEach(x => { x.hidden = true; });
  $$('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
  qGoal.hidden = true; qLen.hidden = true; answer.hidden = true;
  setColours(); renderTracker();
  $('#q-now').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
  setTimeout(() => $('input[name="now"]').focus({ preventScroll: true }), 300);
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

/* ---------- price book ---------- */
function buildPriceBook() {
  const groups = [['Cut & style', 'honey', s => SERVICES[s].hair && !SERVICES[s].colour], ['Colour', 'copper', s => SERVICES[s].colour && s !== 'consult'], ['Beauty', 'rose', s => !SERVICES[s].hair]];
  $('[data-price-book]').replaceChildren(...groups.map(([label, c, f]) => {
    const div = document.createElement('div');
    div.innerHTML = `<h3><i style="background:${SWATCH[c]}"></i><span></span></h3><ul role="list"></ul>`;
    div.querySelector('h3 span').textContent = label;
    div.querySelector('ul').replaceChildren(...Object.keys(SERVICES).filter(f).map(s => {
      const li = document.createElement('li'); const v = SERVICES[s];
      li.innerHTML = '<span></span><span></span>';
      li.children[0].textContent = v.name;
      li.children[1].textContent = `${v.fixed ? '' : 'from '}$${v.price}`;
      return li;
    }));
    return div;
  }));
}

buildQuestions();
buildPriceBook();
setColours();
