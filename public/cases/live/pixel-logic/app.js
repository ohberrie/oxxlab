/* Pixel Logic — page behaviour: controls, 3D view, readouts. Logic lives in pixel-logic.js. */
(function () {
  'use strict';
  var PL = window.PixelLogic;
  var $ = function (id) { return document.getElementById(id); };

  // ── controls ──────────────────────────────────────────────────────────
  var CONTROLS = [
    { group: ['Lattice'], items: [
      { key: 'tilt', en: 'Angle of the cells', toggle: [[0, '90°'], [45, '45°']] }
    ] },
    { group: ['Cubes'], items: [
      { key: 'bigCount', en: 'Large cubes, 2 m', min: 1, max: 12, step: 1, unit: '' },
      { key: 'smallCount', en: 'Small cubes, 1 m', min: 0, max: 80, step: 1, unit: '' }
    ] },
    { group: ['Random'], items: [
      { key: 'seed', en: 'Seed', min: 1, max: 999, step: 1, unit: '' }
    ] }
  ];
  var STAGES = ['cells', 'paths', 'big', 'small', 'check', 'support', 'screens', 'hand'];
  var state = { stage: -1 };
  var params = {}, key;
  for (key in PL.DEFAULTS) params[key] = PL.DEFAULTS[key];

  function buildControls() {
    var html = '';
    CONTROLS.forEach(function (grp) {
      html += '<fieldset><legend>' + grp.group[0] + '</legend>';
      grp.items.forEach(function (it) {
        if (it.toggle) {                               // two schemes, not a range: a switch
          html += '<div class="ctl tog"><span id="l-' + it.key + '">' + it.en + '</span><div class="seg" role="group" aria-labelledby="l-' + it.key + '">' +
            it.toggle.map(function (t) { return '<button type="button" data-key="' + it.key + '" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div>';
          return;
        }
        html += '<label class="ctl" for="c-' + it.key + '"><span>' + it.en + '</span>' +
          '<output id="o-' + it.key + '"></output>' +
          '<input type="range" id="c-' + it.key + '" min="' + it.min + '" max="' + it.max + '" step="' + it.step +
          '" value="' + params[it.key] + '"></label>';
      });
      html += '</fieldset>';
    });
    $('controls').innerHTML = html;
    $('controls').addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-key]'); if (!b) return;
      params[b.dataset.key] = parseFloat(b.dataset.v); run();                // the step shown stays; only the result is worked out again
    });
    CONTROLS.forEach(function (grp) {
      grp.items.forEach(function (it) {
        if (it.toggle) return;
        $('c-' + it.key).addEventListener('input', function (ev) {
          params[it.key] = parseFloat(ev.target.value);
          run();
        });
      });
    });
  }
  function showValues() {
    CONTROLS.forEach(function (grp) {
      grp.items.forEach(function (it) {
        var v = params[it.key];
        if (it.toggle) {
          var bs = $('controls').querySelectorAll('button[data-key="' + it.key + '"]');
          for (var n = 0; n < bs.length; n++) bs[n].setAttribute('aria-pressed', String(+bs[n].dataset.v === v));
          return;
        }
        $('o-' + it.key).textContent = it.unit === '%' ? Math.round(v * 100) + '%' : it.unit === '°' ? v + '°' : (it.step < 1 ? v.toFixed(1) : v) + (it.unit ? ' ' + it.unit : '');
        $('c-' + it.key).value = v;
      });
    });
  }

  // ── the catalogue: twelve fixed options. They were picked from 6,000 random combinations of the four inputs, among the 236
  //    that pass every check with all cubes placed, keep the middle open (no cube over the place where the paths meet, at any
  //    height) and need few support cubes. They do not change with the inputs; choosing one loads its inputs into the tool.
  var CATALOGUE = [[0, 4, 25, 337], [45, 4, 23, 888], [0, 6, 23, 361], [45, 5, 27, 620], [0, 4, 34, 602], [45, 4, 30, 456],
                   [0, 6, 38, 115], [45, 7, 28, 123], [0, 4, 46, 571], [45, 4, 44, 934], [0, 7, 43, 872], [45, 8, 33, 603]];
  var res = null, options = CATALOGUE.map(function (c) {
    var p = {}, k;
    for (k in PL.DEFAULTS) p[k] = PL.DEFAULTS[k];
    p.tilt = c[0]; p.bigCount = c[1]; p.smallCount = c[2]; p.seed = c[3];
    return PL.generate(p);
  });
  function same(r) { var p = r.params; return p.tilt === params.tilt && p.bigCount === params.bigCount && p.smallCount === params.smallCount && p.seed === params.seed; }
  function run() {
    if (raf) stopNoise();
    res = PL.generate(params);
    if (state.stage < 0 || state.stage >= STAGES.length) state.stage = STAGES.length - 1;
    buildScene();
    showValues(); showStages(); showOptions(); showSequence();
    draw();
  }

  // ── scene ─────────────────────────────────────────────────────────────
  var scene = null;
  var EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  var FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  var WIRES = ['#d2382a', '#2f9a57', '#8c8c8c', '#ffffff', '#8c8c8c'];   // red, green, grey, white
  // people for scale: flat black figures cut from a few straight lines. x is across (in body heights), y is up (0 = floor, 1 = top of the head)
  var HEAD = [[-0.035, 0.93], [0, 0.995], [0.035, 0.93], [0.02, 0.885], [-0.02, 0.885]];
  var FIGURES = [
    { h: 1.72, body: [[-0.03, 0.88], [0.03, 0.88], [0.13, 0.2], [-0.13, 0.2]],
      lines: [[[-0.05, 0.2], [-0.05, 0], [-0.09, 0]], [[0.05, 0.2], [0.05, 0], [0.01, 0]]] },
    { h: 1.8, body: [[-0.09, 0.86], [0.09, 0.86], [0.075, 0.42], [-0.075, 0.42]],
      lines: [[[-0.09, 0.84], [-0.15, 0.6], [-0.11, 0.5]], [[0.09, 0.84], [0.15, 0.62], [0.19, 0.66]], [[-0.05, 0.42], [-0.06, 0], [-0.1, 0]], [[0.05, 0.42], [0.06, 0], [0.1, 0]]] },
    { h: 1.66, body: [[-0.04, 0.87], [0.05, 0.87], [0.1, 0.4], [-0.1, 0.36]],
      lines: [[[-0.06, 0.38], [-0.16, 0.02], [-0.2, 0.04]], [[0.05, 0.4], [0.14, 0], [0.19, 0]], [[0.05, 0.8], [0.14, 0.58], [0.18, 0.62]]] },
    { h: 1.58, body: [[-0.05, 0.87], [0.05, 0.87], [0.15, 0.66], [0.13, 0.38], [0.06, 0.3], [-0.06, 0.3], [-0.13, 0.38], [-0.15, 0.66]],
      lines: [[[-0.06, 0.3], [-0.06, 0], [-0.1, 0]], [[0.06, 0.3], [0.06, 0], [0.1, 0]]] },
    { h: 1.2, body: [[-0.08, 0.85], [0.08, 0.85], [0.1, 0.36], [-0.1, 0.36]],
      lines: [[[-0.08, 0.82], [-0.2, 0.9]], [[0.08, 0.82], [0.2, 0.7]], [[-0.05, 0.36], [-0.07, 0], [-0.12, 0]], [[0.05, 0.36], [0.07, 0], [0.12, 0]]] }
  ];

  function shell(r, mode) {                            // outer faces of a set of cells: 'all', those 'left' after the paths, or those 'gone'
    var g = r.grid, out = [];
    var AX = [[g.cos, 0, g.sin], [0, 1, 0], [-g.sin, 0, g.cos]];      // world direction of the lattice axes i, j, k
    function has(i, j, k) {
      if (!PL.inBox(g, i, j, k, 1)) return false;
      if (typeof mode === 'function') return mode(PL.at(g, i, j, k));
      return mode === 'all' || (mode === 'gone') === !!g.gone[PL.at(g, i, j, k)];
    }
    for (var i = 0; i < g.nI; i++) for (var k = 0; k < g.nK; k++) {
      if (!PL.inBox(g, i, 0, k, 1)) continue;
      for (var j = 0; j < g.nJ; j++) {
        if (!has(i, j, k)) continue;
        for (var a = 0; a < 3; a++) for (var sg = -1; sg <= 1; sg += 2) {
          var d = [0, 0, 0]; d[a] = sg;
          if (has(i + d[0], j + d[1], k + d[2])) continue;
          var o = [i, j, k]; if (sg > 0) o[a] += 1;
          var b = (a + 1) % 3, c = (a + 2) % 3, q = [o.slice(), o.slice(), o.slice(), o.slice()];
          q[1][b] += 1; q[2][b] += 1; q[2][c] += 1; q[3][c] += 1;
          out.push({ pts: q.map(function (v) { return PL.world(g, v[0], v[1], v[2]); }), n: [AX[a][0] * sg, AX[a][1] * sg, AX[a][2] * sg] });
        }
      }
    }
    return out;
  }
  function buildScene() {
    var g = res.grid, id = STAGES[state.stage], n = state.stage, items = [];
    var cubes = n < 2 ? [] : res.cubes.slice(0, n >= 5 ? res.cubes.length : res.placed);   // supports appear at step 5
    if (id === 'big') cubes = cubes.filter(function (c) { return c.type === 'big'; });
    var bad = id === 'check' ? res.floating : [];
    cubes.forEach(function (c, m) {
      var kind = bad.indexOf(m) >= 0 ? 'bad' : ((id === 'big' && c.type === 'big') || (id === 'small' && c.type === 'small') || (id === 'support' && c.leg) ? 'new' : 'pipe');
      var v = PL.corners(g, c);
      EDGES.forEach(function (e) { items.push({ t: 'seg', a: v[e[0]], b: v[e[1]], kind: kind, big: c.type === 'big' }); });
      var skin = id === 'hand' && res.lit.indexOf(m) >= 0 ? 'lit' : kind === 'bad' ? 'badface' : 'face';   // a thin veil on every cube, so the frames read as volumes
      FACES.forEach(function (f) { items.push({ t: 'quad', kind: skin, pts: [v[f[0]], v[f[1]], v[f[2]], v[f[3]]] }); });
    });
    if (n >= STAGES.indexOf('screens')) res.screens.forEach(function (sc) {
      var br = PL.brace(g, res.cubes[sc.cube], sc.diag);
      if (br) items.push({ t: 'seg', a: br[0], b: br[1], kind: id === 'screens' ? 'new' : 'pipe', big: true });
      PL.screenQuads(g, res.cubes, sc).forEach(function (q) { items.push({ t: 'quad', kind: 'screen', pts: q }); });
    });
    if (id === 'hand') res.cables.forEach(function (cb) {
      var pts = PL.cablePoints(g, res.cubes, cb);
      for (var m = 0; m < pts.length - 1; m++) items.push({ t: 'seg', a: pts[m], b: pts[m + 1], kind: 'cable', colour: WIRES[cb.colour] });
    });
    if (n >= 1) [[0, 0.42], [2, 0.7], [1, 0.25], [3, 0.6]].forEach(function (w, m) {       // a few people on the paths
      var leg = res.paths[w[0] % res.paths.length], q = leg[Math.round((leg.length - 1) * w[1])];
      items.push({ t: 'person', at: [q[0], q[1], 0], fig: FIGURES[(m + res.params.seed) % FIGURES.length] });
    });
    scene = { items: items, id: id, count: cubes.length, bad: bad.length, lattice: n < 4 ? shell(res, n === 0 ? 'all' : 'left') : null, gone: n === 1 ? shell(res, 'gone') : null };
  }

  // ── 3D view on a 2D canvas ────────────────────────────────────────────
  var cv = $('view'), ctx = cv.getContext('2d');
  var cam = { yaw: -0.62, pitch: 0.5, zoom: 1 };
  var css = getComputedStyle(document.documentElement);
  function col(name) { return css.getPropertyValue(name).trim(); }
  var C = { ink: col('--ink'), zinc: col('--zinc'), line: col('--line'), warn: col('--warn'), dot: col('--dot'), floor: col('--floor') };

  function fit(canvas, c2) {
    var dpr = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    c2.clearRect(0, 0, w, h);
    return [w, h];
  }
  function projector(g, view, w, h) {
    var SW = g.W, SD = g.D, SH = g.H, ext = Math.sqrt(SW * SW + SD * SD);
    var scale = view.zoom * Math.min(w / (ext * 1.12), h / (ext * 0.62 + SH * 0.9));
    var cy0 = Math.cos(view.yaw), sy0 = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch), far = ext * 3.2;
    function P(pt) {
      var dx = pt[0] - SW / 2, dy = pt[1] - SD / 2, dz = pt[2] - SH * 0.36;
      var x1 = dx * cy0 - dy * sy0, y1 = dx * sy0 + dy * cy0;
      var depth = y1 * cp - dz * sp, up = y1 * sp + dz * cp, f = 1;      // parallel projection: no perspective
      return [w / 2 + x1 * scale * f, h / 2 - up * scale * f, depth, f];
    }
    P.scale = scale; P.dir = [sy0 * cp, cy0 * cp, -sp];
    return P;
  }
  function trace(c2, P, pts, close) {
    c2.beginPath();
    pts.forEach(function (pt, n) { var q = P(pt); if (n) c2.lineTo(q[0], q[1]); else c2.moveTo(q[0], q[1]); });
    if (close) c2.closePath();
  }
  // The figure of the paths in plan: the strips of the paths, with every corner between two of them filled by an arc of radius R
  // that touches both (a circle rolled into the corner). A large R draws the junction out into long points along the paths.
  // Returned as small polygons, one per 0.1 m square.
  function pathFigure(r) {
    if (r._figure) return r._figure;
    var g = r.grid, half = r.params.path / 2, R = 2.6, S = 0.1, pad = Math.ceil((R + 0.3) / S);
    var nx = Math.round(g.W / S) + 2 * pad, ny = Math.round(g.D / S) + 2 * pad, d = [], f = [], rim = [], x, y, n;
    function dist(pts, px, py) {
      var best = 1e9;
      for (var n = 0; n < pts.length - 1; n++) {
        var ax = pts[n][0], ay = pts[n][1], dx = pts[n + 1][0] - ax, dy = pts[n + 1][1] - ay, len = dx * dx + dy * dy || 1;
        var t = ((px - ax) * dx + (py - ay) * dy) / len;
        if (n === 0 && t < 0) { /* past the edge of the box: the strip runs on */ } else t = Math.max(0, Math.min(1, t));
        var ex = px - ax - dx * t, ey = py - ay - dy * t; best = Math.min(best, ex * ex + ey * ey);
      }
      return Math.sqrt(best);
    }
    function all(px, py) { var best = 1e9; r.paths.forEach(function (pts) { best = Math.min(best, dist(pts, px, py)); }); return best; }
    for (y = 0; y <= ny; y++) for (x = 0; x <= nx; x++) {
      var px = (x - pad) * S, py = (y - pad) * S, best = 1e9;
      best = all(px, py);
      d.push(best);
      if (best >= half + R && best < half + R + 1.5 * S) {                      // where the centre of the rolling circle can sit:
        var gx = all(px + 0.01, py) - all(px - 0.01, py), gy = all(px, py + 0.01) - all(px, py - 0.01), gl = Math.sqrt(gx * gx + gy * gy) || 1, off = best - half - R;
        rim.push([px - gx / gl * off, py - gy / gl * off]);                      // moved onto the line at exactly half + R from the paths
      }
    }
    for (y = 0; y <= ny; y++) for (x = 0; x <= nx; x++) {
      var qx = (x - pad) * S, qy = (y - pad) * S, near = 1e9, m = d[y * (nx + 1) + x];
      if (m >= half + R) { f.push(-1); continue; }
      for (n = 0; n < rim.length; n++) { var ex = qx - rim[n][0], ey = qy - rim[n][1], e = ex * ex + ey * ey; if (e < near) near = e; }
      f.push(Math.max(half - m, Math.sqrt(near) - R));                                  // positive inside the figure
    }
    var out = [];
    for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) {
      var c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], v = c.map(function (q) { return f[q[1] * (nx + 1) + q[0]]; }), poly = [];
      if (v[0] <= 0 && v[1] <= 0 && v[2] <= 0 && v[3] <= 0) continue;
      for (var e2 = 0; e2 < 4; e2++) {
        var a = c[e2], b = c[(e2 + 1) % 4], va = v[e2], vb = v[(e2 + 1) % 4];
        if (va > 0) poly.push([(a[0] - pad) * S, (a[1] - pad) * S]);
        if ((va > 0) !== (vb > 0)) { var t = va / (va - vb); poly.push([(a[0] + (b[0] - a[0]) * t - pad) * S, (a[1] + (b[1] - a[1]) * t - pad) * S]); }
      }
      if (poly.length > 2) out.push(poly);
    }
    return (r._figure = out);
  }
  function drawFloor(c2, P, r, showPaths, small) {      // the viewer gets the paths as a grey figure inside the outline of the box; the thumbnails a dotted outline
    var g = r.grid, box = [[0, 0, 0], [g.W, 0, 0], [g.W, g.D, 0], [0, g.D, 0]];
    c2.lineCap = 'round'; c2.globalAlpha = 1; c2.setLineDash([]);
    if (small) {
      c2.strokeStyle = C.zinc; c2.lineWidth = 1; c2.setLineDash([0.5, 3]);
      trace(c2, P, box, true); c2.stroke();
      if (showPaths) r.paths.forEach(function (pts) { trace(c2, P, pts.map(function (q) { return [q[0], q[1], 0]; })); c2.stroke(); });
      c2.setLineDash([]);
      return;
    }
    if (!showPaths) { trace(c2, P, box, true); c2.fillStyle = C.floor; c2.fill(); return; }
    // the paths as one grey figure on the white sheet: where two of them meet, the corner between them is rounded off
    c2.strokeStyle = C.zinc; c2.lineWidth = 1; trace(c2, P, box, true); c2.stroke();
    c2.save(); trace(c2, P, box, true); c2.clip();
    c2.beginPath();
    pathFigure(r).forEach(function (poly) {
      poly.forEach(function (pt, n) { var q = P([pt[0], pt[1], 0]); if (n) c2.lineTo(q[0], q[1]); else c2.moveTo(q[0], q[1]); });
    });                                                // no closePath: fill closes each piece itself, and closing thousands of them one by one is what made turning the view slow
    c2.fillStyle = C.floor; c2.fill(); c2.restore();
    c2.strokeStyle = C.zinc; c2.lineWidth = 1; c2.setLineDash([2, 5]);
    r.paths.forEach(function (pts) { trace(c2, P, pts.map(function (q) { return [q[0], q[1], 0]; })); c2.stroke(); });
    c2.setLineDash([]);
  }

  function draw() {
    if (!scene) return;
    var wh = fit(cv, ctx), g = res.grid, P = projector(g, cam, wh[0], wh[1]), scale = P.scale;
    drawFloor(ctx, P, res, state.stage >= 1);
    if (scene.id === 'screens' && !noise) {                 // where the screens look: from the meeting point out to every large cube
      ctx.save(); ctx.strokeStyle = C.warn; ctx.lineWidth = 0.8; ctx.setLineDash([2, 3]); ctx.globalAlpha = 0.9;
      var m0 = P([res.centre[0], res.centre[1], 0]);
      res.screens.forEach(function (sc) {
        var o = PL.centre(g, res.cubes[sc.cube]), q = P([o[0], o[1], 0]);
        ctx.beginPath(); ctx.moveTo(m0[0], m0[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      });
      ctx.restore();
    }
    function solid(faces, side, rgb, fill, line, stroke) {     // side: 1 = faces turned to the viewer, -1 = turned away, 0 = all
      var vis = [];
      faces.forEach(function (f) {
        var t = f.n[0] * P.dir[0] + f.n[1] * P.dir[1] + f.n[2] * P.dir[2];
        if (side && (t < 0) !== (side > 0)) return;
        var q = f.pts.map(P);
        vis.push([(q[0][2] + q[2][2]) / 2, q, 1 + 0.06 * f.n[2] - 0.05 * Math.abs(f.n[0])]);
      });
      vis.sort(function (u, v) { return v[0] - u[0]; });
      ctx.lineWidth = 0.5;
      vis.forEach(function (v) {
        var q = v[1];
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.lineTo(q[3][0], q[3][1]); ctx.closePath();
        ctx.globalAlpha = fill; ctx.fillStyle = 'rgb(' + Math.round(rgb[0] * v[2]) + ',' + Math.round(rgb[1] * v[2]) + ',' + Math.round(rgb[2] * v[2]) + ')'; ctx.fill();
        ctx.globalAlpha = line; ctx.strokeStyle = stroke || C.zinc; ctx.stroke();
      });
      ctx.globalAlpha = 1;
    }
    var CELL = [226, 226, 226], BLACK = [14, 14, 14], n0 = state.stage;
    if (scene.lattice) {                               // the box as filled cells
      if (n0 === 0) solid(scene.lattice, 1, BLACK, 1, 0.9, '#ffffff');
      else solid(scene.lattice, -1, CELL, n0 === 1 ? 0.35 : 0.3, 0.1);
    }
    if (scene.gone) solid(scene.gone, 1, BLACK, 0.92, 0.7, '#ffffff');   // the cells being deleted
    var show = noise ? Math.max(0, Math.min(1, (noise.t - 0.84) / 0.14)) : 1;   // the cells that are left turn into the frames at the end
    if (noise && show < 1) {                           // the cells still there, as a solid
      var times = clearTimes(res), tn = noise.t;
      solid(shell(res, function (id) { return times[id] > tn; }), 1, BLACK, 1 - show, 0.9 * (1 - show), '#ffffff');
    }
    var list = scene.items.map(function (it) {
      var o = { it: it };
      if (it.t === 'seg') { o.a = P(it.a); o.b = P(it.b); o.d = (o.a[2] + o.b[2]) / 2; }
      else if (it.t === 'person') { o.a = P(it.at); o.b = P([it.at[0], it.at[1], it.fig.h]); o.d = (o.a[2] + o.b[2]) / 2; }
      else { o.p = it.pts.map(P); o.d = (o.p[0][2] + o.p[2][2]) / 2 + (it.kind === 'screen' ? -0.05 : 0.02); }
      return o;
    });
    list.sort(function (u, v) { return v.d - u.d; });
    var dmin = 1e9, dmax = -1e9;
    list.forEach(function (o) { if (o.d < dmin) dmin = o.d; if (o.d > dmax) dmax = o.d; });
    ctx.lineCap = 'round';
    list.forEach(function (o) {
      var fog = 1 - 0.3 * (o.d - dmin) / Math.max(1e-6, dmax - dmin), it = o.it;
      if (noise) { if (show <= 0) return; if (it.t === 'person' && noise.t < 0.9) return; }
      if (it.t === 'seg') {
        var base = Math.max(1, 0.04 * scale * o.a[3]);       // 40 × 40 mm square tube, to scale
        ctx.beginPath(); ctx.moveTo(o.a[0], o.a[1]); ctx.lineTo(o.b[0], o.b[1]);
        if (it.kind === 'bad') { ctx.strokeStyle = C.warn; ctx.globalAlpha = 1; ctx.lineWidth = base + 1.4; }
        else if (it.kind === 'cable') {
          ctx.globalAlpha = 1;
          if (it.colour === '#ffffff') { ctx.lineCap = 'butt'; ctx.strokeStyle = '#6b6b6b'; ctx.lineWidth = 1.9; ctx.stroke(); ctx.lineCap = 'round'; }   // white needs an edge to be seen
          ctx.strokeStyle = it.colour; ctx.lineWidth = 0.9;
        }
        else if (it.kind === 'new') { ctx.strokeStyle = C.ink; ctx.globalAlpha = 1; ctx.lineWidth = base + 0.6; }
        else { ctx.strokeStyle = scene.id === 'small' || scene.id === 'big' || scene.id === 'support' ? C.zinc : C.ink; ctx.globalAlpha = fog; ctx.lineWidth = base; }
        if (noise) ctx.globalAlpha *= show;
        ctx.stroke();
      } else if (it.t === 'person') {
        var ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1], hgt = Math.sqrt(ux * ux + uy * uy), wide = it.fig.h * scale * o.a[3];
        ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.strokeStyle = C.ink;
        if (hgt < wide * 0.2) { ctx.beginPath(); ctx.arc(o.a[0], o.a[1], wide * 0.1, 0, 6.2832); ctx.fill(); }      // seen from above
        else {
          ux /= hgt; uy /= hgt;
          var at = function (q) { return [o.a[0] + ux * hgt * q[1] - uy * wide * q[0], o.a[1] + uy * hgt * q[1] + ux * wide * q[0]]; };
          var path = function (pts) { ctx.beginPath(); pts.forEach(function (q, m) { var v = at(q); if (m) ctx.lineTo(v[0], v[1]); else ctx.moveTo(v[0], v[1]); }); };
          path(it.fig.body); ctx.closePath(); ctx.fill();
          path(HEAD); ctx.closePath(); ctx.fill();
          ctx.lineWidth = Math.max(1, wide * 0.022); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
          it.fig.lines.forEach(function (ln) { path(ln); ctx.stroke(); });
          ctx.lineCap = 'round';
        }
      } else {
        ctx.beginPath(); o.p.forEach(function (q, m) { if (m) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath();
        if (it.kind === 'lit') { ctx.globalAlpha = 0.85; ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.globalAlpha = 0.8; ctx.strokeStyle = C.ink; ctx.lineWidth = 0.5; ctx.stroke(); }
        else if (it.kind === 'face') { ctx.globalAlpha = 0.2; ctx.fillStyle = '#ffffff'; ctx.fill(); }
        else if (it.kind === 'badface') { ctx.globalAlpha = 0.14; ctx.fillStyle = C.warn; ctx.fill(); }
        else { ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.fill(); }
      }
    });
    ctx.globalAlpha = 1;
    if (scene.lattice && n0 >= 1) solid(scene.lattice, 1, CELL, n0 === 1 ? 0.12 : 0.2, n0 === 1 ? 0.3 : 0.22);   // the near faces, over what is inside
  }

  // ── denoise: the box as solid cells; once the form is fixed, the cells it does not use are taken away one by one and it is left ──
  var noise = null, raf = 0;
  function clearTimes(r) {                             // for every cell, the moment it is taken away; the cells of the cubes never are
    if (r._clear) return r._clear;
    var g = r.grid, t = new Float32Array(g.size).fill(2), used = {};
    r.cubes.forEach(function (c) {
      for (var a = 0; a < c.n; a++) for (var b = 0; b < c.n; b++) for (var d = 0; d < c.n; d++) used[PL.at(g, c.i + a, c.j + b, c.k + d)] = 1;
    });
    for (var i = 0; i < g.nI; i++) for (var j = 0; j < g.nJ; j++) for (var k = 0; k < g.nK; k++) {
      if (!PL.inBox(g, i, j, k, 1)) continue;
      var id = PL.at(g, i, j, k);
      if (used[id]) continue;
      var p0 = PL.world(g, i, j, k), p1 = PL.world(g, i + 1, j + 1, k + 1), x = (p0[0] + p1[0]) / 2, y = (p0[1] + p1[1]) / 2, z = (p0[2] + p1[2]) / 2;
      var deep = Math.min(1, Math.max(0, Math.min(x, g.W - x, y, g.D - y, g.H - z) / (g.H / 2)));   // from the outside in, loosely
      t[id] = 0.04 + 0.76 * (0.72 * PL.h32(r.params.seed, i, j, k, 71) / 4294967296 + 0.28 * deep);
    }
    return (r._clear = t);
  }
  function stopNoise() { if (raf) cancelAnimationFrame(raf); raf = 0; noise = null; $('denoise').textContent = 'Denoise'; }
  function setNoise(t) { noise = t === null ? null : { t: t }; draw(); }      // also used to step the sequence from outside
  window.PixelLogicDenoise = setNoise;
  $('denoise').addEventListener('click', function () {
    if (raf) { stopNoise(); draw(); return; }
    stopPlay(); if (state.stage < STAGES.indexOf('screens')) setStage(STAGES.length - 1);
    $('denoise').textContent = 'Stop';
    var t0 = 0, DUR = 4800;
    (function step(now) {
      if (!t0) t0 = now;
      var t = (now - t0) / DUR;
      if (t >= 1) { stopNoise(); draw(); return; }
      noise = { t: t }; draw();
      raf = requestAnimationFrame(step);
    })(performance.now());
  });

  // ── the other options, as a catalogue of small black models ───────────
  //    No lines on the black: the volume is in the tone. A face takes one of three blacks by the way it looks (up, to one side,
  //    to the other); the closed, lit cubes stay white with a black edge. The models are worked out point by point, keeping the
  //    nearest face at each (a depth buffer, finer than the canvas and then averaged down), so cubes of two sizes hide each other
  //    correctly and no paper shows between two faces. They are drawn once.
  var THUMB = { yaw: -0.62, pitch: 0.62, zoom: 1.02 };
  var TONES = [0, 0x5c, 0x0a, 0x2b];                    // nothing, top, the side turned left on the sheet, the side turned right
  function drawThumb(canvas, r) {
    var c2 = canvas.getContext('2d'), wh = fit(canvas, c2), g = r.grid, P = projector(g, THUMB, wh[0], wh[1]);
    drawFloor(c2, P, r, true, true);
    var ow = canvas.width, oh = canvas.height, T = ow / wh[0], ss = T >= 2 ? 2 : 3, R = T * ss, W = ow * ss, H = oh * ss;
    if (!W || !H) return;
    var cy = Math.cos(THUMB.yaw), sy = Math.sin(THUMB.yaw), x, y, id, n;
    var zb = new Float32Array(W * H).fill(1e9), cls = new Uint8Array(W * H);   // per point: depth, and 1 top · 2 left · 3 right, + 4 on a lit cube
    r.cubes.forEach(function (c, m) {
      var v = PL.corners(g, c), mid = PL.centre(g, c), lit = r.lit.indexOf(m) >= 0 ? 4 : 0;
      FACES.forEach(function (f) {
        var a = v[f[0]], e = v[f[2]], nx = (a[0] + e[0]) / 2 - mid[0], ny = (a[1] + e[1]) / 2 - mid[1], nz = (a[2] + e[2]) / 2 - mid[2];
        if (nx * P.dir[0] + ny * P.dir[1] + nz * P.dir[2] >= 0) return;      // turned away
        var k = (nz > 1e-6 ? 1 : nx * cy - ny * sy < 0 ? 2 : 3) + lit;
        var q = f.map(function (i) { var s = P(v[i]); return [s[0] * R, s[1] * R, s[2]]; });
        [[q[0], q[1], q[2]], [q[0], q[2], q[3]]].forEach(function (t) {     // the face as two triangles
          var x0 = Math.max(0, Math.floor(Math.min(t[0][0], t[1][0], t[2][0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(t[0][0], t[1][0], t[2][0])));
          var y0 = Math.max(0, Math.floor(Math.min(t[0][1], t[1][1], t[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(t[0][1], t[1][1], t[2][1])));
          var den = (t[1][1] - t[2][1]) * (t[0][0] - t[2][0]) + (t[2][0] - t[1][0]) * (t[0][1] - t[2][1]);
          if (Math.abs(den) < 1e-9) return;
          for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
            var px = x + 0.5 - t[2][0], py = y + 0.5 - t[2][1];
            var l0 = ((t[1][1] - t[2][1]) * px + (t[2][0] - t[1][0]) * py) / den, l1 = ((t[2][1] - t[0][1]) * px + (t[0][0] - t[2][0]) * py) / den, l2 = 1 - l0 - l1;
            if (l0 < -1e-4 || l1 < -1e-4 || l2 < -1e-4) continue;
            var d = l0 * t[0][2] + l1 * t[1][2] + l2 * t[2][2], id = y * W + x;
            if (d < zb[id] - 1e-5) { zb[id] = d; cls[id] = k; }
          }
        });
      });
    });
    for (n = 1; n <= 3; n++) for (y = n; y < H - n; y++) for (x = n; x < W - n; x++) {   // a stray point where two cubes meet takes the face its neighbours agree on
      id = y * W + x; var l = id - n, rt = id + n, u = id - n * W, dn = id + n * W;
      if (cls[l] && cls[l] === cls[rt] && cls[u] === cls[dn] && cls[l] === cls[u] && Math.abs(zb[l] - zb[rt]) < 0.15 && Math.abs(zb[u] - zb[dn]) < 0.15 &&
          (cls[id] !== cls[l] || Math.abs(zb[id] - (zb[l] + zb[rt]) / 2) > 0.1)) { cls[id] = cls[l]; zb[id] = (zb[l] + zb[rt]) / 2; }
    }
    var val = new Uint8Array(W * H), on = new Uint8Array(W * H), edge = new Uint8Array(W * H);
    for (id = 0; id < W * H; id++) if (cls[id]) { on[id] = 1; val[id] = cls[id] > 4 ? 255 : TONES[cls[id]]; }
    function edged(i, j) {                                  // a black line where white meets the paper, the black, or another white face
      var a = cls[i], b = cls[j], wa = !a || a > 4, wb = !b || b > 4;
      if (!a && !b) return false;
      if (wa !== wb) return true;
      return wa && (!a || !b || a !== b || Math.abs(zb[i] - zb[j]) > 0.15);
    }
    for (y = 0; y < H - 1; y++) for (x = 0; x < W - 1; x++) { id = y * W + x; if (edged(id, id + 1) || edged(id, id + W)) edge[id] = 1; }
    var rad = Math.max(1, Math.round(0.3 * R));          // the line is 0.6 px wide
    for (y = rad; y < H - rad; y++) for (x = rad; x < W - rad; x++) {
      if (!edge[y * W + x]) continue;
      for (var dy = -rad; dy <= rad; dy++) for (var dx = -rad; dx <= rad; dx++) if (dx * dx + dy * dy <= rad * rad + 1) { id = (y + dy) * W + x + dx; val[id] = 0x0a; on[id] = 1; }
    }
    var img = c2.getImageData(0, 0, ow, oh), D = img.data;
    for (y = 0; y < oh; y++) for (x = 0; x < ow; x++) {
      var sv = 0, sa = 0;
      for (var b = 0; b < ss; b++) for (var a = 0; a < ss; a++) { id = (y * ss + b) * W + x * ss + a; sa += on[id]; sv += val[id] * on[id]; }
      if (!sa) continue;
      var al = sa / (ss * ss), tone = sv / sa, o = (y * ow + x) * 4;
      for (n = 0; n < 3; n++) D[o + n] = Math.round(tone * al + D[o + n] * (1 - al));
      D[o + 3] = Math.round(255 * al + D[o + 3] * (1 - al));
    }
    c2.putImageData(img, 0, 0);
  }
  var thumbs = false;
  function showOptions() {
    if (!thumbs) {
      $('options').innerHTML = options.map(function (r, m) {
        var p = r.params;
        return '<button type="button" class="opt" data-n="' + m + '"><canvas></canvas><span class="cap"><b>' + ('00' + p.seed).slice(-3) + '</b>' +
          (p.tilt ? '45°' : '90°') + ' · ' + p.bigCount + ' + ' + p.smallCount + '</span></button>';
      }).join('');
      var cs = $('options').querySelectorAll('canvas');
      [].forEach.call(cs, function (c, m) { setTimeout(function () { drawThumb(c, options[m]); }, 30 * m); });   // one at a time, after the tool itself is on the page
      thumbs = true;
    }
    var bs = $('options').querySelectorAll('button');
    for (var n = 0; n < bs.length; n++) { var on = same(options[n]); bs[n].classList.toggle('on', on); bs[n].setAttribute('aria-pressed', String(on)); }
  }
  $('options').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var p = options[+b.dataset.n].params;
    stopPlay(); params.tilt = p.tilt; params.bigCount = p.bigCount; params.smallCount = p.smallCount; params.seed = p.seed; state.stage = -1; run();
  });

  var drag = null, turning = 0;
  cv.addEventListener('pointerdown', function (ev) { drag = { x: ev.clientX, y: ev.clientY }; cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    cam.yaw += (ev.clientX - drag.x) * 0.008;
    cam.pitch = Math.max(0, Math.min(1.5708, cam.pitch + (ev.clientY - drag.y) * 0.006));
    drag = { x: ev.clientX, y: ev.clientY };
    if (!turning) turning = requestAnimationFrame(function () { turning = 0; draw(); });   // one drawing per frame, however many moves the mouse reports
  });
  cv.addEventListener('pointerup', function () { drag = null; });
  cv.addEventListener('pointercancel', function () { drag = null; });
  cv.addEventListener('keydown', function (ev) {
    var hit = true;
    if (ev.key === 'ArrowLeft') cam.yaw -= 0.1; else if (ev.key === 'ArrowRight') cam.yaw += 0.1;
    else if (ev.key === 'ArrowUp') cam.pitch = Math.min(1.5708, cam.pitch + 0.08);
    else if (ev.key === 'ArrowDown') cam.pitch = Math.max(0, cam.pitch - 0.08); else hit = false;
    if (hit) { ev.preventDefault(); draw(); }
  });
  var VIEWS = { axo: [-0.62, 0.5], plan: [0, 1.5708], front: [0, 0] };
  Object.keys(VIEWS).forEach(function (name) {
    $('v-' + name).addEventListener('click', function () { cam.yaw = VIEWS[name][0]; cam.pitch = VIEWS[name][1]; draw(); });
  });
  $('z-in').addEventListener('click', function () { cam.zoom = Math.min(3, cam.zoom * 1.2); draw(); });
  $('z-out').addEventListener('click', function () { cam.zoom = Math.max(0.5, cam.zoom / 1.2); draw(); });
  if (window.ResizeObserver) new ResizeObserver(draw).observe(cv); else window.addEventListener('resize', draw);

  // ── stages ────────────────────────────────────────────────────────────
  var STAGE = {
    cells: ['Cells', 'The available box, 12 × 10 × 5 m, is divided into 0.5 m cells. Everything that follows happens in these cells. Turning the cells 45° gives the original scheme.'],
    paths: ['Paths', 'A random point is picked on each of the four sides, and one in the middle. Opposite sides are joined through the middle point, which gives a cross. The cells along it are deleted up to 2 m, before any cube exists.'],
    big: ['Large cubes', 'The 2 m cubes go to random cells of what is left, at any height. They do not have to stand on the floor, but none sits one cell above it: nothing fits under a cube there.'],
    small: ['Small cubes', 'The 1 m cubes go to random cells against a cube that is already there. Their number is an input of its own, separate from the large cubes.'],
    check: ['Check', 'Every cube must be connected to the ground through other cubes. The ones that are not, single cubes or whole clusters hanging in the air, are marked.'],
    support: ['Support', 'Going from the lowest cube up: a cube on the floor is a foot. A cube with no foot among the cubes joined to it within the leg spacing gets a leg, 1 m cubes from the floor, under it where the cells allow and against its side where it sits half a module off. Then every cluster is checked for balance.'],
    screens: ['Screens', 'Each large cube gets two screens, back to back, hung from the middle of its top diagonal so that their angle can be set. The inner one looks at the place where the paths meet, the outer one away from it, so the screens stand radially around the middle: the works can be seen from inside the structure and from anywhere around it.'],
    hand: ['By hand', 'The last step is not generated. A person closes and lights some cubes to calm the density of frames, and lets a few cables hang between them in colour: a strand or two over a span, some slack enough to lie on the floor, a loose end dropped to it here and there.']
  };
  function showStages() {
    var html = '';
    STAGES.forEach(function (id, n) {
      html += '<button type="button" class="stage' + (n === state.stage ? ' on' : '') + '" data-n="' + n + '" aria-pressed="' + (n === state.stage) + '">' +
        '<b>' + n + '</b>' + STAGE[id][0] + '</button>';
    });
    $('stages').innerHTML = html;
    var id = STAGES[state.stage], extra = '';
    if (id === 'check') extra = res.floating.length ? res.floating.length + ' floating' : 'nothing floats';
    else if (id === 'support') extra = '+' + res.bom.legs + ' support cubes';
    else if (id === 'paths') extra = res.deleted + ' cells deleted';
    else if (id === 'cells') extra = res.cells.toLocaleString('en-US') + ' cells';
    else if (id === 'hand') extra = res.lit.length + ' lit cubes, ' + res.cables.length + ' cables';
    else if (scene.count) extra = scene.count + ' ' + 'cubes';
    $('stage-note').innerHTML = '<b>' + STAGE[id][0] + '</b> ' + STAGE[id][1] + (extra ? ' <span class="num">' + extra + '</span>' : '');
  }
  $('stages').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    stopPlay(); if (raf) stopNoise(); setStage(+b.dataset.n);
  });
  function setStage(n) { state.stage = n; buildScene(); showStages(); draw(); }
  var timer = null;
  function stopPlay() { if (timer) { clearInterval(timer); timer = null; $('play').textContent = 'Play the sequence'; } }
  function startPlay() {
    if (raf) stopNoise();
    setStage(0);
    $('play').textContent = 'Stop';
    timer = setInterval(function () {
      if (state.stage >= STAGES.length - 1) { stopPlay(); return; }
      setStage(state.stage + 1);
    }, 1400);
  }
  $('play').addEventListener('click', function () {
    if (timer) { stopPlay(); return; }
    startPlay();
  });
  // the sequence plays by itself once, the first time the drawing comes into view; not if the visitor has already touched the tool
  var touched = false;
  ['pointerdown', 'keydown', 'input'].forEach(function (t) { document.addEventListener(t, function () { touched = true; }, true); });
  if (window.IntersectionObserver && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var seen = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      seen.disconnect();
      if (!touched && !timer && !raf) startPlay();
    }, { threshold: 0.6 });
    seen.observe(cv);
  }

  $('shuffle').addEventListener('click', function () { params.seed = 1 + Math.floor(Math.random() * 999); run(); });

  // ── the sequence as eight plans of the current option, all in one drawing convention ──
  //    reference grid: faint lines · removed: light dashes · existing: thin outline, pale fill · added by the step: solid
  //    the operation itself: vermilion · supports: hatched · by hand: lamp symbol and dash-dot lines
  var SEQ = [
    ['Subdivide', 'The available box is divided into 0.5 m cells.'],
    ['Carve circulation', 'A point on each side and one in the middle. The cells along the cross between them are removed.'],
    ['Place large cubes', 'The 2 m cubes land at random in what is left, at any height.'],
    ['Attach small cubes', 'The 1 m cubes land at random against a cube already there.'],
    ['Detect floating cubes', 'The cubes that do not reach the floor through other cubes are marked.'],
    ['Generate supports', 'A cube without a foot within the leg spacing gets a leg of cubes from the floor.'],
    ['Insert screens', 'Two screens, back to back, in each large cube: one faces the middle, one faces out.'],
    ['Finish by hand', 'Some cubes are closed and lit, and a few cables are hung between them.']
  ];
  function showSequence() {
    var g = res.grid, W = g.W, D = g.D, half = res.params.path / 2;
    function f(v) { return (+v.toFixed(3)).toString(); }
    function near(x, y) {                              // is this point on a path?
      return res.paths.some(function (pts) {
        for (var n = 0; n < pts.length - 1; n++) {
          var ax = pts[n][0], ay = pts[n][1], bx = pts[n + 1][0] - ax, by = pts[n + 1][1] - ay;
          var t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1)));
          var dx = x - ax - bx * t, dy = y - ay - by * t;
          if (dx * dx + dy * dy < half * half) return true;
        }
        return false;
      });
    }
    var cols = Math.round(W / (g.tilt ? g.s * Math.SQRT2 : g.s)), rows = Math.round(D / g.s), cw = W / cols, ch = D / rows, a, b;
    var keep = [], full = '', kept = '', edge = '';
    for (a = 0; a < cols; a++) { keep.push([]); for (b = 0; b < rows; b++) keep[a].push(!near((a + 0.5) * cw, (b + 0.5) * ch)); }
    for (a = 0; a <= cols; a++) full += 'M' + f(a * cw) + ' 0V' + f(D);
    for (b = 0; b <= rows; b++) full += 'M0 ' + f(b * ch) + 'H' + f(W);
    for (a = 0; a < cols; a++) for (b = 0; b < rows; b++) {
      var x = a * cw, y = D - (b + 1) * ch;
      if (keep[a][b]) kept += 'M' + f(x) + ' ' + f(y) + 'h' + f(cw) + 'v' + f(ch) + 'h' + f(-cw) + 'z';
      else {                                           // the outline of what was removed, where it meets what is left
        if (a > 0 && keep[a - 1][b]) edge += 'M' + f(x) + ' ' + f(y) + 'v' + f(ch);
        if (a < cols - 1 && keep[a + 1][b]) edge += 'M' + f(x + cw) + ' ' + f(y) + 'v' + f(ch);
        if (b > 0 && keep[a][b - 1]) edge += 'M' + f(x) + ' ' + f(y + ch) + 'h' + f(cw);
        if (b < rows - 1 && keep[a][b + 1]) edge += 'M' + f(x) + ' ' + f(y) + 'h' + f(cw);
      }
    }
    var foot = res.cubes.map(function (c, m) {           // plan footprint of each cube, lowest first
      var v = PL.corners(g, c), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z1 = -1e9;
      v.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); z1 = Math.max(z1, q[2]); });
      return { m: m, c: c, x0: x0, x1: x1, y0: y0, y1: y1, z: z1 };
    });
    foot.sort(function (u, v) { return u.z - v.z; });
    function cubes(upto, cls) {
      var under = '', over = '';                         // what the step acts on is drawn on top
      foot.forEach(function (q) {
        var k = q.m < upto ? cls(q.c, q.m) : '';
        if (!k) return;
        var X = f(q.x0), Y = f(D - q.y1), w = q.x1 - q.x0, h = q.y1 - q.y0, cx = (q.x0 + q.x1) / 2, cy = D - (q.y0 + q.y1) / 2;
        var r = '<rect x="' + X + '" y="' + Y + '" width="' + f(w) + '" height="' + f(h) + '" class="' + k + '"/>';
        if (k === 'f') r += '<path d="M' + X + ' ' + Y + 'l' + f(w) + ' ' + f(h) + 'M' + f(q.x1) + ' ' + Y + 'l' + f(-w) + ' ' + f(h) + '" class="fx"/>';   // crossed: nothing under it
        if (k === 'l') r += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="0.2" class="lamp"/><path d="M' + f(cx - 0.14) + ' ' + f(cy - 0.14) + 'l0.28 0.28M' + f(cx + 0.14) + ' ' + f(cy - 0.14) + 'l-0.28 0.28" class="lamp"/>';
        if (k === 'e' || k === 'hl') under += r; else over += r;
      });
      return under + over;
    }
    function point(x, y) { return '<circle cx="' + f(x) + '" cy="' + f(D - y) + '" r="0.36" class="pr"/><circle cx="' + f(x) + '" cy="' + f(D - y) + '" r="0.13" class="pt"/>'; }
    function line(pts, cls) { return '<polyline points="' + pts.map(function (q) { return f(q[0]) + ',' + f(D - q[1]); }).join(' ') + '" class="' + cls + '"/>'; }
    var box = '<rect x="0" y="0" width="' + f(W) + '" height="' + f(D) + '" class="bx"/>';
    var ref = '<path d="' + kept + '" class="gr"/><path d="' + edge + '" class="rm"/>' + box, n1 = res.placed, nAll = res.cubes.length;
    var isBig = function (c) { return c.type === 'big'; };
    var screens = function (cls) { return res.screens.map(function (sc) { return PL.screenQuads(g, res.cubes, sc).map(function (q) { return line([q[0], q[1]], cls); }).join(''); }).join(''); };
    var art = [
      '<defs><pattern id="seq-hatch" patternUnits="userSpaceOnUse" width="0.2" height="0.2" patternTransform="rotate(45)"><rect width="0.2" height="0.2" fill="#fff"/><path d="M0 0V0.2" stroke="#2a2a2a" stroke-width="0.07"/></pattern></defs>' +
        '<path d="' + full + '" class="g0"/>' + box,
      '<path d="' + kept + '" class="g1"/><path d="' + edge + '" class="rm"/>' + box + res.paths.map(function (p) { return line(p, 'op'); }).join('') +
        res.paths.map(function (p) { return point(p[0][0], p[0][1]); }).join('') + point(res.centre[0], res.centre[1]),
      ref + cubes(n1, function (c) { return isBig(c) ? 'a' : ''; }),
      ref + cubes(n1, function (c) { return isBig(c) ? 'e' : 'a'; }),
      ref + cubes(n1, function (c, m) { return res.floating.indexOf(m) >= 0 ? 'f' : 'e'; }),
      ref + cubes(nAll, function (c) { return c.leg ? 'h' : 'e'; }),
      ref + cubes(nAll, function (c) { return c.leg ? 'hl' : 'e'; }) + screens('s'),
      ref + cubes(nAll, function (c, m) { return res.lit.indexOf(m) >= 0 ? 'l' : c.leg ? 'hl' : 'e'; }) + screens('s2') +
        res.cables.map(function (cb) { return line(PL.cablePoints(g, res.cubes, cb), 'c'); }).join('')
    ];
    var num = function (n) { return n.toLocaleString('en-US'); };
    var note = [num(res.cells) + ' cells', num(res.deleted) + ' cells removed', res.bom.big + ' large cubes', res.bom.small + ' small cubes',
      res.floating.length ? res.floating.length + ' floating cubes' : 'nothing floats', '+' + res.bom.legs + ' support cubes', res.bom.screens + ' screens', res.lit.length + ' lit · ' + res.cables.length + ' cables'];
    $('seq').innerHTML = art.map(function (svg, n) {
      return '<figure' + (n === 7 ? ' class="hand"' : '') + '><div class="op"><span>0' + n + '</span><b>' + SEQ[n][0] + '</b>' + (n === 7 ? '<em>Human intervention</em>' : '') + '</div>' +
        '<svg viewBox="-0.1 -0.1 ' + f(W + 0.2) + ' ' + f(D + 0.2) + '" role="img" aria-label="Plan, operation ' + n + ', ' + SEQ[n][0] + ': ' + SEQ[n][1] + '">' + svg + '</svg>' +
        '<figcaption>' + SEQ[n][1] + '<span>' + note[n] + '</span></figcaption></figure>';
    }).join('');
  }

  buildControls();
  run();
})();
