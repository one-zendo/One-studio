'use strict';
/* Northbound Coffee: simulated train board, train-timed ordering and busyness chart.
   Train times follow a made-up pattern; they are NOT Calgary Transit data. Nothing is sent or tracked.
   Only an optional "usual" drink is kept, in this browser's localStorage. */

const DRINKS = [
  { id: 'espresso', name: 'Espresso', note: 'Double shot', sizes: { 8: 3.5 }, milk: false },
  { id: 'americano', name: 'Americano', sizes: { 8: 3.75, 12: 4.25, 16: 4.75 }, milk: false },
  { id: 'drip', name: 'Drip coffee', note: 'Sunnyside blend', sizes: { 8: 3.0, 12: 3.5, 16: 4.0 }, milk: false },
  { id: 'flatwhite', name: 'Flat white', sizes: { 8: 5.25 }, milk: true },
  { id: 'cappuccino', name: 'Cappuccino', sizes: { 8: 5.0, 12: 5.5 }, milk: true },
  { id: 'latte', name: 'Latte', sizes: { 8: 5.25, 12: 5.75, 16: 6.5 }, milk: true },
  { id: 'icedlatte', name: 'Iced latte', sizes: { 12: 6.0, 16: 6.75 }, milk: true },
  { id: 'coldbrew', name: 'Cold brew', sizes: { 12: 5.25, 16: 5.95 }, milk: false },
  { id: 'chai', name: 'Chai latte', sizes: { 8: 4.75, 12: 5.25, 16: 5.95 }, milk: true },
  { id: 'cocoa', name: 'Hot chocolate', sizes: { 8: 4.25, 12: 4.75, 16: 5.25 }, milk: true }
];
const FOOD = [
  { id: 'croissant', name: 'Butter croissant', price: 4.25 },
  { id: 'banana', name: 'Banana bread', note: 'Brown butter, walnuts', price: 4.0 },
  { id: 'sandwich', name: 'Breakfast sandwich', note: 'Egg, cheddar, tomato jam on an English muffin', price: 8.5 },
  { id: 'cookie', name: 'Oat chocolate chip cookie', price: 3.25 }
];
const MILK_NAMES = { whole: 'whole milk', 2: '2% milk', skim: 'skim milk', oat: 'oat milk', almond: 'almond milk', none: 'no milk' };
const ALT_MILK = 0.75, SHOT = 1.0, OWN_CUP = 0.25;
const SIZES = [8, 12, 16];
const READY_BEFORE = 4;   // cup is on the shelf 4 min before departure
const ORDER_BEFORE = 9;   // order at least 9 min before departure (5 min to make)
const NOW_MAKE = 6;       // "no train" orders are ready in about 6 min
const BUSY = {
  wk: [70, 95, 60, 35, 30, 45, 40, 35, 20],
  we: [0, 40, 70, 90, 85, 65, 50, 35, 20]
};
const BUSY_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15];
const USUAL_KEY = 'northbound-usual';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => `$${n.toFixed(2)}`;
const hm = m => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')}`;
const ledHTML = m => { const t = hm(m).split(':'); return `${t[0]}<span class="lc" aria-hidden="true"></span><span class="visually-hidden">:</span>${t[1]}`; };
const hmA = m => `${hm(m)} ${m >= 720 ? 'pm' : 'am'}`;
const weekdayFmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long' });
const isWeekend = d => d.getDay() === 0 || d.getDay() === 6;
const openAt = d => (isWeekend(d) ? 8 * 60 : 6 * 60 + 30);
const CLOSE = 15 * 60;
const midnight = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const minsOf = d => d.getHours() * 60 + d.getMinutes();
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- Simulated timetable ---------- */
function departures(day, dir) {
  const weekend = isWeekend(day), out = [];
  let t = 5 * 60 + (dir === 'N' ? 2 : 5);
  while (t < 24 * 60) {
    out.push(t);
    const peak = !weekend && ((t >= 390 && t < 540) || (t >= 930 && t < 1080));
    t += peak ? 6 : weekend ? 15 : 12;
  }
  return out;
}
const DEST = { N: ['Tuscany', 'Northbound'], S: ['Somerset–Bridlewood', 'Southbound · downtown'] };

function orderable(day, dep, now) {
  const ready = dep - READY_BEFORE, by = dep - ORDER_BEFORE;
  if (ready < openAt(day) + 5 || ready > CLOSE) return false;
  if (midnight(now).getTime() === day.getTime() && by < minsOf(now)) return false;
  return true;
}

/* The service day to show: today while the café can still take an order, otherwise the next day. */
function serviceDay(now) {
  const today = midnight(now);
  const lastOrderToday = CLOSE - NOW_MAKE;
  if (minsOf(now) <= lastOrderToday) return { day: today, live: minsOf(now) >= openAt(today) };
  const d = new Date(today); d.setDate(d.getDate() + 1);
  return { day: d, live: false };
}

function orderableTrains(now, dir, count = 6) {
  const { day } = serviceDay(now);
  return departures(day, dir).filter(t => orderable(day, t, now)).slice(0, count).map(t => ({ day, dep: t }));
}

/* ---------- Hero board ---------- */
function renderBoard(now = new Date()) {
  const { day, live } = serviceDay(now);
  const today = midnight(now).getTime() === day.getTime();
  const first = orderableTrains(now, 'N', 1)[0];
  const heroTime = first ? hm(first.dep) : '7:42';
  $('[data-hero-time]').innerHTML = first ? ledHTML(first.dep) : heroTime;
  $('[data-hero-time-btn]').textContent = heroTime;
  $('[data-clock]').innerHTML = ledHTML(minsOf(now));

  const note = $('[data-dep-note]');
  if (!live) {
    note.hidden = false;
    const when = today ? 'today' : (day.getDay() === (now.getDay() + 1) % 7 ? 'tomorrow' : weekdayFmt.format(day));
    note.textContent = minsOf(now) < openAt(midnight(now)) && today
      ? `We open at ${hmA(openAt(day))}. Order now for the first trains.`
      : `Closed now. We open ${when} at ${hmA(openAt(day))}; here are the first trains you can order for.`;
  } else note.hidden = true;

  const from = live && today ? minsOf(now) : openAt(day);
  // Show at most one train that's too soon to order for, then the next ones you can still order for.
  const all = ['N', 'S'].flatMap(dir => departures(day, dir).filter(t => t >= from).slice(0, 8).map(t => ({ dir, t })))
    .sort((a, b) => a.t - b.t);
  const tooSoon = all.filter(r => !orderable(day, r.t, now));
  const rows = [...tooSoon.slice(0, 1), ...all.filter(r => orderable(day, r.t, now))].sort((a, b) => a.t - b.t).slice(0, 4);
  $('[data-departures]').replaceChildren(...rows.map(({ dir, t }) => {
    const li = document.createElement('li');
    const ok = orderable(day, t, now);
    if (!ok) li.className = 'is-late';
    li.innerHTML = `<span class="dep-time">${ledHTML(t)}</span><span class="dep-dest"><span></span><small></small></span><span class="dep-status"></span>`;
    li.querySelector('.dep-dest > span').textContent = DEST[dir][0];
    li.querySelector('.dep-dest small').textContent = DEST[dir][1];
    li.querySelector('.dep-status').textContent = ok ? `Order by ${hm(t - ORDER_BEFORE)}` : 'Walk-up only';
    return li;
  }));
}

/* ---------- Menu board ---------- */
function renderMenu() {
  $('[data-menu-body]').replaceChildren(...DRINKS.map(d => {
    const tr = document.createElement('tr');
    const th = document.createElement('th'); th.scope = 'row'; th.textContent = d.name;
    if (d.note) { const s = document.createElement('small'); s.textContent = d.note; th.append(s); }
    tr.append(th);
    SIZES.forEach(sz => {
      const td = document.createElement('td');
      if (d.sizes[sz] != null) td.textContent = money(d.sizes[sz]);
      else { td.textContent = '–'; td.className = 'na'; td.setAttribute('aria-label', 'not available'); }
      tr.append(td);
    });
    return tr;
  }));
  $('[data-food-list]').replaceChildren(...FOOD.map(f => {
    const li = document.createElement('li');
    li.innerHTML = '<span><span></span><small></small></span><span></span>';
    li.children[0].firstChild.textContent = f.name;
    if (f.note) li.querySelector('small').textContent = f.note; else li.querySelector('small').remove();
    li.children[1].textContent = money(f.price);
    return li;
  }));
}

/* ---------- Ordering ---------- */
const form = $('#order-form');
const receipt = $('[data-receipt]');
const state = { dir: 'N', train: null, lines: [] };

function readUsual() { try { return JSON.parse(localStorage.getItem(USUAL_KEY) || 'null'); } catch { return null; } }
function writeUsual(v) { try { localStorage.setItem(USUAL_KEY, JSON.stringify(v)); return true; } catch { return false; } }

function renderTrains(now = new Date()) {
  const wrap = $('[data-trains]');
  const trains = orderableTrains(now, state.dir, 5);
  const { day, live } = serviceDay(now);
  const today = midnight(now).getTime() === day.getTime();
  const opts = [];
  if (live && today) opts.push({ key: 'now', label: 'No train', sub: `ready ~${hm(minsOf(now) + NOW_MAKE)}` });
  trains.forEach(t => opts.push({ key: String(t.dep), label: hm(t.dep), sub: `ready ${hm(t.dep - READY_BEFORE)}` }));
  if (!opts.some(o => o.key === state.train)) {
    const pref = state.preferred && opts.find(o => o.key === state.preferred);
    state.train = pref ? pref.key : (opts.find(o => o.key !== 'now') || opts[0] || {}).key || null;
  }
  wrap.replaceChildren(...opts.map(o => {
    const label = document.createElement('label');
    label.className = `chip${o.key === 'now' ? ' now' : ''}`;
    label.innerHTML = `<input type="radio" name="train" value="${o.key}"><span><b></b><small></small></span>`;
    if (o.key === 'now') label.querySelector('b').textContent = o.label; else label.querySelector('b').innerHTML = ledHTML(Number(o.key));
    label.querySelector('small').textContent = o.sub;
    const input = label.firstElementChild;
    input.setAttribute('aria-label', o.key === 'now' ? `No train, ${o.sub}` : `${o.label} ${DEST[state.dir][0]} train, ${o.sub}`);
    input.checked = o.key === state.train;
    input.addEventListener('change', () => { state.train = o.key; renderTotal(); });
    return label;
  }));
  $('[data-train-hint]').textContent = today
    ? `Trains to ${DEST[state.dir][0]} you can still order for today.`
    : `We're closed now. These are ${weekdayFmt.format(day)}'s first trains to ${DEST[state.dir][0]}.`;
}

function readyMinutes(now = new Date()) {
  if (!state.train) return null;
  if (state.train === 'now') return minsOf(now) + NOW_MAKE;
  return Number(state.train) - READY_BEFORE;
}

/* Builder */
const drinkSel = $('[data-drink]'), milkSel = $('[data-milk]'), shotBox = $('[data-shot]');
function currentDrink() { return DRINKS.find(d => d.id === drinkSel.value); }
function currentSize() { const c = $('input[name="size"]:checked'); return c ? Number(c.value) : null; }

function renderSizes(prefer) {
  const d = currentDrink();
  const avail = SIZES.filter(s => d.sizes[s] != null);
  const pick = avail.includes(prefer) ? prefer : (avail.includes(12) ? 12 : avail[0]);
  $('[data-size-options]').replaceChildren(...SIZES.map(sz => {
    const label = document.createElement('label');
    label.className = 'seg';
    const ok = d.sizes[sz] != null;
    label.innerHTML = `<input type="radio" name="size" value="${sz}"${ok ? '' : ' disabled'}><span>${sz} oz${ok ? ` · ${money(d.sizes[sz])}` : ''}</span>`;
    label.firstElementChild.checked = sz === pick;
    label.firstElementChild.addEventListener('change', renderDrinkPrice);
    return label;
  }));
}

function drinkPrice() {
  const d = currentDrink(), sz = currentSize();
  let p = d.sizes[sz] || 0;
  if (d.milk && (milkSel.value === 'oat' || milkSel.value === 'almond')) p += ALT_MILK;
  if (shotBox.checked) p += SHOT;
  return p;
}
function renderDrinkPrice() { $('[data-drink-price]').textContent = money(drinkPrice()); }

function onDrinkChange(prefSize) {
  const d = currentDrink();
  renderSizes(prefSize);
  if (!d.milk && milkSel.dataset.touched !== '1') milkSel.value = 'none';
  if (d.milk && milkSel.value === 'none' && milkSel.dataset.touched !== '1') milkSel.value = 'whole';
  renderDrinkPrice();
}

function describe(d, sz, milk, shot) {
  const bits = [`${sz} oz`];
  if (milk !== 'none' || d.milk) bits.push(MILK_NAMES[milk]);
  if (shot) bits.push('extra shot');
  return bits.join(', ');
}

function addLine(line) {
  state.lines.push(line);
  $('#lines-error').hidden = true;
  renderLines();
}

function renderLines() {
  const ul = $('[data-lines]');
  $('[data-empty]').hidden = state.lines.length > 0;
  ul.replaceChildren(...state.lines.map((l, i) => {
    const li = document.createElement('li');
    li.innerHTML = '<span><b></b><small></small></span><span class="amt"></span><button type="button">×</button>';
    li.querySelector('b').textContent = l.name;
    li.querySelector('small').textContent = l.detail || '';
    li.querySelector('.amt').textContent = money(l.price);
    const btn = li.querySelector('button');
    btn.setAttribute('aria-label', `Remove ${l.name}`);
    btn.addEventListener('click', () => {
      state.lines.splice(i, 1); renderLines();
      const next = $$('[data-lines] button')[Math.min(i, state.lines.length - 1)];
      (next || drinkSel).focus();
    });
    return li;
  }));
  renderTotal();
}

function total() {
  const drinks = state.lines.filter(l => l.kind === 'drink').length;
  const own = $('[data-own-cup]').checked ? drinks * OWN_CUP : 0;
  return Math.max(0, state.lines.reduce((s, l) => s + l.price, 0) - own);
}

function renderTotal() {
  $('[data-total]').textContent = money(total());
  const r = readyMinutes();
  const el = $('[data-ready]');
  if (r == null) { el.textContent = 'Pick a train to see your ready time.'; return; }
  const train = state.train === 'now' ? 'No train needed.' : `For the ${hm(Number(state.train))} to ${DEST[state.dir][0]}.`;
  el.innerHTML = 'On the shelf by the door at <b></b> ';
  el.querySelector('b').innerHTML = ledHTML(r);
  el.append(document.createTextNode(`. ${train}`));
}

$('[data-add-drink]').addEventListener('click', () => {
  const d = currentDrink(), sz = currentSize(), milk = milkSel.value, shot = shotBox.checked;
  addLine({ kind: 'drink', id: d.id, size: sz, milk, shot, name: d.name, detail: describe(d, sz, milk, shot), price: drinkPrice() });
});
drinkSel.addEventListener('change', () => onDrinkChange(currentSize()));
milkSel.addEventListener('change', () => { milkSel.dataset.touched = '1'; renderDrinkPrice(); });
shotBox.addEventListener('change', renderDrinkPrice);
$('[data-own-cup]').addEventListener('change', renderTotal);
$$('input[name="dir"]').forEach(r => r.addEventListener('change', () => { state.dir = r.value; state.train = null; renderTrains(); renderTotal(); }));
$('#cup-name').addEventListener('input', () => { $('#name-error').hidden = true; $('#cup-name').removeAttribute('aria-invalid'); });

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#cup-name');
  const problems = [];
  if (!state.lines.length) { $('#lines-error').hidden = false; problems.push($('[data-add-drink]')); }
  if (!name.value.trim()) { $('#name-error').hidden = false; name.setAttribute('aria-invalid', 'true'); problems.push(name); }
  if (!state.train) problems.push($('input[name="dir"]:checked'));
  if (problems.length) { problems[0].focus(); return; }
  const r = readyMinutes();
  const ref = `NB-${(hash(name.value + state.train + state.lines.length) % 900) + 100}`;
  $('[data-rc-time]').innerHTML = ledHTML(r);
  $('[data-rc-title]').textContent = state.train === 'now'
    ? `${name.value.trim()}, your order is on the shelf at ${hmA(r)}.`
    : `${name.value.trim()}, it's on the shelf at ${hmA(r)} for the ${hm(Number(state.train))} to ${DEST[state.dir][0]}.`;
  const lines = state.lines.map(l => { const li = document.createElement('li'); li.innerHTML = '<span><b></b><small></small></span><span class="amt"></span>'; li.querySelector('b').textContent = l.name; li.querySelector('small').textContent = l.detail || ''; li.querySelector('.amt').textContent = money(l.price); return li; });
  const refLi = document.createElement('li'); refLi.innerHTML = `<span><b>Order number</b><small>Look for it on the cup sleeve</small></span><span class="amt">${ref}</span>`;
  if ($('[data-own-cup]').checked) { const li = document.createElement('li'); li.innerHTML = '<span><b>Own cup</b><small>Hand it over at the shelf</small></span><span class="amt"></span>'; li.querySelector('.amt').textContent = `−${money(state.lines.filter(l => l.kind === 'drink').length * OWN_CUP)}`; lines.push(li); }
  $('[data-rc-lines]').replaceChildren(...lines, refLi);
  $('[data-rc-total]').textContent = money(total());
  $('[data-save-usual]').hidden = !state.lines.some(l => l.kind === 'drink');
  $('[data-rc-status]').textContent = '';
  form.hidden = true; receipt.hidden = false;
  receipt.focus({ preventScroll: true });
  receipt.scrollIntoView({ block: 'start' });
});

$('[data-save-usual]').addEventListener('click', () => {
  const d = state.lines.find(l => l.kind === 'drink');
  if (!d) return;
  const ok = writeUsual({ id: d.id, size: d.size, milk: d.milk, shot: d.shot });
  $('[data-rc-status]').textContent = ok ? `Saved in this browser: ${d.name}, ${d.detail}.` : 'This browser blocked saving, so nothing was kept.';
  renderUsual();
});

$('[data-restart]').addEventListener('click', () => {
  state.lines = []; $('#cup-name').value = ''; $('[data-own-cup]').checked = false;
  receipt.hidden = true; form.hidden = false;
  applyUsual(); renderLines(); renderTrains();
  $('input[name="dir"]:checked').focus();
});

function renderUsual() {
  const u = readUsual(), el = $('[data-usual]');
  const d = u && DRINKS.find(x => x.id === u.id);
  if (!d || d.sizes[u.size] == null) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = 'Your usual: <b></b>';
  el.querySelector('b').textContent = `${d.name}, ${describe(d, u.size, u.milk, u.shot)}`;
}
function applyUsual() {
  const u = readUsual();
  const d = u && DRINKS.find(x => x.id === u.id);
  if (d && d.sizes[u.size] != null) {
    drinkSel.value = d.id; milkSel.value = u.milk; milkSel.dataset.touched = '1'; shotBox.checked = !!u.shot;
    onDrinkChange(u.size);
  } else { drinkSel.value = 'flatwhite'; milkSel.dataset.touched = ''; shotBox.checked = false; onDrinkChange(8); }
}

function initBuilder() {
  drinkSel.replaceChildren(...DRINKS.map(d => { const o = document.createElement('option'); o.value = d.id; o.textContent = d.name; return o; }));
  $('[data-food-chips]').replaceChildren(...FOOD.map(f => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = `+ ${f.name} · ${money(f.price)}`;
    b.setAttribute('aria-label', `Add ${f.name}, ${money(f.price)}`);
    b.addEventListener('click', () => addLine({ kind: 'food', id: f.id, name: f.name, detail: '', price: f.price }));
    return b;
  }));
  applyUsual();
  renderLines();
}

$('[data-order-next]').addEventListener('click', () => {
  const first = orderableTrains(new Date(), 'N', 1)[0];
  if (!first) return;
  state.dir = 'N'; $('input[name="dir"][value="N"]').checked = true;
  state.preferred = String(first.dep); state.train = null;
  renderTrains(); renderTotal();
});

/* ---------- Busyness ---------- */
function renderBusy(kind) {
  const now = new Date();
  const todayKind = isWeekend(now) ? 'we' : 'wk';
  const hour = now.getHours();
  const data = BUSY[kind];
  const wrap = $('[data-bars]');
  wrap.replaceChildren(...data.map((v, i) => {
    const h = BUSY_HOURS[i];
    const div = document.createElement('div');
    div.className = 'bar';
    if (v >= 85) div.classList.add('peak');
    if (kind === todayKind && h === hour && v > 0) div.classList.add('now');
    div.innerHTML = `<i style="height:${Math.max(v, 2)}%"></i><span>${((h + 11) % 12) + 1}</span>`;
    return div;
  }));
  const desc = data.map((v, i) => `${((BUSY_HOURS[i] + 11) % 12) + 1}${BUSY_HOURS[i] >= 12 ? 'pm' : 'am'}: ${v ? (v >= 85 ? 'very busy' : v >= 55 ? 'busy' : 'quiet') : 'closed'}`).join(', ');
  wrap.setAttribute('aria-label', `Typical busyness on ${kind === 'wk' ? 'weekdays' : 'weekends'}. ${desc}.`);
  $('[data-busy-note]').textContent = kind === 'wk'
    ? 'Weekdays: the rush is 7 to 9. Quietest from 10 to 11:30 and after 2. Typical pattern, not live data.'
    : 'Weekends: busiest from 10 to noon. Come at 8 or after 2 for a window stool. Typical pattern, not live data.';
}
$$('input[name="busyday"]').forEach(r => r.addEventListener('change', () => renderBusy(r.value)));

/* ---------- Mobile bar ---------- */
function initBar() {
  const bar = $('.mobile-bar');
  if (!bar || !('IntersectionObserver' in window)) { if (bar) bar.classList.remove('is-hidden'); return; }
  const visible = new Set();
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => (en.isIntersecting ? visible.add(en.target) : visible.delete(en.target)));
    bar.classList.toggle('is-hidden', visible.size > 0);
  }, { threshold: 0.02 });
  io.observe($('.board-hero')); io.observe($('#order'));
}

renderBoard();
renderMenu();
initBuilder();
renderTrains();
renderTotal();
renderUsual();
const todayKind = isWeekend(new Date()) ? 'we' : 'wk';
$(`input[name="busyday"][value="${todayKind}"]`).checked = true;
renderBusy(todayKind);
initBar();
setInterval(() => { renderBoard(); }, 30000);
