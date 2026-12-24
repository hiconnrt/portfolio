/* Theme switch, mobile menu, and the "you are here" marker in the menu. */
(function(){
  'use strict';
  var JU = window.JU, $ = JU.$, $$ = JU.$$, root = JU.root;

  /* ─── theme ─────────────────────────────────────────────────────── */
  var SUN  = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>';
  var MOON = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>';
  var btn = $('#themeBtn'), icon = $('#themeIcon'), meta = $('#themeColorMeta');

  /* `persist` is false on load: storing the system preference would pin the
     theme and stop the site following the system */
  function paint(mode, persist){
    root.setAttribute('data-theme', mode);
    icon.innerHTML = mode === 'dark' ? SUN : MOON;
    btn.setAttribute('aria-label', 'Switch to ' + (mode === 'dark' ? 'light' : 'dark') + ' mode');
    meta.setAttribute('content', mode === 'dark' ? '#0B0E12' : '#F6F7F4');
    if(persist){ try { localStorage.setItem('ju-theme', mode); } catch(e){} }
    document.dispatchEvent(new CustomEvent('ju:theme'));
  }
  function stored(){ try { return localStorage.getItem('ju-theme'); } catch(e){ return null; } }
  paint(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);
  btn.addEventListener('click', function(){
    paint(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
  /* follow the system until the visitor makes a choice */
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', function(e){
    if(!stored()) paint(e.matches ? 'light' : 'dark', false);
  });

  /* ─── mobile menu ───────────────────────────────────────────────── */
  var nav = $('#siteNav'), toggle = $('#menuBtn'), list = $('#navLinks');
  function isOpen(){ return list.classList.contains('is-open'); }
  function setMenu(open){
    list.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', function(e){
    setMenu(!isOpen());
    /* the links come before the button in the page, so a keyboard user (detail 0) is taken to them */
    if(isOpen() && e.detail === 0) $('a', list).focus();
  });
  list.addEventListener('click', function(e){ if(e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && isOpen()){ setMenu(false); toggle.focus(); }
  });
  /* tapping the page, or tabbing past the last link, closes it */
  document.addEventListener('pointerdown', function(e){
    if(isOpen() && !nav.contains(e.target)) setMenu(false);
  });
  nav.addEventListener('focusout', function(e){
    if(isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false);
  });
  matchMedia('(min-width:760px)').addEventListener('change', function(){ setMenu(false); });

  /* ─── current section ───────────────────────────────────────────────
     Each section names the menu item it belongs to with data-nav. The last
     one whose top has passed 40% of the screen wins; at the very bottom of
     the page it is always the last section. Project pages have no such
     sections: there "Work" is marked in the HTML and stays marked. */
  var links = $$('a', list), sections = $$('main > [data-nav]'), queued = false, current = null;
  function mark(){
    queued = false;
    var id = '', line = innerHeight * .4;
    sections.forEach(function(s){
      if(s.getBoundingClientRect().top <= line) id = s.getAttribute('data-nav');
    });
    if(sections.length && scrollY > 0 && scrollY + innerHeight >= root.scrollHeight - 2){
      id = sections[sections.length - 1].getAttribute('data-nav');
    }
    if(id === current) return;
    current = id;
    links.forEach(function(a){
      if(id && a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  if(!sections.length) return;
  function queue(){ if(!queued){ queued = true; requestAnimationFrame(mark); } }
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', queue, {passive:true});
  addEventListener('load', queue);
  mark();
})();
