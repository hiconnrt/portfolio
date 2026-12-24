/* JM Safe as a 3D object: what stays on the phone and what leaves it.

   Every step is from the app itself (see projects/jm-safe/): a new clip every
   30 seconds, clips kept on the phone, an alert that sends the description and
   location but no video, and a draft summary that is marked as unverified. */
(function(){
  'use strict';
  var JU = window.JU;
  JU.exhibits = JU.exhibits || {};

  JU.exhibits['jm-safe'] = {
    says: ['The phone records video', 'A new clip every 30 seconds', 'An alert sends text and location', 'The server asks AI for a summary', 'The draft comes back, unverified'].map(function(s, i){ return 'Step ' + (i + 1) + ' of 5 · ' + s; }),
    rest: 4, speed: .8, early: true,
    alt: 'A phone with five saved video clips lined up behind it. Lines lead from the phone to a server and on to Gemini, and a draft summary is on the phone screen.',
    key: [['accent', 'Video'], ['warm', 'Text and location']],
    tags: [['Phone', 13, 63.8, '-50%', '0%'], ['Clips', 50.8, 28.9, '-50%', '-100%'], ['Server', 53, 86.2, '0%', '0%'], ['Gemini', 85.4, 43.7, '-50%', '-100%']],

    build: function(kit){
      var CLIPS = 5, X = -2.1, Z = 1.35;                     /* where the phone stands */
      var plates = kit.plates([[X, -.25, 3, 5], [2.1, .6, 2.2, 2.2], [2.6, -2.2, 1.7, 1.7]]);
      var c = null, ease = kit.ease, body = kit.boxes(40), i, ring = [];

      /* the circle a location reading draws: you are somewhere inside it */
      for(i = 0; i < 72; i++) [i, i + 1].forEach(function(k){ var a = k / 72 * Math.PI * 2; ring.push(X + Math.cos(a) * 1.05, .02, Z + Math.sin(a) * 1.05); });
      var circle = kit.lines(ring);

      var out = kit.arc([X + .5, 1.3, Z], [2.1, 1.15, .6], .55, 24), ask = kit.arc([2.1, 1.15, .6], [2.6, 1.1, -2.2], .5, 20);
      var wires = kit.wires([out, ask]);

      return {
        labels: [[X - .35, 0, 2.75], [X, 1.12, -2.35], [2.1, 0, 1.85], [2.6, 1.3, -2.2]],
        view: {dist:13.4, pitch:.42, height:.8},
        yaw: function(t){ return .62 + t * .035; },
        paint: function(colors){ c = colors; plates.paint(c); },
        update: function(t){
          var n = 0, k, sent = ease(t, 1.1, 1.75), back = ease(t, 3.05, 3.6), draft = ease(t, 3.55, 4);
          function box(x, y, z, w, h, d, color){ body.set(n++, x, y, z, w, h, d, color); }

          /* phone: case, screen, camera picture, three alert buttons and the call button */
          var front = Z + .09;
          box(X, 1.42, Z, 1.36, 2.7, .16, c['line-strong']);
          box(X, 1.42, front, 1.22, 2.54, .03, c.bg);
          box(X - .3, 2.54, front + .02, .46, .07, .02, c.idle);                                         /* recording label */
          box(X + .42, 2.54, front + .02, .12, .12, .02, c.accent);
          box(X, 1.83, front + .02, 1.06, 1.12, .02, kit.mix(c.line, c.accent, .28 * (1 - draft)));
          for(k = 0; k < 3; k++) box(X - .37 + k * .37, .97, front + .02, .32, .4, .02 + (k ? 0 : .05 * (1 - ease(t, 1.02, 1.12) + ease(t, 1.12, 1.3))), k ? c['line-strong'] : kit.mix(c['line-strong'], c['accent-warm'], ease(t, 1, 1.12)));
          box(X, .5, front + .02, 1.06, .28, .02, c['line-strong']);
          /* the draft: the same short list of fields every time */
          for(k = 0; k < 5; k++){ var len = (.92 - (k * 37 % 5) * .07) * ease(draft, k * .16, k * .16 + .3); box(X - .46 + len / 2, 2.22 - k * .19, front + .04, len, .08, .02, c['accent-warm']); }
          box(X, .02, Z + .72, .13, .05, .13, c['accent-warm']);                                         /* you are here */

          /* clips slide out of the back of the phone and stay */
          for(k = 0; k < CLIPS; k++){
            var a = ease(t, k * .2, k * .2 + .45), z = Z - .2 - a * (.62 + (CLIPS - 1 - k) * .56);
            box(X, .72, z, a ? 1.25 : 0, .86, .07, kit.mix(c['line-strong'], c.accent, a));
            box(X, .72, z + .045, a ? 1.02 : 0, .6, .01, kit.mix(c.bg, c.accent, .35));
          }

          /* server: four units. Gemini: one block */
          for(k = 0; k < 4; k++){
            box(2.1, .16 + k * .26, .6, 1.2, .2, 1.2, c.idle);
            box(1.72, .16 + k * .26, 1.21, .22, .06, .02, kit.mix(c['line-strong'], c['accent-warm'], ease(t, 1.7 + k * .06, 1.85 + k * .06)));
          }
          box(2.6, .5, -2.2, .9, 1, .9, kit.mix(c.idle, c['accent-warm'], .8 * ease(t, 2.3, 2.45) * (1 - ease(t, 2.7, 3))));

          /* what travels: text and location go out, then the question to Gemini and the draft back */
          var hop = t < 2 ? [out, sent] : t < 2.55 ? [ask, ease(t, 2.02, 2.4)] : t < 3.02 ? [ask, 1 - ease(t, 2.6, 3)] : [out, 1 - back];
          var q = kit.along(hop[0], hop[1]), on = (t > 1.08 && t < 1.8) || (t > 2.02 && t < 3) || (t > 3.05 && t < 3.62);
          box(q[0], q[1], q[2], on ? .2 : 0, .2, .2, c['accent-warm']);
          while(n < 40) box(0, -9, 0, 0, 0, 0, c.idle);
          body.done();

          circle.material.color.copy(kit.mix(c['line-strong'], c['accent-warm'], .35 + .65 * ease(t, 1.02, 1.2)));
          wires.color(0, kit.mix(c['line-strong'], c['accent-warm'], sent * .85)); wires.color(1, kit.mix(c['line-strong'], c['accent-warm'], ease(t, 2.02, 2.4) * .85));
          wires.done();
        }
      };
    }
  };
})();
