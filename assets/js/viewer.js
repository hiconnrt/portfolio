/* Full-size image viewer. Any button marked data-lightbox opens it, and all of
   them on a page form one set. data-full names the larger picture; data-cap is
   the caption (without it, the picture's own description is used). */
(function(){
  'use strict';
  var JU = window.JU, $ = JU.$, $$ = JU.$$;
  var lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap'), count = $('#lbCount');
  var prevBtn = $('#lbPrev'), nextBtn = $('#lbNext'), closeBtn = $('#lbClose');
  var items = [], idx = 0, opener = null;

  function show(i){
    idx = (i + items.length) % items.length;
    var it = items[idx], multi = items.length > 1;
    img.src = it.src; img.alt = it.alt; cap.textContent = it.cap;
    count.textContent = (idx + 1) + ' / ' + items.length;
    prevBtn.hidden = nextBtn.hidden = !multi;
  }
  function open(list, start, from){
    items = list; opener = from;
    show(start);
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close(){
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    if(opener) opener.focus();
  }

  var triggers = $$('[data-lightbox]');
  triggers.forEach(function(t, i){
    t.addEventListener('click', function(){
      open(triggers.map(function(b){
        var im = $('img', b);
        return {src: b.getAttribute('data-full') || im.getAttribute('src'), alt: im.alt, cap: b.getAttribute('data-cap') || im.alt};
      }), i, t);
    });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function(){ show(idx - 1); });
  nextBtn.addEventListener('click', function(){ show(idx + 1); });
  lb.addEventListener('click', function(e){ if(e.target === lb) close(); });

  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('is-open')) return;
    if(e.key === 'Escape') close();
    else if(e.key === 'ArrowLeft') show(idx - 1);
    else if(e.key === 'ArrowRight') show(idx + 1);
    else if(e.key === 'Tab') trapTab(e, [closeBtn, prevBtn, nextBtn]);
  });

  /* keep Tab inside the viewer */
  function trapTab(e, els){
    var f = els.filter(function(el){ return el.offsetWidth > 0 || el.offsetHeight > 0; });
    if(!f.length) return;
    var i = f.indexOf(document.activeElement);
    e.preventDefault();
    if(i < 0) i = e.shiftKey ? 0 : -1;
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  }
})();
