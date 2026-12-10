/* AI-Proof Upsell — parent controller (hosted; resizes the top-block iframe) */
(function(){
  window.addEventListener('message',function(e){
    var d=e&&e.data; if(!d||!d.apcuH) return;
    var f=document.getElementById('apcu'); if(f) f.style.height=d.apcuH+'px';
  });
})();
