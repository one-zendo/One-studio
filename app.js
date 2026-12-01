'use strict';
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
