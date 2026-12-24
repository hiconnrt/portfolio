/* Homepage only: the exhibit. Switches between projects, and turns the picture
   into a live 3D scene.

   The page is complete without this. The 3D files (about 150 KB) load after the
   page has finished and only when the exhibit is close to the screen, or at once
   if someone presses a control. They are never loaded with reduced motion, data
   saving, a low-memory device or a browser without WebGL 2: the page head marks
   those with .flat. Switching projects still works there, with still pictures.
   If anything fails, the pictures and their text stay. */
(function(){
  'use strict';
  var JU = window.JU, $ = JU.$, $$ = JU.$$, box = $('#exhibit');
  if(!box) return;

  var DIR = 'assets/js/exhibit/', ALL = $$('#exTabs button').map(function(b){ return b.getAttribute('data-show'); });
  var flat = JU.root.classList.contains('flat');
  var host = $('#exStage'), tagBox = $('.exhibit__tags', host), read = $('#exRead'), key = $('#exKey'), button = $('#exPlay'), slider = $('#exStep');
  var now = ALL[0], steps = {}, stage = null, files = null, loading = false, playing = false, first = false, wish = null, retried = false;

  function data(){ return JU.exhibits && JU.exhibits[now]; }
  function say(step){
    var d = data();
    if(!d) return;
    read.textContent = d.says[step];
    slider.value = step;
    slider.setAttribute('aria-valuetext', d.says[step]);
  }
  function setPlaying(on){ playing = on; first = false; button.textContent = !on ? 'Play' : stage ? 'Pause' : 'Loading'; }

  /* ─── loading ─────────────────────────────────────────────────────── */
  function add(src){
    return new Promise(function(done, fail){
      var s = document.createElement('script');
      s.src = src; s.async = false;                          /* load together, run in order */
      s.onload = done; s.onerror = fail;
      document.head.appendChild(s);
    });
  }
  /* the exhibits' own files: sentences, names and shapes, about 2 KB each */
  function need(){
    if(!files) files = Promise.all(ALL.map(function(id){ return add(DIR + id + '.js'); }));
    return files;
  }
  function load(){
    if(loading || flat) return;
    loading = true;
    Promise.all([need(), add('assets/vendor/three/three.min.js'), add(DIR + 'stage.js')]).then(mount).catch(giveUp);
  }
  function mount(){
    if(flat) return;                                         /* too late: the picture stays */
    stage = JU.mountStage(host, {
      time: function(t, auto){ if(auto) say(data().early ? Math.ceil(t - .001) : Math.floor(t + .001)); },
      end: function(){ setPlaying(false); },
      lost: lost,
      fail: giveUp
    });
    box.classList.add('is-live');
    var fresh = true;
    try { fresh = !sessionStorage.getItem('ju-3d'); sessionStorage.setItem('ju-3d', '1'); } catch(e){}
    dress();
    stage.show(now, +slider.value, 1);
    if(wish){ setPlaying(playing); wish(); }
    else if(fresh && !retried) run();
    steps[now] = 1;
    wish = null;
  }
  function run(){ setPlaying(true); first = true; stage.intro(); }
  /* The device took the graphics memory back (it happens after sleep, or with
     many tabs open). Show the picture, try once more, then stay with the picture. */
  function lost(){
    var step = +slider.value;
    stage = null; setPlaying(false); box.classList.remove('is-live'); picture();
    if(retried) return giveUp();
    retried = true;
    setTimeout(function(){ try { say(step); mount(); } catch(e){ giveUp(); } }, 1000);
  }
  function giveUp(){ box.classList.add('is-failed'); plain(); }
  /* only pictures from here on */
  function plain(){
    if(stage) stage.stop();
    stage = null; flat = true; wish = null; setPlaying(false);
    box.classList.remove('is-live');
    dress(); picture();
  }

  /* ─── choosing a project ──────────────────────────────────────────── */
  /* everything around the scene: names, colors, slider and sentence */
  function dress(){
    var d = data();
    if(!d) return;
    tagBox.innerHTML = ''; key.innerHTML = '';
    d.tags.forEach(function(t){
      var s = document.createElement('span');
      s.textContent = t[0];
      ['--x', '--y', '--ax', '--ay'].forEach(function(n, i){ s.style.setProperty(n, t[i + 1]); });
      tagBox.appendChild(s);
    });
    d.key.forEach(function(k){
      var li = document.createElement('li'), i = document.createElement('i');
      i.className = 'k-' + k[0]; li.appendChild(i); li.appendChild(document.createTextNode(k[1])); key.appendChild(li);
    });
    slider.max = d.says.length - 1;
    if(!stage) say(d.rest);                                  /* the moment in the picture */
  }
  /* the still pictures: one per theme, the hidden one is not downloaded */
  function picture(){
    $$('img', host).forEach(function(im){
      var name = 'assets/exhibit/' + now + (im.className === 'for-light' ? '-light-' : '-dark-');
      if(im.getAttribute('src') === name + '1280.webp') return;
      im.srcset = [640, 800, 1280].map(function(w){ return name + w + '.webp ' + w + 'w'; }).join();
      im.src = name + '1280.webp';
      im.alt = data() ? data().alt : 'A 3D picture of ' + $('#ex-' + now).textContent;
    });
  }
  function choose(id){
    if(id === now) return;
    var side = ALL.indexOf(id) > ALL.indexOf(now) ? 1 : -1;
    if(first) delete steps[now];                             /* left during its first run: it runs again next time */
    else if(stage) steps[now] = +slider.value;
    now = id; wish = null; setPlaying(false);
    $$('#exTabs button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-show') === id)); });
    $$('.exhibit__body', box).forEach(function(p){ p.classList.toggle('is-on', p.getAttribute('data-show') === id); });
    box.setAttribute('aria-labelledby', 'ex-' + id);
    function show(){
      if(now !== id) return;                                 /* another one was chosen meanwhile */
      dress(); picture();                                    /* also when live: for printing, and if the 3D stops */
      if(!stage){ load(); return; }
      var known = id in steps, step = known ? steps[id] : 0;
      steps[id] = step; say(step);
      try { stage.show(id, step, side); } catch(e){ return giveUp(); }
      if(!known) run();
    }
    if(data()) show(); else need().then(show, function(){ read.textContent = ''; key.innerHTML = tagBox.innerHTML = ''; picture(); });
  }
  $('#exTabs').addEventListener('click', function(e){
    var b = e.target.closest('button');
    if(b) choose(b.getAttribute('data-show'));
  });
  if(flat) return;

  /* ─── controls ────────────────────────────────────────────────────── */
  function ask(what){
    if(stage) return what();
    if(!wish) setTimeout(function(){ if(wish && !stage) giveUp(); }, 30000);      /* nobody waits longer than that */
    wish = what; load();
  }
  button.addEventListener('click', function(){
    if(playing){ setPlaying(false); if(stage) stage.pause(); else wish = null; return; }
    setPlaying(true);
    ask(function(){ stage.play(); });
  });
  slider.addEventListener('input', function(){
    setPlaying(false); say(+slider.value);
    ask(function(){ say(+slider.value); stage.seek(+slider.value); });
  });

  /* reduced motion switched on while the page is open */
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  if(calm.addEventListener) calm.addEventListener('change', function(){
    if(calm.matches && !flat){ JU.root.classList.add('flat'); plain(); }
  });

  /* ─── when to start ───────────────────────────────────────────────── */
  function soon(){
    var io = new IntersectionObserver(function(e){
      if(!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      (window.requestIdleCallback || setTimeout)(load, {timeout:2000});
    }, {rootMargin:'200px'});
    io.observe(host);
  }
  if(document.readyState === 'complete') soon(); else addEventListener('load', soon);
})();
