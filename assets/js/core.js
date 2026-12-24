/* Shared helpers, outbound links, scroll reveal, and image fallbacks.
   Loaded after data.js; every other script uses window.JU. */
(function(){
  'use strict';
  var JU = window.JU, CONFIG = JU.CONFIG;
  var root = document.documentElement;
  var $  = JU.$  = function(s,c){ return (c||document).querySelector(s); };
  var $$ = JU.$$ = function(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  JU.root = root;
  JU.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── links: reveal only what actually resolves ─────────────────── */
  $$('[data-link]').forEach(function(el){
    var url = CONFIG[el.getAttribute('data-link')];
    if(!url) return;                          /* stays hidden */
    el.href = url;
    if(url.indexOf('http') === 0){ el.target = '_blank'; el.rel = 'noopener noreferrer'; }
    if(el.getAttribute('data-link') === 'resume') el.setAttribute('download','');
    el.hidden = false;
  });

  /* Project pages are linked as folders ("projects/jm-safe/"), which a web server
     opens as index.html. With the site opened straight from disk there is no
     server, so the file name is added here. */
  if(location.protocol === 'file:'){
    $$('a[href]').forEach(function(a){
      if(a.protocol === 'file:' && a.pathname.slice(-1) === '/') a.pathname += 'index.html';
    });
  }

  /* ─── chessboard: generated so the pattern can't drift ──────────── */
  var board = $('#board');
  if(board){
    var frag = document.createDocumentFragment();
    for(var i = 0; i < 64; i++){
      var sq = document.createElement('i');
      if(((i >> 3) + (i & 7)) % 2 === 1) sq.className = 'd';
      frag.appendChild(sq);
    }
    board.insertBefore(frag, board.firstChild);
  }

  /* ─── reveal on scroll ──────────────────────────────────────────────
     Anything already on screen is marked shown BEFORE hiding starts, so
     content that has painted never blinks out. threshold 0, because a tall
     section can never reach a percentage of itself. */
  (function reveal(){
    if(!('IntersectionObserver' in window) || JU.reduced) return;
    var els = $$('.reveal, .stagger');
    var ro = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, {threshold:0, rootMargin:'0px 0px -6%'});
    els.forEach(function(el){
      if(el.getBoundingClientRect().top < innerHeight) el.classList.add('is-in');
      else ro.observe(el);
    });
    root.classList.add('is-ready');
  })();

  /* ─── moving between pages ────────────────────────────────────────
     Just before leaving, name the picture that should travel to the next page.
     Only one that is on screen, or it would fly in from nowhere. */
  function onScreen(im){
    var r = im.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < innerHeight && getComputedStyle(im).visibility === 'visible';
  }
  addEventListener('pageswap', function(e){
    if(!e.viewTransition) return;
    var own = $('.case-shot img');
    if(own){ if(!onScreen(own)) own.style.viewTransitionName = 'none'; return; }
    var to = e.activation && e.activation.entry && e.activation.entry.url;
    $$('.proj').forEach(function(li){
      var go = $('.proj__open', li), im = $('.proj__shot img', li);
      if(go && im && go.href === to && onScreen(im)) im.style.viewTransitionName = 'picture';
    });
  });
  /* the Back button can bring this same page back, names and all */
  addEventListener('pageshow', function(e){
    if(e.persisted) $$('.proj__shot img, .case-shot img').forEach(function(im){ im.style.viewTransitionName = ''; });
  });

  /* Smooth scrolling is for clicks only. Turned on after load, so opening or
     reloading a link such as /#builds goes straight there. */
  window.addEventListener('load', function(){
    setTimeout(function(){ root.classList.add('is-loaded'); }, 100);
  });

  /* ─── a missing image should never leave an empty frame ─────────── */
  function missing(im){
    var holder = im.closest('.shot__view, .cert__mat, .proj__shot, .exhibit__stage');
    if(!holder) return;
    var note = document.createElement('span');
    note.className = 'img-missing';
    note.textContent = 'Image unavailable. ' + (im.alt || '');
    im.replaceWith(note);
    holder.disabled = true;
    holder.style.cursor = 'default';
  }
  /* capture, because image errors do not bubble */
  document.addEventListener('error', function(e){
    if(e.target && e.target.tagName === 'IMG') missing(e.target);
  }, true);
  $$('img').forEach(function(im){
    if(im.getAttribute('src') && im.complete && !im.naturalWidth) missing(im);
  });
})();
