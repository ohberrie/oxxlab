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
    { group: ['Paths'], items: [
      { key: 'path', en: 'Width deleted', min: 1, max: 2.5, step: 0.5, unit: 'm' },
      { key: 'bend', en: 'Bend', min: 0, max: 1, step: 0.1, unit: '' }
    ] },
    { group: ['Support'], items: [
      { key: 'span', en: 'Leg spacing', min: 2, max: 5, step: 0.5, unit: 'm' }
    ] },
    { group: ['By hand'], items: [
      { key: 'litCount', en: 'Closed, lit cubes', min: 0, max: 15, step: 1, unit: '' }
    ] },
    { group: ['Random'], items: [
      { key: 'seed', en: 'Seed', min: 1, max: 240, step: 1, unit: '' }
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
      params[b.dataset.key] = parseFloat(b.dataset.v); state.stage = -1; run();
    });
    CONTROLS.forEach(function (grp) {
      grp.items.forEach(function (it) {
        if (it.toggle) return;
        $('c-' + it.key).addEventListener('input', function (ev) {
          params[it.key] = parseFloat(ev.target.value);
          state.stage = -1;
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

  // ── run the generator: the current option and eleven more from neighbouring seeds ──
  var res = null, options = [], SHOWN = 12;
  function run() {
    var base = Math.floor((params.seed - 1) / SHOWN) * SHOWN + 1;
    options = [];
    for (var n = 0; n < SHOWN; n++) {
      var p = {}, k;
      for (k in params) p[k] = params[k];
      p.seed = base + n;
      options.push(PL.generate(p));
    }
    res = options[params.seed - base];
    if (state.stage < 0 || state.stage >= STAGES.length) state.stage = STAGES.length - 1;
    buildScene();
    showValues(); showStages(); showReadouts(); showOptions(); showSequence();
    draw();
  }

  // ── scene ─────────────────────────────────────────────────────────────
  var scene = null;
  var EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  var FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  var WIRES = ['#d2382a', '#2f9a57', '#8c8c8c', '#ffffff', '#8c8c8c'];   // red, green, grey, white

  function shell(r, mode) {                            // outer faces of a set of cells: 'all', those 'left' after the paths, or those 'gone'
    var g = r.grid, out = [];
    var AX = [[g.cos, 0, g.sin], [0, 1, 0], [-g.sin, 0, g.cos]];      // world direction of the lattice axes i, j, k
    function has(i, j, k) {
      if (!PL.inBox(g, i, j, k, 1)) return false;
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
    if (n >= 1) [[0, 0.42], [2, 0.7]].forEach(function (w) {       // one or two people on the paths
      var leg = res.paths[w[0]], q = leg[Math.round((leg.length - 1) * w[1])];
      items.push({ t: 'person', at: [q[0], q[1], 0] });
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
      var depth = y1 * cp - dz * sp, up = y1 * sp + dz * cp, f = far / (far + depth);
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
  function drawFloor(c2, P, r, showPaths, small) {      // the viewer gets a solid floor with the paths cut out in white; the thumbnails a dotted outline
    var g = r.grid, box = [[0, 0, 0], [g.W, 0, 0], [g.W, g.D, 0], [0, g.D, 0]];
    c2.lineCap = 'round'; c2.globalAlpha = 1; c2.setLineDash([]);
    if (small) {
      c2.strokeStyle = C.zinc; c2.lineWidth = 1; c2.setLineDash([0.5, 3]);
      trace(c2, P, box, true); c2.stroke();
      if (showPaths) r.paths.forEach(function (pts) { trace(c2, P, pts.map(function (q) { return [q[0], q[1], 0]; })); c2.stroke(); });
      c2.setLineDash([]);
      return;
    }
    trace(c2, P, box, true); c2.fillStyle = C.floor; c2.fill();
    if (!showPaths) return;
    var half = r.params.path / 2;
    c2.save(); trace(c2, P, box, true); c2.clip();
    c2.fillStyle = '#ffffff';
    r.paths.forEach(function (pts) {
      var left = [], right = [];
      pts.forEach(function (q, n) {
        var a = pts[Math.max(0, n - 1)], b = pts[Math.min(pts.length - 1, n + 1)], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ext = n === 0 ? 1 : 0;                       // run a little past the edge, so the strip meets it square
        left.push([q[0] - dy / len * half - dx / len * ext, q[1] + dx / len * half - dy / len * ext, 0]);
        right.unshift([q[0] + dy / len * half - dx / len * ext, q[1] - dx / len * half - dy / len * ext, 0]);
      });
      trace(c2, P, left.concat(right), true); c2.fill();
    });
    var m = r.centre, steps = [];
    for (var n = 0; n < 16; n++) steps.push([m[0] + half * Math.cos(n * Math.PI / 8), m[1] + half * Math.sin(n * Math.PI / 8), 0]);
    trace(c2, P, steps, true); c2.fill();
    c2.restore();
    c2.strokeStyle = C.zinc; c2.lineWidth = 1; c2.setLineDash([2, 5]);
    r.paths.forEach(function (pts) { trace(c2, P, pts.map(function (q) { return [q[0], q[1], 0]; })); c2.stroke(); });
    c2.setLineDash([]);
  }

  function draw() {
    if (!scene) return;
    var wh = fit(cv, ctx), g = res.grid, P = projector(g, cam, wh[0], wh[1]), scale = P.scale;
    drawFloor(ctx, P, res, state.stage >= 1);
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
    var list = scene.items.map(function (it) {
      var o = { it: it };
      if (it.t === 'seg') { o.a = P(it.a); o.b = P(it.b); o.d = (o.a[2] + o.b[2]) / 2; }
      else if (it.t === 'person') { o.a = P(it.at); o.b = P([it.at[0], it.at[1], 1.72]); o.d = (o.a[2] + o.b[2]) / 2; }
      else { o.p = it.pts.map(P); o.d = (o.p[0][2] + o.p[2][2]) / 2 + (it.kind === 'screen' ? -0.05 : 0.02); }
      return o;
    });
    list.sort(function (u, v) { return v.d - u.d; });
    var dmin = 1e9, dmax = -1e9;
    list.forEach(function (o) { if (o.d < dmin) dmin = o.d; if (o.d > dmax) dmax = o.d; });
    ctx.lineCap = 'round';
    list.forEach(function (o) {
      var fog = 1 - 0.3 * (o.d - dmin) / Math.max(1e-6, dmax - dmin), it = o.it;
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
        ctx.stroke();
      } else if (it.t === 'person') {
        var ux = o.b[0] - o.a[0], uy = o.b[1] - o.a[1], hgt = Math.sqrt(ux * ux + uy * uy), wide = 1.72 * scale * o.a[3];
        ctx.globalAlpha = 1; ctx.fillStyle = '#3a3a3a';
        if (hgt < wide * 0.2) { ctx.beginPath(); ctx.arc(o.a[0], o.a[1], wide * 0.11, 0, 6.2832); ctx.fill(); }      // seen from above
        else {
          ux /= hgt; uy /= hgt;
          var at = function (along, across) { return [o.a[0] + ux * hgt * along - uy * wide * across, o.a[1] + uy * hgt * along + ux * wide * across]; };
          var body = [at(0, -0.035), at(0.5, -0.075), at(0.84, -0.115), at(0.84, 0.115), at(0.5, 0.075), at(0, 0.035)], head = at(0.94, 0);
          ctx.beginPath(); body.forEach(function (q, m) { if (m) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(head[0], head[1], wide * 0.062, 0, 6.2832); ctx.fill();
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

  // ── the other options, as a catalogue of small black models ───────────
  var THUMB = { yaw: -0.62, pitch: 0.62, zoom: 1.02 };
  function drawThumb(canvas, r) {
    var c2 = canvas.getContext('2d'), wh = fit(canvas, c2), g = r.grid, P = projector(g, THUMB, wh[0], wh[1]);
    drawFloor(c2, P, r, true, true);
    var order = r.cubes.map(function (c, n) { return [P(PL.centre(g, c))[2], n]; });
    order.sort(function (a, b) { return b[0] - a[0]; });
    c2.lineJoin = 'round';
    order.forEach(function (o) {
      var c = r.cubes[o[1]], v = PL.corners(g, c), mid = PL.centre(g, c), lit = r.lit.indexOf(o[1]) >= 0;
      FACES.forEach(function (f) {
        var a = v[f[0]], b = v[f[1]], d = v[f[3]], e = v[f[2]];
        var nx = (a[0] + e[0]) / 2 - mid[0], ny = (a[1] + e[1]) / 2 - mid[1], nz = (a[2] + e[2]) / 2 - mid[2];
        if (nx * P.dir[0] + ny * P.dir[1] + nz * P.dir[2] >= 0) return;      // turned away
        trace(c2, P, [a, b, e, d], true);
        c2.fillStyle = lit ? '#ffffff' : C.ink; c2.fill();
        c2.strokeStyle = lit ? C.ink : '#ffffff'; c2.lineWidth = 0.6; c2.stroke();   // white hairlines on black
      });
    });
  }
  function showOptions() {
    var html = '';
    options.forEach(function (r) {
      var on = r === res, ok = r.checks.R3, seed = r.params.seed;
      html += '<button type="button" class="opt' + (on ? ' on' : '') + (ok ? '' : ' bad') + '" data-seed="' + seed + '" aria-pressed="' + on + '">' +
        '<canvas></canvas><span class="cap"><b>Seed ' + ('00' + seed).slice(-3) + '</b>' + (ok ? '' : 'not supported') + '</span></button>';
    });
    $('options').innerHTML = html;
    var cs = $('options').querySelectorAll('canvas');
    for (var m = 0; m < cs.length; m++) drawThumb(cs[m], options[m]);
  }
  $('options').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    stopPlay(); params.seed = +b.dataset.seed; state.stage = -1; run();
  });

  var drag = null;
  cv.addEventListener('pointerdown', function (ev) { drag = { x: ev.clientX, y: ev.clientY }; cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    cam.yaw += (ev.clientX - drag.x) * 0.008;
    cam.pitch = Math.max(0, Math.min(1.5708, cam.pitch + (ev.clientY - drag.y) * 0.006));
    drag = { x: ev.clientX, y: ev.clientY };
    draw();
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
    screens: ['Screens', 'Each large cube gets two screens, hung high inside it, back to back. The cube becomes the frame of the work.'],
    hand: ['By hand', 'The last step is not generated. A person closes and lights some cubes to calm the density of frames, and lets the cables hang between them in colour: several strands over the same span, some slack enough to lie on the floor, loose ends dropped to it.']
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
    stopPlay(); setStage(+b.dataset.n);
  });
  function setStage(n) { state.stage = n; buildScene(); showStages(); draw(); }
  var timer = null;
  function stopPlay() { if (timer) { clearInterval(timer); timer = null; $('play').textContent = 'Play the sequence'; } }
  $('play').addEventListener('click', function () {
    if (timer) { stopPlay(); return; }
    setStage(0);
    $('play').textContent = 'Stop';
    timer = setInterval(function () {
      if (state.stage >= STAGES.length - 1) { stopPlay(); return; }
      setStage(state.stage + 1);
    }, 1400);
  });

  $('shuffle').addEventListener('click', function () { params.seed = 1 + Math.floor(Math.random() * 240); state.stage = -1; run(); });

  // ── the sequence as eight plan diagrams of the current option ──────────
  var SEQ = [
    'The available box is divided into 0.5 m cells.',
    'A point on each side and one in the middle. The cells along the cross between them are deleted.',
    'Large cubes land at random in what is left, at any height.',
    'Small cubes land at random against a cube already there.',
    'The cubes that do not reach the floor are found.',
    'Any cube without a foot within the leg spacing gets a leg from the floor.',
    'Two screens are hung back to back in each large cube.',
    'By hand: some cubes are closed and lit, and the cables are hung.'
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
    var cols = Math.round(W / (g.tilt ? g.s * Math.SQRT2 : g.s)), rows = Math.round(D / g.s), cw = W / cols, ch = D / rows, gap = 0.07, all = '', kept = '';
    for (var a = 0; a < cols; a++) for (var b = 0; b < rows; b++) {
      var d = 'M' + f(a * cw + gap) + ' ' + f(D - (b + 1) * ch + gap) + 'h' + f(cw - 2 * gap) + 'v' + f(ch - 2 * gap) + 'h' + f(2 * gap - cw) + 'z';
      all += d; if (!near((a + 0.5) * cw, (b + 0.5) * ch)) kept += d;
    }
    var foot = res.cubes.map(function (c, m) {           // plan footprint of each cube, lowest first
      var v = PL.corners(g, c), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z1 = -1e9;
      v.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); z1 = Math.max(z1, q[2]); });
      return { m: m, c: c, x0: x0, x1: x1, y0: y0, y1: y1, z: z1 };
    });
    foot.sort(function (u, v) { return u.z - v.z; });
    function cubes(upto, cls) {
      var under = '', over = '';                         // what the step adds is drawn black, and on top
      foot.forEach(function (q) {
        var k = q.m < upto ? cls(q.c, q.m) : '';
        if (!k) return;
        var r = '<rect x="' + f(q.x0) + '" y="' + f(D - q.y1) + '" width="' + f(q.x1 - q.x0) + '" height="' + f(q.y1 - q.y0) + '" class="' + k + '"/>';
        if (k === 'b') over += r; else under += r;
      });
      return under + over;
    }
    function dot(x, y) { return '<circle cx="' + f(x) + '" cy="' + f(D - y) + '" r="0.85" class="g1"/><circle cx="' + f(x) + '" cy="' + f(D - y) + '" r="0.5" class="g2"/><circle cx="' + f(x) + '" cy="' + f(D - y) + '" r="0.17" class="g3"/>'; }
    function line(pts, cls, style) { return '<polyline points="' + pts.map(function (q) { return f(q[0]) + ',' + f(D - q[1]); }).join(' ') + '" class="' + cls + '"' + (style || '') + '/>'; }
    var faint = '<path d="' + kept + '" class="o"/>', n1 = res.placed, nAll = res.cubes.length;
    var isBig = function (c) { return c.type === 'big'; };
    var art = [
      '<path d="' + all + '" class="b"/>',
      '<path d="' + kept + '" class="b"/>' + res.paths.map(function (p) { return dot(p[0][0], p[0][1]); }).join('') + dot(res.centre[0], res.centre[1]),
      faint + cubes(n1, function (c) { return isBig(c) ? 'b' : ''; }),
      faint + cubes(n1, function (c) { return isBig(c) ? 'w' : 'b'; }),
      cubes(n1, function (c, m) { return res.floating.indexOf(m) >= 0 ? 'b' : 'w'; }) +
        foot.map(function (q) { return res.floating.indexOf(q.m) >= 0 && isBig(q.c) ? dot((q.x0 + q.x1) / 2, (q.y0 + q.y1) / 2) : ''; }).join(''),
      cubes(nAll, function (c) { return c.leg ? 'b' : 'w'; }),
      cubes(nAll, function () { return 'w'; }) + res.screens.map(function (sc) {
        return PL.screenQuads(g, res.cubes, sc).map(function (q) { return line([q[0], q[1]], 's'); }).join('');
      }).join(''),
      cubes(nAll, function (c, m) { return res.lit.indexOf(m) >= 0 ? 'b' : 'w'; }) + res.cables.map(function (cb) {
        var pts = PL.cablePoints(g, res.cubes, cb), colour = WIRES[cb.colour];
        return (colour === '#ffffff' ? line(pts, 'c', ' style="stroke:#5c5c5c;stroke-width:.2"') : '') + line(pts, 'c', ' style="stroke:' + colour + '"');
      }).join('')
    ];
    var note = [res.cells.toLocaleString('en-US') + ' cells', res.deleted + ' cells deleted', res.bom.big + ' large', res.bom.small + ' small',
      res.floating.length ? res.floating.length + ' floating' : 'nothing floats', '+' + res.bom.legs + ' support cubes', res.bom.screens + ' screens', res.lit.length + ' lit, ' + res.cables.length + ' cables'];
    $('seq').innerHTML = art.map(function (svg, n) {
      return '<figure><svg viewBox="-0.3 -0.3 ' + f(W + 0.6) + ' ' + f(D + 0.6) + '" role="img" aria-label="Plan, step ' + n + ': ' + SEQ[n] + '">' + svg + '</svg>' +
        '<figcaption>' + n + '. ' + SEQ[n] + ' <span>' + note[n] + '</span></figcaption></figure>';
    }).join('');
  }

  // ── readouts ──────────────────────────────────────────────────────────
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function showReadouts() {
    var b = res.bom, ck = res.checks;
    var kpi = [
      ['Cells', res.cells.toLocaleString('en-US'), '0.5 m · ' + (res.grid.tilt ? '45°' : '0°')],
      ['Deleted for paths', String(res.deleted), 'cells, up to 2 m'],
      ['Large cubes', b.big + ' / ' + res.want[0], '2 m'],
      ['Small cubes', b.small + ' / ' + res.want[1], '1 m'],
      ['Support cubes', '+' + b.legs, res.floating.length + ' cubes floated'],
      ['Frame', fmt(b.pipeLength) + ' m', '40 × 40 mm square tube']
    ];
    $('kpi').innerHTML = kpi.map(function (k) { return '<div class="tile"><span>' + k[0] + '</span><b>' + k[1] + '</b><small>' + k[2] + '</small></div>'; }).join('');
    var rules = [
      ['R1', 'The paths are empty', ck.R1, res.deleted + ' cells deleted along four curves; no cube stands in them'],
      ['R2', 'Every cube found a cell', ck.R2, (b.big + b.small) + ' / ' + (res.want[0] + res.want[1]) + (ck.R2 ? '' : ' — no free cell left for the rest')],
      ['R3', 'Nothing floats', ck.R3, ck.R3 ? res.floating.length + ' cubes floated; ' + b.legs + ' support cubes were added' : 'some cubes could not be reached from the floor'],
      ['R4', 'Every cluster stands over its feet', ck.R4, ck.R4 ? 'centre of gravity inside the outline of the feet, in plan' + (res.noFoot ? '; ' + res.noFoot + ' cubes have no foot within ' + res.params.span + ' m' : '') : res.tipping + ' cluster could not be brought into balance']
    ];
    $('checks').innerHTML = rules.map(function (r) {
      return '<li class="' + (r[2] ? 'pass' : 'fail') + '"><b>' + r[0] + '</b><span>' + r[1] + '</span><em>' + (r[2] ? 'pass' : 'fail') + '</em><small>' + r[3] + '</small></li>';
    }).join('');
  }

  buildControls();
  run();
})();
