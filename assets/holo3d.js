/* "Where it fits": a 3D line drawing of a 1:10 scale crawler, drawn on a canvas.
   It turns slowly, then moves in close to the part this product belongs to, holds,
   and pulls back again. No external libraries.
   Each .holo element carries data-fit="rims hubs" (zones to light up) and data-label. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;

  /* ---------- geometry helpers: every shape becomes a list of 3D line segments ---------- */
  function Model() { this.parts = {}; }
  Model.prototype.seg = function (k, a, b) { (this.parts[k] = this.parts[k] || []).push([a[0], a[1], a[2], b[0], b[1], b[2]]); };
  Model.prototype.poly = function (k, pts, closed) { for (var i = 0; i < pts.length - 1; i++) this.seg(k, pts[i], pts[i + 1]); if (closed) this.seg(k, pts[pts.length - 1], pts[0]); };
  // a circle around an axis ('x','y','z') through centre c
  function ring(c, axis, r, n, phase) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = phase + i / n * TAU, u = Math.cos(a) * r, v = Math.sin(a) * r;
      pts.push(axis === 'x' ? [c[0], c[1] + u, c[2] + v] : axis === 'y' ? [c[0] + u, c[1], c[2] + v] : [c[0] + u, c[1] + v, c[2]]);
    }
    return pts;
  }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  Model.prototype.box = function (k, c, w, h, d) {
    var x = w / 2, y = h / 2, z = d / 2, v = [];
    for (var i = 0; i < 8; i++) v.push([c[0] + (i & 1 ? x : -x), c[1] + (i & 2 ? y : -y), c[2] + (i & 4 ? z : -z)]);
    var e = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (var j = 0; j < 12; j++) this.seg(k, v[e[j][0]], v[e[j][1]]);
  };
  // cylinder between two points with n sides, drawn as end rings + side lines
  Model.prototype.tube = function (k, a, b, r, n, rings) {
    n = n || 10; rings = rings || 2;
    var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
    d = [d[0] / L, d[1] / L, d[2] / L];
    var t = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    var u = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]], ul = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / ul, u[1] / ul, u[2] / ul];
    var w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    var R = [];
    for (var s = 0; s < rings; s++) {
      var c = lerp(a, b, rings === 1 ? 0 : s / (rings - 1)), pts = [];
      for (var i = 0; i < n; i++) { var an = i / n * TAU, cs = Math.cos(an) * r, sn = Math.sin(an) * r; pts.push([c[0] + u[0] * cs + w[0] * sn, c[1] + u[1] * cs + w[1] * sn, c[2] + u[2] * cs + w[2] * sn]); }
      this.poly(k, pts, true); R.push(pts);
    }
    for (var q = 0; q < n; q += Math.max(1, Math.floor(n / 6))) this.seg(k, R[0][q], R[R.length - 1][q]);
  };
  Model.prototype.spring = function (k, a, b, r, turns) {
    var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
    d = [d[0] / L, d[1] / L, d[2] / L];
    var u = [0, 0, 1], w = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], pts = [];
    for (var i = 0; i <= turns * 14; i++) { var t = i / (turns * 14), an = t * turns * TAU, p = lerp(a, b, t); pts.push([p[0] + (u[0] * Math.cos(an) + w[0] * Math.sin(an)) * r, p[1] + (u[1] * Math.cos(an) + w[1] * Math.sin(an)) * r, p[2] + (u[2] * Math.cos(an) + w[2] * Math.sin(an)) * r]); }
    this.poly(k, pts, false);
  };

  /* ---------- the crawler (units ≈ cm, 1:10 scale; x forward, y up, z sideways) ---------- */
  // a toothed gear: outline with trapezoid teeth on both faces, tips joined across the face width
  function gear(m, k, c, ro, rr, n, w) {
    [0, w].forEach(function (dz) {
      var pts = [];
      for (var t = 0; t < n; t++) {
        var a = t / n * TAU, st = TAU / n;
        pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, c[2] + dz]);
        pts.push([c[0] + Math.cos(a + st * 0.2) * ro, c[1] + Math.sin(a + st * 0.2) * ro, c[2] + dz]);
        pts.push([c[0] + Math.cos(a + st * 0.5) * ro, c[1] + Math.sin(a + st * 0.5) * ro, c[2] + dz]);
        pts.push([c[0] + Math.cos(a + st * 0.7) * rr, c[1] + Math.sin(a + st * 0.7) * rr, c[2] + dz]);
      }
      m.poly(k, pts, true);
    });
    for (var t2 = 0; t2 < n; t2++) { var a2 = (t2 + 0.35) / n * TAU; m.seg(k, [c[0] + Math.cos(a2) * ro, c[1] + Math.sin(a2) * ro, c[2]], [c[0] + Math.cos(a2) * ro, c[1] + Math.sin(a2) * ro, c[2] + w]); }
  }
  function buildCrawler() {
    var m = new Model(), R = 5.6, W = 4.6, WB = 15.6, TR = 11.2, AH = R;
    var wheels = [[WB, AH, TR], [WB, AH, -TR], [-WB, AH, TR], [-WB, AH, -TR]];
    wheels.forEach(function (c) {
      var s = c[2] > 0 ? 1 : -1, o = [c[0], c[1], c[2] + s * W / 2], i = [c[0], c[1], c[2] - s * W / 2];
      // tyre: sidewalls, shoulders and staggered tread lugs
      m.poly('tyres', ring(o, 'z', R, 40, 0), true); m.poly('tyres', ring(i, 'z', R, 40, 0), true);
      m.poly('tyres', ring(add(o, [0, 0, -s * 0.5]), 'z', R + 0.3, 40, 0), true); m.poly('tyres', ring(add(i, [0, 0, s * 0.5]), 'z', R + 0.3, 40, 0), true);
      m.poly('tyres', ring(add(o, [0, 0, s * 0.05]), 'z', R - 0.9, 40, 0), true);
      for (var t = 0; t < 24; t++) {
        var a = t / 24 * TAU, a2 = a + 0.1, rr = R + 0.3, z1 = o[2] - s * 0.5, z2 = c[2] + (t % 2 ? 0.7 : -0.7) * s, z3 = i[2] + s * 0.5;
        m.seg('tyres', [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, z1], [c[0] + Math.cos(a2) * rr, c[1] + Math.sin(a2) * rr, z2]);
        m.seg('tyres', [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, z3], [c[0] + Math.cos(a2) * rr, c[1] + Math.sin(a2) * rr, z2]);
        m.seg('tyres', [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, o[2]], [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, z1]);
      }
      // rim: outer and inner lips, beadlock ring with 16 bolts, 6 split spokes
      var ro = add(o, [0, 0, -s * 0.3]), ri = add(i, [0, 0, s * 0.3]);
      m.poly('rims', ring(ro, 'z', 3.75, 32, 0), true); m.poly('rims', ring(ri, 'z', 3.75, 32, 0), true);
      m.poly('rims', ring(ro, 'z', 3.15, 32, 0), true); m.poly('rims', ring(add(ro, [0, 0, -s * 0.6]), 'z', 3.15, 32, 0), true);
      for (var bl = 0; bl < 16; bl++) m.poly('rims', ring([c[0] + Math.cos(bl / 16 * TAU) * 3.45, c[1] + Math.sin(bl / 16 * TAU) * 3.45, ro[2] + s * 0.02], 'z', 0.11, 5, 0), true);
      for (var sp = 0; sp < 6; sp++) {
        var an = sp / 6 * TAU;
        [-0.12, 0.12].forEach(function (d) { m.seg('rims', [c[0] + Math.cos(an + d) * 1.25, c[1] + Math.sin(an + d) * 1.25, ro[2] - s * 0.2], [c[0] + Math.cos(an + d * 0.6 + 0.22) * 3.15, c[1] + Math.sin(an + d * 0.6 + 0.22) * 3.15, ro[2]]); });
      }
      // brass wheel weight sitting inside the rim
      m.poly('weights', ring(add(ri, [0, 0, -s * 0.9]), 'z', 2.7, 24, 0), true); m.poly('weights', ring(add(ri, [0, 0, -s * 0.9]), 'z', 1.7, 24, 0), true);
      m.poly('weights', ring(add(ri, [0, 0, -s * 1.9]), 'z', 2.7, 24, 0), true);
      for (var wq = 0; wq < 8; wq++) { var wa = wq / 8 * TAU; m.seg('weights', [c[0] + Math.cos(wa) * 2.7, c[1] + Math.sin(wa) * 2.7, ri[2] - s * 0.9], [c[0] + Math.cos(wa) * 2.7, c[1] + Math.sin(wa) * 2.7, ri[2] - s * 1.9]); }
      // hub: 12 mm hex, drive pin, wheel nut
      var hx = ring(ro, 'z', 1.0, 6, 0), hx2 = ring(add(ro, [0, 0, -s * 0.9]), 'z', 1.0, 6, 0);
      m.poly('hubs', hx, true); m.poly('hubs', hx2, true); for (var h = 0; h < 6; h++) m.seg('hubs', hx[h], hx2[h]);
      m.poly('hubs', ring(add(ro, [0, 0, s * 0.25]), 'z', 0.55, 6, 0.5), true); m.poly('hubs', ring(add(ro, [0, 0, s * 0.6]), 'z', 0.55, 6, 0.5), true);
      m.seg('hubs', add(ro, [0, 0.9, -s * 0.5]), add(ro, [0, -0.9, -s * 0.5]));
      // bearings: outer race, inner race and balls
      var bc = add(ri, [0, 0, -s * 0.2]);
      m.poly('bearings', ring(bc, 'z', 0.95, 18, 0), true); m.poly('bearings', ring(bc, 'z', 0.45, 14, 0), true);
      for (var bb = 0; bb < 7; bb++) m.poly('bearings', ring([c[0] + Math.cos(bb / 7 * TAU) * 0.7, c[1] + Math.sin(bb / 7 * TAU) * 0.7, bc[2]], 'z', 0.16, 6, 0), true);
    });
    // axles: pumpkin (diff) with cover bolts, tubes, knuckles / C-hubs at the front, lockouts at the rear
    [WB, -WB].forEach(function (x) {
      var front = x > 0, pz = 1.6;
      // pumpkin: a squashed sphere around the diff, made of rings in two directions
      for (var pr = -4; pr <= 4; pr += 2) { var pzz = pz + pr * 0.55, rr2 = Math.sqrt(Math.max(0, 1 - Math.pow(pr / 4.6, 2))) * 2.5; m.poly('diff', ring([x, AH, pzz], 'z', rr2, 22, 0), true); }
      for (var pm = 0; pm < 4; pm++) { var mer = []; for (var pq = 0; pq <= 16; pq++) { var th = -Math.PI / 2 + pq / 16 * Math.PI; mer.push([x + Math.cos(pm / 4 * Math.PI) * Math.cos(th) * 2.5, AH + Math.sin(pm / 4 * Math.PI) * Math.cos(th) * 2.5, pz + Math.sin(th) * 2.5]); } m.poly('diff', mer, false); }
      m.poly('diff', ring([x, AH, pz + 2.1], 'z', 1.5, 16, 0), true); m.poly('diff', ring([x, AH, pz + 2.35], 'z', 1.5, 16, 0), true);
      // ring gear and spider gears seen through the housing
      m.poly('diff', ring([x, AH, pz + 0.9], 'z', 1.7, 30, 0), true);
      for (var rg = 0; rg < 30; rg++) { var rga = rg / 30 * TAU; m.seg('diff', [x + Math.cos(rga) * 1.7, AH + Math.sin(rga) * 1.7, pz + 0.9], [x + Math.cos(rga) * 1.45, AH + Math.sin(rga) * 1.45, pz + 1.3]); }
      for (var db = 0; db < 6; db++) m.poly('diff', ring([x + Math.cos(db / 6 * TAU) * 1.15, AH + Math.sin(db / 6 * TAU) * 1.15, pz + 2.15], 'z', 0.12, 5, 0), true);
      m.tube('axles', [x, AH, pz - 2.3], [x, AH, -TR + W / 2 + 1.2], 0.75, 10, 3);
      m.tube('axles', [x, AH, pz + 2.3], [x, AH, TR - W / 2 - 1.2], 0.75, 10, 3);
      [1, -1].forEach(function (s) {
        var kz = s * (TR - W / 2 - 1.0);
        if (front) {
          m.box('knuckles', [x, AH, kz], 1.6, 3.4, 1.4); m.tube('knuckles', [x, AH + 1.7, kz], [x - 1.6, AH + 2.0, kz], 0.25, 6, 2);
          m.poly('knuckles', ring([x, AH, kz + s * 0.71], 'z', 0.75, 14, 0), true);                                   // spindle boss
          [1.9, -1.9].forEach(function (dy) { m.tube('knuckles', [x, AH + dy, kz - s * 1.1], [x, AH + dy * 1.05, kz], 0.28, 6, 2); m.poly('knuckles', ring([x, AH + dy * 1.12, kz - s * 0.55], 'y', 0.3, 8, 0), true); });
          m.poly('knuckles', ring([x - 1.6, AH + 2.0, kz], 'y', 0.35, 8, 0), true);
          m.box('knuckles', [x, AH, kz - s * 1.1], 2.2, 4.4, 0.5);                                   // C-hub
          m.poly('bearings', ring([x, AH, kz - s * 0.2], 'z', 0.7, 14, 0), true);
        } else m.tube('axles', [x, AH, kz - s * 0.4], [x, AH, kz + s * 0.4], 1.0, 10, 2);
        // link mounts on the axle
        m.box('axles', [x - (front ? 0.9 : -0.9), AH - 1.4, s * 3.8], 0.8, 1.2, 0.8);
      });
      // links: two lower, one triangulated upper, with rod ends
      var cx = front ? 4 : -4;
      [1, -1].forEach(function (s) {
        var a1 = [x - (front ? 0.9 : -0.9), AH - 1.3, s * 3.8], b1 = [cx, AH + 0.2, s * 3.4];
        m.tube('links', a1, b1, 0.32, 6, 2); m.poly('links', ring(a1, 'z', 0.45, 8, 0), true); m.poly('links', ring(b1, 'z', 0.45, 8, 0), true);
      });
      var up = [x - (front ? 0.5 : -0.5), AH + 2.2, 1.0];
      m.tube('links', up, [cx, AH + 3.4, 2.6], 0.3, 6, 2); m.tube('links', up, [cx, AH + 3.4, -2.6], 0.3, 6, 2);
      // shocks: body with top cap, threaded collar, shaft, spring, piggyback reservoir; plus the shock tower
      [1, -1].forEach(function (s) {
        var lo = [x - (front ? 0.8 : -0.8), AH + 0.6, s * 5.8], top = [x - (front ? 3.4 : -3.4), AH + 8.2, s * 5.0], mid = lerp(lo, top, 0.45);
        m.tube('shocks', mid, top, 0.72, 12, 4); m.tube('shocks', lerp(mid, top, 0.92), top, 0.88, 12, 2);
        m.tube('shocks', lerp(mid, top, 0.05), lerp(mid, top, 0.14), 0.95, 12, 2);
        m.tube('shocks', lo, mid, 0.22, 6, 2); m.poly('shocks', ring(lo, 'z', 0.4, 8, 0), true);
        m.spring('shocks', lerp(lo, top, 0.2), lerp(lo, top, 0.86), 1.1, 8);
        m.tube('shocks', add(lerp(mid, top, 0.4), [front ? 1.1 : -1.1, 0, 0]), add(top, [front ? 1.1 : -1.1, -0.6, 0]), 0.42, 8, 2);
        // shock tower plate with three mounting holes
        var tw = add(top, [0, 0.4, s * 0.9]);
        m.poly('towers', [add(tw, [-1.6, -3.2, 0]), add(tw, [1.6, -3.2, 0]), add(tw, [1.2, 1.0, 0]), add(tw, [-1.2, 1.0, 0])], true);
        m.poly('towers', [add(tw, [-1.6, -3.2, s * 0.35]), add(tw, [1.6, -3.2, s * 0.35]), add(tw, [1.2, 1.0, s * 0.35]), add(tw, [-1.2, 1.0, s * 0.35])], true);
        [-1.6, -0.6, 0.4].forEach(function (yy) { m.poly('towers', ring(add(tw, [0, yy, 0]), 'z', 0.2, 8, 0), true); });
      });
    });
    // chassis ladder rails with lightening holes, crossmembers, skid with bolts
    [3.2, -3.2].forEach(function (z) {
      m.poly('chassis', [[-21, 9.6, z], [21, 9.6, z], [21, 11.8, z], [-21, 11.8, z]], true); m.seg('chassis', [-21, 10.7, z], [21, 10.7, z]);
      for (var hx3 = -17; hx3 <= 17; hx3 += 4.25) m.poly('chassis', ring([hx3, 10.7, z], 'z', 0.42, 10, 0), true);
    });
    [-19, -10, 0, 10, 19].forEach(function (x) { m.seg('chassis', [x, 9.6, 3.2], [x, 9.6, -3.2]); m.seg('chassis', [x, 11.8, 3.2], [x, 11.8, -3.2]); });
    m.box('skid', [0, 7.0, 0], 9, 1.0, 6.2);
    m.poly('skid', [[-4.5, 6.5, 3.1], [-6, 7.6, 2.6], [-6, 7.6, -2.6], [-4.5, 6.5, -3.1]], false); m.poly('skid', [[4.5, 6.5, 3.1], [6, 7.6, 2.6], [6, 7.6, -2.6], [4.5, 6.5, -3.1]], false);
    [[-3, 2], [3, 2], [-3, -2], [3, -2]].forEach(function (b) { m.poly('skid', ring([b[0], 6.48, b[1]], 'y', 0.22, 6, 0), true); });
    // front skid plate under the nose of the chassis, with lightening holes
    var fs = [[19.2, 9.4, 3.4], [23.6, 8.3, 3.0], [23.6, 8.3, -3.0], [19.2, 9.4, -3.4]];
    m.poly('skid', fs, true); m.poly('skid', fs.map(function (q) { return [q[0], q[1] - 0.35, q[2]]; }), true);
    fs.forEach(function (q) { m.seg('skid', q, [q[0], q[1] - 0.35, q[2]]); });
    [[20.4, 2], [20.4, 0], [20.4, -2], [22.3, 1], [22.3, -1]].forEach(function (h) { m.poly('skid', ring([h[0], 9.1 - (h[0] - 19.2) * 0.25, h[1]], 'y', 0.38, 10, 0), true); });
    // diff guards: curved plates hugging the bottom of each axle pumpkin
    [WB, -WB].forEach(function (x) {
      [-1.9, 1.9].forEach(function (dx) { var arc = []; for (var a = 0; a <= 12; a++) { var an = Math.PI * 1.15 + a / 12 * Math.PI * 0.7; arc.push([x + dx, AH + Math.sin(an) * 2.85, 1.6 + Math.cos(an) * 2.85]); } m.poly('skid', arc, false); });
      for (var a = 0; a <= 12; a += 2) { var an = Math.PI * 1.15 + a / 12 * Math.PI * 0.7; m.seg('skid', [x - 1.9, AH + Math.sin(an) * 2.85, 1.6 + Math.cos(an) * 2.85], [x + 1.9, AH + Math.sin(an) * 2.85, 1.6 + Math.cos(an) * 2.85]); }
      [-1.2, 1.2].forEach(function (dx) { m.poly('skid', ring([x + dx, AH - 2.85, 1.6], 'y', 0.2, 6, 0), true); });
    });
    // body posts
    [[18.5, 2.2], [18.5, -2.2], [-18.5, 2.2], [-18.5, -2.2]].forEach(function (p) { m.tube('posts', [p[0], 11.8, p[1]], [p[0], 16.8, p[1]], 0.3, 8, 3); m.poly('posts', ring([p[0], 16.9, p[1]], 'y', 0.5, 8, 0), true); });
    // transmission case with bolts, spur gear (teeth + slipper), pinion gear, motor with can vents and endbell, cooling fan
    m.box('transmission', [0, 9.6, 0], 5.2, 4.4, 4.0);
    [[-2, 7.8], [2, 7.8], [-2, 11.4], [2, 11.4]].forEach(function (b) { m.poly('transmission', ring([b[0], b[1], 2.02], 'z', 0.18, 6, 0), true); });
    var SP = [-0.8, 10.6, 2.6];
    gear(m, 'spur', SP, 2.25, 1.98, 40, 0.35);
    m.poly('spur', ring(add(SP, [0, 0, 0.18]), 'z', 1.55, 32, 0), true);
    for (var g = 0; g < 6; g++) { var ga = g / 6 * TAU; m.poly('spur', ring([SP[0] + Math.cos(ga) * 1.15, SP[1] + Math.sin(ga) * 1.15, SP[2] + 0.36], 'z', 0.22, 8, 0), true); }
    m.poly('spur', ring(add(SP, [0, 0, 0.6]), 'z', 0.9, 12, 0), true); m.poly('spur', ring(add(SP, [0, 0, 0.6]), 'z', 0.35, 6, 0), true);
    var PN = [1.9, 12.25, 2.6];
    gear(m, 'pinion', PN, 0.74, 0.54, 13, 0.6);
    m.poly('pinion', ring(add(PN, [0, 0, 0.6]), 'z', 0.36, 12, 0), true); m.tube('pinion', add(PN, [0, 0, 0.6]), add(PN, [0, 0, 1.0]), 0.36, 12, 2);
    m.seg('pinion', add(PN, [0, 0.36, 0.8]), add(PN, [0, 0.6, 0.8]));
    m.poly('pinion', ring(add(PN, [0, 0, 0.5]), 'z', 0.18, 6, 0), true);
    m.tube('motor', [1.9, 12.25, -2.2], [1.9, 12.25, -8.2], 1.8, 18, 5);
    m.tube('motor', [1.9, 12.25, -8.2], [1.9, 12.25, -9.0], 1.5, 14, 2);
    for (var f = 0; f < 6; f++) { var fa = f / 6 * TAU + 0.3; m.seg('motor', [1.9 + Math.cos(fa) * 1.8, 12.25 + Math.sin(fa) * 1.8, -3.0], [1.9 + Math.cos(fa) * 1.8, 12.25 + Math.sin(fa) * 1.8, -4.2]); }
    m.seg('motor', [1.9, 12.25, -9.0], [3.2, 12.6, -9.6]); m.seg('motor', [1.9, 12.25, -9.0], [3.2, 11.9, -9.6]);
    m.box('fan', [1.9, 14.65, -5.2], 3.4, 0.9, 3.4); m.poly('fan', ring([1.9, 15.12, -5.2], 'y', 1.4, 20, 0), true);
    for (var fb = 0; fb < 7; fb++) { var fba = fb / 7 * TAU; m.seg('fan', [1.9 + Math.cos(fba) * 0.35, 15.12, -5.2 + Math.sin(fba) * 0.35], [1.9 + Math.cos(fba + 0.6) * 1.3, 15.12, -5.2 + Math.sin(fba + 0.6) * 1.3]); }
    // driveshafts: tube, yokes, cross joints
    [[2.6, 8.4, 0, WB - 2.3, AH, 1.6], [-2.6, 8.4, 0, -WB + 2.3, AH, 1.6]].forEach(function (d) {
      var A = [d[0], d[1], d[2]], B = [d[3], d[4], d[5]];
      m.tube('driveshafts', lerp(A, B, 0.12), lerp(A, B, 0.88), 0.42, 8, 3); m.tube('driveshafts', lerp(A, B, 0.3), lerp(A, B, 0.7), 0.55, 8, 2);
      [A, B].forEach(function (p) { m.box('driveshafts', p, 0.9, 0.9, 0.9); m.seg('driveshafts', add(p, [0, 0.7, 0]), add(p, [0, -0.7, 0])); m.seg('driveshafts', add(p, [0, 0, 0.7]), add(p, [0, 0, -0.7])); });
    });
    // electronics: ESC with fan and wires, receiver with plug pins, antenna tube, sound unit
    m.box('esc', [-7.5, 13.4, -1.8], 3.4, 1.6, 3.0); m.poly('esc', ring([-7.5, 14.25, -1.8], 'y', 1.1, 16, 0), true);
    m.poly('esc', [[-9.2, 13.4, -0.8], [-10.4, 13.2, 0.4], [-10.8, 12.9, 1.6]], false); m.poly('esc', [[-5.8, 13.3, -2.8], [-3.2, 12.8, -4.0], [-0.2, 12.4, -4.2]], false);
    m.box('receiver', [-7.0, 13.2, 2.6], 2.4, 1.2, 1.8); for (var rp = 0; rp < 4; rp++) m.seg('receiver', [-8.2, 13.6, 1.9 + rp * 0.45], [-8.2, 14.2, 1.9 + rp * 0.45]);
    m.tube('antenna', [-7.6, 13.8, 3.2], [-7.6, 21.5, 3.2], 0.16, 6, 3); m.poly('antenna', ring([-7.6, 21.6, 3.2], 'y', 0.25, 8, 0), true);
    m.box('sound', [-16.5, 13.4, 0], 4.2, 1.6, 3.6); m.poly('sound', ring([-16.5, 14.25, 0], 'y', 1.2, 18, 0), true); m.poly('sound', ring([-16.5, 14.25, 0], 'y', 0.5, 12, 0), true);
    // steering servo: case, mounting tabs with screws, label line, output spline; servo horn + saver; steering links
    m.box('servo', [WB - 1.0, AH + 4.2, -2.6], 2.0, 3.8, 4.0);
    m.box('servo', [WB - 1.0, AH + 5.4, -2.6], 2.0, 0.3, 5.6);
    [-5.05, -0.15].forEach(function (z) { m.poly('servo', ring([WB - 1.0, AH + 5.6, z], 'y', 0.22, 6, 0), true); });
    m.seg('servo', [WB - 0.0, AH + 3.0, -4.5], [WB - 0.0, AH + 3.0, -0.7]);
    m.tube('servo', [WB - 1.0, AH + 6.1, -1.6], [WB - 1.0, AH + 6.5, -1.6], 0.42, 10, 2);
    m.poly('servohorn', [[WB - 1.0 - 0.7, AH + 6.55, -1.6], [WB - 1.0 + 0.7, AH + 6.55, -1.6], [WB - 1.0 + 0.4, AH + 6.55, -4.6], [WB - 1.0 - 0.4, AH + 6.55, -4.6]], true);
    m.poly('servohorn', ring([WB - 1.0, AH + 6.55, -1.6], 'y', 0.75, 16, 0), true); m.poly('servohorn', ring([WB - 1.0, AH + 6.55, -4.3], 'y', 0.25, 8, 0), true);
    m.poly('servohorn', ring([WB - 1.0, AH + 6.75, -1.6], 'y', 0.35, 6, 0), true);
    m.tube('steering', [WB - 1.0, AH + 6.4, -4.3], [WB - 1.6, AH + 2.0, -(TR - W / 2 - 1.0)], 0.22, 6, 2);
    m.tube('steering', [WB - 1.6, AH + 2.0, TR - W / 2 - 1.0], [WB - 1.6, AH + 2.0, -(TR - W / 2 - 1.0)], 0.22, 6, 2);
    // battery with strap and lead
    m.box('battery', [-1.5, 13.2, 0], 10.5, 2.2, 3.6); m.box('battery', [-1.5, 13.2, 0], 10.1, 2.4, 3.2);
    m.seg('battery', [-6.75, 13.2, 1.8], [3.75, 13.2, 1.8]); m.poly('battery', [[-5, 14.31, 1.0], [1.5, 14.31, 1.0], [1.5, 14.31, -1.0], [-5, 14.31, -1.0]], true);
    m.poly('battery', [[-3.5, 12.0, 1.95], [-3.5, 14.45, 1.95], [-3.5, 14.45, -1.95], [-3.5, 12.0, -1.95]], false);   // strap
    m.poly('battery', [[-3.0, 12.0, 1.95], [-3.0, 14.45, 1.95], [-3.0, 14.45, -1.95], [-3.0, 12.0, -1.95]], false);
    [0.6, -0.2].forEach(function (z) { m.poly('battery', [[3.75, 13.4, z], [5.0, 13.8, z], [5.8, 13.5, z - 0.5], [6.6, 13.3, z - 0.9]], false); });   // leads
    m.box('battery', [7.0, 13.3, -0.6], 0.8, 0.7, 1.4);                                              // plug
    m.poly('battery', [[3.75, 12.6, -1.2], [4.6, 12.4, -1.6], [5.0, 12.4, -2.4]], false); m.box('battery', [5.0, 12.4, -2.7], 0.4, 0.4, 0.8);
    // body shell: side profile extruded across the width, windows, doors, grille, mirrors, fender flares
    var prof = [[-23, 12.2], [-23, 17.5], [-9, 17.8], [-7.5, 25], [6, 25.2], [10, 19.6], [22.5, 18.4], [24, 15], [24, 12.4]];
    [7.6, -7.6].forEach(function (z) { m.poly('body', prof.map(function (p) { return [p[0], p[1], z]; }), true); });
    prof.forEach(function (p) { m.seg('body', [p[0], p[1], 7.6], [p[0], p[1], -7.6]); });
    [7.65, -7.65].forEach(function (z) {
      m.poly('body', [[-6.4, 18.4, z], [-5.6, 23.8, z], [0, 24, z], [0, 18.6, z]], true); m.poly('body', [[1, 18.6, z], [1, 24, z], [5.4, 24, z], [8.4, 19.4, z]], true);
      m.poly('body', [[0.5, 13.4, z], [0.5, 18.2, z], [9.2, 18.8, z], [9.6, 13.4, z]], true); m.seg('body', [7.4, 16.4, z], [8.4, 16.4, z]);
      m.seg('body', [-23, 15.6, z], [-9.2, 15.8, z]);
    });
    for (var gs = -4; gs <= 4; gs += 1) m.seg('body', [24.02, 13.4, gs], [24.02, 15.4, gs]);
    m.poly('body', [[24.02, 13.2, -4.4], [24.02, 15.6, -4.4], [24.02, 15.6, 4.4], [24.02, 13.2, 4.4]], true);
    m.poly('body', [[10.6, 19.6, -7.4], [6.4, 24.9, -7.4], [6.4, 24.9, 7.4], [10.6, 19.6, 7.4]], true);
    [8.4, -8.4].forEach(function (z) { m.box('body', [9.4, 20.0, z], 1.0, 0.9, 0.9); m.seg('body', [9.6, 19.6, z * 0.92], [9.4, 20.0, z]); });
    [[-15.6, 12.2], [15.6, 12.2]].forEach(function (c) { [7.6, -7.6].forEach(function (z) { var arc = [], arc2 = []; for (var a = 0; a <= 14; a++) { var an = Math.PI * a / 14; arc.push([c[0] + Math.cos(an) * 7.2, c[1] + Math.sin(an) * 2.8, z]); arc2.push([c[0] + Math.cos(an) * 7.9, c[1] + Math.sin(an) * 3.3, z * 1.06]); } m.poly('body', arc, false); m.poly('body', arc2, false); }); });
    // interior: seats, dash, steering wheel, roll bar
    [2.6, -2.6].forEach(function (z) { m.box('interior', [-3.2, 15.6, z], 2.4, 1.0, 3.0); m.poly('interior', [[-4.4, 16.1, z - 1.4], [-5.2, 21.0, z - 1.2], [-5.2, 21.0, z + 1.2], [-4.4, 16.1, z + 1.4]], true); });
    m.box('interior', [6.6, 18.6, 0], 1.2, 1.4, 13.4);
    m.poly('interior', ring([5.2, 19.6, 2.6], 'x', 1.2, 18, 0), true); m.seg('interior', [5.2, 19.6, 2.6], [6.2, 18.9, 2.6]);
    m.poly('interior', [[-6.6, 17.8, 6.6], [-6.2, 23.6, 6.2], [-6.2, 23.6, -6.2], [-6.6, 17.8, -6.6]], false);
    // roof rack with crossbars, light bar on its front edge
    [6.4, -6.4].forEach(function (z) { m.poly('rack', [[-6.4, 25.9, z], [4.4, 26.1, z]], false); m.seg('rack', [-6.4, 25.9, z], [-6.4, 25.1, z]); m.seg('rack', [4.4, 26.1, z], [4.4, 25.2, z]); });
    for (var rx = -5.4; rx <= 3.6; rx += 1.8) m.seg('rack', [rx, 26.0, 6.4], [rx, 26.0, -6.4]);
    m.box('lightbar', [5.4, 26.5, 0], 1.6, 0.9, 11); m.box('lightbar', [5.4, 26.0, 0], 0.4, 0.4, 9);
    for (var l = -4.5; l <= 4.5; l += 1.5) m.poly('lightbar', ring([6.22, 26.5, l], 'x', 0.33, 10, 0), true);
    // headlights, tail lights, bumper spotlights, rock lights under the chassis
    [5.6, -5.6].forEach(function (z) { m.tube('headlights', [23.3, 16.4, z], [24.05, 16.4, z], 1.0, 18, 3); m.poly('headlights', ring([24.15, 16.4, z], 'x', 0.75, 16, 0), true); m.poly('headlights', ring([24.15, 16.4, z], 'x', 0.35, 10, 0), true); for (var hl = 0; hl < 6; hl++) { var ha = hl / 6 * TAU; m.seg('headlights', [24.15, 16.4 + Math.cos(ha) * 0.35, z + Math.sin(ha) * 0.35], [24.15, 16.4 + Math.cos(ha) * 0.75, z + Math.sin(ha) * 0.75]); } });
    [5.8, -5.8].forEach(function (z) { m.poly('taillights', [[-23.05, 14.6, z - 0.8], [-23.05, 16.6, z - 0.8], [-23.05, 16.6, z + 0.8], [-23.05, 14.6, z + 0.8]], true); m.seg('taillights', [-23.05, 15.6, z - 0.8], [-23.05, 15.6, z + 0.8]); });
    [4.2, -4.2].forEach(function (z) { m.tube('spotlights', [25.6, 11.2, z], [26.6, 11.2, z], 0.75, 14, 3); m.poly('spotlights', ring([26.65, 11.2, z], 'x', 0.45, 10, 0), true); m.seg('spotlights', [25.6, 10.4, z], [25.6, 9.9, z]); });
    [[12, 3.6], [12, -3.6], [-12, 3.6], [-12, -3.6]].forEach(function (p) { m.poly('rocklights', ring([p[0], 9.5, p[1]], 'y', 0.55, 12, 0), true); m.poly('rocklights', ring([p[0], 9.45, p[1]], 'y', 0.25, 8, 0), true); });
    // spare tyre standing in the bed, on its mount
    var SPx = -16.2, SPy = 21.8;
    [-14.8, -17.6].forEach(function (xx) { m.poly('spare', ring([xx, SPy, 0], 'x', 4.3, 32, 0), true); });
    m.poly('spare', ring([-14.6, SPy, 0], 'x', 2.6, 24, 0), true); m.poly('spare', ring([-14.6, SPy, 0], 'x', 0.8, 6, 0), true);
    for (var st = 0; st < 16; st++) { var sa = st / 16 * TAU; m.seg('spare', [-14.8, SPy + Math.cos(sa) * 4.3, Math.sin(sa) * 4.3], [-17.6, SPy + Math.cos(sa + 0.15) * 4.3, Math.sin(sa + 0.15) * 4.3]); }
    m.poly('spare', [[SPx, 17.6, -1.6], [SPx, SPy, -1.6], [SPx, SPy, 1.6], [SPx, 17.6, 1.6]], false);
    // bumpers with plates and recovery points; winch with drum, line, fairlead and hook
    m.tube('bumper', [25.5, 9.5, 8], [25.5, 9.5, -8], 0.45, 8, 2); m.tube('bumper', [25.5, 9.5, 8], [22.5, 11.5, 6], 0.4, 6, 2); m.tube('bumper', [25.5, 9.5, -8], [22.5, 11.5, -6], 0.4, 6, 2);
    m.poly('bumper', [[25.5, 8.6, 7], [25.5, 8.6, -7], [23.5, 8.0, -6], [23.5, 8.0, 6]], true);
    [5.2, -5.2].forEach(function (z) { m.poly('bumper', ring([25.9, 8.9, z], 'z', 0.45, 10, 0), true); });
    m.tube('bumper', [-24.5, 10.5, 7], [-24.5, 10.5, -7], 0.45, 8, 2); m.poly('bumper', ring([-24.9, 10.0, 0], 'z', 0.5, 10, 0), true);
    var WX = 25.0, WY = 11.0;
    m.tube('winch', [WX, WY, 1.6], [WX, WY, -1.6], 0.95, 16, 6);                                   // drum with line wound on it
    for (var wl = -1.4; wl <= 1.4; wl += 0.35) m.poly('winch', ring([WX, WY, wl], 'z', 1.05, 16, wl * 2), true);
    [1.7, -1.7].forEach(function (z) { m.poly('winch', ring([WX, WY, z], 'z', 1.45, 20, 0), true); });   // flanges
    m.tube('winch', [WX, WY, -1.8], [WX, WY, -4.2], 1.0, 16, 4); m.poly('winch', ring([WX, WY, -4.3], 'z', 0.7, 12, 0), true);   // motor
    m.box('winch', [WX, WY, 2.6], 2.4, 2.4, 1.6);                                                   // gearbox / clutch
    m.poly('winch', ring([WX, WY, 3.45], 'z', 0.45, 10, 0), true);
    m.box('winch', [WX, WY - 1.6, 0], 2.0, 0.4, 7.4);                                               // base plate
    m.poly('winch', [[26.4, 10.2, -0.9], [26.4, 11.8, -0.9], [26.4, 11.8, 0.9], [26.4, 10.2, 0.9]], true);   // fairlead
    m.seg('winch', [26.45, 10.45, -0.6], [26.45, 10.45, 0.6]); m.seg('winch', [26.45, 11.55, -0.6], [26.45, 11.55, 0.6]);
    m.poly('winch', [[26.4, 10.9, 0], [27.6, 10.2, 0], [28.2, 9.4, 0], [28.2, 8.4, 0]], false);
    m.poly('winch', [[28.2, 8.4, 0], [28.6, 7.9, 0], [28.3, 7.4, 0], [27.8, 7.7, 0]], false);
    // transmitter (shown only for radio parts)
    var TX = [6, 33, 14];
    m.poly('transmitter', [[2, 36.5, 13], [10, 36.5, 13], [10.5, 33.5, 13], [8, 31.2, 13], [3.5, 31.2, 13], [1.5, 33.5, 13]], true);   // head
    m.poly('transmitter', [[2, 36.5, 15], [10, 36.5, 15], [10.5, 33.5, 15], [8, 31.2, 15], [3.5, 31.2, 15], [1.5, 33.5, 15]], true);
    [[2, 36.5], [10, 36.5], [10.5, 33.5], [8, 31.2], [3.5, 31.2], [1.5, 33.5]].forEach(function (q) { m.seg('transmitter', [q[0], q[1], 13], [q[0], q[1], 15]); });
    m.box('transmitter', [6.6, 36.9, 14], 3.2, 0.6, 1.6);                                            // screen
    m.poly('transmitter', [[4.2, 31.2, 13.3], [3.2, 25.5, 13.3], [5.2, 25.0, 13.3], [6.4, 31.2, 13.3]], true);   // handle
    m.poly('transmitter', [[4.2, 31.2, 14.7], [3.2, 25.5, 14.7], [5.2, 25.0, 14.7], [6.4, 31.2, 14.7]], true);
    m.poly('transmitter', [[7.4, 31.0, 14], [8.6, 29.6, 14], [8.2, 28.8, 14], [7.2, 29.8, 14]], true);   // trigger
    m.poly('transmitter', ring([10.6, 34.2, 15.7], 'z', 1.6, 24, 0), true); m.poly('transmitter', ring([10.6, 34.2, 15.7], 'z', 1.2, 24, 0), true);   // steering wheel
    m.seg('transmitter', [10.6, 34.2, 15.0], [10.6, 34.2, 15.7]);
    m.tube('transmitter', [2.6, 36.5, 14], [2.2, 41.5, 14], 0.22, 6, 2);                          // antenna
    return m;
  }

  /* zones a product can light up (several parts can make one zone) */
  var ZONES = { wheels: ['tyres', 'rims', 'hubs'], tyres: ['tyres'], rims: ['rims'], hubs: ['hubs'], weights: ['weights'], bearings: ['bearings'],
    axles: ['axles', 'diff'], diff: ['diff'], knuckles: ['knuckles'], links: ['links'], shocks: ['shocks'], towers: ['towers'],
    chassis: ['chassis'], skid: ['skid'], posts: ['posts'], transmission: ['transmission', 'spur', 'pinion'], gears: ['spur', 'pinion'], spur: ['spur'], pinion: ['pinion'],
    motor: ['motor'], fan: ['fan'], esc: ['esc'], electronics: ['esc', 'receiver', 'sound'], sound: ['sound'], driveshafts: ['driveshafts'],
    drivetrain: ['transmission', 'spur', 'pinion', 'driveshafts', 'axles', 'diff'], receiver: ['receiver'], antenna: ['antenna'],
    radio: ['receiver', 'antenna', 'transmitter'], servo: ['servo', 'servohorn'], servohorn: ['servohorn'], steering: ['steering', 'knuckles', 'servohorn'],
    battery: ['battery'], body: ['body'], interior: ['interior'], rack: ['rack'], spare: ['spare'], bumper: ['bumper'], winch: ['winch'],
    lights: ['lightbar', 'headlights', 'taillights', 'spotlights', 'rocklights'], lightbar: ['lightbar'], headlights: ['headlights'], taillights: ['taillights'],
    spotlights: ['spotlights'], rocklights: ['rocklights'], motoresc: ['motor', 'esc'], all: [] };

  /* ---------- camera + drawing ---------- */
  function project(p, cam, W, H) {
    var x = p[0] - cam.tx, y = p[1] - cam.ty, z = p[2] - cam.tz;
    var ca = Math.cos(cam.az), sa = Math.sin(cam.az), ce = Math.cos(cam.el), se = Math.sin(cam.el);
    var x1 = x * ca - z * sa, z1 = x * sa + z * ca;              // turn around the vertical axis
    var y2 = y * ce + z1 * se, z2 = -y * se + z1 * ce;           // tilt: camera looks down from above
    var depth = cam.dist + z2; if (depth < 1) depth = 1;
    var f = cam.f * H / depth;
    return [W / 2 + x1 * f, H * 0.56 - y2 * f, depth];
  }
  function bounds(segs) {
    var mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    segs.forEach(function (s) { for (var i = 0; i < 6; i++) { var k = i % 3; mn[k] = Math.min(mn[k], s[i]); mx[k] = Math.max(mx[k], s[i]); } });
    return { c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2], size: Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) };
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function angMix(a, b, t) { var d = ((b - a + Math.PI) % TAU + TAU) % TAU - Math.PI; return a + d * t; }

  var MODEL = null;
  function start(el) {
    MODEL = MODEL || buildCrawler();
    var keys = (el.getAttribute('data-fit') || 'all').split(/\s+/), lit = {};
    keys.forEach(function (k) { (ZONES[k] || [k]).forEach(function (p) { lit[p] = 1; }); });
    var showTx = !!lit.transmitter;
    var litSegs = [], allKeys = Object.keys(MODEL.parts);
    allKeys.forEach(function (k) { if (lit[k]) litSegs = litSegs.concat(MODEL.parts[k]); });
    var focus = litSegs.length ? bounds(litSegs) : { c: [0, 12, 0], size: 50 };
    // parts that repeat around the rig (wheels, shocks, links...): zoom on the front one facing us
    if (litSegs.length && focus.size > 14 && !lit.skid) {
      var near = litSegs.filter(function (s) { return (s[0] + s[3]) > 0 && (s[2] + s[5]) > 0; });
      if (near.length > 12 && bounds(near).size < focus.size * 0.8) focus = bounds(near);
    }
    var wide = { tx: 0, ty: 12, tz: 0, dist: 95, f: 1.55, el: 0.36 };
    // look at the part from its own side (outside of the rig)
    var c = focus.c, sideAz = Math.atan2(c[2] || 0.0001, c[0] || 0.0001);
    // stand outside the part, looking in towards the middle of the rig, a little from the front
    var closeAz = (Math.abs(c[0]) + Math.abs(c[2]) < 3) ? -0.75 : Math.atan2(-c[0], -c[2]) + (c[0] >= 0 ? -0.35 : 0.35);
    var close = { tx: c[0], ty: c[1], tz: c[2], dist: Math.max(18, Math.min(62, focus.size * 2.6 + 14)), f: 1.55, el: c[1] > 20 ? 0.55 : 0.28 };
    if (keys[0] === 'all') close = wide;

    var cv = document.createElement('canvas'); cv.className = 'holo-cv'; el.querySelector('.holo-stage').appendChild(cv);
    var ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0;
    function size() { var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); window.addEventListener('resize', size);
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var LOOP = 11000, t0 = performance.now(), visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(el);
    var tag = el.querySelector('.holo-tag');

    function camAt(ms) {
      var t = (ms % LOOP) / LOOP, baseAz = -0.9 + (ms % LOOP) / LOOP * 0.0;
      var spinAz = -2.6 + t / 0.34 * 2.2;       // turn around the rig
      if (t < 0.34) return { cam: { tx: wide.tx, ty: wide.ty, tz: wide.tz, dist: wide.dist, f: wide.f, el: wide.el, az: spinAz }, z: 0 };
      if (t < 0.52) { var k = ease((t - 0.34) / 0.18); return { cam: { tx: mix(wide.tx, close.tx, k), ty: mix(wide.ty, close.ty, k), tz: mix(wide.tz, close.tz, k), dist: mix(wide.dist, close.dist, k), f: wide.f, el: mix(wide.el, close.el, k), az: angMix(-0.4, closeAz, k) }, z: k }; }
      if (t < 0.86) { var h = (t - 0.52) / 0.34; return { cam: { tx: close.tx, ty: close.ty, tz: close.tz, dist: close.dist, f: wide.f, el: close.el, az: closeAz + Math.sin(h * Math.PI) * 0.18 }, z: 1 }; }
      var b = ease((t - 0.86) / 0.14); return { cam: { tx: mix(close.tx, wide.tx, b), ty: mix(close.ty, wide.ty, b), tz: mix(close.tz, wide.tz, b), dist: mix(close.dist, wide.dist, b), f: wide.f, el: mix(close.el, wide.el, b), az: angMix(closeAz, -2.6, b) }, z: 1 - b };
    }

    function draw(now) {
      if (!visible && !reduce) { requestAnimationFrame(draw); return; }
      var st = reduce ? { cam: { tx: close.tx, ty: close.ty, tz: close.tz, dist: close.dist, f: wide.f, el: close.el, az: closeAz }, z: 1 } : camAt(now - t0);
      var cam = st.cam; ctx.clearRect(0, 0, W, H);
      // ground grid
      ctx.lineWidth = 1;
      for (var g = -40; g <= 40; g += 8) {
        var a = project([g, 0, -40], cam, W, H), b = project([g, 0, 40], cam, W, H), c2 = project([-40, 0, g], cam, W, H), d2 = project([40, 0, g], cam, W, H);
        ctx.strokeStyle = 'rgba(160,175,190,0.07)'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c2[0], c2[1]); ctx.lineTo(d2[0], d2[1]); ctx.stroke();
      }
      allKeys.forEach(function (k) {
        if (k === 'transmitter' && !showTx) return;
        var on = lit[k] || keys[0] === 'all', segs = MODEL.parts[k];
        var dim = (k === 'body' || k === 'interior' || k === 'rack' || k === 'spare') ? 0.13 : 0.22, alpha = on ? (keys[0] === 'all' ? 0.55 : 0.98) : dim * (1 - 0.45 * st.z);
        ctx.strokeStyle = on ? (keys[0] === 'all' ? 'rgba(236,244,250,' + alpha + ')' : 'rgba(220,224,230,' + alpha + ')') : 'rgba(170,186,200,' + alpha + ')';
        ctx.lineWidth = on && keys[0] !== 'all' ? 1.35 : 0.7;
        ctx.beginPath();
        for (var i = 0; i < segs.length; i++) { var s = segs[i], p = project([s[0], s[1], s[2]], cam, W, H), q = project([s[3], s[4], s[5]], cam, W, H); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
      // callout: thin ring + leader line to the label once zoomed in
      if (keys[0] !== 'all' && st.z > 0.6 && tag) {
        var fp = project(focus.c, cam, W, H), op = Math.min(1, (st.z - 0.6) / 0.4);
        ctx.strokeStyle = 'rgba(236,244,250,' + 0.55 * op + ')'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(fp[0], fp[1], 6, 0, TAU); ctx.stroke();
        tag.style.opacity = op;
      } else if (tag) tag.style.opacity = keys[0] === 'all' ? 1 : 0;
      if (!reduce) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  function init() {
    var els = document.querySelectorAll('.holo[data-fit]');
    if (!els.length || !document.createElement('canvas').getContext) return;
    els.forEach(function (el) { el.classList.add('live'); try { start(el); } catch (e) { el.classList.remove('live'); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
