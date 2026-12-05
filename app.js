'use strict';
document.documentElement.classList.add('js');
/* Home samples: tabs, email deep link (?for=pet) and the sample sheet. Without JavaScript every sample shows in a list. */
(()=>{const list=document.querySelector('[role="tablist"]');if(!list)return;
const tabs=[...list.querySelectorAll('[role="tab"]')],panels=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
const show=(i,focus)=>{tabs.forEach((t,j)=>{const on=i===j;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;panels[j].hidden=!on;});if(focus)tabs[i].focus();tabs[i].scrollIntoView({block:'nearest',inline:'nearest'});};
tabs.forEach((t,i)=>{t.addEventListener('click',()=>show(i));t.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();show((i+k+tabs.length)%tabs.length,true);}else if(e.key==='Home'){e.preventDefault();show(0,true);}else if(e.key==='End'){e.preventDefault();show(tabs.length-1,true);}});});
list.hidden=false;
let start=0;const want=new URLSearchParams(location.search).get('for');const hit=tabs.findIndex(t=>t.dataset.cat===want);
if(hit>=0){start=hit;const p=document.querySelector('.picked');if(p){p.querySelector('strong').textContent=panels[hit].querySelector('.sample-kind').textContent.split(' · ')[0];p.hidden=false;}}
show(start);
const sheet=document.querySelector('.sheet');if(!sheet||typeof sheet.showModal!=='function')return;
const frame=sheet.querySelector('.sheet-frame'),title=sheet.querySelector('.sheet-title');let back=null;
document.addEventListener('click',e=>{const a=e.target.closest('a[data-sheet]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();back=a;title.textContent=a.dataset.sheet;frame.title=a.dataset.sheet+' sample website';frame.src=a.getAttribute('href');sheet.showModal();});
frame.addEventListener('load',()=>{try{frame.contentDocument.querySelectorAll('a[href^="../../"]').forEach(l=>{l.target='_top';});}catch(e){}});
sheet.querySelector('.sheet-close').addEventListener('click',()=>sheet.close());
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.close();});
sheet.addEventListener('close',()=>{frame.removeAttribute('src');if(back)back.focus();});})();
(()=>{const c=document.getElementById('copy-email'),s=document.getElementById('copy-status');if(!c||!navigator.clipboard)return;c.hidden=false;
c.addEventListener('click',()=>navigator.clipboard.writeText(c.dataset.email).then(()=>{if(s)s.textContent='Email address copied. Paste it into any email app.';},()=>{if(s)s.textContent='Copy didn’t work here. The address is onestudio.page@gmail.com.';}));})();
const form=document.querySelector('#brief'),status=document.querySelector('#status');
if(form){
form.addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('');if(status)status.textContent='';});
form.addEventListener('submit',e=>{
e.preventDefault();
const name=form.elements.name,details=form.elements.details;
for(const field of [name,details]){
if(!field.value.trim()){field.setCustomValidity('Please enter meaningful text.');field.reportValidity();return;}
}
const body=['Name/business: '+name.value.trim(),'Primary goal: '+form.elements.goal.value,'','Project details: '+details.value.trim()].join('\n');
const url='mailto:onestudio.page@gmail.com?subject='+encodeURIComponent('Website inquiry')+'&body='+encodeURIComponent(body);
if(status)status.textContent='Your email app should open with a message to One Studio. If it does not, email onestudio.page@gmail.com.';
window.location.href=url;
});
}
