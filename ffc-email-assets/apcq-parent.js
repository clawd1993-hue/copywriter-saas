/* AI-Proof Quiz — parent-side controller (hosted; CF loads this so the pasted snippet never changes) */
(function(){
  /* Hide the native "Go to next step" button (CSS ID nova-next) off-screen — stays clickable */
  var st=document.createElement('style');
  st.textContent='#nova-next{position:absolute!important;left:-9999px!important;top:0!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none}';
  (document.head||document.documentElement).appendChild(st);

  function fr(){ return document.getElementById('apcq'); }
  function nextLink(){ var h=document.getElementById('nova-next'); if(!h) return null;
    return h.matches('a')?h:h.querySelector('a'); }

  /* Warm the next funnel step during the loader so navigation feels instant (no stacked wait) */
  function prefetchNext(){
    if(document.getElementById('apcq-prefetch')) return;
    var a=nextLink(); if(!a||!a.href) return;
    var l=document.createElement('link'); l.id='apcq-prefetch'; l.rel='prefetch'; l.href=a.href;
    (document.head||document.documentElement).appendChild(l);
  }

  window.addEventListener('message', function(e){
    var d=e&&e.data; if(!d) return; var f=fr(); if(!f) return;
    if(d.apcqH){ f.style.height=d.apcqH+'px'; }
    if(d.apcqScrollTop){                                  /* a new in-iframe screen rendered (analyzing / results) — snap the parent so the iframe top is at the viewport top, else short screens get cut off above the fold */
      window.scrollTo(0, f.getBoundingClientRect().top + window.pageYOffset);
    }
    if(d.apcqFill){                                       /* analyzing loader: fill the iframe to viewport height + scroll to its top so the quiz can center the loader card vertically (quiz locks its own auto-resize while filled) */
      f.style.height=window.innerHeight+'px';
      window.scrollTo(0, f.getBoundingClientRect().top + window.pageYOffset);
    }
    if(d.apcqCollapse){                                   /* loader just started */
      f.style.height=window.innerHeight+'px';
      window.scrollTo(0, f.getBoundingClientRect().top + window.pageYOffset);
      prefetchNext();                                     /* <- prefetch kicks off here, ~2s before the click */
    }
    if(d.apcqNext){                                       /* ~2s later: go to the (now-warm) next step */
      var a=nextLink(); if(a){ a.click(); }
    }
  });
})();
