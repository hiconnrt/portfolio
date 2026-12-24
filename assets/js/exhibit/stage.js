/* The 3D stage: one renderer and one camera for all exhibits. It only draws
   while something is changing, and never while it is off screen.

   Each exhibit is a file in this folder. It adds JU.exhibits[name] with
     says      the sentence for each step        rest    the step the still picture shows
     tags      names on the scene                speed   steps per second when it plays
     build(kit)  makes the object and returns
       paint(colors)  apply the light or dark theme
       update(time)   move everything to that moment
       yaw(time)      which way the camera looks from
       view           {dist, pitch, height}: the camera's distance, angle and aim
       labels         where each name goes, as [x, y, z], and optionally from which
                      moment it shows                                                 */
(function(){
  'use strict';
  var JU = window.JU, GAP = 12;                              /* room between two exhibits during a switch */

  /* ─── building blocks shared by the exhibits ──────────────────────── */
  function makeKit(T){
    var root = new T.Group(), dummy = new T.Object3D(), mix = new T.Color();
    var kit = {
      root: root,
      clamp: function(v){ return Math.max(0, Math.min(1, v)); },
      /* 0 to 1 between two moments, starting and ending gently */
      ease: function(t, from, to){ var k = kit.clamp((t - from) / (to - from)); return k * k * (3 - 2 * k); },
      mix: function(a, b, k){ return mix.copy(a).lerp(b, k); },
      lines: function(points, opts){
        var g = new T.BufferGeometry(), l;
        g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
        l = new T.LineSegments(g, new T.LineBasicMaterial(opts || {}));
        l.frustumCulled = false; root.add(l);
        return l;
      },
      /* many boxes in one go. set() gives one its middle, size and color */
      boxes: function(count){
        var m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), count);
        m.frustumCulled = false; root.add(m);
        return {
          set: function(n, x, y, z, w, h, d, color){
            if(!w || !h || !d) w = h = d = .0001;            /* no size: not shown */
            dummy.position.set(x, y, z); dummy.scale.set(w, h, d); dummy.updateMatrix();
            m.setMatrixAt(n, dummy.matrix);
            if(color) m.setColorAt(n, color);
          },
          done: function(){ m.instanceMatrix.needsUpdate = true; if(m.instanceColor) m.instanceColor.needsUpdate = true; }
        };
      },
      /* floor plates, each [x, z, width, depth], with an outline */
      plates: function(list){
        var geo = new T.BoxGeometry(1, 1, 1), edge = new T.EdgesGeometry(geo).attributes.position.array, pts = [];
        var m = new T.InstancedMesh(geo, new T.MeshLambertMaterial({polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1}), list.length);
        list.forEach(function(p, n){
          dummy.position.set(p[0], -.05, p[1]); dummy.scale.set(p[2], .1, p[3]); dummy.updateMatrix(); m.setMatrixAt(n, dummy.matrix);
          for(var k = 0; k < edge.length; k += 3) pts.push(edge[k] * p[2] + p[0], edge[k + 1] * .1 - .05, edge[k + 2] * p[3] + p[1]);
        });
        m.frustumCulled = false; root.add(m);
        var rim = kit.lines(pts);
        return {paint: function(c){ m.material.color.copy(c['surface-2']); rim.material.color.copy(c['line-strong']); }};
      },
      /* points of an arc between two places, for a line and for things that travel along it */
      arc: function(a, b, lift, n){
        var p = [], k;
        for(k = 0; k <= n; k++) p.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n + lift * 4 * (k / n) * (1 - k / n), a[2] + (b[2] - a[2]) * k / n]);
        return p;
      },
      along: function(path, k){
        var s = kit.clamp(k) * (path.length - 1), i = Math.min(Math.floor(s), path.length - 2), f = s - i, a = path[i], b = path[i + 1];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      },
      /* arcs drawn as one set of lines, each with its own color */
      wires: function(paths){
        var pts = [], l, c;
        paths.forEach(function(p){ for(var k = 0; k < p.length - 1; k++) pts.push.apply(pts, p[k].concat(p[k + 1])); });
        l = kit.lines(pts, {vertexColors:true}); c = new T.Float32BufferAttribute(new Float32Array(pts.length), 3);
        l.geometry.setAttribute('color', c);
        var first = [], n = 0;
        paths.forEach(function(p){ first.push(n); n += (p.length - 1) * 2; }); first.push(n);
        return {
          color: function(i, col){ for(var k = first[i]; k < first[i + 1]; k++) c.setXYZ(k, col.r, col.g, col.b); },
          done: function(){ c.needsUpdate = true; }
        };
      }
    };
    return kit;
  }

  JU.mountStage = function(host, on){
    var T = window.THREE, canvas = document.createElement('canvas'), tagBox = JU.$('.exhibit__tags', host);
    canvas.setAttribute('aria-hidden', 'true');

    /* throws when there is no WebGL, or only a slow software version of it */
    var renderer = new T.WebGLRenderer({canvas:canvas, alpha:true, antialias:true, powerPreference:'low-power', failIfMajorPerformanceCaveat:true});
    var scene = new T.Scene(), camera = new T.PerspectiveCamera(26, 1.6, 1, 60);
    var sky = new T.HemisphereLight(0xffffff, 0x8899aa, 1.9), sun = new T.DirectionalLight(0xffffff, 1.7);
    sun.position.set(3, 7, 5);
    var floor = makeKit(T), pts = [], k;
    for(k = -5; k <= 5; k += .5) pts.push(k, -.3, -5, k, -.3, 5, -5, -.3, k, 5, -.3, k);
    var grid = floor.lines(pts, {transparent:true, opacity:.55});
    scene.add(sky, sun, floor.root);

    var things = {}, now = null, spans = [], colors = {};
    var goal = null, plan = [];                              /* goal: slider. plan: playback, as [{to, speed}] or [{hold}] */
    var cam = null, pace = [0, 0, 0, 0, 0], moving = false;  /* camera: x, yaw, pitch, distance, height */
    var lean = {x:0, y:0, tx:0, ty:0};                       /* the view leans a little toward the mouse */
    var raf = 0, last = 0, seen = false, stopped = false, at = new T.Vector3();

    function paint(){
      var css = getComputedStyle(host);
      ['bg', 'surface', 'surface-2', 'text-muted', 'line', 'line-strong', 'accent', 'accent-warm'].forEach(function(n){
        colors[n] = new T.Color(css.getPropertyValue('--' + n).trim());
      });
      colors.idle = colors['text-muted'].clone().lerp(colors.bg, .25);
      grid.material.color.copy(colors.line);
      Object.keys(things).forEach(function(id){ things[id].paint(colors); });
      ask();
    }

    function size(){
      var w = host.clientWidth, h = host.clientHeight;
      if(!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, w < 480 ? 1.5 : 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      draw();                                                /* resizing clears the canvas, so draw at once */
    }

    function aim(){ return [now.x, now.yaw(now.time), now.view.pitch, now.view.dist, now.view.height]; }

    function draw(){
      if(stopped || !now) return;
      var yaw = cam[1] + lean.x * .1, pitch = cam[2] - lean.y * .05, d = cam[3];
      now.update(now.time);
      grid.position.x = Math.round(cam[0] * 2) / 2;          /* whole squares, so the floor seems to stand still */
      camera.position.set(cam[0] + Math.sin(yaw) * Math.cos(pitch) * d, cam[4] + Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
      camera.lookAt(cam[0], cam[4], 0);
      renderer.render(scene, camera);
      now.labels.forEach(function(l, i){
        at.set(l[0] + now.x, l[1], l[2]).project(camera);
        if(!spans[i]) return;
        spans[i].style.opacity = now.time < (l[3] || 0) ? 0 : 1;
        spans[i].style.transform = 'translate(' + ((at.x + 1) / 2 * host.clientWidth).toFixed(1) + 'px,' + ((1 - at.y) / 2 * host.clientHeight).toFixed(1) + 'px) translate(var(--ax),var(--ay))';
      });
    }

    /* The camera swings to the next exhibit like a spring that never overshoots.
       It starts from wherever it is, so choosing again halfway is fine. */
    function travel(dt){
      var to = aim(), far = 0;
      if(!moving){ cam = to; return; }
      for(var i = 0; i < 5; i++){
        var w = 6.5, d = cam[i] - to[i], q = (pace[i] + w * d) * dt, e = Math.exp(-w * dt);
        pace[i] = (pace[i] - w * q) * e; cam[i] = to[i] + (d + q) * e;
        far = Math.max(far, Math.abs(cam[i] - to[i]) + Math.abs(pace[i]) * .1);
      }
      if(far < .6) tagBox.classList.remove('is-away');
      if(far < .004) settle();
    }
    function settle(){
      moving = false; pace = [0, 0, 0, 0, 0];
      Object.keys(things).forEach(function(id){ things[id].root.visible = things[id] === now; });
      now.x = now.root.position.x = 0; cam = aim();
      tagBox.classList.remove('is-away');
    }

    /* an error in an exhibit ends the 3D and leaves the picture, instead of a frozen scene */
    function frame(t){
      raf = 0;
      try { step(t); } catch(e){ console.error(e); stop(); on.fail(); }
    }
    function step(t){
      var dt = last ? Math.min((t - last) / 1000, .25) : 0, was = now.time, p = plan[0], ended = false;
      last = t;
      if(p && p.hold !== undefined){ p.hold -= dt; if(p.hold <= 0) plan.shift(); }
      else if(p){
        var way = p.to < now.time ? -1 : 1;
        now.time += way * p.speed * dt;
        if((p.to - now.time) * way <= 0){ now.time = p.to; plan.shift(); }
        ended = !plan.length;
      } else if(goal !== null){
        now.time += (goal - now.time) * (1 - Math.exp(-dt * 8));
        if(Math.abs(goal - now.time) < .005){ now.time = goal; goal = null; }
      }
      var k = 1 - Math.exp(-dt * 6);
      lean.x += (lean.tx - lean.x) * k; lean.y += (lean.ty - lean.y) * k;
      travel(dt);
      draw();
      if(now.time !== was) on.time(now.time, !!p);           /* true while it runs by itself */
      if(ended) on.end();
      if(moving || plan.length || goal !== null || Math.abs(lean.tx - lean.x) + Math.abs(lean.ty - lean.y) > .002) ask();
      else last = 0;
    }
    function ask(){ if(!raf && now && seen && !stopped && !document.hidden) raf = requestAnimationFrame(frame); }
    function rest(){ cancelAnimationFrame(raf); raf = 0; last = 0; }

    function move(e){
      if(e.pointerType !== 'mouse') return;                  /* touch keeps scrolling the page */
      var r = host.getBoundingClientRect();
      lean.tx = (e.clientX - r.left) / r.width * 2 - 1; lean.ty = (e.clientY - r.top) / r.height * 2 - 1;
      ask();
    }
    function leave(){ lean.tx = lean.ty = 0; ask(); }
    function visible(){ if(document.hidden) rest(); else ask(); }
    function lost(e){ e.preventDefault(); if(!stopped){ stop(); on.lost(); } }

    var io = new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; if(seen) ask(); else rest(); });
    var ro = new ResizeObserver(size);

    /* give the graphics memory back */
    function stop(){
      if(stopped) return;
      stopped = true; rest(); io.disconnect(); ro.disconnect();
      document.removeEventListener('ju:theme', paint); document.removeEventListener('visibilitychange', visible);
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave);
      scene.traverse(function(o){ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); if(o.isInstancedMesh) o.dispose(); });
      renderer.dispose(); renderer.forceContextLoss();
      canvas.remove(); tagBox.classList.remove('is-away'); spans.forEach(function(s){ s.style.transform = s.style.opacity = ''; });
    }

    paint();
    canvas.addEventListener('webglcontextlost', lost);
    host.insertBefore(canvas, tagBox);
    document.addEventListener('ju:theme', paint); document.addEventListener('visibilitychange', visible);
    host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave);
    io.observe(host); ro.observe(host);

    return {
      stop: stop,
      /* Bring an exhibit on. side: 1 comes from the right, -1 from the left. */
      show: function(id, step, side){
        var def = JU.exhibits[id], t = things[id];
        if(!t){
          var kit = makeKit(T);
          t = things[id] = def.build(kit);
          t.root = kit.root; t.def = def; t.x = 0; t.root.visible = false;
          scene.add(t.root); t.paint(colors);
        }
        spans = JU.$$('span', tagBox); plan = []; goal = null; t.time = step;
        if(now && now !== t){
          /* beyond everything still in view, so nothing overlaps */
          if(!t.root.visible) t.x = t.root.position.x = side * GAP + side * Math.max.apply(null, Object.keys(things).map(function(k){ return things[k].root.visible ? side * things[k].x : -1e3; }));
          moving = true; tagBox.classList.add('is-away');
        }
        now = t; t.root.visible = true;
        if(!cam) settle();
        if(canvas.width) size();
        ask();
      },
      seek: function(step){ plan = []; goal = step; ask(); },
      pause: function(){ plan = []; goal = Math.round(now.time); ask(); },
      play: function(){
        goal = null; plan = [{to:now.def.says.length - 1, speed:now.def.speed}];
        if(now.time >= plan[0].to) plan.unshift({to:0, speed:16}, {hold:.4});
        ask();
      },
      /* the first time an exhibit is seen: from the start to the moment the still picture shows */
      intro: function(){ goal = null; plan = [{to:0, speed:8}, {hold:moving ? 1 : .2}, {to:now.def.rest, speed:now.def.speed}]; ask(); }
    };
  };
})();
