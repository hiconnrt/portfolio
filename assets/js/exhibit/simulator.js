/* The Cyber Compromise Simulator as a 3D object: one real run.

   Recorded from the simulator's own code with a segmented network, 40 computers,
   6 connections each, 25% patched, a 70% chance of a hit (10% if patched) and
   seed 42. Taller blocks were hit earlier. */
(function(){
  'use strict';
  var JU = window.JU;
  JU.exhibits = JU.exhibits || {};

  /* per computer: x, z, patched (1 or 0), step it was hit, computer it was hit from (-1: the first).
     Departments take turns: computer 0 is HR, 1 Finance, 2 IT, 3 Engineering, 4 HR and so on. */
  var COMPUTERS = [
    -245,-226,0,2,34,241,-264,1,6,26,-132,260,0,1,22,160,279,1,6,19,-115,-241,0,4,20,175,-42,0,5,26,-178,104,0,1,22,204,261,0,6,5,-216,-270,0,2,30,264,
    -178,0,6,19,-152,138,0,1,22,145,152,1,8,35,-176,-139,0,3,0,223,-62,1,8,5,-216,167,0,1,22,236,291,1,5,19,-299,-157,0,4,32,138,-96,0,7,5,-127,180,0,2,6,
    78,139,0,4,8,-170,-65,0,3,8,193,-106,0,6,5,-184,44,0,0,-1,109,178,0,5,19,-195,-100,0,3,0,258,-134,0,7,1,-222,72,1,4,30,218,155,0,5,19,-95,-204,1,6,24,
    225,-194,1,7,9,-155,213,0,1,22,118,245,1,4,20,-278,-263,0,3,8,294,-111,0,6,5,-108,141,0,1,22,162,114,0,6,15,-301,-199,1,5,20,279,-71,0,8,25,-302,123,
    0,2,2,84,216,0,5,31];
  /* pairs of connected computers */
  var LINKS = [
    0,24,24,16,16,36,36,28,28,4,4,32,32,8,8,20,20,12,12,0,32,16,4,24,12,28,36,0,4,36,24,8,16,4,24,12,32,12,28,24,32,36,0,28,28,8,8,12,0,8,36,20,4,20,29,1,
    1,25,25,21,21,5,5,17,17,37,37,33,33,13,13,9,9,29,17,25,25,9,5,25,13,5,13,1,21,9,17,13,29,37,33,17,5,33,21,33,33,9,13,21,1,5,33,25,25,13,37,25,18,34,
    34,38,38,26,26,22,22,2,2,10,10,6,6,30,30,14,14,18,18,22,6,22,10,22,18,6,2,6,38,2,34,2,14,10,30,22,30,26,34,22,10,26,10,34,34,14,18,30,14,22,34,26,3,
    19,19,15,15,31,31,39,39,23,23,11,11,7,7,27,27,35,35,3,7,35,19,35,27,19,31,23,3,7,15,35,11,31,11,35,27,39,3,27,11,19,19,23,7,31,3,15,15,11,31,19,35,31,
    5,7,30,8,24,22,20,31,20,11,28,29,17,7,34,0,8,19,26,5,11,21,19,9,33,12,1,26];

  var STEPS = 8, BLOCK = .17, pcs = [], links = [], says = [], i;
  for(i = 0; i < COMPUTERS.length; i += 5)
    pcs.push({x:COMPUTERS[i] / 100, z:COMPUTERS[i + 1] / 100, patched:COMPUTERS[i + 2] === 1, hit:COMPUTERS[i + 3], from:COMPUTERS[i + 4], dept:(i / 5) % 4});
  for(i = 0; i < LINKS.length; i += 2) links.push([LINKS[i], LINKS[i + 1]]);
  for(i = 0; i <= STEPS; i++)
    says.push('Step ' + i + ' of ' + STEPS + ' · ' + pcs.filter(function(p){ return p.hit <= i; }).length + ' of ' + pcs.length + ' computers hit');

  JU.exhibits.simulator = {
    says: says, rest: 4, speed: 2,
    alt: 'A network of 40 computers in four departments, drawn as blocks in 3D. 20 are hit, and the ones hit earliest are the tallest.',
    key: [['warm', 'Hit'], ['accent', 'Patched'], ['idle', 'Not hit']],
    /* name, its place on the still picture in percent, and which corner of it sits there */
    tags: [['HR', 53.1, 23.2, '0%', '-100%'], ['Finance', 75.2, 62.5, '0%', '0%'], ['IT', 17.1, 63.2, '-100%', '0%'], ['Engineering', 45, 85, '-100%', '0%']],

    build: function(kit){
      var plates = kit.plates([[-1.75, -1.75, 3, 3], [1.75, -1.75, 3, 3], [-1.75, 1.75, 3, 3], [1.75, 1.75, 3, 3]]);     /* HR, Finance, IT, Engineering */
      var c = null, clamp = kit.clamp, blocks = kit.boxes(pcs.length), tiles = kit.boxes(pcs.length), hits = kit.boxes(pcs.length);

      /* flat inside a department, an arc between departments */
      var ways = {}, paths = links.map(function(l){
        var a = pcs[l[0]], b = pcs[l[1]], cross = a.dept !== b.dept;
        var p = kit.arc([a.x, .012, a.z], [b.x, .012, b.z], cross ? .35 + .16 * Math.hypot(a.x - b.x, a.z - b.z) : 0, cross ? 14 : 1);
        ways[l[0] + '-' + l[1]] = p; ways[l[1] + '-' + l[0]] = p.slice().reverse();
        return p;
      });
      var wires = kit.wires(paths);

      return {
        labels: [[-1.75, 0, -3.3], [3.08, 0, -.05], [-1.75, 0, 3.35], [1.75, 0, 3.35]],
        view: {dist:15.3, pitch:.6, height:-.2},
        yaw: function(t){ return .6 + (t / STEPS - .5) * .5; },
        paint: function(colors){
          c = colors; plates.paint(c);
          pcs.forEach(function(p, n){ tiles.set(n, p.x, .025, p.z, .28, .05, .28, p.patched ? c.accent : c['line-strong']); });
          tiles.done();
        },
        update: function(t){
          pcs.forEach(function(p, n){
            var arrive = clamp((t - p.hit) * 5 + 1), h = BLOCK + arrive * .12 + Math.max(0, t - p.hit) * .15;
            blocks.set(n, p.x, h / 2, p.z, BLOCK, h, BLOCK, kit.mix(p.patched ? c.accent : c.idle, c['accent-warm'], arrive));
            /* a hit leaves its source early in the step and lands just before it ends */
            var go = clamp((t - p.hit + .85) / .7), on = p.from >= 0 && go > 0 && go < 1, q = on ? kit.along(ways[p.from + '-' + n], go) : [0, -9, 0];
            hits.set(n, q[0], q[1] + .05, q[2], on ? .1 : 0, .1, .1, c['accent-warm']);
          });
          links.forEach(function(l, n){
            var a = pcs[l[0]], b = pcs[l[1]], used = a.from === l[1] ? a.hit : b.from === l[0] ? b.hit : 99;     /* the step this link let a hit through */
            wires.color(n, kit.mix(a.dept !== b.dept ? c['line-strong'] : c.line, c['accent-warm'], clamp((t - used) * 5 + 1) * .85));
          });
          blocks.done(); hits.done(); wires.done();
        }
      };
    }
  };
})();
