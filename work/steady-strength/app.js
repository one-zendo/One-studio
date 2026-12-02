// Sample-site booking: on a real site these links go to the salon's booking app.
(function(){
  var d=document.getElementById('book-dialog');
  if(!d||typeof d.showModal!=='function')return;
  var opener=null;
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-book]');
    if(a){e.preventDefault();opener=a;d.showModal();d.querySelector('[data-close]').focus();return;}
    if(e.target.closest('[data-close]')||e.target===d){d.close();}
  });
  d.addEventListener('close',function(){if(opener)opener.focus();});
})();
