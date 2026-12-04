'use strict';
document.documentElement.classList.add('js');
(()=>{const b=document.querySelector('.menu-btn'),l=document.getElementById('nav-links');if(!b||!l)return;
const set=o=>{b.setAttribute('aria-expanded',String(o));l.classList.toggle('open',o);};
b.addEventListener('click',()=>set(b.getAttribute('aria-expanded')!=='true'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&l.classList.contains('open')){set(false);b.focus();}});
l.addEventListener('click',e=>{if(e.target.closest('a'))set(false);});})();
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
