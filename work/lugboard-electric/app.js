
'use strict';
const SUMMER = [
  {n:1, label:'No power / hot outlet', price:'Call now', amps:'', tripped:true, safety:true},
  {n:2, label:'Breaker keeps tripping', price:'$149 visit', amps:'15'},
  {n:3, label:'EV charger, Level 2', price:'$1,000–2,100', amps:'40', dp:true, extra:'Labour only; charger hardware extra.'},
  {n:4, label:'100 A → 200 A service', price:'$4,000–6,000', amps:'200', dp:true, extra:'Overhead typical; plus ENMAX’s portion.'},
  {n:5, label:'Replace old panel', price:'$2,500–4,000', amps:'100', extra:'When the service is already 200 A.'},
  {n:6, label:'Pot lights', price:'$150–300 ea', amps:'15'},
  {n:7, label:'Basement suite wiring', price:'Site quote', amps:'20', more:true},
  {n:8, label:'Hot tub circuit', price:'Site quote', amps:'50', dp:true, more:true},
  {n:9, label:'Heat trace / block heater', price:'Site quote', amps:'15', more:true},
  {n:10, label:'Something else', price:'Ask us', amps:'?', more:true}
];
const WINTER_OVERRIDE = {
  7: {label:'Furnace won’t start', price:'$149 visit', amps:'20'},
  8: {label:'Heat trace / eaves', price:'Site quote', amps:'50', dp:true},
  9: {label:'Block-heater outlet', price:'Site quote', amps:'15'},
  10:{label:'Snowmelt GFCI trip', price:'$149 visit', amps:'?'}
};

let winter = false;
let showAll = false;
const slotsEl = document.getElementById('slots');
const phone = document.getElementById('phone');
const safetySheet = document.getElementById('safety-sheet');
const jobSheet = document.getElementById('job-sheet');

function slots(){
  return SUMMER.map(s => {
    if (winter && WINTER_OVERRIDE[s.n]) return {...s, ...WINTER_OVERRIDE[s.n], more:s.more};
    return s;
  });
}

function renderSlots(){
  if (!slotsEl) return;
  slotsEl.classList.toggle('showall', showAll);
  slotsEl.innerHTML = slots().map(s => {
    const cls = ['slot', s.tripped?'tripped':'', s.dp?'dp':'', s.more?'more':''].filter(Boolean).join(' ');
    return `<button class="${cls}" type="button" data-slot="${s.n}" title="Circuit ${s.n}: ${s.label}, typical ${s.price}">
      <span class="n">${s.n}</span>
      <span class="brk">${s.amps?`<em>${s.amps}</em>`:''}</span>
      <span class="lab"><b>${s.label}</b><span>${s.price}</span></span>
    </button>`;
  }).join('');
}

function openJob(n){
  const s = slots().find(x=>x.n===n);
  if (!s) return;
  if (s.safety){ safetySheet?.showModal(); return; }
  const body = document.getElementById('job-body');
  const actions = document.getElementById('job-actions');
  body.innerHTML = `
    <p><strong>${s.label}</strong><br>Typical range: ${s.price}${s.extra?' · '+s.extra:''}</p>
    <p class="muted">Typical Calgary range, not a quote. We’ll fix the price before work starts.</p>
    <label class="field" for="where">Where’s the home? (quadrant is enough)</label>
    <select id="where">
      <option>NW Calgary</option><option>NE Calgary</option><option>SW Calgary</option><option>SE Calgary</option>
    </select>
    <label class="field" for="soon">How soon?</label>
    <select id="soon">
      <option>This week if you have a window</option>
      <option>In the next two weeks</option>
      <option>Just pricing it out</option>
    </select>
    <label class="field" for="note">Anything we should know?</label>
    <textarea id="note" rows="3" maxlength="400" placeholder="Optional. Stays on this page."></textarea>`;
  actions.innerHTML = `<button class="btn" type="button" id="job-cancel">Cancel</button><button class="btn hot" type="button" id="job-go">Show a sample ticket</button>`;
  actions.querySelector('#job-cancel').onclick = ()=>jobSheet.close();
  actions.querySelector('#job-go').onclick = ()=>{
    const where = document.getElementById('where').value;
    const soon = document.getElementById('soon').value;
    body.innerHTML = `<p class="note">Sample ticket only. Nothing was sent, and 403-555-0187 is not in service.</p>
      <p><strong>Lugboard Electric · concept ticket</strong></p>
      <p>${s.label}<br>Typical range: ${s.price}<br>${where}<br>${soon}</p>
      <p>If this were a real shop, we would call you to confirm a visit and a fixed quote before work starts.</p>`;
    actions.innerHTML = `<button class="btn hot" type="button" id="job-done">Done</button>`;
    actions.querySelector('#job-done').onclick = ()=>jobSheet.close();
  };
  jobSheet.showModal();
}

slotsEl?.addEventListener('click', e => {
  const b = e.target.closest('[data-slot]');
  if (b) openJob(Number(b.getAttribute('data-slot')));
});
document.querySelectorAll('.js-phone').forEach(b => b.addEventListener('click', ()=>phone?.showModal()));
document.getElementById('phone-ok')?.addEventListener('click', ()=>phone?.close());
document.getElementById('safety-ok')?.addEventListener('click', ()=>safetySheet?.close());
document.getElementById('toggle-season')?.addEventListener('click', e => {
  winter = !winter;
  e.target.textContent = winter ? 'See summer labels' : 'See winter labels';
  renderSlots();
});
const moreBtn = document.getElementById('toggle-more');
if (moreBtn && matchMedia('(max-width:800px)').matches){
  moreBtn.hidden = false;
  moreBtn.addEventListener('click', () => {
    showAll = !showAll;
    moreBtn.textContent = showAll ? 'Show fewer circuits' : 'Show all 10 circuits';
    renderSlots();
  });
}
renderSlots();
