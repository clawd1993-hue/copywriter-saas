/* AI-Proof Sales — parent controller (hosted; full-bleed + resize both iframes + route CTAs to native form) */
(function(){
  /* Break the content iframes out of ClickFunnels' padded column to full viewport width */
  var st=document.createElement('style');
  st.textContent='#apcs,#apcs-bottom{width:100vw!important;max-width:100vw!important;'+
    'margin-left:calc(50% - 50vw)!important;margin-right:calc(50% - 50vw)!important;background:#EEF2F7!important}';
  (document.head||document.documentElement).appendChild(st);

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
