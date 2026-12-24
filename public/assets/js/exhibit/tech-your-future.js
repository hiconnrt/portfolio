/* Tech Your Future as a 3D object: the order the chatbot always follows.

   Ask, then a quiz with five kinds of work, and only then careers: three to five
   that match, plus one or two backups. The answers and ratings are an example,
   because the real ones depend on what a student says. */
(function(){
  'use strict';
  var JU = window.JU;
  JU.exhibits = JU.exhibits || {};

  JU.exhibits['tech-your-future'] = {
    says: ['Say hello, ask what you like', 'Then a short quiz', 'Only now, careers that match', 'Last, a rating for each one'].map(function(s, i){ return 'Step ' + (i + 1) + ' of 4 · ' + s; }),
    rest: 3, speed: .7, early: true,
    alt: 'A path that starts with chat bubbles, passes a quiz with five posts, two of them lit, and splits into four career blocks of different heights and one small backup.',
    key: [['warm', 'Answers'], ['accent', 'Careers']],
    tags: [['Ask', 13.6, 51.2, '-50%', '0%'], ['Quiz', 34.1, 66.5, '-50%', '0%'], ['Careers', 58.3, 83.2, '-100%', '0%']],

    build: function(kit){
      var plates = kit.plates([[-3.7, 0, 2.3, 2.6], [-.5, 0, 1.6, 3.6], [3.3, 0, 2, 5.4]]);
      var c = null, ease = kit.ease, body = kit.boxes(50), QUIZ = [-1.36, -.68, 0, .68, 1.36], PICK = [1, 3];
      /* z, height of its rating (high, medium, low), and the answer it comes from */
      var CAREERS = [[-2.05, 1.9, 1], [-1.03, 1.15, 1], [0, 1.9, 3], [1.03, .55, 3], [2.05, .35, 3]];
      var start = [-3.1, .45, 0], paths = PICK.map(function(p){ return kit.arc(start, [-.5, .95, QUIZ[p]], .7, 22); });
      CAREERS.forEach(function(k){ paths.push(kit.arc([-.5, .95, QUIZ[k[2]]], [3.3, .25, k[0]], .95, 26)); });
      var wires = kit.wires(paths);

      return {
        labels: [[-3.9, 0, 1.55], [-.7, 0, 2.05], [2.2, 0, 2.4]],
        view: {dist:14.8, pitch:.5, height:.4},
        yaw: function(t){ return .3 + t * .07; },
        paint: function(colors){ c = colors; plates.paint(c); },
        update: function(t){
          var n = 0, k;
          function box(x, y, z, w, h, d, color){ body.set(n++, x, y, z, w, h, d, color); }
          /* a chat bubble: block, little tail, two or three lines of text */
          function bubble(x, y, z, grow, color, side, rows){
            box(x, y, z, 1.5 * grow, .62 * grow, .3 * grow, color);
            box(x + side * .5 * grow, y - .38 * grow, z, .2 * grow, .16 * grow, .2 * grow, color);
            for(var r = 0; r < 3; r++){ var len = (rows[r] || 0) * grow; box(x - .58 * grow + len / 2, y + (.17 - r * .17) * grow, z + .16 * grow, len, .07 * grow, .02, c.bg); }
          }
          bubble(-3.95, 1.75, -.35, 1, c.idle, -1, [1.1, .9, .5]);                                       /* the chatbot asks */
          bubble(-3.4, .82, .5, ease(t, .08, .3), c['accent-warm'], 1, [.95, .6]);                       /* the student answers */

          /* quiz: building, solving problems, designing, coding, working with people */
          for(k = 0; k < 5; k++){
            var up = ease(t, .4 + k * .05, .6 + k * .05), lit = PICK.indexOf(k) < 0 ? 0 : ease(t, .78, .95), h = .5 + .35 * lit;
            box(-.5, .02, QUIZ[k], .5, .04, .5, c['line-strong']);
            box(-.5, h * up / 2 + .04, QUIZ[k], .34, h * up, .34, kit.mix(c.idle, c['accent-warm'], lit));
          }

          /* careers appear, then take the height of their rating. The last one is a backup */
          CAREERS.forEach(function(p, i){
            var here = ease(t, 1.5 + i * .06, 1.75 + i * .06), high = .35 + (p[1] - .35) * ease(t, 2.2 + i * .07, 2.65 + i * .07), wide = i < 4 ? .62 : .42;
            if(i === 4) here = ease(t, 2.6, 2.85);
            box(3.3, .02, p[0], i < 4 ? .84 : .6, .04, i < 4 ? .84 : .6, c['line-strong']);
            box(3.3, high * here / 2 + .04, p[0], here ? wide : 0, high * here, wide, i < 4 ? c.accent : kit.mix(c.idle, c.accent, .35));
          });

          paths.forEach(function(p, i){
            var from = i < 2 ? .72 : i === 6 ? 2.3 : 1.05, go = ease(t, from, from + .5), q = kit.along(p, go), on = go > 0 && go < 1;
            box(q[0], q[1], q[2], on ? .15 : 0, .15, .15, i < 2 ? c['accent-warm'] : c.accent);
            wires.color(i, kit.mix(c.line, i < 2 ? c['accent-warm'] : c.accent, .8 * go));
          });
          while(n < 50) box(0, -9, 0, 0, 0, 0, c.idle);
          body.done(); wires.done();
        }
      };
    }
  };
})();
