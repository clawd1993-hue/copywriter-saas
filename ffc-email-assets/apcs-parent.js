/* AI-Proof Sales — parent controller (hosted; resizes both content iframes + routes CTAs to the native form) */
(function(){
  function byId(id){ return document.getElementById(id); }
  function checkout(){ return document.getElementById('checkout') ||
    document.querySelector('[id*="checkout" i],[class*="checkout" i],[class*="order-form" i]'); }
  window.addEventListener('message', function(e){
    var d=e&&e.data; if(!d) return;
    if(d.apcsH){ var t=byId('apcs'); if(t) t.style.height=d.apcsH+'px'; }
    if(d.apcsBottomH){ var b=byId('apcs-bottom'); if(b) b.style.height=d.apcsBottomH+'px'; }
    if(d.apcsCheckout){ var c=checkout(); if(c){ c.scrollIntoView({behavior:'smooth',block:'start'}); } }
  });
})();
