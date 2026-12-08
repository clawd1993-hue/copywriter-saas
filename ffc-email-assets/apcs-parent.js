/* AI-Proof Sales — parent controller (hosted; CF loads it so the pasted snippet never changes) */
(function(){
  function fr(){ return document.getElementById('apcs'); }
  function checkout(){ return document.getElementById('checkout') ||
    document.querySelector('[id*="checkout" i],[class*="checkout" i],[class*="order-form" i]'); }
  window.addEventListener('message', function(e){
    var d=e&&e.data; if(!d) return; var f=fr(); if(!f) return;
    if(d.apcsH){ f.style.height=d.apcsH+'px'; }
    if(d.apcsCheckout){ var t=checkout(); if(t){ t.scrollIntoView({behavior:'smooth',block:'start'}); } }
  });
})();
