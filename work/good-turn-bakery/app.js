'use strict';

const TZ = 'America/Edmonton';
const PRODUCTS = [
  {id:'butter', name:'Butter croissant', price:4.75, out:'7:00', days:[3,4,5,6,0], img:'img/butter.webp', alt:'Illustrative stock photo of a butter croissant, not this bakery’s bake', desc:'First batch at 7:00, still warm if you come early.', spots:24, left:18, size:150},
  {id:'pac', name:'Pain au chocolat', price:5.50, out:'7:00', days:[3,4,5,6,0], img:'img/pac.webp', alt:'Illustrative stock photo of pain au chocolat, not this bakery’s bake', desc:'The same pastry, chocolate inside. Out with the first croissants.', spots:20, left:11, size:140},
  {id:'knots', name:'Cardamom-cinnamon knot', price:5.25, out:'8:15', days:[6,0], img:'img/knots.webp', alt:'Illustrative cinnamon-knot stand-in for the cardamom-cinnamon knot', desc:'The weekend tray. Out at 8:15. Usually gone by half ten.', spots:30, left:14, size:150},
  {id:'croissant', name:'Butter croissant, second batch', price:4.75, out:'9:30', days:[3,4,5,6,0], img:'img/croissant.webp', alt:'Illustrative stock photo of a later croissant batch, not this bakery’s bake', desc:'The later tray, if you missed seven o’clock.', spots:36, left:36, size:168, next:true},
  {id:'loaf', name:'Country sourdough loaf', price:9.00, out:'11:00', days:[4,5,6,0], img:'img/loaf.webp', alt:'Illustrative stock photo of a country loaf, not this bakery’s bake', desc:'Out at 11:00, Thursday to Sunday. Ask us to cut it when you pick up.', spots:22, left:22, size:168},
  {id:'rye', name:'Seeded rye loaf', price:9.50, out:'11:00', days:[5,6,0], img:null, alt:'', desc:'Out at 11:00, Friday to Sunday.', spots:16, left:16, size:140},
  {id:'almond', name:'Twice-baked almond croissant', price:5.75, out:'12:15', days:[3,4,5,6,0], img:'img/almond.webp', alt:'Illustrative stock photo of an almond croissant, not this bakery’s bake', desc:'Made from yesterday’s croissants, back in the oven at 12:15.', spots:18, left:9, size:132}
];

const DIAL = [
  {img:'img/butter.webp', t:'7:00', h:7, state:'gone', size:150},
  {img:'img/knots.webp', t:'8:15', h:8.25, state:'14 left', size:150},
  {img:'img/croissant.webp', t:'9:30', h:9.5, state:'36 coming', size:168, next:true},
  {img:'img/loaf.webp', t:'11:00', h:11, state:'22 left', size:168},
  {img:'img/almond.webp', t:'12:15', h:12.25, state:'9 left', size:132}
];

const nowInTZ = () => new Date(new Date().toLocaleString('en-US', {timeZone: TZ}));
const dow = d => d.getDay();
const ymd = d => d.toLocaleDateString('en-CA', {timeZone: TZ});
const weekdayLong = d => d.toLocaleDateString('en-CA', {weekday:'long', timeZone:TZ});

function nextDays(n=7){
  const start = nowInTZ();
  start.setHours(0,0,0,0);
  return Array.from({length:n}, (_,i) => {
    const d = new Date(start); d.setDate(d.getDate()+i); return d;
  });
}

function cutoffFor(pickup){
  const c = new Date(pickup);
  // Weekend knots: Fri 4pm covers Sat and Sun; otherwise 4pm the day before
  if (pickup.getDay() === 0 || pickup.getDay() === 6) {
    const fri = new Date(pickup);
    const back = pickup.getDay() === 0 ? 2 : 1;
    fri.setDate(fri.getDate()-back);
    fri.setHours(16,0,0,0);
    return fri;
  }
  c.setDate(c.getDate()-1);
  c.setHours(16,0,0,0);
  return c;
}

function isClosedDay(d){ return d.getDay()===1 || d.getDay()===2; }
function isOpenForPreorder(d){
  if (isClosedDay(d)) return false;
  return nowInTZ() < cutoffFor(d);
}

function setCutoffLine(){
  const el = document.getElementById('cutoff');
  if (!el) return;
  const now = nowInTZ();
  const days = nextDays(8);
  const nextOpen = days.find(d => isOpenForPreorder(d));
  if (now.getDay()===1 || now.getDay()===2){
    el.innerHTML = '<strong>Closed Mon–Tue for bake-prep.</strong> Next open Wednesday 7:30 am.';
    return;
  }
  if (!nextOpen){
    el.innerHTML = '<strong>Pre-orders closed 4 pm yesterday · walk-in counter from 7:30.</strong>';
    return;
  }
  const name = weekdayLong(nextOpen);
  const closeDay = weekdayLong(cutoffFor(nextOpen));
  el.innerHTML = `<strong>${name} pre-orders close ${closeDay} 4 pm.</strong> Cardamom-cinnamon knots: 14 of 30 pre-order spots left.`;
}

function ang(h){ return (-135+(h-6.5)*270/7)*Math.PI/180; }

function placeDial(){
  const w = document.getElementById('wheel');
  if (!w) return;
  w.querySelectorAll('.item,.hour').forEach(e=>e.remove());
  const s = w.offsetWidth, c = s/2, r = s/2-(s>500?77:40);
  for (let h=7; h<14; h++){
    const a = ang(h), R = s/2-(s>500?18:9);
    const d = document.createElement('span');
    d.className = 'hour';
    d.textContent = (h>12?h-12:h)+(h<12?'a':'p');
    d.style.left = c+R*Math.sin(a)+'px';
    d.style.top = c-R*Math.cos(a)+'px';
    w.appendChild(d);
  }
  for (const it of DIAL){
    const a = ang(it.h);
    const d = document.createElement('div');
    d.className = 'item'+(it.state==='gone'?' out':'')+(it.next?' next':'');
    d.style.setProperty('--s', it.size+'px');
    d.style.left = c+r*Math.sin(a)+'px';
    d.style.top = c-r*Math.cos(a)+'px';
    const label = it.state==='gone' ? 'gone' : '<em>'+it.state+'</em>';
    d.innerHTML = `<img src="${it.img}" alt="" width="150" height="150"><span class="tag">${it.t} · ${label}</span>`;
    w.appendChild(d);
  }
  const now = 8+40/60;
  const ring = document.getElementById('ring');
  const hand = document.getElementById('hand');
  if (ring) ring.style.setProperty('--el', ((now-6.5)*270/7)+'deg');
  if (hand) hand.style.transform = `translateX(-50%) rotate(${ang(now)*180/Math.PI+180}deg)`;
}

let selectedDay = nextDays(7).find(isOpenForPreorder) || nextDays(7).find(d=>!isClosedDay(d));
const box = {};

function productsFor(day){
  return PRODUCTS.filter(p => p.days.includes(day.getDay()));
}

function renderDays(){
  const wrap = document.getElementById('days');
  if (!wrap) return;
  wrap.innerHTML = '';
  nextDays(7).forEach(d => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'day';
    const short = d.toLocaleDateString('en-CA',{weekday:'short', day:'numeric', timeZone:TZ});
    b.textContent = short;
    if (isClosedDay(d)) { b.classList.add('closed'); b.disabled = true; b.textContent = short + ' · closed'; }
    const on = !!(selectedDay && ymd(d)===ymd(selectedDay)); if (on) b.classList.add('on'); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.addEventListener('click', () => { selectedDay = d; renderDays(); renderTrays(); });
    wrap.appendChild(b);
  });
  const note = document.getElementById('day-note');
  if (note && selectedDay){
    const name = weekdayLong(selectedDay);
    note.textContent = isClosedDay(selectedDay)
      ? 'Mondays and Tuesdays are closed for bake-prep.'
      : `Sample prices for this concept. Showing ${name}’s trays.`;
  }
}

function renderTrays(){
  const grid = document.getElementById('tray-grid');
  if (!grid || !selectedDay) return;
  const items = productsFor(selectedDay);
  grid.innerHTML = items.map(p => {
    const out = p.left<=0;
    const low = p.left>0 && p.left<=5;
    const count = out
      ? `All pre-order spots taken — about half stay for the counter at ${p.out}`
      : `${p.left} of ${p.spots} pre-order spots left`;
    const img = p.img ? `<img src="${p.img}" width="120" height="120" alt="${p.alt}">` : `<div style="height:120px"></div>`;
    return `<article class="tray${out?' out':''}">
      ${img}
      <h3>${p.name}</h3>
      <p>${p.desc}</p>
      <p class="price">$${p.price.toFixed(2)} · out ${p.out}</p>
      <p class="fine"${low?' style="color:var(--jamtext);font-weight:600"':''}>${count}</p>
      <button class="add" type="button" ${out?'disabled':''} data-add="${p.id}">${out?'Gone':'Add'}</button>
    </article>`;
  }).join('');
}

function boxCount(){ return Object.values(box).reduce((a,b)=>a+b,0); }
function boxTotal(){
  return PRODUCTS.reduce((s,p)=>s+(box[p.id]||0)*p.price,0);
}
function updateBoxbar(){
  const el = document.getElementById('boxbar');
  if (el) el.textContent = `Your box · ${boxCount()} items · $${boxTotal().toFixed(2)}`;
}

const sheet = document.getElementById('sheet');
const phone = document.getElementById('phone');
let step = 1;
let pickupDay = null;
let windowId = null;

function openSheet(){
  if (!sheet) return;
  step = 1;
  pickupDay = selectedDay && isOpenForPreorder(selectedDay) ? selectedDay : nextDays(7).find(isOpenForPreorder);
  windowId = null;
  renderSheet();
  sheet.showModal();
  document.getElementById('sheet-title')?.focus();
}
function closeSheet(){ sheet?.close(); }

function renderSheet(){
  const body = document.getElementById('sheet-body');
  const actions = document.getElementById('sheet-actions');
  const steps = document.getElementById('sheet-steps');
  if (!body) return;
  steps.innerHTML = ['1. Day','2. What’s in the box','3. Pickup window','4. Name'].map((t,i)=>`<span class="${i+1===step?'on':''}">${t}</span>`).join(' · ');
  updateBoxbar();
  if (step===1){
    body.innerHTML = `<fieldset><legend>Which day?</legend><p class="fine">Order by 4 pm the day before pickup. Weekend knots for Saturday and Sunday close Friday 4 pm.</p><div class="days" id="sheet-days"></div></fieldset>`;
    const wrap = document.getElementById('sheet-days');
    nextDays(7).forEach(d => {
      const b = document.createElement('button');
      b.type='button'; b.className='day';
      b.textContent = d.toLocaleDateString('en-CA',{weekday:'short', day:'numeric', timeZone:TZ});
      if (isClosedDay(d)) { b.classList.add('closed'); b.disabled=true; b.textContent += ' · closed'; }
      else if (!isOpenForPreorder(d)) { b.disabled=true; b.textContent += ' · closed 4 pm'; }
      if (pickupDay && ymd(d)===ymd(pickupDay)) b.classList.add('on');
      b.addEventListener('click',()=>{ pickupDay=d; renderSheet(); });
      wrap.appendChild(b);
    });
    actions.innerHTML = `<button class="pill ghost" type="button" id="sheet-close">Cancel</button><button class="pill" type="button" id="sheet-next">Next · What’s in the box</button>`;
  } else if (step===2){
    const items = productsFor(pickupDay);
    body.innerHTML = `<fieldset><legend>What’s in the box?</legend>${items.map(p=>{
      const n = box[p.id]||0;
      const out = p.left<=0;
      return `<div class="row"><div><strong>${p.name}</strong><div class="fine">$${p.price.toFixed(2)} · out ${p.out}${out?' · gone':''}</div></div><div class="stepper"><button type="button" data-minus="${p.id}" aria-label="Remove one">−</button><span>${n}</span><button type="button" data-plus="${p.id}" ${out||n>=12?'disabled':''} aria-label="Add one">+</button></div></div>`;
    }).join('')}<p class="fine" id="sheet-err"></p></fieldset>`;
    actions.innerHTML = `<button class="pill ghost" type="button" id="sheet-back">Back</button><button class="pill" type="button" id="sheet-next">Choose a pickup window</button>`;
  } else if (step===3){
    const windows = [
      {id:'730', label:'7:30–8:30', after:'after the 7:00 batch', left:0},
      {id:'830', label:'8:30–9:30', after:'after the 8:15 knots', left:3, warm:'Knots still warm'},
      {id:'945', label:'9:45–10:45', after:'after the 9:30 batch', left:8, warm:'Croissants still warm'},
      {id:'1115', label:'11:15–12:15', after:'after the 11:00 loaves', left:8, warm:'Loaves still warm'},
      {id:'1230', label:'12:30–1:30', after:'last call', left:12}
    ];
    const hasLoaf = (box.loaf||0)+(box.rye||0) > 0;
    body.innerHTML = `<fieldset><legend>When will you pick up?</legend><p class="fine">We hold your box till 2 pm. Pay at the counter when you pick up (simulated in this demo).</p><div class="windows">${windows.map(w=>{
      const early = hasLoaf && ['730','830','945'].includes(w.id);
      const full = w.left<=0;
      const dis = full || early;
      return `<label class="${full?'full':''}"><input type="radio" name="win" value="${w.id}" ${windowId===w.id?'checked':''} ${dis?'disabled':''}> <strong>${w.label}</strong> · ${w.after}${w.warm?' · '+w.warm:''}<div class="fine">${full?'Full — 0 boxes left': early?'The loaf comes out at 11:00. This window is too early.': w.left+' of 12 boxes left'}</div></label>`;
    }).join('')}</div></fieldset>`;
    body.querySelectorAll('input[name=win]').forEach(i=>i.addEventListener('change',e=>{ windowId=e.target.value; }));
    actions.innerHTML = `<button class="pill ghost" type="button" id="sheet-back">Back</button><button class="pill" type="button" id="sheet-next">Add a name</button>`;
  } else if (step===4){
    body.innerHTML = `<fieldset><legend>A name for the box</legend><p class="fine">This stays on this page only. Nothing is sent.</p><label for="boxname">Name on the box</label><p><input id="boxname" name="boxname" maxlength="40" required style="width:100%;min-height:48px;border:2px solid var(--ink);border-radius:12px;padding:10px 12px;font:inherit"></p><p class="fine" id="sheet-err"></p></fieldset>`;
    actions.innerHTML = `<button class="pill ghost" type="button" id="sheet-back">Back</button><button class="pill" type="button" id="sheet-next">Show pickup card</button>`;
  } else {
    const name = (document.getElementById('boxname')?.value||'Your box').trim();
    const code = 'GT-'+Math.random().toString(36).slice(2,6).toUpperCase();
    const lines = PRODUCTS.filter(p=>box[p.id]).map(p=>`${box[p.id]} × ${p.name}`).join('<br>');
    const win = {730:'7:30–8:30',830:'8:30–9:30',945:'9:45–10:45',1115:'11:15–12:15',1230:'12:30–1:30'}[windowId]||'';
    body.innerHTML = `<div class="card"><p class="fine">Sample pickup card · nothing was sent</p><p class="code">${code}</p><p><strong>${name}</strong></p><p>${weekdayLong(pickupDay)} · ${win}</p><p>${lines}</p><p><strong>$${boxTotal().toFixed(2)}</strong> · pay at the counter (simulated)</p></div>`;
    actions.innerHTML = `<button class="pill ghost" type="button" id="sheet-reset">Start over</button><button class="pill" type="button" id="sheet-close">Done</button>`;
  }
  actions.querySelector('#sheet-close')?.addEventListener('click', closeSheet);
  actions.querySelector('#sheet-back')?.addEventListener('click', ()=>{ step=Math.max(1,step-1); renderSheet(); });
  actions.querySelector('#sheet-reset')?.addEventListener('click', ()=>{ Object.keys(box).forEach(k=>delete box[k]); step=1; renderSheet(); });
  actions.querySelector('#sheet-next')?.addEventListener('click', ()=>{
    if (step===1 && !pickupDay) return;
    if (step===2){
      if (boxCount()===0){ const e=document.getElementById('sheet-err'); if(e) e.textContent='Add at least one thing to hold.'; return; }
    }
    if (step===3 && !windowId) return;
    if (step===4){
      const n=document.getElementById('boxname');
      if (!n || !n.value.trim()){ const e=document.getElementById('sheet-err'); if(e) e.textContent='Add a name for the box.'; n?.focus(); return; }
    }
    step += 1; renderSheet();
  });
}

document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add){ const id=add.getAttribute('data-add'); box[id]=(box[id]||0)+1; if(box[id]>12) box[id]=12; openSheet(); step=2; renderSheet(); }
  const plus = e.target.closest('[data-plus]');
  if (plus){ const id=plus.getAttribute('data-plus'); box[id]=Math.min(12,(box[id]||0)+1); renderSheet(); }
  const minus = e.target.closest('[data-minus]');
  if (minus){ const id=minus.getAttribute('data-minus'); box[id]=Math.max(0,(box[id]||0)-1); if(!box[id]) delete box[id]; renderSheet(); }
  if (e.target.closest('.js-open')) openSheet();
  if (e.target.closest('.js-phone')) { phone?.showModal(); }
});
document.getElementById('phone-ok')?.addEventListener('click', ()=>phone?.close());

setCutoffLine();
placeDial();
renderDays();
renderTrays();
addEventListener('resize', placeDial);
