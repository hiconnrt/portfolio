/* Homepage project list: which picture is showing. */
(function(){
  'use strict';
  var JU = window.JU, $ = JU.$, $$ = JU.$$;

  /* ─── project list ────────────────────────────────────────────────────
     Pointing at a project, or tabbing into it, shows its picture. The last
     one stays selected. Layout and fading are CSS (.is-active). */
  (function list(){
    var wrap = $('#projs');
    if(!wrap) return;
    var items = $$('.proj', wrap).filter(function(li){ return $('.proj__shot', li); });
    function select(e){
      var li = e.target.closest && e.target.closest('.proj');
      if(!li || items.indexOf(li) < 0 || li.classList.contains('is-active')) return;
      /* hovering the picture itself must not change anything */
      if(e.target.closest('.proj__shot')) return;
      items.forEach(function(x){ x.classList.toggle('is-active', x === li); });
    }
    wrap.addEventListener('pointerover', select);
    wrap.addEventListener('focusin', select);
  })();
})();
