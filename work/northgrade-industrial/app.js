'use strict';
/* Northgrade Industrial: live title block, a building sketch drawn to scale with indicative
   cost and schedule, and a simulated bid transmittal. Nothing is sent, stored or tracked.
   All rates are illustrative for this concept and are not a quote. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SQFT_TO_M2 = 0.092903;
const fmt = n => n.toLocaleString('en-CA');
const money = n => '$' + fmt(Math.round(n / 1000) * 1000);
const moneyM = n => (n >= 1e6 ? `$${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)} M` : money(n));
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.append(e); return e; };

/* ---------- inputs ---------- */
const TYPES = [
  { id: 'tilt', name: 'Tilt-up concrete', note: 'Panels cast on the slab, lifted by crane', rate: 120, label: 'TILT-UP WAREHOUSE' },
  { id: 'steel', name: 'Pre-engineered steel', note: 'Steel frame, insulated metal panels', rate: 96, label: 'PRE-ENGINEERED STEEL BUILDING' },
  { id: 'slab', name: 'Slab & foundations only', note: 'For a GC or another building system', rate: 24, label: 'SLAB & FOUNDATIONS' }
];
const HEIGHTS = [{ id: 8, f: 1 }, { id: 10, f: 1.06 }, { id: 12, f: 1.12 }];
const STAGES = ['Budget price', 'Design-build', 'Tender (drawings ready)'];
const state = { type: 'tilt', area: 40000, height: 10, docks: 6, office: 5, esfr: true };

function buildInputs() {
  $('[data-types]').replaceChildren(...TYPES.map(t => {
    const l = document.createElement('label');
    l.innerHTML = `<input type="radio" name="type" value="${t.id}"><span></span>`;
    l.querySelector('span').innerHTML = `${t.name}<small></small>`;
    l.querySelector('small').textContent = t.note;
    l.firstChild.checked = t.id === state.type;
    l.firstChild.addEventListener('change', () => { state.type = t.id; draw(); });
    return l;
  }));
  const h = $('[data-heights]'); h.classList.add('h');
  h.replaceChildren(...HEIGHTS.map(x => {
    const l = document.createElement('label');
    l.innerHTML = `<input type="radio" name="height" value="${x.id}"><span>${x.id} m</span>`;
    l.firstChild.checked = x.id === state.height;
    l.firstChild.setAttribute('aria-label', `${x.id} metres clear`);
    l.firstChild.addEventListener('change', () => { state.height = x.id; draw(); });
    return l;
  }));
  const bind = (id, key, out, f) => { const i = $('#' + id); i.addEventListener('input', () => { state[key] = Number(i.value); $('#' + out).textContent = f(state[key]); draw(); }); $('#' + out).textContent = f(state[key]); };
  bind('area', 'area', 'area-out', v => `${fmt(v)} sq ft`);
  bind('docks', 'docks', 'docks-out', v => String(v));
  bind('office', 'office', 'office-out', v => `${v}%`);
  $('#sprinkler').addEventListener('change', e => { state.esfr = e.target.checked; draw(); });
}

/* ---------- geometry ---------- */
function geometry() {
  const A = state.area * SQFT_TO_M2;
  const depth = Math.min(92, Math.max(36, Math.sqrt(A / 1.9)));
  const width = A / depth;
  const bayX = 12.2, bayY = depth > 60 ? 15.2 : 12.2;
  const maxDocks = Math.max(0, Math.floor((width - 6) / 3.66));
  return { A, width, depth, bayX, bayY, maxDocks, docks: Math.min(state.docks, maxDocks) };
}

/* ---------- cost & schedule (illustrative) ---------- */
function estimate(g) {
  const t = TYPES.find(x => x.id === state.type);
  const sf = state.area;
  const scale = 1 + .14 * (1 - Math.min(1, (sf - 10000) / 140000));   // small buildings cost more per sq ft
  const hf = state.type === 'slab' ? 1 : HEIGHTS.find(x => x.id === state.height).f;
  const rows = [];
  rows.push([state.type === 'slab' ? 'Slab, footings & grade beams' : 'Structure & envelope', t.rate * hf * scale * sf]);
  if (state.type !== 'slab') rows.push(['Site work & paving allowance', 6 * sf]);
  if (state.type !== 'slab' && g.docks) rows.push([`${g.docks} dock positions`, g.docks * 28000]);
  if (state.type !== 'slab' && state.office) rows.push([`Office mezzanine (${fmt(Math.round(sf * state.office / 100))} sq ft)`, sf * state.office / 100 * 185]);
  if (state.type !== 'slab' && state.esfr) rows.push(['ESFR sprinklers', 4.5 * sf]);
  const total = rows.reduce((s, r) => s + r[1], 0);
  return { rows, low: total * .9, high: total * 1.12, perSf: total / sf };
}
function schedule() {
  const k = state.area / 10000;
  if (state.type === 'slab') return [
    ['Site prep', 0, 2 + k * .4, 0], ['Footings', 1.5 + k * .3, 2 + k * .4, 1], ['Slab pours', 3 + k * .6, 2 + k * .7, 1]];
  const tilt = state.type === 'tilt';
  const prep = 3 + k * .35, fnd = 3 + k * .3, slab = 2 + k * .45;
  const erect = tilt ? 3 + k * .45 : 3 + k * .35;
  const roof = 3 + k * .3, mep = 5 + k * .5;
  let t = 0; const out = [];
  out.push(['Site prep', t, prep, 0]); t += prep * .7;
  out.push(['Foundations', t, fnd, 1]); t += fnd * .8;
  out.push(['Slab on grade', t, slab, 1]); t += slab * (tilt ? 1 : .6);
  out.push([tilt ? 'Cast & lift panels' : 'Erect steel', t, erect, 1]); t += erect * .7;
  out.push(['Roof', t, roof, 0]); t += roof * .6;
  out.push(['Close-in & services', t, mep, 0]); t += mep * .8;
  out.push(['Docks & turnover', t, 2 + k * .1, 0]);
  return out;
}

/* ---------- drawing ---------- */
const plan = $('[data-plan]');
function draw() {
  const g = geometry();
  const W = 800, H = 540, mx = 80, my = 66;
  const s = Math.min((W - mx * 2) / g.width, (H - my * 2 - 30) / g.depth);
  const w = g.width * s, d = g.depth * s;
  const x0 = (W - w) / 2, y0 = my + 10;
  plan.querySelectorAll(':scope > :not(desc)').forEach(n => n.remove());
  const defs = el('defs', {}, plan);
  const pat = el('pattern', { id: 'hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  el('rect', { width: 8, height: 8, fill: '#fff' }, pat); el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: '#16181a', 'stroke-width': 1.2 }, pat);

  // gridlines
  const nx = Math.max(1, Math.round(g.width / g.bayX)), ny = Math.max(1, Math.round(g.depth / g.bayY));
  const gridG = el('g', {}, plan);
  for (let i = 0; i <= nx; i++) {
    const x = x0 + (w * i) / nx;
    el('line', { x1: x, y1: y0 - 26, x2: x, y2: y0 + d + 8, class: 'gl' }, gridG);
    if (nx <= 16 || i % 2 === 0) { const b = el('g', { class: 'bub' }, gridG); el('circle', { cx: x, cy: y0 - 38, r: 13 }, b); el('text', { x, y: y0 - 33 }, b).textContent = String.fromCharCode(65 + (i % 26)); }
  }
  for (let j = 0; j <= ny; j++) {
    const y = y0 + (d * j) / ny;
    el('line', { x1: x0 - 26, y1: y, x2: x0 + w + 8, y2: y, class: 'gl' }, gridG);
    const b = el('g', { class: 'bub' }, gridG); el('circle', { cx: x0 - 38, cy: y, r: 13 }, b); el('text', { x: x0 - 38, y: y + 5 }, b).textContent = String(j + 1);
  }
  // building
  if (state.type === 'slab') {
    el('rect', { x: x0, y: y0, width: w, height: d, fill: '#ebe8df', stroke: '#16181a', 'stroke-width': 2, 'stroke-dasharray': '10 5' }, plan);
    for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) el('rect', { x: x0 + (w * i) / nx - 4, y: y0 + (d * j) / ny - 4, width: 8, height: 8, fill: '#16181a' }, plan);
    el('text', { x: x0 + w / 2, y: y0 + d / 2, class: 'label' }, plan).textContent = '200 mm SLAB-ON-GRADE · 32 MPa';
  } else {
    const t = Math.max(3, .25 * s);
    el('rect', { x: x0, y: y0, width: w, height: d, class: 'wall' }, plan);
    el('rect', { x: x0 + t, y: y0 + t, width: w - 2 * t, height: d - 2 * t, class: 'slab' }, plan);
    // panel joints (tilt-up) or columns (steel)
    if (state.type === 'tilt') {
      const pw = 7.6 * s;
      for (let x = x0 + pw; x < x0 + w - 2; x += pw) { el('line', { x1: x, y1: y0, x2: x, y2: y0 + t, class: 'panel' }, plan); el('line', { x1: x, y1: y0 + d - t, x2: x, y2: y0 + d, class: 'panel' }, plan); }
      for (let y = y0 + pw; y < y0 + d - 2; y += pw) { el('line', { x1: x0, y1: y, x2: x0 + t, y2: y, class: 'panel' }, plan); el('line', { x1: x0 + w - t, y1: y, x2: x0 + w, y2: y, class: 'panel' }, plan); }
    }
    for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) el('rect', { x: x0 + (w * i) / nx - 3, y: y0 + (d * j) / ny - 3, width: 6, height: 6, fill: '#16181a' }, plan);
    // office mezzanine: top-left corner
    if (state.office) {
      const oa = g.A * state.office / 100;
      const od = Math.min(g.depth * .45, Math.max(9, Math.sqrt(oa / 2))), ow = Math.min(g.width * .6, oa / od);
      el('rect', { x: x0 + t, y: y0 + t, width: ow * s, height: od * s, class: 'office' }, plan);
      const lab = el('text', { x: x0 + t + ow * s / 2, y: y0 + t + od * s / 2 + 4, class: 'label', style: 'fill:#16181a;paint-order:stroke;stroke:#fff;stroke-width:4' }, plan);
      lab.textContent = 'OFFICE';
    }
    // docks along the south wall, centred
    if (g.docks) {
      const pitch = 3.66 * s, run = pitch * g.docks, start = x0 + (w - run) / 2;
      const dg = el('g', { class: 'dock' }, plan);
      for (let i = 0; i < g.docks; i++) {
        const cx = start + pitch * i + pitch / 2, dw = Math.max(4, 2.7 * s);
        el('rect', { x: cx - dw / 2, y: y0 + d - t - 1, width: dw, height: t + 3 }, dg);
        el('path', { d: `M${cx - dw / 2} ${y0 + d + 2} v${Math.max(6, 4 * s)} h${dw} v${-Math.max(6, 4 * s)}` }, dg);
      }
    }
    el('text', { x: x0 + w / 2, y: y0 + d * (ny > 1 ? (Math.floor(ny / 2) + .5) / ny : .5) + 5, class: 'label' }, plan).textContent = `${state.height} m CLEAR · ${fmt(state.area)} SQ FT`;
  }
  // dimensions
  const dy = y0 + d + 46, dx = x0 + w + 34;
  el('line', { x1: x0, y1: dy, x2: x0 + w, y2: dy, class: 'dimline' }, plan);
  [x0, x0 + w].forEach(x => { el('line', { x1: x, y1: dy - 7, x2: x, y2: dy + 7, class: 'dimline' }, plan); el('line', { x1: x - 5, y1: dy + 5, x2: x + 5, y2: dy - 5, class: 'dimline' }, plan); });
  el('text', { x: x0 + w / 2, y: dy + 20, class: 'dimtext' }, plan).textContent = `${g.width.toFixed(1)} m (${Math.round(g.width / .3048)} ft)`;
  el('line', { x1: dx, y1: y0, x2: dx, y2: y0 + d, class: 'dimline' }, plan);
  [y0, y0 + d].forEach(y => { el('line', { x1: dx - 7, y1: y, x2: dx + 7, y2: y, class: 'dimline' }, plan); el('line', { x1: dx - 5, y1: y + 5, x2: dx + 5, y2: y - 5, class: 'dimline' }, plan); });
  const vt = el('text', { x: dx + 14, y: y0 + d / 2, class: 'dimtext', transform: `rotate(-90 ${dx + 14} ${y0 + d / 2})` }, plan);
  vt.textContent = `${g.depth.toFixed(1)} m`;
  // north arrow
  const na = el('g', { class: 'north', transform: `translate(${W - 34} ${H - 46})` }, plan);
  el('path', { d: 'M0 -18 8 10 0 4 -8 10Z' }, na); el('text', { x: 0, y: 26 }, na).textContent = 'N';

  const t = TYPES.find(x => x.id === state.type);
  $('[data-plan-title]').textContent = `PLAN · ${t.label}`;
  $('[data-plan-scale]').textContent = `GRID ${g.bayX} × ${g.bayY} m`;
  $('[data-plan-desc]').textContent = `Floor plan of a ${t.name.toLowerCase()} building, ${g.width.toFixed(0)} by ${g.depth.toFixed(0)} metres, ${state.type === 'slab' ? '' : `${g.docks} dock doors on the south wall, ${state.office}% office in the north-west corner, `}on a ${g.bayX} metre column grid.`;
  const capped = state.docks > g.maxDocks && state.type !== 'slab';
  $('#docks-out').textContent = capped ? `${g.docks} (wall full)` : String(state.docks);

  // cost
  const est = estimate(g);
  $('[data-cost]').replaceChildren(...est.rows.map(([k, v]) => { const tr = document.createElement('tr'); tr.innerHTML = '<th scope="row"></th><td></td>'; tr.children[0].textContent = k; tr.children[1].textContent = money(v); return tr; }));
  $('[data-cost-total]').textContent = `${moneyM(est.low)}–${moneyM(est.high)}`;
  $('[data-cost-note]').textContent = `About $${Math.round(est.perSf)} per sq ft. Excludes land, servicing, permits, racking, tenant fit-out and GST. A guide only, not a quote.`;
  // gantt
  const sch = schedule();
  const end = Math.max(...sch.map(r => r[1] + r[2]));
  $('[data-weeks]').textContent = `about ${Math.round(end)} weeks`;
  $('[data-gantt]').replaceChildren(...sch.map(([name, st, len, crit]) => {
    const row = document.createElement('div'); row.className = 'g-row';
    row.innerHTML = '<span></span><span class="g-track"><i class="g-bar"></i></span>';
    row.firstChild.textContent = name;
    const bar = row.querySelector('i'); bar.style.left = `${st / end * 100}%`; bar.style.width = `${Math.max(2, len / end * 100)}%`;
    if (crit) bar.classList.add('c');
    return row;
  }));
  $('[data-gantt]').setAttribute('aria-label', `Indicative schedule, about ${Math.round(end)} weeks: ${sch.map(r => `${r[0]} ${Math.round(r[2])} weeks`).join(', ')}. Orange items are self-performed concrete.`);
  state.summary = `${t.name}, ${fmt(state.area)} sq ft${state.type === 'slab' ? '' : `, ${state.height} m clear, ${g.docks} docks, ${state.office}% office${state.esfr ? ', ESFR' : ''}`}; indicative ${moneyM(est.low)}–${moneyM(est.high)}, about ${Math.round(end)} weeks`;
  $('[data-attach-label]').textContent = `Sketch S-101: ${state.summary}`;
}

/* ---------- title block & sheet index ---------- */
function initSheets() {
  const today = new Date();
  $('[data-tb-date]').textContent = today.toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
  const days = Math.floor((today - new Date('2025-03-11T00:00')) / 86400000);
  $('[data-days-safe]').textContent = fmt(Math.max(0, days));
  const links = $$('.index nav a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const s = en.target;
      $('[data-tb-sheet]').textContent = s.dataset.sheet;
      $('[data-tb-name]').textContent = s.dataset.name;
      links.forEach(a => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + s.id)));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('.sheet').forEach(s => io.observe(s));
}

/* ---------- transmittal ---------- */
function initBid() {
  $('[data-stages]').replaceChildren(...STAGES.map((st, i) => {
    const l = document.createElement('label');
    l.innerHTML = `<input type="radio" name="stage" value="${st}"><span></span>`;
    l.querySelector('span').textContent = st;
    l.firstChild.checked = i === 0;
    return l;
  }));
  const co = $('#b-co'), mail = $('#b-mail');
  co.addEventListener('input', () => { $('#b-co-err').hidden = true; co.removeAttribute('aria-invalid'); });
  mail.addEventListener('input', () => { $('#b-mail-err').hidden = true; mail.removeAttribute('aria-invalid'); });
  $('#bid').addEventListener('submit', e => {
    e.preventDefault();
    const bad = [];
    if (!co.value.trim()) { $('#b-co-err').hidden = false; co.setAttribute('aria-invalid', 'true'); bad.push(co); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) { $('#b-mail-err').hidden = false; mail.setAttribute('aria-invalid', 'true'); bad.push(mail); }
    if (bad.length) { bad[0].focus(); return; }
    const no = `NG-${String(hash(co.value + mail.value + state.area) % 9000 + 1000)}`;
    const stage = new FormData($('#bid')).get('stage');
    $('[data-issued-title]').textContent = `Transmittal ${no} issued.`;
    $('[data-issued-text]').textContent = `From ${co.value.trim()} for ${stage.toLowerCase()}${$('#b-site').value.trim() ? ` at ${$('#b-site').value.trim()}` : ''}. ${$('#b-attach').checked ? `Enclosed: ${state.summary}.` : 'No sketch enclosed.'}`;
    $('#bid').hidden = true;
    const box = $('[data-issued]'); box.hidden = false; box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  $('[data-again]').addEventListener('click', () => { $('#bid').reset(); $('[data-issued]').hidden = true; $('#bid').hidden = false; $$('input[name="stage"]')[0].checked = true; co.focus(); });
}

buildInputs();
draw();
initSheets();
initBid();
