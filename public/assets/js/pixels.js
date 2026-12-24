/* Homepage only: the first project picture builds itself out of pixels, once per
   visit, in 0.8 seconds.

   The page head adds .fx when the effect may run. From the first paint, home.css
   then covers the picture with a 32-pixel-wide copy of it (--px in index.html).
   This script swaps that cover for a canvas and clears it square by square. The
   real picture is underneath the whole time, so nothing waits for the effect:
   if anything here fails, the cover goes away by itself. */
(function(){
  'use strict';
  var JU = window.JU, root = JU.root, shot = JU.$('.px'), img = shot && JU.$('img', shot);
  if(!root.classList.contains('fx')) return;

  var TOTAL = 800, SHRINK = 240;            /* ms: whole effect, one square */
  var canvas, ctx, tiny = new Image(), cells = [], started = 0, seen = false, ready = false, over = false;

  function end(){
    if(over) return;
    over = true;
    root.classList.remove('fx', 'fx-on');
    if(canvas) canvas.remove();
    io.disconnect(); ro.disconnect();
  }

  /* the same number for the same square every time, so it always looks alike */
  function noise(x, y){ var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }

  /* match "object-fit:cover; object-position:top" on the real picture */
  function layout(){
    var w = shot.clientWidth, h = shot.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    var tw = tiny.naturalWidth, th = tiny.naturalHeight, size = Math.max(canvas.width / tw, canvas.height / th);
    var left = (canvas.width - tw * size) / 2, top = 0;
    cells = [];
    for(var y = 0; y < th; y++) for(var x = 0; x < tw; x++){
      var cx = left + x * size, cy = top + y * size;
      if(cx + size <= 0 || cx >= canvas.width || cy >= canvas.height) continue;
      /* corner to corner, slightly uneven */
      cells.push({x:x, y:y, cx:cx, cy:cy, size:size, order:x / tw + y / th + .8 * noise(x, y), mark:noise(y, x) < .05});
    }
    cells.sort(function(a, b){ return a.order - b.order; });
    cells.forEach(function(c, i){ c.at = i / cells.length * (TOTAL - SHRINK); });    /* same number of squares per moment */
    ctx.imageSmoothingEnabled = false;
    draw(started ? performance.now() - started : 0);
  }

  function draw(t){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var accent = getComputedStyle(root).getPropertyValue('--accent');
    cells.forEach(function(c){
      var p = (t - c.at) / SHRINK;
      if(p >= 1) return;
      if(p <= 0){                                                      /* still covered */
        ctx.drawImage(tiny, c.x, c.y, 1, 1, Math.floor(c.cx), Math.floor(c.cy), Math.ceil(c.size) + 1, Math.ceil(c.size) + 1);
        return;
      }
      var s = c.size * .8 * (1 - p), o = (c.size - s) / 2;             /* .8 is the gap in the JAVA logo */
      if(c.mark){ ctx.fillStyle = accent; ctx.fillRect(c.cx + o, c.cy + o, s, s); }
      else ctx.drawImage(tiny, c.x, c.y, 1, 1, c.cx + o, c.cy + o, s, s);
    });
  }

  function frame(now){
    if(over) return;
    if(now - started >= TOTAL) return end();
    draw(Math.max(0, now - started));
    requestAnimationFrame(frame);
  }
  function play(){
    if(started || over || !ready || !seen) return;
    try { sessionStorage.setItem('ju-fx', '1'); } catch(e){}
    started = performance.now();
    requestAnimationFrame(frame);
  }

  var io = new IntersectionObserver(function(e){ if(e[e.length - 1].isIntersecting){ seen = true; play(); } }, {threshold:.3});
  var ro = new ResizeObserver(function(){ if(ctx && !over) layout(); });

  /* On a very slow connection the cover may have gone already. The picture is
     showing by then and must not be covered again. */
  if(!img || getComputedStyle(shot, '::after').visibility === 'hidden') return end();

  tiny.onload = function(){
    canvas = document.createElement('canvas'); ctx = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    shot.appendChild(canvas);
    layout();
    root.classList.add('fx-on');                                       /* canvas replaces the CSS cover */
    ro.observe(shot); io.observe(shot);
    img.addEventListener('error', end);
    /* the picture loads when it comes near the screen, so it may not have started yet */
    var show = function(){ (img.decode ? img.decode() : Promise.resolve()).then(function(){ ready = true; play(); }, end); };
    if(img.naturalWidth) show(); else img.addEventListener('load', show, {once:true});
  };
  tiny.onerror = end;
  tiny.src = getComputedStyle(shot).getPropertyValue('--px').replace(/^\s*url\(["']?|["']?\)\s*$/g, '');
})();
