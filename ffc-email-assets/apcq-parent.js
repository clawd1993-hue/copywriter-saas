/* AI-Proof Quiz — parent-side controller (hosted; CF loads this so the pasted snippet never changes) */
(function(){
  function fr(){ return document.getElementById('apcq'); }
  window.addEventListener('message', function(e){
    var d = e && e.data; if(!d) return;
    var f = fr(); if(!f) return;
    if(d.apcqH){ f.style.height = d.apcqH + 'px'; }               /* auto-resize to each quiz screen */
    if(d.apcqCollapse){                                           /* finish: fit one screen + scroll loader into view */
      f.style.height = window.innerHeight + 'px';
      window.scrollTo(0, f.getBoundingClientRect().top + window.pageYOffset);
    }
    if(d.apcqNext){                                               /* go to next funnel step via native CF button */
      var h = document.getElementById('nova-next');
      if(h){ var b = h.matches('a,button') ? h : h.querySelector('a,button'); if(b){ b.click(); } }
    }
  });
})();
