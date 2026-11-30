(() => {
 const form=document.querySelector('#inquiry');
 if(!form)return;
 const draft=document.querySelector('#draft'), panel=document.querySelector('#draft-panel'), status=document.querySelector('#inquiry-status');
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!form.reportValidity())return;
  const fields=[['name','Name'],['email','Email'],['project','Project'],['budget','Budget'],['timing','Timing']];
  draft.value='One Studio — Project inquiry\n\n'+fields.map(([id,label])=>[label,document.getElementById(id).value.trim()]).filter(([,value])=>value).map(([label,value])=>label+': '+value).join('\n\n');
  panel.hidden=false;
  status.textContent='Message prepared. Nothing has been sent.';
  draft.focus();
 });
 document.querySelector('#copy-draft').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(draft.value);status.textContent='Message copied. Nothing has been sent.';}
  catch{draft.focus();draft.select();status.textContent='Select and copy the message manually.';}
 });
 form.addEventListener('input',event=>{if(event.target===draft)return;panel.hidden=true;draft.value='';status.textContent='';});
})();
