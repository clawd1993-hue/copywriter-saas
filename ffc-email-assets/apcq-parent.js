/* AI-Proof Quiz — parent-side controller (hosted; CF loads this so the pasted snippet never changes) */
(function(){
  /* Hide the native "Go to next step" button (CSS ID nova-next) off-screen — stays clickable */
  var st=document.createElement('style');
  st.textContent='#nova-next{position:absolute!important;left:-9999px!important;top:0!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none}';
  (document.head||document.documentElement).appendChild(st);

  function fr(){ return document.getElementById('apcq'); }
  window.addEventListener('message', function(e){
    var d = e && e.data; if(!d) return;
    var f = fr(); if(!f) return;
    if(d.apcqH){ f.style.height = d.apcqH + 'px'; }
    if(d.apcqCollapse){ f.style.height = window.innerHeight + 'px';
      window.scrollTo(0, f.getBoundingClientRect().top + window.pageYOffset); }
    if(d.apcqNext){
      var h = document.getElementById('nova-next');
      if(h){ var b = h.matches('a,button') ? h : h.querySelector('a,button'); if(b){ b.click(); } }
    }
  });
})();
