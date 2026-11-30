'use strict';
const form=document.querySelector('#booking'),service=document.querySelector('#service'),slot=document.querySelector('#slot'),summary=document.querySelector('#summary');
function clear(){summary.textContent=''}
form.addEventListener('change',clear);
document.querySelectorAll('[data-service]').forEach(link=>link.addEventListener('click',()=>{service.value=link.dataset.service;clear();service.focus({preventScroll:true})}));
form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;summary.textContent='Demo appointment: '+service.selectedOptions[0].text+' — '+slot.value+'. No appointment was booked and no information was sent.';});
