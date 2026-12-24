/* Bluewire Tech as a 3D object: the way from "just looking" to one product.

   The windows are simple shapes, not copies of the pages. The counts are real:
   eight new releases on Home, four section buttons on Explore, all 19 products
   on Products, and three colors in the Quick View the project page shows. */
(function(){
  'use strict';
  var JU = window.JU;
  JU.exhibits = JU.exhibits || {};

  JU.exhibits.bluewire = {
    says: ['Home: see what is new', 'Explore: pick a section', 'Products: land on that item', 'Quick View: look closer'].map(function(s, i){ return 'Step ' + (i + 1) + ' of 4 · ' + s; }),
    rest: 3, speed: .75, early: true,
    alt: 'Three website windows in a row, Home, Explore and Products, joined by a line that follows one product. A larger Quick View window stands in front of Products.',
    key: [['warm', 'One product, all the way']],
    tags: [['Home', 16.1, 59.5, '-50%', '0%'], ['Explore', 41.7, 66.4, '-50%', '0%'], ['Products', 72.3, 74.7, '-50%', '0%'], ['Quick View', 82.6, 35.9, '-70%', '-100%']],

    build: function(kit){
      var W = 2.7, H = 1.95, AT = [-3.9, -.55, 2.8], Y = .22 + H / 2;
      var plates = kit.plates(AT.map(function(x){ return [x, 0, 3, 1.5]; }));
      var c = null, ease = kit.ease, body = kit.boxes(90);

      /* small shapes on a window: [x, y, width, height], from its middle */
      var home = [[0, .42, 2.4, .6]], explore = [], products = [], i;
      for(i = 0; i < 8; i++) home.push([-.93 + (i % 4) * .62, -.18 - (i >> 2) * .42, .52, .34]);
      for(i = 0; i < 4; i++) explore.push([-.93 + i * .62, .6, .52, .16]);
      explore.push([-.62, -.2, 1.14, 1.06], [.62, .1, 1.14, .46], [.62, -.45, 1.14, .52]);
      for(i = 0; i < 19; i++) products.push([-1 + (i % 5) * .5, .52 - (i / 5 | 0) * .42, .42, .34]);
      var sets = [home, explore, products], pick = [6, 5, 12];       /* the shape that is the product */
      /* the product's place on each window, a little in front of it */
      var spots = sets.map(function(s, w){ var p = s[pick[w]]; return [AT[w] + p[0], Y + p[1], .12]; });
      var POP = [3.75, Y + .62, 1.7];
      var paths = [kit.arc(spots[0], spots[1], 1.1, 28), kit.arc(spots[1], spots[2], 1.1, 28)], wires = kit.wires(paths);

      return {
        labels: [[AT[0], 0, .95], [AT[1], 0, .95], [AT[2], 0, .95], [POP[0], POP[1] + .86, POP[2], 2.6]],
        view: {dist:14.8, pitch:.3, height:.95},
        yaw: function(t){ return .24 + t * .06; },
        paint: function(colors){ c = colors; plates.paint(c); },
        update: function(t){
          var n = 0, w, k;
          function box(x, y, z, a, b, d, color){ body.set(n++, x, y, z, a, b, d, color); }
          for(w = 0; w < 3; w++){
            var here = w ? ease(t, w - .45, w - .15) : 1;            /* the visitor has reached this page */
            box(AT[w], Y, 0, W, H, .1, kit.mix(c['line-strong'], c.idle, here * .5));
            box(AT[w], Y - .07, .06, W - .1, H - .24, .02, c.bg);
            for(k = 0; k < 3; k++) box(AT[w] - W / 2 + .14 + k * .14, Y + H / 2 - .09, .06, .07, .07, .02, c.bg);
            sets[w].forEach(function(p, i){
              var chosen = i === pick[w], first = !w && !i || w === 1 && i === 0;      /* banner, and the section that was picked */
              var up = chosen ? .1 * here : 0;
              box(AT[w] + p[0], Y + p[1], .08 + up / 2, p[2], p[3], .03 + up, chosen ? kit.mix(c['line-strong'], c['accent-warm'], here) : first ? kit.mix(c['line-strong'], c.accent, .75 * here) : c['line-strong']);
            });
          }
          /* Quick View grows out of the product and stands in front of the list */
          var g = ease(t, 2.35, 2.85), s = spots[2], x = s[0] + (POP[0] - s[0]) * g, y = s[1] + (POP[1] - s[1]) * g, z = s[2] + (POP[2] - s[2]) * g;
          function pop(px, py, pw, ph, lift, color){ box(x + px * g, y + py * g, z + lift, pw * g, ph * g, g ? .03 : 0, color); }
          box(x, y, z, 2 * g, 1.46 * g, .1 * g, c.idle);
          pop(0, 0, 1.9, 1.36, .06, c.bg);
          pop(-.47, 0, .82, 1.18, .1, c['accent-warm']);                                                /* larger picture */
          pop(.45, .5, .78, .16, .08, c.idle); pop(.32, .25, .52, .1, .08, c['line-strong']); pop(.4, .08, .68, .1, .08, c['line-strong']);
          [c.accent, c.idle, c['line-strong']].forEach(function(color, i){ pop(.15 + i * .26, -.2, .18, .18, .08, color); });
          pop(.45, -.5, .78, .18, .08, c['line-strong']);

          /* the product on its way */
          var leg = t > 1 ? 1 : 0, go = ease(t, leg + .05, leg + .72), q = kit.along(paths[leg], go), on = go > 0 && go < 1;
          box(q[0], q[1], q[2] + .1, on ? .3 : 0, .22, .1, c['accent-warm']);
          while(n < 90) box(0, -9, 0, 0, 0, 0, c.idle);
          body.done();
          for(k = 0; k < 2; k++) wires.color(k, kit.mix(c.line, c['accent-warm'], .85 * ease(t, k + .3, k + .8)));
          wires.done();
        }
      };
    }
  };
})();
