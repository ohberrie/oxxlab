/*
 * Pixel Logic — generator for the AIAA exhibition structure.
 *
 *   0 cells     the available box (12 × 10 × 5 m) is divided into 0.5 m cells
 *   1 paths     a curve from each of the four sides to a meeting point;
 *               the cells along them are deleted, up to 2 m
 *   2 large     2 m cubes at random cells of what is left, at any height
 *   3 small     1 m cubes at random cells against a cube already placed
 *   4 check     which cubes are not connected to the ground?
 *   5 support   1 m cubes are stacked from the floor until they reach them
 *   6 screens   two screens in every large cube
 *   7 hand      what a person adds at the end: closed lit cubes, cables
 *
 * `tilt` turns the whole lattice of cells 45° about the y axis: the original scheme.
 * Everything else is the same code.
 *
 * Same algorithm as aiaa/pixel_logic.py, line for line. tests/test_parity.py
 * checks that both give identical output.
 *
 * Units: metres for inputs and world points, cells for positions (i, j, k).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PixelLogic = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULTS = {
    W: 12.0, D: 10.0, H: 5.0,   // available box, m (fixed by the site)
    cell: 0.5,                  // cell size, m
    big: 2.0,                   // large cube edge, m
    small: 1.0,                 // small cube edge, m
    tilt: 0,                    // 0 = built scheme, 45 = original scheme (lattice turned 45°)
    bigCount: 7,                // large cubes
    smallCount: 36,             // small cubes
    seed: 7,
    path: 1.5,                  // width deleted along each path, m
    bend: 0.6,                  // 0 = straight cross, 1 = each pair of opposite sides joined by one smooth curve
    headroom: 2.0,              // height deleted above a path, m
    litCount: 9,                // small cubes closed and lit by hand at the end
    span: 3.0,                  // leg spacing, m: every cube needs a foot among the cubes it is joined to within this distance
    rule: 'full',               // how supports are found: 'stack' = the first rule, 'span' = a foot within the leg spacing, 'full' = that and balance
    spanAll: 1,                 // 1 = the rule holds for every cube; 0 = only for the clusters that float
    maxTries: 50                // only used when a floating cube cannot be reached from the floor
  };
  var M32 = 4294967296;
  var STEPS = 24;               // samples along one path
  var Q = Math.SQRT1_2;

  function h32(seed, a, b, c, salt) {
    var x = (seed >>> 0) ^ Math.imul(a + 1, 0x9E3779B1) ^ Math.imul(b + 1, 0x85EBCA77) ^
            Math.imul(c + 1, 0xC2B2AE3D) ^ Math.imul(salt + 1, 0x27D4EB2F);
    x ^= x >>> 16; x = Math.imul(x, 0x7FEB352D);
    x ^= x >>> 15; x = Math.imul(x, 0x846CA68B);
    x ^= x >>> 16;
    return x >>> 0;
  }
  function cells(v, s) { return Math.max(0, Math.floor(v / s + 1e-9)); }

  // ── the lattice ───────────────────────────────────────────────────────
  function makeGrid(p) {
    var s = p.cell, g = { s: s, tilt: p.tilt >= 22.5 ? 45 : 0, W: p.W, D: p.D, H: p.H };
    g.nJ = cells(p.D, s);
    g.bn = Math.max(1, cells(p.big, s));
    g.sn = Math.max(1, cells(p.small, s));
    g.head = p.headroom;
    if (g.tilt) {                                      // axes i and k both rise at 45°; a cell is a diamond in elevation
      g.R = cells(p.W / 2, s * Q); g.L = cells(p.H, s * Q); g.m = g.R;
      g.nI = Math.floor((g.m + g.L + g.R) / 2); g.nK = g.nI;
      g.cos = Q; g.sin = Q; g.ox = p.W / 2; g.oz = -g.m * s * Q;
    } else {
      g.R = 0; g.L = 0; g.m = 0;
      g.nI = cells(p.W, s); g.nK = cells(p.H, s);
      g.cos = 1; g.sin = 0; g.ox = 0; g.oz = 0;
    }
    g.size = g.nI * g.nJ * g.nK;
    g.gone = new Array(g.size).fill(0);                // 1 = deleted for a path
    g.occ = null;                                      // cube index + 1, set per option
    return g;
  }
  function at(g, i, j, k) { return i + g.nI * (j + g.nJ * k); }
  function world(g, i, j, k) {                         // lattice point → metres
    return [g.ox + g.s * (i * g.cos - k * g.sin), j * g.s, g.oz + g.s * (i * g.sin + k * g.cos)];
  }
  function inBox(g, i, j, k, n) {                      // is an n-cell cube at (i, j, k) inside the available box?
    if (i < 0 || j < 0 || k < 0 || i + n > g.nI || j + n > g.nJ || k + n > g.nK) return false;
    if (!g.tilt) return true;
    return i - k - n >= -g.R && i - k + n <= g.R && i + k >= g.m && i + k + 2 * n <= g.m + g.L;
  }
  function level(g, c) { return g.tilt ? c.i + c.k - g.m : c.k; }     // 0 = touches the floor
  // a cube whose underside is one cell above the floor can never be reached from below: no module fits under it
  function stranded(g, c) { return level(g, c) === 1; }
  function fits(g, i, j, k, n) {
    if (!inBox(g, i, j, k, n)) return false;
    for (var a = i; a < i + n; a++) for (var b = j; b < j + n; b++) for (var c = k; c < k + n; c++) {
      var id = at(g, a, b, c);
      if (g.gone[id] || g.occ[id]) return false;
    }
    return true;
  }
  function mark(g, c, v) {
    for (var a = c.i; a < c.i + c.n; a++) for (var b = c.j; b < c.j + c.n; b++)
      for (var d = c.k; d < c.k + c.n; d++) g.occ[at(g, a, b, d)] = v;
  }
  function get(g, i, j, k) {
    if (i < 0 || j < 0 || k < 0 || i >= g.nI || j >= g.nJ || k >= g.nK) return 0;
    return g.occ[at(g, i, j, k)];
  }

  // 1 ── paths: a random point on each side and one in the middle; opposite sides are joined through it (a cross).
  // `bend` 0 gives straight legs with a kink in the middle; 1 lets each pair pass through it as one smooth curve.
  function drawPaths(g, p) {
    var S = p.seed, s = g.s, pw = cells(p.W, s), pd = cells(p.D, s);
    var tw = Math.max(1, Math.floor(pw / 3)), td = Math.max(1, Math.floor(pd / 3));
    var cx = (tw + h32(S, 0, 0, 0, 1) % (tw + 1)) * s, cy = (td + h32(S, 1, 0, 0, 1) % (td + 1)) * s;   // somewhere in the middle third
    var paths = [], spots = [], ends = [], q, m;
    for (q = 0; q < 4; q++) {
      var u = (2 + h32(S, q, 1, 0, 1) % Math.max(1, pw - 4)) * s, v = (2 + h32(S, q, 2, 0, 1) % Math.max(1, pd - 4)) * s;
      ends.push(q === 0 ? [u, 0] : q === 1 ? [p.W, v] : q === 2 ? [u, p.D] : [0, v]);
    }
    for (q = 0; q < 4; q++) {
      var A = ends[q], B = ends[(q + 2) % 4];                              // B: the point on the opposite side
      var C = [cx - 0.25 * p.bend * (B[0] - A[0]), cy - 0.25 * p.bend * (B[1] - A[1])];   // arrive at the middle heading for B
      var pts = [];
      for (m = 0; m <= STEPS; m++) {
        var t = m / STEPS, w = 1 - t;
        pts.push([w * w * A[0] + 2 * w * t * C[0] + t * t * cx, w * w * A[1] + 2 * w * t * C[1] + t * t * cy]);
        spots.push([pts[m][0], pts[m][1], p.path / 2]);
      }
      paths.push(pts);
    }
    spots.push([cx, cy, p.path * 0.75]);
    var count = 0;
    for (var i = 0; i < g.nI; i++) for (var k = 0; k < g.nK; k++) {
      if (!inBox(g, i, 0, k, 1)) continue;
      var c = world(g, i + 0.5, 0, k + 0.5);
      if (c[2] >= g.head) continue;
      for (var j = 0; j < g.nJ; j++) {
        var y = (j + 0.5) * s;
        for (m = 0; m < spots.length; m++) {
          var dx = c[0] - spots[m][0], dy = y - spots[m][1];
          if (dx * dx + dy * dy <= spots[m][2] * spots[m][2]) { g.gone[at(g, i, j, k)] = 1; count++; break; }
        }
      }
    }
    return { paths: paths, centre: [cx, cy], deleted: count };
  }

  function countCells(g) {
    var V = 0;
    for (var i = 0; i < g.nI; i++) for (var k = 0; k < g.nK; k++) if (inBox(g, i, 0, k, 1)) V += g.nJ;
    return V;
  }

  function draw(g, S, q, t, A, salt, n) {              // one random cube position in the lattice
    return { i: h32(S, q, t, A, salt) % (g.nI - n + 1), j: h32(S, q, t, A, salt + 1) % (g.nJ - n + 1), k: h32(S, q, t, A, salt + 2) % (g.nK - n + 1), n: n };
  }

  // 2 ── large cubes: random cells of what is left, at any height
  function placeBig(g, cubes, p, want, A) {
    var n = g.bn;
    if (g.nI < n || g.nJ < n || g.nK < n) return;
    for (var q = 0; q < want; q++) {
      for (var t = 0; t < 400; t++) {
        var c = draw(g, p.seed, q, t, A, 10, n);
        if (stranded(g, c) || !fits(g, c.i, c.j, c.k, n)) continue;
        c.type = 'big'; cubes.push(c); mark(g, c, cubes.length);
        break;
      }
    }
  }

  // cells of other cubes against the six faces of a cube
  function faceContact(g, i, j, k, n) {
    var t = 0, a, b;
    for (a = 0; a < n; a++) for (b = 0; b < n; b++) {
      if (get(g, i - 1, j + a, k + b)) t++;
      if (get(g, i + n, j + a, k + b)) t++;
      if (get(g, i + a, j - 1, k + b)) t++;
      if (get(g, i + a, j + n, k + b)) t++;
      if (get(g, i + a, j + b, k - 1)) t++;
      if (get(g, i + a, j + b, k + n)) t++;
    }
    return t;
  }

  // 3 ── small cubes: random cells against a cube already placed
  function placeSmall(g, cubes, p, want, A) {
    var n = g.sn;
    if (g.nI < n || g.nJ < n || g.nK < n) return;
    for (var q = 0; q < want; q++) {
      for (var t = 0; t < 400; t++) {
        var c = draw(g, p.seed, q, t, A, 20, n);
        if (stranded(g, c) || !fits(g, c.i, c.j, c.k, n) || faceContact(g, c.i, c.j, c.k, n) * 2 < n * n) continue;
        c.type = 'small'; cubes.push(c); mark(g, c, cubes.length);
        break;
      }
    }
  }

  // 4 ── check: which cubes are not connected to the ground through other cubes?
  function floating(g, cubes) {
    var N = cubes.length, seen = new Array(N).fill(false), stack = [], n, a, b, e, v;
    for (n = 0; n < N; n++) if (level(g, cubes[n]) === 0) { seen[n] = true; stack.push(n); }
    while (stack.length) {
      var c = cubes[stack.pop()], near = [];
      for (a = 0; a < c.n; a++) for (b = 0; b < c.n; b++) {
        near.push(get(g, c.i - 1, c.j + a, c.k + b), get(g, c.i + c.n, c.j + a, c.k + b),
                  get(g, c.i + a, c.j - 1, c.k + b), get(g, c.i + a, c.j + c.n, c.k + b),
                  get(g, c.i + a, c.j + b, c.k - 1), get(g, c.i + a, c.j + b, c.k + c.n));
      }
      for (e = 0; e < near.length; e++) { v = near[e]; if (v && !seen[v - 1]) { seen[v - 1] = true; stack.push(v - 1); } }
    }
    var out = [];
    for (n = 0; n < N; n++) if (!seen[n]) out.push(n);
    return out;
  }

  // 5 ── support: stack small cubes from the floor until the stack touches a floating cube; repeat until nothing floats
  function touchesAny(g, i, j, k, n, flag) {
    var a, b, v;
    for (a = 0; a < n; a++) for (b = 0; b < n; b++) {
      v = get(g, i - 1, j + a, k + b); if (v && flag[v - 1]) return true;
      v = get(g, i + n, j + a, k + b); if (v && flag[v - 1]) return true;
      v = get(g, i + a, j - 1, k + b); if (v && flag[v - 1]) return true;
      v = get(g, i + a, j + n, k + b); if (v && flag[v - 1]) return true;
      v = get(g, i + a, j + b, k - 1); if (v && flag[v - 1]) return true;
      v = get(g, i + a, j + b, k + n); if (v && flag[v - 1]) return true;
    }
    return false;
  }
  function stackUp(g, cubes, p, log) {                     // the fallback: any stack from the floor that touches what floats
    var n = g.sn, dirs = g.tilt ? [[1, 0], [0, 1]] : [[0, 1]];        // the lattice directions that rise from the floor: (di, dk)
    for (var round = 0; round < 60; round++) {
      var fl = floating(g, cubes);
      if (fl.length === 0) return true;
      var flag = new Array(cubes.length).fill(false), e;
      for (e = 0; e < fl.length; e++) flag[fl[e]] = true;
      var best = null;
      for (var i = 0; i + n <= g.nI; i++) for (var k = 0; k + n <= g.nK; k++) {
        if ((g.tilt ? i + k - g.m : k) !== 0) continue;                // stacks start on the floor
        for (var j = 0; j + n <= g.nJ; j++) for (var d = 0; d < dirs.length; d++) {
          var a = i, c = k, count = 0;
          while (fits(g, a, j, c, n)) {
            count++;
            if (touchesAny(g, a, j, c, n, flag)) {
              var h = h32(p.seed, i, j, k * 2 + d, 30);
              if (best === null || count < best.count || (count === best.count && h < best.h)) best = { i: i, j: j, k: k, d: d, count: count, h: h };
              break;
            }
            a += dirs[d][0] * n; c += dirs[d][1] * n;
          }
        }
      }
      if (best === null) return false;
      for (e = 0; e < best.count; e++) {
        var leg = { i: best.i + dirs[best.d][0] * n * e, j: best.j, k: best.k + dirs[best.d][1] * n * e, n: n, type: 'small', leg: true };
        cubes.push(leg); mark(g, leg, cubes.length);
      }
      var ids = [], now = floating(g, cubes), landed = [];
      for (e = 0; e < best.count; e++) ids.push(cubes.length - best.count + e);
      for (e = 0; e < fl.length; e++) if (now.indexOf(fl[e]) < 0) landed.push(fl[e]);
      log.push({ t: 'stack', cube: -1, legs: ids, served: landed });      // the cubes this stack brought to the ground
    }
    return floating(g, cubes).length === 0;
  }

  // 5 ── support, the rule: go through the cubes from the lowest up. A cube on the floor is a foot. A cube that has no foot
  // among the cubes it is joined to within `span` gets a leg: 1 m cubes straight under it, down to the floor or onto a cube.
  function neighbours(g, cubes) {                      // for each cube, the cubes it shares a face with
    var out = [], n, a, b, e, v;
    for (n = 0; n < cubes.length; n++) {
      var c = cubes[n], near = [], list = [];
      for (a = 0; a < c.n; a++) for (b = 0; b < c.n; b++) {
        near.push(get(g, c.i - 1, c.j + a, c.k + b), get(g, c.i + c.n, c.j + a, c.k + b),
                  get(g, c.i + a, c.j - 1, c.k + b), get(g, c.i + a, c.j + c.n, c.k + b),
                  get(g, c.i + a, c.j + b, c.k - 1), get(g, c.i + a, c.j + b, c.k + c.n));
      }
      for (e = 0; e < near.length; e++) { v = near[e]; if (v && v - 1 !== n && list.indexOf(v - 1) < 0) list.push(v - 1); }
      list.sort(function (x, y) { return x - y; });
      out.push(list);
    }
    return out;
  }
  function serve(g, cubes, adj, from, R, served) {     // mark the cubes joined to `from` within R in plan; returns the new ones
    var o = centre(g, cubes[from]), stack = [from], seen = {}, out = [];
    seen[from] = true;
    while (stack.length) {
      var n = stack.pop();
      if (n < served.length && !served[n]) { served[n] = true; out.push(n); }
      for (var e = 0; e < adj[n].length; e++) {
        var m = adj[n][e];
        if (seen[m]) continue;
        var q = centre(g, cubes[m]), dx = q[0] - o[0], dy = q[1] - o[1];
        if (dx * dx + dy * dy > R * R + 1e-9) continue;
        seen[m] = true; stack.push(m);
      }
    }
    out.sort(function (x, y) { return x - y; });
    return out;
  }
  function touches(g, i, j, k, n, id) {                // 0 = no contact with cube id, 1 = against its side, 2 = under it
    var a, b, hit = 0;
    for (a = 0; a < n; a++) for (b = 0; b < n; b++) {
      if (get(g, i + a, j + b, k + n) === id || (g.tilt && get(g, i + n, j + a, k + b) === id)) return 2;
      if (get(g, i + a, j - 1, k + b) === id || get(g, i + a, j + n, k + b) === id) hit = 1;
      if (!g.tilt && (get(g, i - 1, j + a, k + b) === id || get(g, i + n, j + a, k + b) === id)) hit = 1;
    }
    return hit;
  }
  function legUnder(g, cubes, at) {                    // the stack of small cubes from the floor to cube `at`: under it if possible, else against its side
    var n = g.sn, dirs = g.tilt ? [[1, 0], [0, 1]] : [[0, 1]], c = cubes[at], o = centre(g, c), best = null, bestScore = 0;
    for (var i = 0; i + n <= g.nI; i++) for (var k = 0; k + n <= g.nK; k++) {
      if ((g.tilt ? i + k - g.m : k) !== 0) continue;                  // legs start on the floor
      for (var j = Math.max(0, c.j - n); j + n <= g.nJ && j <= c.j + c.n; j++) for (var d = 0; d < dirs.length; d++) {
        var x = i, z = k, list = [];
        while (fits(g, x, j, z, n)) {
          list.push([x, j, z]);
          var hit = touches(g, x, j, z, n, at + 1);
          if (hit) {
            var q = world(g, x + n / 2, j + n / 2, z + n / 2), dx = q[0] - o[0], dy = q[1] - o[1];
            var score = (hit === 2 ? 0 : 1000000) + list.length * 10000 + Math.round(Math.sqrt(dx * dx + dy * dy) * 100) * 10 + d;
            if (best === null || score < bestScore) { best = { list: list, under: hit === 2 }; bestScore = score; }
            break;
          }
          x += dirs[d][0] * n; z += dirs[d][1] * n;
        }
      }
    }
    return best;
  }
  function addLeg(g, cubes, list) {
    var ids = [];
    for (var e = 0; e < list.length; e++) {
      var leg = { i: list[e][0], j: list[e][1], k: list[e][2], n: g.sn, type: 'small', leg: true };
      cubes.push(leg); mark(g, leg, cubes.length); ids.push(cubes.length - 1);
    }
    return ids;
  }
  function byHeight(g, cubes, ids) {
    return ids.slice().sort(function (x, y) { return level(g, cubes[x]) - level(g, cubes[y]) || x - y; });
  }
  function spanLegs(g, cubes, p, log) {
    var N = cubes.length, adj = neighbours(g, cubes), served = new Array(N).fill(false), all = [], n, e;
    for (n = 0; n < N; n++) all.push(n);
    if (!p.spanAll) {                                  // only what floats is looked at
      var fl = floating(g, cubes), isFl = new Array(N).fill(false);
      for (e = 0; e < fl.length; e++) isFl[fl[e]] = true;
      for (n = 0; n < N; n++) if (!isFl[n]) served[n] = true;
    }
    var order = byHeight(g, cubes, all), left = 0;
    for (e = 0; e < order.length; e++) {
      n = order[e];
      if (served[n]) continue;
      if (level(g, cubes[n]) === 0) { log.push({ t: 'foot', cube: n, legs: [], served: serve(g, cubes, adj, n, p.span, served) }); continue; }
      var list = legUnder(g, cubes, n);
      if (!list) { log.push({ t: 'skip', cube: n, legs: [], served: [] }); left++; continue; }   // a higher cube nearby takes over
      var ids = addLeg(g, cubes, list.list);
      log.push({ t: 'leg', cube: n, under: list.under, legs: ids, served: serve(g, cubes, adj, n, p.span, served) });
    }
    left = 0;
    for (n = 0; n < N; n++) if (!served[n]) left++;
    return left;                                       // cubes that still have no foot within the span
  }

  // balance: the centre of gravity of every cluster must be over its feet
  function hull(pts) {
    var P = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }), lo = [], up = [], n;
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    for (n = 0; n < P.length; n++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[n]) <= 1e-9) lo.pop(); lo.push(P[n]); }
    for (n = P.length - 1; n >= 0; n--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[n]) <= 1e-9) up.pop(); up.push(P[n]); }
    lo.pop(); up.pop();
    return lo.concat(up);
  }
  function inside(H, q) {
    if (H.length < 3) return false;
    for (var n = 0; n < H.length; n++) {
      var a = H[n], b = H[(n + 1) % H.length];
      if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) < -1e-6) return false;
    }
    return true;
  }
  function clusters(g, cubes) {
    var adj = neighbours(g, cubes), id = new Array(cubes.length).fill(-1), out = [], n;
    for (n = 0; n < cubes.length; n++) {
      if (id[n] >= 0) continue;
      var stack = [n], list = [];
      id[n] = out.length;
      while (stack.length) {
        var m = stack.pop(); list.push(m);
        for (var e = 0; e < adj[m].length; e++) if (id[adj[m][e]] < 0) { id[adj[m][e]] = out.length; stack.push(adj[m][e]); }
      }
      list.sort(function (x, y) { return x - y; });
      out.push(list);
    }
    return out;
  }
  function stand(g, cubes, list) {                     // centre of gravity (weight ∝ edge length) and the hull of the feet, in plan
    var w = 0, x = 0, y = 0, feet = [], e, v;
    for (e = 0; e < list.length; e++) {
      var c = cubes[list[e]], q = centre(g, c);
      w += c.n; x += c.n * q[0]; y += c.n * q[1];
      if (level(g, c) !== 0) continue;
      var cs = corners(g, c);
      for (v = 0; v < 8; v++) if (cs[v][2] < 1e-6) feet.push([cs[v][0], cs[v][1]]);
    }
    return { cog: [x / w, y / w], feet: hull(feet), any: feet.length > 0 };
  }
  function balance(g, cubes, p, log, fix) {
    var bad = 0;
    for (var round = 0; round < 40; round++) {
      var cl = clusters(g, cubes), did = false; bad = 0;
      for (var q = 0; q < cl.length && !did; q++) {
        var st = stand(g, cubes, cl[q]);
        if (!st.any || inside(st.feet, st.cog)) continue;
        var mx = 0, my = 0, e;
        for (e = 0; e < st.feet.length; e++) { mx += st.feet[e][0] / st.feet.length; my += st.feet[e][1] / st.feet.length; }
        var dx = st.cog[0] - mx, dy = st.cog[1] - my, far = [];
        for (e = 0; e < cl[q].length; e++) {           // the cubes beyond the centre of gravity, seen from the feet
          var c = cubes[cl[q][e]], o = centre(g, c);
          if (level(g, c) !== 0 && !c.leg && (o[0] - st.cog[0]) * dx + (o[1] - st.cog[1]) * dy >= 0) far.push(cl[q][e]);
        }
        far = byHeight(g, cubes, far);
        for (e = 0; fix && e < far.length && !did; e++) {
          var list = legUnder(g, cubes, far[e]);
          if (!list) continue;
          log.push({ t: 'cog', cube: far[e], under: list.under, legs: addLeg(g, cubes, list.list), served: [], cog: st.cog, feet: st.feet });
          did = true;
        }
        if (!did) bad++;
      }
      if (!did) break;
    }
    return bad;                                        // clusters that could not be brought into balance
  }
  function support(g, cubes, p) {
    var log = [], left = p.rule === 'stack' ? 0 : spanLegs(g, cubes, p, log), before = cubes.length;
    var ok = stackUp(g, cubes, p, log);                // the first rule; under the later ones, only what they could not reach
    var bad = balance(g, cubes, p, log, p.rule === 'full');
    return { ok: ok, log: log, left: left, fallback: cubes.length - before, tipping: bad };
  }

  // ── geometry in metres, for drawing and for Grasshopper ───────────────
  function centre(g, c) { return world(g, c.i + c.n / 2, c.j + c.n / 2, c.k + c.n / 2); }
  function topZ(g, c) { return world(g, c.i + c.n, 0, c.k + c.n)[2]; }
  function corners(g, c) {
    var i = c.i, j = c.j, k = c.k, n = c.n;
    return [world(g, i, j, k), world(g, i + n, j, k), world(g, i + n, j + n, k), world(g, i, j + n, k),
            world(g, i, j, k + n), world(g, i + n, j, k + n), world(g, i + n, j + n, k + n), world(g, i, j + n, k + n)];
  }

  // 5 ── screens: two per large cube, back to back; the inner one looks at the meeting point, the outer one away from it
  function hangScreens(g, cubes, meet) {
    var out = [];
    for (var n = 0; n < cubes.length; n++) {
      var c = cubes[n];
      if (c.type !== 'big') continue;
      var o = centre(g, c), dx = meet[0] - o[0], dy = meet[1] - o[1], len = Math.sqrt(dx * dx + dy * dy);
      var nx = len > 0 ? dx / len : 1, ny = len > 0 ? dy / len : 0;                   // straight at the meeting point: the screens stand radially around it
      if (g.tilt) out.push({ cube: n, diag: 2, sign: dx >= 0 ? 1 : -1, nx: nx, ny: ny });   // under the ridge, turned to the meeting point like the others
      else if (dx * dy < 0) out.push({ cube: n, diag: 0, sign: dx - dy >= 0 ? 1 : -1, nx: nx, ny: ny });   // under the brace along (1, 1)
      else out.push({ cube: n, diag: 1, sign: dx + dy >= 0 ? 1 : -1, nx: nx, ny: ny });               // under the brace along (1, -1)
    }
    return out;
  }
  function screenQuads(g, cubes, sc) {                 // 75 inch facing out, 55 inch facing the meeting point
    var c = cubes[sc.cube], o = centre(g, c);
    var nx = sc.nx, ny = sc.ny, ux = -ny, uy = nx;    // the normal points at the meeting point
    var pz = sc.diag === 2 ? o[2] : topZ(g, c) - 0.75;
    return [[-1, 1.66, 0.93], [1, 1.22, 0.69]].map(function (m) {
      var px = o[0] + m[0] * nx * 0.07, py = o[1] + m[0] * ny * 0.07, w = m[1] / 2, h = m[2] / 2;
      return [[px - ux * w, py - uy * w, pz - h], [px + ux * w, py + uy * w, pz - h], [px + ux * w, py + uy * w, pz + h], [px - ux * w, py - uy * w, pz + h]];
    });
  }
  function brace(g, c, diag) {                         // the top diagonal the screens hang from; none when tilted
    if (diag === 2) return null;
    var v = corners(g, c);
    return diag === 0 ? [v[4], v[6]] : [v[7], v[5]];
  }

  // 7 ── by hand: closed lit cubes spread as far apart as possible, and cables between cubes
  function dist2(a, b) {
    var x = 2 * a.i + a.n - 2 * b.i - b.n, y = 2 * a.j + a.n - 2 * b.j - b.n, z = 2 * a.k + a.n - 2 * b.k - b.n;
    return x * x + y * y + z * z;
  }
  function nearestBig(cubes, n) {
    var to = -1, near = M32;
    for (var m = 0; m < cubes.length; m++) {
      if (m === n || cubes[m].type !== 'big') continue;
      var e = dist2(cubes[m], cubes[n]);
      if (e < near) { near = e; to = m; }
    }
    return to;
  }
  function byHand(g, cubes, p) {
    var small = [], lit = [], cables = [], n, m;
    for (n = 0; n < cubes.length; n++) if (cubes[n].type === 'small' && !cubes[n].leg) small.push(n);
    var want = Math.min(Math.floor(p.litCount), small.length);
    while (lit.length < want) {
      var best = -1, score = -1;
      for (m = 0; m < small.length; m++) {
        n = small[m];
        if (lit.indexOf(n) >= 0) continue;
        var d = M32;
        if (lit.length === 0) d = h32(p.seed, cubes[n].i, cubes[n].j, cubes[n].k, 7);
        else for (var q = 0; q < lit.length; q++) d = Math.min(d, dist2(cubes[n], cubes[lit[q]]));
        if (d > score) { score = d; best = n; }
      }
      lit.push(best);
    }
    // cables, sparingly: a strand or two between two cubes, some slack enough to lie on the floor, and loose ends dropped to it
    function strand(a, b, s) {
      var h = h32(p.seed, a, b, s, 8), h2 = h32(p.seed, a, b, s, 9);
      var sag = h % 6 === 0 ? Math.max(topZ(g, cubes[a]), topZ(g, cubes[b])) * 1.2 : 0.2 + 0.2 * (h % 7);
      cables.push({ from: a, to: b, sag: sag, colour: h2 % 5, ea: Math.floor(h / 8) % 9, eb: Math.floor(h / 128) % 9,
                    wig: 0.04 * (Math.floor(h2 / 8) % 4), waves: 1 + Math.floor(h2 / 64) % 3, len: 0, dir: 0 });
    }
    function add(a, b, least, most) { var k = least + h32(p.seed, a, b, 0, 10) % most; for (var s = 0; s < k; s++) strand(a, b, s); }
    function drop(a, s) {                              // a loose end: down the cube to the floor, then a tail along it
      var h = h32(p.seed, a, s, 0, 11), h2 = h32(p.seed, a, s, 1, 11);
      cables.push({ from: a, to: -1, sag: 0, colour: h2 % 5, ea: Math.floor(h / 8) % 9, eb: 0,
                    wig: 0.05 + 0.04 * (Math.floor(h2 / 8) % 4), waves: 1 + Math.floor(h2 / 64) % 3, len: 0.4 + 0.3 * (h % 5), dir: Math.floor(h / 128) % 8 });
    }
    for (m = 0; m < lit.length; m++) {
      var to = nearestBig(cubes, lit[m]);
      if (to >= 0) add(to, lit[m], 1, 1);
      if (h32(p.seed, lit[m], 0, 0, 12) % 4 === 0) drop(lit[m], 0);
    }
    for (n = 0; n < cubes.length; n++) {
      if (cubes[n].type !== 'big') continue;
      var r = nearestBig(cubes, n);
      if (r >= 0 && !(r < n && nearestBig(cubes, r) === n)) add(n, r, 1, 2);
      var drops = h32(p.seed, n, 0, 0, 13) % 2;
      for (m = 0; m < drops; m++) drop(n, m);
    }
    return { lit: lit, cables: cables };
  }
  function hangPoint(g, c, e) {                        // one of nine points along the top of a cube
    var A = centre(g, c);
    if (!g.tilt) A[0] += (e % 3 - 1) * 0.5 * c.n * g.s;                // a tilted cube has a ridge on top, not a face
    A[1] += (Math.floor(e / 3) - 1) * 0.5 * c.n * g.s;
    A[2] = topZ(g, c);
    return A;
  }
  function cablePoints(g, cubes, cb) {
    var A = hangPoint(g, cubes[cb.from], cb.ea), pts = [], m, t, w, FLOOR = 0.02;
    if (cb.to < 0) {
      var ang = cb.dir * Math.PI / 4, ux = Math.cos(ang), uy = Math.sin(ang);
      for (m = 0; m <= 8; m++) { t = m / 8; w = cb.wig * Math.sin(Math.PI * t); pts.push([A[0] + ux * w, A[1] + uy * w, A[2] + (FLOOR - A[2]) * t]); }
      for (m = 1; m <= 16; m++) { t = m / 16; w = cb.wig * 2 * Math.sin(Math.PI * t * cb.waves); pts.push([A[0] + ux * cb.len * t - uy * w, A[1] + uy * cb.len * t + ux * w, FLOOR]); }
      return pts;
    }
    var B = hangPoint(g, cubes[cb.to], cb.eb), dx = B[0] - A[0], dy = B[1] - A[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    for (m = 0; m <= 24; m++) {
      t = m / 24; w = cb.wig * Math.sin(Math.PI * t * cb.waves);
      pts.push([A[0] + dx * t - dy / len * w, A[1] + dy * t + dx / len * w, Math.max(FLOOR, A[2] + (B[2] - A[2]) * t - cb.sag * 4 * t * (1 - t))]);
    }
    return pts;
  }

  function schedule(g, cubes, p, screens, hand) {
    var nb = 0, ns = 0, nl = 0, top = 0;
    for (var n = 0; n < cubes.length; n++) {
      if (cubes[n].type === 'big') nb++; else if (cubes[n].leg) nl++; else ns++;
      top = Math.max(top, topZ(g, cubes[n]));
    }
    return {
      big: nb, small: ns, legs: nl, lit: hand.lit.length, screens: 2 * screens.length, cables: hand.cables.length,
      pipeLength: nb * (12 * p.big + (g.tilt ? 0 : p.big * Math.SQRT2)) + (ns + nl) * 12 * p.small,
      height: top
    };
  }

  function option(g, p, A) {                           // one option: the paths are the seed's, the cubes are attempt A's
    var cubes = [];
    g.occ = new Array(g.size).fill(0);
    placeBig(g, cubes, p, Math.floor(p.bigCount), A);
    placeSmall(g, cubes, p, Math.floor(p.smallCount), A);
    var o = { cubes: cubes, occ: g.occ, placed: cubes.length, floating: floating(g, cubes) };
    var s = support(g, cubes, p);
    o.ok = s.ok; o.sup = s;
    return o;
  }

  function generate(params) {
    var p = {}, k;
    for (k in DEFAULTS) p[k] = DEFAULTS[k];
    if (params) for (k in params) if (params[k] !== undefined && params[k] !== null) p[k] = params[k];
    p.seed = Math.floor(p.seed);
    var g = makeGrid(p), route = drawPaths(g, p), o = null, tried = 0;
    for (var A = 0; A < Math.max(1, p.maxTries); A++) {
      o = option(g, p, A); tried = A + 1;
      if (o.ok) break;
    }
    g.occ = o.occ;
    var cubes = o.cubes, screens = hangScreens(g, cubes, route.centre), hand = byHand(g, cubes, p);
    var bom = schedule(g, cubes, p, screens, hand), onPath = 0;
    for (k = 0; k < g.size; k++) if (g.gone[k] && g.occ[k]) onPath++;
    return {
      params: p, grid: g,
      paths: route.paths, centre: route.centre, deleted: route.deleted, cells: countCells(g),
      want: [Math.floor(p.bigCount), Math.floor(p.smallCount)], cubes: cubes,
      placed: o.placed,                                            // cubes[0 … placed) were placed at random, the rest are supports
      floating: o.floating,                                        // which of them floated before the supports were added
      tried: tried,
      legLog: o.sup.log,                                           // how the supports were found, step by step
      noFoot: o.sup.left, fallback: o.sup.fallback, tipping: o.sup.tipping,
      screens: screens, lit: hand.lit, cables: hand.cables, bom: bom,
      checks: {
        R1: onPath === 0,                                          // no cube stands in a deleted cell
        R2: bom.big === Math.floor(p.bigCount) && bom.small === Math.floor(p.smallCount),   // every cube asked for found a cell
        R3: o.ok,                                                  // every cube is connected to the ground
        R4: o.sup.tipping === 0                                    // every cluster's centre of gravity is over its feet
      }
    };
  }

  return { DEFAULTS: DEFAULTS, generate: generate, h32: h32, world: world, inBox: inBox, at: at,
           corners: corners, centre: centre, screenQuads: screenQuads, brace: brace, cablePoints: cablePoints };
});
