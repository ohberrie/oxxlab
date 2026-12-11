/* TYPE 520 — the engine. Built by tools/type520_engine.py from _study/pieces.js, cells.js and quarters.js; do not edit by hand. */

/* ---- pieces.js ---- */
/* TYPE 520 — study: take the logo apart into pieces, then search their combinations for each letter.

   THE SPACE   one square, U. Lines at g and 1 - g from every side (the golden division), and the two axes of the ball.
               They cross in 9 points. In the logo a bar and a slit together reach the division: t + w = 0.385, g = 0.382.
               So the square is six bands, t w w w w t, and a slit from a side lies in one of them: in the band under
               a bar (its middle at g - w/2 = 0.323, where the dot of the 0 also sits: h = 0.328) or on an axis.
   MASS        the ball                                   logo: 5 2 0
               a corner squared, up to the axes           logo: the 5
               a stem, g wide, standing alone             rule 4: a straight mass as wide as the division
               a small ball, 1 - g across, on a stem      added: the bowl on a stem of b d p q P
   CUT         a slit, w wide: in from a side along a lane, up to a division or an axis; or on a diagonal,
               from one of the 9 points out of the glyph                                               logo: 5 2
               a dot, d in radius, on one of 9 points                                                  logo: 0
               a bite: a corner taken out, up to a division line                                       added: the empty corner of 4 7 A F L T V Y
   The last mass and the last cut are not in the logo. With the logo's pieces alone the search did not reach 1 4 A T V Z:
   a slit or a dot cannot empty a corner. Both were accepted as pieces after that; opt.small / opt.bite = false leaves them out.

   WHAT A LETTER NEEDS is measured, not drawn: the same instrument reads a letter of an ordinary typeface and a
   candidate made of pieces, and gives for both
               closed counters   where the ground is shut in
               openings          where the ground runs into the letter: a place and a direction
               corners           for each corner cell of the square: filled, round, or empty
   The search adds pieces one at a time, keeps the combinations that come nearest, and lists them. A person picks. */
(() => {
  const P = TYPE520.DEFAULTS, g = P.g, N = 24;
  const R = (x0, y0, x1, y1) => ({ k: "r", x0, y0, x1, y1 });
  const D = (cx = 0.5, cy = 0.5, r = 0.5) => ({ k: "d", cx, cy, r });
  const S = (x, y, deg) => ({ k: "s", x, y, deg });
  const f3 = v => Math.round(v * 1000) / 1000;

  /* ---------- the pieces ---------- */
  const GRID = [g, 0.5, 1 - g], LANE = [g - P.w / 2, 0.5, 1 - g + P.w / 2], DOTS = [P.h, 0.5, 1 - P.h];
  const DIRS = [["E", 0], ["SE", 45], ["S", 90], ["SW", 135], ["W", 180], ["NW", 225], ["N", 270], ["NE", 315]];
  const CN = ["TL", "TR", "BR", "BL"];
  const QUARTER = { TL: R(0, 0, 0.5, 0.5), TR: R(0.5, 0, 1, 0.5), BR: R(0.5, 0.5, 1, 1), BL: R(0, 0.5, 0.5, 1) };

  function masses(opt = {}) {
    const list = [];
    for (let m = 0; m < 16; m++) {
      const sq = CN.filter((c, i) => m >> i & 1);
      list.push({ id: "ball" + (sq.length ? " + " + sq.join(" ") + " squared" : ""), fam: "wide", adv: 1, body: [D(), ...sq.map(c => QUARTER[c])] });
    }
    list.push({ id: "stem", fam: "stem", adv: g, body: [R(0, 0, g, 1)] });
    if (opt.small !== false) {
      const r = (1 - g) / 2;
      for (const [v, cy] of [["top", r], ["bottom", 1 - r]]) for (const [h, x0] of [["left", 0], ["middle", r - g / 2], ["right", 2 * r - g]])
        list.push({ id: `small ball ${v}, stem ${h}`, fam: "small", adv: 2 * r, ball: [r, cy], body: [R(x0, 0, x0 + g, 1), D(r, cy, r)] });
    }
    return list;
  }
  const cutCache = new Map();
  function cutsFor(m, opt = {}) {
    const bite = opt.bite !== false, key = m.fam + (m.ball || "") + (bite ? "b" : "");
    if (cutCache.has(key)) return cutCache.get(key);
    const list = [];
    if (m.fam === "wide") {
      DIRS.forEach(([n, deg]) => {
        if (deg % 90) GRID.forEach(y => GRID.forEach(x => list.push({ id: `slit ${n} from ${f3(x)},${f3(y)}`, kind: "slit", shape: S(x, y, deg) })));
        else LANE.forEach((l, i) => GRID.forEach(e => list.push({ id: `slit from ${n}, lane ${i + 1}, to ${f3(e)}`, kind: "slit", shape: deg % 180 ? S(l, e, deg) : S(e, l, deg) })));
      });
      DOTS.forEach(y => DOTS.forEach(x => list.push({ id: `dot ${f3(x)},${f3(y)}`, kind: "dot", shape: D(x, y, P.d) })));
      if (bite) for (const s of [g, 1 - g]) {
        list.push({ id: `bite TL ${f3(s)}`, kind: "bite", shape: R(-0.2, -0.2, s, s) }, { id: `bite TR ${f3(s)}`, kind: "bite", shape: R(1 - s, -0.2, 1.2, s) },
          { id: `bite BR ${f3(s)}`, kind: "bite", shape: R(1 - s, 1 - s, 1.2, 1.2) }, { id: `bite BL ${f3(s)}`, kind: "bite", shape: R(-0.2, 1 - s, s, 1.2) });
      }
    } else {
      GRID.forEach(y => list.push({ id: `gap at ${f3(y)}`, kind: "slit", shape: S(m.adv + 0.05, y, 180) }));
      if (m.ball) {
        DIRS.forEach(([n, deg]) => list.push({ id: `slit ${n} from the small ball`, kind: "slit", shape: S(m.ball[0], m.ball[1], deg) }));
        list.push({ id: "dot in the small ball", kind: "dot", shape: D(m.ball[0], m.ball[1], P.d) });
      }
    }
    list.forEach(c => c.mask = mask(c.shape, m.adv));
    cutCache.set(key, list);
    return list;
  }

  /* ---------- raster: N x N, the glyph's own box stretched to the square ---------- */
  function slitIn(s) {
    const r = s.deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), hw = P.w / 2;
    return (x, y) => { const dx = x - s.x, dy = y - s.y; return dx * ux + dy * uy >= 0 && Math.abs(-dx * uy + dy * ux) <= hw; };
  }
  const inside = sh => sh.k === "r" ? (x, y) => x >= sh.x0 && x <= sh.x1 && y >= sh.y0 && y <= sh.y1
    : sh.k === "d" ? (x, y) => Math.hypot(x - sh.cx, y - sh.cy) <= sh.r
    : sh.k === "s" ? slitIn(sh)
    : (x, y) => { let c = false; const q = sh.pts; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; };
  function mask(sh, adv) {
    const m = new Uint8Array(N * N), f = inside(sh);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) m[j * N + i] = f((i + 0.5) / N * adv, (j + 0.5) / N) ? 1 : 0;
    return m;
  }
  function bodyMask(m) {
    if (!m.mask) { m.mask = new Uint8Array(N * N); m.body.forEach(sh => { const k = mask(sh, m.adv); for (let i = 0; i < N * N; i++) m.mask[i] |= k[i]; }); }
    return m.mask;
  }

  /* ---------- the instrument ---------- */
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1];
  const UX = DX.map((x, i) => x / Math.hypot(x, DY[i])), UY = DY.map((y, i) => y / Math.hypot(DX[i], y));
  const cnt = new Uint8Array(N * N), blk = new Uint8Array(N * N), lab = new Int16Array(N * N), ox = new Float32Array(N * N), oy = new Float32Array(N * N), stack = new Int32Array(N * N), own = new Int16Array(N * N), q = new Int32Array(N * N),
    bits = new Uint8Array(N * N), kind = new Uint8Array(N * N);

  function measure(ink) {
    cnt.fill(0); ox.fill(0); oy.fill(0); bits.fill(0);
    for (let d = 0; d < 8; d++) {                      // for every pixel of ground: in how many of 8 directions is there ink?
      const dx = DX[d], dy = DY[d];
      for (let a = 0; a < N; a++) {
        const y = dy > 0 ? N - 1 - a : a;
        for (let b = 0; b < N; b++) {
          const x = dx > 0 ? N - 1 - b : b, nx = x + dx, ny = y + dy, i = y * N + x;
          let v = 0;                                   // v: how many steps to the ink in this direction, 0 if none
          if (nx >= 0 && nx < N && ny >= 0 && ny < N) { const k = ny * N + nx; v = ink[k] ? 1 : blk[k] ? blk[k] + 1 : 0; }
          blk[i] = v;
          if (v) { cnt[i]++; bits[i] |= 1 << d; } else { ox[i] += UX[d]; oy[i] += UY[d]; }
        }
      }
    }
    /* ground reachable from outside the box */
    lab.fill(0); let sp = 0;
    const push = i => { if (!ink[i] && !lab[i]) { lab[i] = 1; stack[sp++] = i; } };
    for (let k = 0; k < N; k++) { push(k); push((N - 1) * N + k); push(k * N); push(k * N + N - 1); }
    while (sp) { const i = stack[--sp], x = i % N, y = (i - x) / N; if (x > 0) push(i - 1); if (x < N - 1) push(i + 1); if (y > 0) push(i - N); if (y < N - 1) push(i + N); }

    /* in: ground with ink in 6 of the 8 directions, or in 5 with ink on both sides of it (left and right, or above and below) */
    for (let i = 0; i < N * N; i++) kind[i] = !ink[i] && (cnt[i] >= 6 || (cnt[i] >= 5 && ((bits[i] & 0x11) === 0x11 || (bits[i] & 0x44) === 0x44))) ? 1 : 0;
    /* closed counters: ground not reachable from outside */
    const holes = [], bays = [];
    let next = 2;
    const flood = (s, id, ok, four, each) => {
      let n = 0; sp = 0; lab[s] = id; stack[sp++] = s;
      while (sp) {
        const i = stack[--sp], x = i % N, y = (i - x) / N; n++; each(i, x, y);
        for (let d = 0; d < 8; d++) {
          if (four && d % 2) continue;
          const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
          const k = ny * N + nx; if (ok(k)) { lab[k] = id; stack[sp++] = k; }
        }
      }
      return n;
    };
    for (let s = 0; s < N * N; s++) if (!ink[s] && lab[s] === 0) {
      let sx = 0, sy = 0; const n = flood(s, next++, k => !ink[k] && lab[k] === 0, true, (i, x, y) => { sx += x + 0.5; sy += y + 0.5; });
      if (n >= 2) holes.push({ x: sx / n / N, y: sy / n / N, a: n / (N * N) });
    }
    /* openings: regions of such ground that are reachable from outside. Depth is counted in steps from the mouth.
       Where a region has two or more deep ends (past 0.65 of its greatest depth), each is an opening of its own:
       the E and the 3 have two, the C has one. */
    for (let s = 0; s < N * N; s++) if (lab[s] === 1 && kind[s]) {
      const px = [], id = next++; flood(s, id, k => lab[k] === 1 && kind[k], false, i => px.push(i));
      let head = 0, tail = 0, max = 0;
      for (const i of px) {                            // the mouth: where the region meets open ground or the edge of the box
        const x = i % N, y = (i - x) / N;
        if (x === 0 || y === 0 || x === N - 1 || y === N - 1 || lab[i - 1] === 1 || lab[i + 1] === 1 || lab[i - N] === 1 || lab[i + N] === 1) { own[i] = 1; q[tail++] = i; }
      }
      while (head < tail) { const j = q[head++], x = j % N, y = (j - x) / N; if (own[j] > max) max = own[j];
        for (let d = 0; d < 8; d += 2) { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue; const k = ny * N + nx; if (lab[k] === id && own[k] === 0) { own[k] = own[j] + 1; q[tail++] = k; } } }
      const cores = [];
      if (max >= 4) for (const i of px) if (own[i] >= 0.65 * max) {
        const core = []; let sp2 = 0; own[i] = -1; stack[sp2++] = i;
        while (sp2) { const j = stack[--sp2], x = j % N, y = (j - x) / N; core.push(j);
          for (let d = 0; d < 8; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue; const k = ny * N + nx; if (lab[k] === id && own[k] >= 0.65 * max) { own[k] = -1; stack[sp2++] = k; } } }
        if (core.length >= 2) cores.push(core);
      }
      for (const i of px) own[i] = 0;
      const lobes = cores.length >= 2 ? cores.map(() => []) : [px];
      if (cores.length >= 2) {                         // every pixel of the region goes to the nearest deep end
        head = 0; tail = 0; cores.forEach((c, n) => c.forEach(i => { own[i] = n + 1; q[tail++] = i; }));
        while (head < tail) { const j = q[head++], x = j % N, y = (j - x) / N;
          for (let d = 0; d < 8; d++) { const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue; const k = ny * N + nx; if (lab[k] === id && own[k] === 0) { own[k] = own[j]; q[tail++] = k; } } }
        for (const i of px) { if (own[i]) lobes[own[i] - 1].push(i); own[i] = 0; }
      }
      for (const lobe of lobes) {
        const n = lobe.length; if (n < 3) continue;
        let sx = 0, sy = 0, vx = 0, vy = 0; for (const i of lobe) { const x = i % N; sx += x + 0.5; sy += (i - x) / N + 0.5; vx += ox[i]; vy += oy[i]; }
        const l = Math.hypot(vx, vy), through = l < n * 0.25;
        bays.push({ x: sx / n / N, y: sy / n / N, a: n / (N * N), dx: through ? 0 : vx / l, dy: through ? 0 : vy / l, wt: Math.max(0, Math.min(1, (n / (N * N) - 0.006) / 0.016)) });
      }
    }
    /* corners: filled if there is ink in the very corner; else round or empty by how much of the corner cell (g by g)
       is open ground. 0 filled, 1 round, 2 empty */
    const c = Math.round(g * N), e = Math.round(N / 8);
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([rx, ry]) => {
      let inkN = 0, open = 0;
      for (let y = 0; y < e; y++) for (let x = 0; x < e; x++) inkN += ink[(ry ? N - 1 - y : y) * N + (rx ? N - 1 - x : x)];
      if (inkN >= 0.7 * e * e) return 0;
      for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (lab[(ry ? N - 1 - y : y) * N + (rx ? N - 1 - x : x)] === 1) open++;
      const v = open / (c * c);
      return v < 0.5 ? 1 : v < 0.7 ? 1 + (v - 0.5) / 0.2 : 2;
    });
    return { holes, bays, corners };
  }

  /* ---------- distance between what a letter needs and what a candidate has ---------- */
  function pairUp(A, B, cost, limit, missA, missB) {
    const pairs = []; A.forEach((a, i) => B.forEach((b, j) => { const c = cost(a, b); if (c < limit) pairs.push([c, i, j]); }));
    pairs.sort((p, q) => p[0] - q[0]);
    const ua = new Set(), ub = new Set(); let sum = 0;
    for (const [c, i, j] of pairs) if (!ua.has(i) && !ub.has(j)) { ua.add(i); ub.add(j); sum += c; }
    A.forEach((a, i) => { if (!ua.has(i)) sum += missA(a); }); B.forEach((b, j) => { if (!ub.has(j)) sum += missB(b); });
    return sum;
  }
  const bayCost = (r, b) => {
    const cr = !r.dx && !r.dy, cb = !b.dx && !b.dy;
    if (cr || cb) return cr && cb ? Math.abs(r.y - b.y) * 1.5 : 0.8;
    const ang = Math.acos(Math.max(-1, Math.min(1, r.dx * b.dx + r.dy * b.dy))) / Math.PI;
    return ang * 2 + Math.abs((b.x - r.x) * -r.dy + (b.y - r.y) * r.dx) * 1.5;           // direction, and place across that direction
  };
  function distance(ref, c) {
    let d = 0;
    for (let i = 0; i < 4; i++) d += 0.5 * Math.abs(ref.corners[i] - c.corners[i]);
    d += pairUp(ref.holes, c.holes, (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * 1.2, 0.9, () => 1, () => 1);
    d += pairUp(ref.bays, c.bays, bayCost, 0.9, a => a.wt, b => 0.8 * b.wt);
    d += 0.4 * Math.abs(Math.max(g, Math.min(1, ref.aspect)) - c.aspect);
    return d;
  }

  /* ---------- reading a letter of an ordinary typeface ---------- */
  let cv, cx;
  function reference(ch, font) {
    if (!cv) { cv = document.createElement("canvas"); cv.width = cv.height = 420; cx = cv.getContext("2d", { willReadFrequently: true }); }
    cx.clearRect(0, 0, 420, 420); cx.font = `700 220px "${font}"`; cx.fillStyle = "#000"; cx.fillText(ch, 80, 290);
    const px = cx.getImageData(0, 0, 420, 420).data, on = (x, y) => px[(y * 420 + x) * 4 + 3] > 127;
    let x0 = 420, y0 = 420, x1 = -1, y1 = -1;
    for (let y = 0; y < 420; y++) for (let x = 0; x < 420; x++) if (on(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, ink = new Uint8Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      let n = 0;
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) if (on(Math.min(x1, x0 + Math.floor((i + (a + 0.5) / 4) / N * w)), Math.min(y1, y0 + Math.floor((j + (b + 0.5) / 4) / N * h)))) n++;
      ink[j * N + i] = n >= 8 ? 1 : 0;
    }
    return { ...measure(ink), aspect: w / h, ink };
  }
  function fonts(wanted = ["Arial", "Verdana", "Century Gothic", "Trebuchet MS", "Segoe UI"]) {
    const c = document.createElement("canvas").getContext("2d"), width = f => { c.font = `700 40px ${f}`; return c.measureText("Rag520mw").width; };
    return wanted.filter(f => width(`"${f}", monospace`) !== width("monospace") || width(`"${f}", serif`) !== width("serif")).slice(0, 3);
  }

  /* ---------- candidates and the search ---------- */
  const feat = new Map();
  function features(m, list, picked) {
    const key = m.id + "|" + picked.join(",");
    let f = feat.get(key);
    if (!f) {
      const ink = Uint8Array.from(bodyMask(m));
      for (const k of picked) { const c = list[k].mask; for (let i = 0; i < N * N; i++) if (c[i]) ink[i] = 0; }
      f = { ...measure(ink), aspect: m.adv, ink }; feat.set(key, f);
    }
    return f;
  }
  const COST = 0.1;                                    // each cut costs a little: the logo cuts once per numeral
  function search(refs, opt = {}, beamWidth = 6, depth = 4) {
    const score = f => refs.reduce((s, r) => s + distance(r, f), 0) / refs.length;
    const all = [], seen = new Set();
    const make = (m, list, picked) => {
      const key = m.id + "|" + picked.join(","); if (seen.has(key)) return null; seen.add(key);
      const f = features(m, list, picked), fit = score(f), c = { m, list, picked, f, fit, d: fit + COST * picked.length }; all.push(c); return c;   // fit: distance to the letter. d: with the cost of the cuts, for ranking
    };
    let beam = masses(opt).map(m => make(m, cutsFor(m, opt), []));
    for (let step = 0; step < depth; step++) {
      const nextBeam = [];
      for (const c of beam) for (let k = 0; k < c.list.length; k++) {
        if (c.picked.includes(k)) continue;
        const n = make(c.m, c.list, [...c.picked, k].sort((a, b) => a - b)); if (n) nextBeam.push(n);
      }
      nextBeam.sort((a, b) => a.d - b.d);              // keep the nearest few, and the nearest of every mass, so no kind of corner drops out early
      const perMass = new Map(); for (const c of nextBeam) if (!perMass.has(c.m.id)) perMass.set(c.m.id, c);
      beam = [...new Set([...nextBeam.slice(0, beamWidth), ...[...perMass.values()].filter(c => c.d < nextBeam[0].d + 0.5)])];
    }
    all.sort((a, b) => a.d - b.d);
    const out = [], alike = c => out.some(o => o.m.adv === c.m.adv && diff(o.f.ink, c.f.ink) < 0.05 * N * N);
    for (const c of all) { if (out.length >= 4) break; if (!alike(c)) out.push(c); }      // the nearest four, look-alikes left out
    const whole = all.find(c => c.m.id === "ball");                                          // and the nearest that keeps the ball whole
    out.push(out.includes(whole) || alike(whole) ? all.find(c => !out.includes(c) && !alike(c)) || whole : whole);
    return out;
  }
  function read(fn) {
    const gl = { adv: 1, ...fn(P) }, ink = new Uint8Array(N * N);
    gl.body.forEach(sh => { const k = mask(sh, gl.adv); for (let i = 0; i < N * N; i++) ink[i] |= k[i]; });
    gl.cut.forEach(sh => { const k = mask(sh, gl.adv); for (let i = 0; i < N * N; i++) if (k[i]) ink[i] = 0; });
    return { ...measure(ink), aspect: gl.adv, ink };
  }
  const score = (refs, f, cuts = 0) => refs.reduce((s, r) => s + distance(r, f), 0) / refs.length + COST * cuts;
  const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; };
  const glyphOf = c => () => ({ adv: c.m.adv, body: c.m.body, cut: c.picked.map(k => c.list[k].shape) });
  const recipe = c => [c.m.id, ...c.picked.map(k => c.list[k].id)].join(" · ");

  /* what the instrument read, in words */
  const side = (dx, dy) => !dx && !dy ? "through" : DIRS[Math.round(((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360) / 45) % 8][0];
  const where = o => (o.y < 0.4 ? "upper" : o.y > 0.6 ? "lower" : "") + (o.x < 0.4 ? " left" : o.x > 0.6 ? " right" : "") || "middle";
  const cornerWord = v => v < 0.5 ? "filled" : v < 1.5 ? "round" : "empty";
  function words(f) {
    const parts = [];
    if (f.holes.length) parts.push(f.holes.length + " closed (" + f.holes.map(where).map(s => s.trim()).join(", ") + ")");
    f.bays.filter(b => b.wt > 0.4).forEach(b => parts.push("open " + side(b.dx, b.dy) + " (" + where(b).trim() + ")"));
    parts.push("corners " + f.corners.map((v, i) => CN[i] + " " + cornerWord(v)).join(", "));
    return parts.join("; ");
  }

  window.PIECES520 = { N, GRID, LANE, DOTS, DIRS, read, score, diff, masses, cutsFor, measure, distance, reference, fonts, search, glyphOf, recipe, words, side, cornerWord, features };
})();

/* ---- cells.js ---- */
/* TYPE 520 — study: the square as a grid of cells, one piece in each cell, a letter as a list of conditions.

   THE GRID      the square, cut at the half and at the golden division: lines at g, 1/2 and 1 - g, both ways.
                 16 cells of three kinds: 4 corner cells (g by g), 8 strips (g by w), 4 centre cells (w by w).
                 w = 1/2 - g = 0.118 is the width of the logo's slit: a slit is one strip, emptied.
   A PIECE PER CELL
     corner      round (the ball: 5 2 0) · square (the 5) · bar (the top of the 5, the foot of the 2) · empty (added)
                 and in it: nothing · a dot (the 0) · a slit out to the corner (the 2)
     strip       full · open: a slit in from the side, as far as the division, the axis, or the far division
                 (a centre cell only continues a slit. A shut counter is always a dot.)
     added       a strip under a bar, from t to g. Beside the axes two slits on one side touch and read as one;
                 under the bars they stand apart, which E 3 M W need.
     narrow      the left column alone: a stem, g wide, with a gap where a strip is open
   A LETTER      is a list of conditions (letters.js): its corners, its shut counters, its openings.
   THE SEARCH    changes one cell at a time, keeps the combinations that meet the conditions best, lists the nearest five.
                 A person picks. The reader (what a drawn glyph has: counters, openings, corners) is the one in pieces.js. */
(() => {
  const P = TYPE520.DEFAULTS, g = P.g, t = P.t, X = PIECES520, N = X.N;
  const R = (x0, y0, x1, y1) => ({ k: "r", x0, y0, x1, y1 });
  const D = (cx = 0.5, cy = 0.5, r = 0.5) => ({ k: "d", cx, cy, r });
  const S = (x, y, deg) => ({ k: "s", x, y, deg });

  /* ---------- the cells and their pieces ---------- */
  const CN = ["top left", "top right", "bottom right", "bottom left"], RIGHT = [0, 1, 1, 0], LOW = [0, 0, 1, 1], OUT = [225, 315, 45, 135];
  const CORNER = [];                                             // what a corner cell can hold: 0-2 round, 3-5 square, 6-8 bar, 9 empty
  for (const shape of ["round", "square", "bar"]) for (const mark of ["", "dot", "slit"]) CORNER.push({ shape, mark });
  CORNER.push({ shape: "empty", mark: "" });
  const SQUARE = 3, EMPTY = 9;
  const AXIS = [[g, 0.5], [0.5, 1 - g]], UNDER = [[t, g], [1 - g, 1 - t]], DEPTH = [g, 0.5, 1 - g], DEPTHS = ["the division", "the axis", "the far division"];
  const strips = opt => { const lanes = opt.under === false ? AXIS : [UNDER[0], ...AXIS, UNDER[1]]; return ["N", "E", "S", "W"].flatMap(side => lanes.map(lane => ({ side, lane }))); };
  const slit = (side, a, b, e) => { return side === "N" ? R(a, -0.2, b, e) : side === "S" ? R(a, 1 - e, b, 1.2) : side === "W" ? R(-0.2, a, e, b) : R(1 - e, a, 1.2, b); };
  const laneName = ({ side, lane }) => { const ns = side === "N" || side === "S", i = [UNDER[0], AXIS[0], AXIS[1], UNDER[1]].indexOf(lane);
    return (ns ? ["left, under a bar's end", "left of the axis", "right of the axis", "right, under a bar's end"] : ["upper, under the bar", "above the axis", "below the axis", "lower, over the bar"])[i]; };
  const ball = opt => ({ c: [0, 0, 0, 0], s: strips(opt).map(() => 0) });

  function glyph(st, opt = {}) {
    if (st.narrow) return { adv: g, body: [R(0, 0, g, 1)], cut: st.gaps.length === 2 ? [R(-0.2, g, g + 0.2, 1 - g)] : st.gaps.map(i => R(-0.2, AXIS[i][0], g + 0.2, AXIS[i][1])) };
    const body = [D()], cut = [];
    st.c.forEach((code, i) => {
      const { shape, mark } = CORNER[code], x = RIGHT[i], y = LOW[i], qx = x ? 0.5 : 0, qy = y ? 0.5 : 0;
      if (shape === "square") body.push(R(qx, qy, qx + 0.5, qy + 0.5));
      if (shape === "bar") body.push(R(qx, y ? 1 - t : 0, qx + 0.5, y ? 1 : t));
      if (shape === "empty") cut.push(R(x ? 1 - g : -0.2, y ? 1 - g : -0.2, x ? 1.2 : g, y ? 1.2 : g));
      if (mark === "dot") cut.push(D(x ? 1 - P.h : P.h, y ? 1 - P.h : P.h, P.d));
      if (mark === "slit") cut.push(S(x ? 1 - g : g, y ? 1 - g : g, OUT[i]));
    });
    /* open strips that lie side by side are cut as one opening, so no seam shows between them */
    const lanes = opt.under === false ? AXIS : [UNDER[0], ...AXIS, UNDER[1]], n = lanes.length;
    ["N", "E", "S", "W"].forEach((side, i) => {
      const d = st.s.slice(i * n, (i + 1) * n);
      for (let e = 1; e <= 3; e++) for (let a = 0; a < n; a++) if (d[a] >= e && (a === 0 || d[a - 1] < e)) {
        let b = a; while (b + 1 < n && d[b + 1] >= e) b++;
        if (d.slice(a, b + 1).some(v => v === e)) cut.push(slit(side, lanes[a][0], lanes[b][1], DEPTH[e - 1]));
      }
    });
    return { adv: 1, body, cut };
  }
  function recipe(st, opt = {}) {
    if (st.narrow) return ["the stem alone", ...st.gaps.map(i => `a gap, ${i ? "lower" : "upper"} strip`)].join(" · ");
    const parts = [];
    st.c.forEach((code, i) => { const { shape, mark } = CORNER[code]; if (shape !== "round" || mark) parts.push(`${CN[i]}: ${shape}${mark ? ", " + (mark === "dot" ? "a dot" : "a slit to the corner") : ""}`); });
    strips(opt).forEach((sp, k) => { if (st.s[k]) parts.push(`slit from ${sp.side}, ${laneName(sp)}, to ${DEPTHS[st.s[k] - 1]}`); });
    return parts.length ? parts.join(" · ") : "the ball";
  }
  const key = st => st.narrow ? "n" + st.gaps.join("") : st.c.join("") + "|" + st.s.join("");
  const cuts = st => st.narrow ? st.gaps.length : st.c.filter(c => CORNER[c].mark).length + st.s.filter(Boolean).length;
  const whole = st => !st.narrow && st.c.every(c => CORNER[c].shape === "round");
  function* moves(st, opt, keep) {                               // every state one cell away
    for (let i = 0; i < 4; i++) for (let code = 0; code < CORNER.length; code++) {
      if (code === st.c[i] || (code === EMPTY && opt.empty === false) || (keep && CORNER[code].shape !== "round")) continue;
      const c = st.c.slice(); c[i] = code; yield { c, s: st.s };
    }
    for (let k = 0; k < st.s.length; k++) for (let d = 0; d <= 3; d++) if (d !== st.s[k]) { const s = st.s.slice(); s[k] = d; yield { c: st.c, s }; }
  }
  const combinations = opt => Math.pow(opt.empty === false ? 9 : 10, 4) * Math.pow(4, strips(opt).length);

  /* ---------- a letter's conditions, as the reader's features ---------- */
  function need(form) {
    const corners = [...(form.corners || "----")].map(ch => ch === "s" ? 0 : ch === "r" ? 1 : ch === "e" ? 2 : null);
    const closed = (form.closed || []).map(p => ({ x: /left/.test(p) ? 0.3 : /right/.test(p) ? 0.7 : null, y: /upper/.test(p) ? 0.3 : /lower/.test(p) ? 0.7 : null }));   // no word: anywhere
    const open = (form.open || []).map(o => {
      const side = o.split(" ")[0], free = !/upper|lower|left|right/.test(o), at = /upper|left/.test(o) ? 0.33 : /lower|right/.test(o) ? 0.67 : 0.5, far = /deep/.test(o) ? 0.32 : 0.2;   // no word: any place on that side, the middle a little rather
      if (side.length === 2) { const dx = side[1] === "E" ? Math.SQRT1_2 : -Math.SQRT1_2, dy = side[0] === "S" ? Math.SQRT1_2 : -Math.SQRT1_2; return { dx, dy, x: 0.5 + dx * 0.35, y: 0.5 + dy * 0.35, free: true }; }   // out to a corner
      return side === "gap" ? { dx: 0, dy: 0, x: 0.5, y: /lower/.test(o) ? 0.56 : 0.44 }
        : side === "N" ? { dx: 0, dy: -1, x: at, y: far, free } : side === "S" ? { dx: 0, dy: 1, x: at, y: 1 - far, free }
        : side === "W" ? { dx: -1, dy: 0, x: far, y: at, free } : { dx: 1, dy: 0, x: 1 - far, y: at, free };
    });
    return { corners, closed, open, narrow: !!form.narrow };
  }
  function pairUp(A, B, cost, limit, missA, missB) {
    const pairs = []; A.forEach((a, i) => B.forEach((b, j) => { const c = cost(a, b); if (c < limit) pairs.push([c, i, j]); }));
    pairs.sort((p, q) => p[0] - q[0]);
    const ua = new Set(), ub = new Set(); let sum = 0;
    for (const [c, i, j] of pairs) if (!ua.has(i) && !ub.has(j)) { ua.add(i); ub.add(j); sum += c; }
    A.forEach((a, i) => { if (!ua.has(i)) sum += missA(a); }); B.forEach((b, j) => { if (!ub.has(j)) sum += missB(b); });
    return sum;
  }
  const openCost = (r, b) => {                                   // wrong side, wrong place across it, wrong depth, too small
    const tr = !r.dx && !r.dy, tb = !b.dx && !b.dy;
    if (tr || tb) return tr && tb ? Math.abs(r.y - b.y) * 1.5 : 0.8;
    const ang = Math.acos(Math.max(-1, Math.min(1, r.dx * b.dx + r.dy * b.dy))) / Math.PI, ox = b.x - r.x, oy = b.y - r.y;
    return ang * 2 + Math.abs(ox * -r.dy + oy * r.dx) * (r.free ? 0.75 : 1.5) + Math.abs(ox * r.dx + oy * r.dy) * 0.5 + (1 - b.wt) * 0.5;
  };
  /* 0: every condition met. A missing or unasked counter or opening: about 1. A wrong corner: 0.5. The wrong width: 1. */
  function distance(nd, f) {
    let d = 0;
    nd.corners.forEach((v, i) => { if (v !== null) d += 0.5 * Math.abs(v - f.corners[i]); });
    d += pairUp(nd.closed, f.holes, (a, b) => (a.x === null ? 0 : Math.abs(a.x - b.x) * 0.5) + (a.y === null ? 0 : Math.abs(a.y - b.y) * 1.5), 0.9, () => 1, () => 1);
    d += pairUp(nd.open, f.bays, openCost, 0.9, () => 1, b => 0.8 * b.wt);
    if (nd.narrow !== f.aspect < 0.5) d += 1;
    return d;
  }

  /* ---------- the search ---------- */
  const cache = new Map();
  function features(st, opt) {
    const k = (opt.under === false ? "a" : "u") + key(st); let f = cache.get(k);
    if (!f) { const gl = glyph(st, opt); f = X.read(() => gl); cache.set(k, f); }
    return f;
  }
  const COST = 0.08, PLAIN = 0.05, BEAM = 6, STEPS = 5, FAR = 0.9;           // a mark or a slit costs a little (the logo uses one per numeral), a corner that is not round a little less
  const weight = st => st.narrow ? COST * st.gaps.length : COST * cuts(st) + PLAIN * st.c.filter(c => CORNER[c].shape !== "round").length;
  function search(form, opt = {}) {
    const nd = need(form), got = new Map(), all = [];
    const visit = st => {
      const k = key(st); let c = got.get(k);
      if (!c) { const f = features(st, opt), fit = distance(nd, f); c = { st, f, fit, d: fit + weight(st), form: form.form, k, n: all.length }; got.set(k, c); all.push(c); }
      return c;
    };
    const order = (a, b) => Math.round(a.d * 50) - Math.round(b.d * 50) || a.n - b.n;
    const run = (starts, keep) => {
      const done = new Set(); let beam = starts.map(visit);
      for (let step = 0; step < STEPS && beam.length; step++) {
        const next = new Map();
        for (const c of beam) { if (done.has(c.k)) continue; done.add(c.k); for (const m of moves(c.st, opt, keep)) { const n = visit(m); next.set(n.k, n); } }
        beam = [...next.values()].filter(c => !done.has(c.k)).sort(order).slice(0, BEAM);
      }
    };
    const b = ball(opt);
    run([b], true);                                              // the ball kept whole: marks and slits only
    run([{ c: nd.corners.map(v => v === 0 ? SQUARE : v === 2 && opt.empty !== false ? EMPTY : 0), s: b.s }, b], false);   // from the corners the letter asks for
    for (const gaps of [[], [0], [1], [0, 1]]) visit({ narrow: true, gaps });
    /* left out of the list: a combination with an idle piece (taking it away meets the conditions as well),
       and one that differs from a nearer one only in how deep its slits run */
    const idle = c => {
      const st = c.st, less = alt => visit(alt).fit <= c.fit + 1e-6;
      if (st.narrow) return st.gaps.some((_, i) => less({ narrow: true, gaps: st.gaps.filter((_, j) => j !== i) }));
      for (let i = 0; i < 4; i++) {
        const code = st.c[i], { shape, mark } = CORNER[code], swap = v => { const cc = st.c.slice(); cc[i] = v; return { c: cc, s: st.s }; };
        if (mark && less(swap(code - code % 3))) return true;
        if (shape !== "round" && less(swap(shape === "empty" ? 0 : code % 3))) return true;
      }
      return st.s.some((d, k) => d && less({ c: st.c, s: st.s.map((v, j) => j === k ? 0 : v) }));
    };
    const lanes = opt.under === false ? 2 : 4;
    const build = st => st.narrow ? key(st) : st.c.join("") + "|" + ["N", "E", "S", "W"].map((_, i) => {        // which strips are open; the two beside an axis count alike
      const o = st.s.slice(i * lanes, (i + 1) * lanes).map(d => d ? 1 : 0); return lanes === 2 ? o[0] + o[1] : "" + o[0] + (o[1] + o[2]) + o[3]; }).join("");
    const ranked = all.slice().sort(order), out = [];
    const alike = c => out.some(o => build(o.st) === build(c.st) || (o.f.aspect === c.f.aspect && X.diff(o.f.ink, c.f.ink) < 0.02 * N * N));
    for (const c of ranked) { if (out.length >= 5 || (out.length && c.fit > FAR)) break; if (!alike(c) && !idle(c)) out.push(c); }   // the nearest five; past the first, only what still reads
    out.whole = ranked.find(c => whole(c.st) && c.fit <= FAR && !idle(c));                           // and the nearest that keeps the ball whole
    return out;
  }
  const fitOf = (forms, fn) => { const f = X.read(fn); return Math.min(...forms.map(form => distance(need(form), f))); };
  /* five for a letter: one form gives its nearest four and the nearest whole ball; two forms give three and two */
  function five(forms, opt = {}) {
    const lists = forms.map(form => search(form, opt));
    if (lists.length > 1) return [...lists[0].slice(0, 3), ...lists[1].slice(0, 2)];
    const l = lists[0], w = l.whole;
    return l.slice(0, 5).some(c => whole(c.st)) || !w ? l.slice(0, 5) : [...l.slice(0, 4), w];
  }

  window.CELLS520 = { CORNER, CN, AXIS, UNDER, DEPTH, strips, ball, glyph, recipe, key, whole, need, distance, FAR, search, five, fitOf, combinations, features };
})();

/* ---- quarters.js ---- */
/* TYPE 520 — study: the square as four quarters. The combining follows the sketch (Figma, Frame 1); the sizes are computed here.

   SIZES, all from the logo
     t = 0.267   a bar          w = 0.118 = 1/2 - g   a slit          d = 0.066   a dot's radius
     g = 0.382   the golden division, measured in from every side
   THE GRID      three lines each way: g, 1/2, 1 - g  (0.382, 0.5, 0.618): the centre line of each side and the golden
                 division from each side. They cross at nine points.
                 A dot's centre can sit on any of the nine. A slit ends on one: its inner end is centred on a crossing.
   A LETTER = quarters + bars − dots − slits
     quarter     each of the four: a quarter disc, a square, or empty. The disc is four quarter discs, not one piece.
     bar         1/2 long, t thick, along the outer edge of a quarter, lying or standing: 8 places
     dot         on a crossing: 9
     slit        straight: w wide, along one of the three lines, in from a side to the first golden line it meets: 12
                 slanting: at 45°, from one of the four golden crossings out of the square — to its own corner (the 2),
                 or across to one of the two sides farther off (the 5, and the K of the sketch): 4 + 8
                 slanting, from one of the four crossings on the centre lines, at 45° out through the side it faces,
                 turning with the clock or against it: 8. In all 32 slits.
   A glyph whose right half is empty is half a square wide.
   NOT IN THE SKETCH, off unless asked for (opt.slant, opt.stem): a quarter cut straight across its corner, the quarter disc
                 with a chord for its arc; and a bar on an axis, t wide, from a side to the centre.
   THE SEARCH    Nothing is placed by hand. For each letter it starts from every way to fill the four quarters, then changes
                 one piece at a time, or adds a slit together with its mirror images or its turns; it keeps the ten that meet
                 the letter's conditions (forms.js) best, six times over, and lists the nearest few. Every combination is
                 drawn and read by the reader in pieces.js. */
(() => {
  const P = TYPE520.DEFAULTS, { t, w, g } = P, X = PIECES520, C = CELLS520, N = X.N;
  const R = (x0, y0, x1, y1) => ({ k: "r", x0, y0, x1, y1 });
  const D = (cx, cy, r) => ({ k: "d", cx, cy, r });
  const S = (x, y, deg) => ({ k: "s", x, y, deg });
  const POS = [g, 0.5, 1 - g], PN = ["0.382", "0.5", "0.618"];
  const QN = ["top left", "top right", "bottom right", "bottom left"], QX = [0, 1, 1, 0], QY = [0, 0, 1, 1];
  const EMPTY = 0, ROUND = 1, SQUARE = 2, SLANT = 3, QW = ["empty", "round", "square", "cut straight"];
  /* Pieces that lie side by side are drawn with a little overlap, lap, into each other, so no seam shows between them. */
  const lap = 0.02, memo = new Map(), once = (k, make) => memo.get(k) || (memo.set(k, make()), memo.get(k));
  const quarter = (i, ex, ey, n = 40) => once(`q${i}${ex}${ey}${n}`, () => {                 // n = 1: a chord for the arc
    const a0 = [Math.PI, 1.5 * Math.PI, 0, 0.5 * Math.PI][i], sx = (QX[i] ? -1 : 1) * ex * lap, sy = (QY[i] ? -1 : 1) * ey * lap, pts = [[0.5 + sx, 0.5 + sy]];
    const arc = k => [0.5 + 0.5 * Math.cos(a0 + k / n * Math.PI / 2), 0.5 + 0.5 * Math.sin(a0 + k / n * Math.PI / 2)];
    const first = arc(0), last = arc(n);
    pts.push(i % 2 ? [first[0] + sx, first[1]] : [first[0], first[1] + sy]);
    for (let k = 0; k <= n; k++) pts.push(arc(k));
    pts.push(i % 2 ? [last[0], last[1] + sy] : [last[0] + sx, last[1]]);
    return { k: "p", pts };
  });
  const square = (i, ex, ey) => once(`s${i}${ex}${ey}`, () => R(QX[i] ? 0.5 - ex * lap : 0, QY[i] ? 0.5 - ey * lap : 0, QX[i] ? 1 : 0.5 + ex * lap, QY[i] ? 1 : 0.5 + ey * lap));
  /* bars: 2 per quarter. 0 lying on the outer top or bottom edge, 1 standing on the outer left or right edge */
  const BARS = [0, 1, 2, 3].flatMap(i => [{ q: i, name: `${QN[i]}: a bar lying` }, { q: i, name: `${QN[i]}: a bar standing` }]);
  /* opt.t: another thickness for the bars than the logo's, to try one taken from the grid (0.236, the band between the golden lines) */
  const bar = (k, ex, t = P.t) => once(`b${k}${ex}${t}`, () => { const i = k >> 1, l = ex * lap;
    return k % 2 ? R(QX[i] ? 1 - t : 0, QY[i] ? 0.5 - l : 0, QX[i] ? 1 : t, QY[i] ? 1 : 0.5 + l) : R(QX[i] ? 0.5 - l : 0, QY[i] ? 1 - t : 0, QX[i] ? 1 : 0.5 + l, QY[i] ? 1 : t); });
  const axis = (k, t = P.t) => once(`x${k}${t}`, () => [R(0.5 - t / 2, 0, 0.5 + t / 2, 0.5 + t / 2), R(0.5 - t / 2, 0.5 - t / 2, 1, 0.5 + t / 2), R(0.5 - t / 2, 0.5 - t / 2, 0.5 + t / 2, 1), R(0, 0.5 - t / 2, 0.5 + t / 2, 0.5 + t / 2)][k]);
  const AXIS = ["up", "right", "down", "left"].map((name, k) => ({ name: `a bar on the axis, ${name}`, shape: axis(k) }));
  const BESIDE = [1, 0, 3, 2], BELOW = [3, 2, 1, 0];              // the quarter next to each one, sideways and up or down
  const DOTS = POS.flatMap((y, iy) => POS.map((x, ix) => ({ name: `dot ${["upper", "middle", "lower"][iy]} ${["left", "centre", "right"][ix]}`, shape: D(x, y, P.d) })));
  function slits(opt = {}) {
    const list = [], depths = opt.deep ? [g, 0.5] : [g];
    depths.forEach((dp, di) => ["N", "E", "S", "W"].forEach(side => POS.forEach((p, pi) => {
      const lo = p - w / 2, hi = p + w / 2;
      list.push({ kind: "straight", side, pi, name: `slit from ${side} along ${PN[pi]}${di ? ", to the middle" : ""}`,
        shape: side === "N" ? R(lo, -0.2, hi, dp) : side === "S" ? R(lo, 1 - dp, hi, 1.2) : side === "W" ? R(-0.2, lo, dp, hi) : R(1 - dp, lo, 1.2, hi) });
    })));
    /* slanting: from a golden crossing, at 45°. 0 = east, 90 = south. To its own corner, or across and out through a side. */
    const CROSS = [[g, g], [1 - g, g], [1 - g, 1 - g], [g, 1 - g]], OUT = [225, 315, 45, 135];
    const ACROSS = [[[315, "N"], [135, "W"]], [[225, "N"], [45, "E"]], [[315, "E"], [135, "S"]], [[225, "W"], [45, "S"]]];
    CROSS.forEach(([x, y], i) => list.push({ kind: "corner", from: i, name: `slanting slit from the ${QN[i]} crossing to its corner`, shape: S(x, y, OUT[i]) }));
    CROSS.forEach(([x, y], i) => ACROSS[i].forEach(([deg, side]) => list.push({ kind: "slant", from: i, side, name: `slanting slit from the ${QN[i]} crossing, out through ${side}`, shape: S(x, y, deg) })));
    /* slanting, from the four crossings on the centre lines, out through the side they face: turning with the clock, or against it */
    const MID = [[0.5, g, "N", 315, 225], [1 - g, 0.5, "E", 45, 315], [0.5, 1 - g, "S", 135, 45], [g, 0.5, "W", 225, 135]];
    MID.forEach(([x, y, side, cw, ccw]) => [cw, ccw].forEach((deg, turn) => list.push({ kind: "mid", side, turn, name: `slanting slit from the centre-line crossing facing ${side}, turning ${turn ? "against" : "with"} the clock`, shape: S(x, y, deg) })));
    return list;
  }
  const slitCache = {}, SL = opt => slitCache[opt.deep ? 1 : 0] || (slitCache[opt.deep ? 1 : 0] = slits(opt));
  /* A slit and its images. Mirrored left to right, top to bottom, or turned a half: a pair. Turned by quarters, or mirrored both ways: four.
     The search may add such a set in one step, so that slits which only work together (the two of the K, the four of a pinwheel) are found. */
  const FLIP = { x: s => s.k === "r" ? R(1 - s.x1, s.y0, 1 - s.x0, s.y1) : S(1 - s.x, s.y, 180 - s.deg), y: s => s.k === "r" ? R(s.x0, 1 - s.y1, s.x1, 1 - s.y0) : S(s.x, 1 - s.y, -s.deg),
    turn: s => s.k === "r" ? R(1 - s.y1, s.x0, 1 - s.y0, s.x1) : S(1 - s.y, s.x, s.deg + 90) };
  const near = (p, q) => Math.abs(p - q) < 1e-6, alike = (p, q) => p.k === q.k && (p.k === "r" ? near(p.x0, q.x0) && near(p.y0, q.y0) && near(p.x1, q.x1) && near(p.y1, q.y1) : near(p.x, q.x) && near(p.y, q.y) && near(((p.deg - q.deg) % 360 + 540) % 360, 180));
  const setCache = {};
  function sets(opt) {
    const c = opt.deep ? 1 : 0; if (setCache[c]) return setCache[c];
    const L = SL(opt), to = f => L.map(s => L.findIndex(o => alike(o.shape, f(s.shape)))), fx = to(FLIP.x), fy = to(FLIP.y), tn = to(FLIP.turn), seen = new Set(), list = [];
    L.forEach((_, k) => [[k, fx[k]], [k, fy[k]], [k, tn[tn[k]]], [k, tn[k], tn[tn[k]], tn[tn[tn[k]]]], [k, fx[k], fy[k], tn[tn[k]]]].forEach(set => {
      const u = [...new Set(set)].sort((x, y) => x - y), id = u.join(","); if (u.length < 2 || u.includes(-1) || seen.has(id)) return; seen.add(id); list.push(u); }));
    return setCache[c] = list;
  }

  /* a state: { q: [quarter × 4], b: [bar index], x: [axis bar index], d: [dot index], s: [slit index] } */
  const narrow = st => !st.x.length && st.q[1] === EMPTY && st.q[2] === EMPTY && !st.b.some(k => BARS[k].q === 1 || BARS[k].q === 2) && (st.q[0] !== EMPTY || st.q[3] !== EMPTY);
  function glyph(st, opt = {}) {
    const body = [], L = SL(opt);
    /* a quarter laps into the one beside it and into the one below or above it, never into the one across: that would leave a nub at the inner corner */
    const lay = (make, i, ex, ey) => ex && ey ? [make(i, 1, 0), make(i, 0, 1)] : [make(i, ex, ey)];
    st.q.forEach((v, i) => { const ex = st.q[BESIDE[i]] ? 1 : 0, ey = st.q[BELOW[i]] ? 1 : 0;
      if (v === ROUND) body.push(...lay(quarter, i, ex, ey)); if (v === SQUARE) body.push(...lay(square, i, ex, ey)); if (v === SLANT) body.push(...lay((k, x, y) => quarter(k, x, y, 1), i, ex, ey)); });
    st.x.forEach(k => body.push(axis(k, opt.t)));
    st.b.forEach(k => { const i = k >> 1, next = k % 2 ? BELOW[i] : BESIDE[i]; body.push(bar(k, st.q[next] || st.b.includes(next * 2 + k % 2) ? 1 : 0, opt.t)); });
    return { adv: narrow(st) ? 0.5 : 1, body, cut: [...st.d.map(k => DOTS[k].shape), ...st.s.map(k => L[k].shape)] };
  }
  const key = st => st.q.join("") + "|" + st.b.join(",") + "|" + st.x.join(",") + "|" + st.d.join(",") + "|" + st.s.join(",");
  function recipe(st, opt = {}) {
    const L = SL(opt), parts = [];
    parts.push(st.q.every(v => v === ROUND) ? "four round quarters" : st.q.map((v, i) => `${QN[i]} ${QW[v]}`).join(", "));
    st.b.forEach(k => parts.push(BARS[k].name)); st.x.forEach(k => parts.push(AXIS[k].name)); st.d.forEach(k => parts.push(DOTS[k].name)); st.s.forEach(k => parts.push(L[k].name));
    return parts.join(" · ");
  }
  const pieces = st => st.q.filter(v => v !== EMPTY).length + st.b.length + st.x.length + st.d.length + st.s.length;
  const LIMIT = { b: 2, x: 2, d: 2, s: 4 };
  function* moves(st, opt) {
    for (let i = 0; i < 4; i++) for (let v = 0; v < (opt.slant ? 4 : 3); v++) if (v !== st.q[i]) { const q = st.q.slice(); q[i] = v; if (q.some(Boolean)) yield { ...st, q }; }
    const toggle = function* (f, n, ok) {
      for (let k = 0; k < n; k++) {
        if (st[f].includes(k)) yield { ...st, [f]: st[f].filter(v => v !== k) };
        else if (st[f].length < LIMIT[f] && (!ok || ok(k))) yield { ...st, [f]: [...st[f], k].sort((x, y) => x - y) };
      }
    };
    /* a dot or a slit that would take no ink away is not tried */
    const L = SL(opt), f = features(st, opt), bites = shape => { const m = maskOf(shape, f.adv); for (let i = 0; i < N * N; i++) if (m[i] && f.ink[i]) return true; return false; };
    yield* toggle("b", BARS.length); if (opt.stem) yield* toggle("x", AXIS.length);
    yield* toggle("d", DOTS.length, k => bites(DOTS[k].shape)); yield* toggle("s", L.length, k => bites(L[k].shape));
    for (const set of sets(opt)) { const s = [...new Set([...st.s, ...set])].sort((x, y) => x - y);
      if (s.length > st.s.length + 1 && s.length <= LIMIT.s && set.every(k => st.s.includes(k) || bites(L[k].shape))) yield { ...st, s }; }
  }
  const combinations = opt => { const c = (n, k) => { let s = 0, v = 1; for (let i = 0; i <= k; i++) { s += v; v = v * (n - i) / (i + 1); } return s; };
    return (Math.pow(opt.slant ? 4 : 3, 4) - 1) * (opt.stem ? c(AXIS.length, LIMIT.x) : 1) * c(BARS.length, LIMIT.b) * c(DOTS.length, LIMIT.d) * c(SL(opt).length, LIMIT.s); };

  /* ---------- reading a state ---------- */
  const lab = new Int16Array(N * N), stack = new Int32Array(N * N);
  function islands(ink) {                                        // pieces of ink that do not touch
    lab.fill(0); let n = 0;
    for (let s = 0; s < N * N; s++) if (ink[s] && !lab[s]) {
      let sp = 0, size = 0; lab[s] = 1; stack[sp++] = s;
      while (sp) { const i = stack[--sp], x = i % N, y = (i - x) / N; size++;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || nx >= N || ny < 0 || ny >= N) continue; const k = ny * N + nx; if (ink[k] && !lab[k]) { lab[k] = 1; stack[sp++] = k; } } }
      if (size >= 3) n++;
    }
    return n;
  }
  const AT = { t: 0.2, m: 0.5, b: 0.8, l: 0.15, c: 0.5, r: 0.85 };
  function probe(ink, name) {                                    // how much ink at one of the nine places
    const [cx, cy] = typeof name === "string" ? [AT[name[1]], AT[name[0]]] : name, x0 = Math.round((cx - 0.085) * N), x1 = Math.round((cx + 0.085) * N), y0 = Math.round((cy - 0.085) * N), y1 = Math.round((cy + 0.085) * N);
    let n = 0, all = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { all++; n += ink[y * N + x]; }
    return n / all;
  }
  const cache = new Map(), shapes = new Map(), masks = new Map();
  const maskOf = (shape, adv) => { let byAdv = masks.get(shape); if (!byAdv) masks.set(shape, byAdv = {}); return byAdv[adv] || (byAdv[adv] = X.read(() => ({ adv, body: [shape], cut: [] })).ink); };
  function features(st, opt = {}) {
    const k = (opt.deep ? "D" : "") + (opt.t ? "T" + opt.t : "") + key(st); let f = cache.get(k);
    if (!f) {                                                    // every piece is rastered once, then pieces are added and taken away
      const gl = glyph(st, opt), ink = new Uint8Array(N * N);
      for (const sh of gl.body) { const m = maskOf(sh, gl.adv); for (let i = 0; i < N * N; i++) ink[i] |= m[i]; }
      for (const sh of gl.cut) { const m = maskOf(sh, gl.adv); for (let i = 0; i < N * N; i++) if (m[i]) ink[i] = 0; }
      let id = gl.adv + ":"; for (let i = 0; i < N * N; i += 16) { let v = 0; for (let j = 0; j < 16; j++) v = v << 1 | ink[i + j]; id += String.fromCharCode(v); }
      f = shapes.get(id); if (!f) shapes.set(id, f = { ...X.measure(ink), ink, adv: gl.adv, islands: islands(ink) });   // two combinations, one shape: read once
      cache.set(k, f);
    }
    return f;
  }
  /* The words of a form (upper, lower, left, right) mean the golden lines. An opening can also be given as { at: [x, y], to: "NE" }. */
  const TO = Object.fromEntries(["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"].map((n, i) => [n, [Math.sin(i * Math.PI / 8), -Math.cos(i * Math.PI / 8)]]));
  const need = form => {
    const all = form.open || [], nd = C.need({ ...form, open: all.filter(o => typeof o === "string") }), line = v => v === null ? null : v < 0.45 ? g : v > 0.55 ? 1 - g : v;
    nd.closed.forEach(c => { c.x = line(c.x); c.y = line(c.y); });
    nd.open.forEach(o => { if (o.x === 0.33 || o.x === 0.67) o.x = line(o.x); if (o.y === 0.33 || o.y === 0.67) o.y = line(o.y); });
    all.filter(o => typeof o !== "string").forEach(o => { const v = typeof o.to === "string" ? TO[o.to] : o.to, l = Math.hypot(v[0], v[1]); nd.open.push({ dx: v[0] / l, dy: v[1] / l, x: o.at[0], y: o.at[1], at: true }); });
    return { ...nd, has: form.has || [], not: form.not || [], parts: form.parts || 1 };
  };
  /* a form's conditions, drawn: corners, rings for shut counters, slots for openings, squares for ink that must or must not be there */
  function needSVG(form) {
    const nd = need(form), c = 38, parts = [];
    if (nd.narrow) parts.push(`<rect class="body" x="27" y="0" width="46" height="100"/>`);
    else {
      parts.push(`<path class="body" d="M${c} 0H${100 - c}V${c}H100V${100 - c}H${100 - c}V100H${c}V${100 - c}H0V${c}H${c}Z"/>`);
      nd.corners.forEach((v, i) => {
        const x = [0, 100 - c, 100 - c, 0][i], y = [0, 0, 100 - c, 100 - c][i], ix = i === 1 || i === 2 ? x : x + c, iy = i > 1 ? y : y + c, ox = i === 1 || i === 2 ? 100 : 0, oy = i > 1 ? 100 : 0;
        if (v === null) parts.push(`<rect class="any" x="${x}" y="${y}" width="${c}" height="${c}"/>`);
        else if (v === 0) parts.push(`<rect class="body" x="${x}" y="${y}" width="${c}" height="${c}"/>`);
        else if (v === 1) parts.push(`<path class="body" d="M${ix} ${iy}L${ix} ${oy}A${c} ${c} 0 0 ${i % 2 ? 1 : 0} ${ox} ${iy}Z"/>`);
      });
    }
    nd.open.forEach(o => {
      if (o.at) return parts.push(`<rect class="mk" x="-5" y="-21" width="10" height="42" transform="translate(${o.x * 100} ${o.y * 100}) rotate(${Math.atan2(o.dx, -o.dy) * 180 / Math.PI})"/>`);
      if (o.dx && o.dy) return parts.push(`<rect class="mk" x="-5" y="0" width="10" height="44" transform="translate(${o.dx > 0 ? 100 : 0} ${o.dy > 0 ? 100 : 0}) rotate(${Math.atan2(o.dx, -o.dy) * 180 / Math.PI})"/>`);
      if (!o.dx && !o.dy) return parts.push(`<rect class="mk" x="26" y="${o.y * 100 - 5}" width="48" height="10"/>`);
      const len = (o.dx ? (o.dx > 0 ? 1 - o.x : o.x) : (o.dy > 0 ? 1 - o.y : o.y)) * 150, at = (o.dx ? o.y : o.x) * 100;
      parts.push(o.dx ? `<rect class="mk" x="${o.dx > 0 ? 100 - len : 0}" y="${at - 5}" width="${len}" height="10"/>` : `<rect class="mk" x="${at - 5}" y="${o.dy > 0 ? 100 - len : 0}" width="10" height="${len}"/>`);
    });
    nd.closed.forEach(h => parts.push(`<circle class="mk" cx="${(h.x ?? 0.5) * 100}" cy="${(h.y ?? 0.5) * 100}" r="7"/>`));
    nd.has.forEach(p => { const [x, y] = typeof p === "string" ? [AT[p[1]] * 100, AT[p[0]] * 100] : [p[0] * 100, p[1] * 100]; parts.push(`<rect class="hs" x="${x - 6}" y="${y - 6}" width="12" height="12"/>`); });
    nd.not.forEach(p => { const [x, y] = [AT[p[1]] * 100, AT[p[0]] * 100]; parts.push(`<rect class="nt" x="${x - 6}" y="${y - 6}" width="12" height="12"/>`); });
    return `<svg viewBox="-3 -3 106 106">${parts.join("")}</svg>`;
  }
  /* 0: every condition met. A missing or unasked counter or opening, ink missing where it must be, a loose piece: about 1. A wrong corner: 0.5. */
  function distance(nd, f) {
    let d = C.distance(nd, { ...f, aspect: f.adv <= 0.5 ? 0.3 : 1 });
    if (f.adv > 0.5) { nd.has.forEach(p => { if (probe(f.ink, p) < 0.7) d += 1; }); nd.not.forEach(p => { if (probe(f.ink, p) > 0.3) d += 1; }); }
    else d += nd.has.length;
    nd.closed.forEach(c => { if (c.x !== null && !f.holes.some(h => Math.abs(h.x - c.x) <= 0.2)) d += 0.5; });   // a counter on the wrong side
    return d + (f.islands === 0 ? 5 : Math.max(0, f.islands - nd.parts) * 1.5);
  }

  /* ---------- the search ---------- */
  const COST = 0.08, BAR = 0.06, PLAIN = 0.03, BEAM = 10, STEPS = 6, FAR = 0.9, MADE = 0.3;
  const weight = st => COST * (st.d.length + st.s.length) + BAR * (st.b.length + st.x.length) + PLAIN * st.q.filter(v => v !== ROUND).length;
  const seeds = base => { const list = []; for (let n = 1; n < base ** 4; n++) list.push({ q: [n % base, (n / base | 0) % base, (n / base ** 2 | 0) % base, (n / base ** 3 | 0) % base], b: [], x: [], d: [], s: [] }); return list; };
  const SEEDS = { 3: seeds(3), 4: seeds(4) };
  function search(form, opt = {}, count = 4, trace) {              // trace: called with what was tried and what was kept, round by round
    const nd = need(form), got = new Map(), all = [];
    const visit = st => {
      const k = key(st); let c = got.get(k);
      if (!c) { const f = features(st, opt), fit = distance(nd, f); c = { st, f, fit, d: fit + weight(st), form: form.form, k, n: all.length }; got.set(k, c); all.push(c); }
      return c;
    };
    const order = (x, y) => Math.round(x.d * 50) - Math.round(y.d * 50) || x.n - y.n;
    const run = (seeds, tr) => {
      const done = new Set(), first = seeds.map(visit).sort(order); let beam = first.slice(0, BEAM);
      if (tr) tr({ round: 0, tried: first, kept: beam, read: all.length });
      for (let step = 0; step < STEPS && beam.length; step++) {
        const next = new Map();
        for (const c of beam) { if (done.has(c.k)) continue; done.add(c.k); for (const m of moves(c.st, opt)) { const n = visit(m); next.set(n.k, n); } }
        const tried = [...next.values()].filter(c => !done.has(c.k)).sort(order); beam = tried.slice(0, BEAM);
        if (tr && beam.length) tr({ round: step + 1, tried, kept: beam, read: all.length });
      }
    };
    run(SEEDS[3], trace);                                               // from the sketch's quarters; then, if asked, from those with a straight cut
    if (opt.slant) run(SEEDS[4].filter(st => st.q.includes(SLANT)));
    /* left out: a combination with an idle piece (taking it away meets the conditions as well), and look-alikes */
    const idle = c => ["b", "x", "d", "s"].some(f => c.st[f].some(k => visit({ ...c.st, [f]: c.st[f].filter(v => v !== k) }).fit <= c.fit + 1e-6));
    const ranked = all.slice().sort(order), out = [];
    const alike = c => out.some(o => o.f.adv === c.f.adv && X.diff(o.f.ink, c.f.ink) < 0.03 * N * N);
    for (const c of ranked) { if (out.length >= count || (out.length && c.fit > FAR)) break; if (!alike(c) && !idle(c)) out.push(c); }
    return out;
  }
  const fitOf = (form, fn) => { const gl = { adv: 1, ...fn(P) }, f = X.read(() => gl); f.adv = gl.adv; f.islands = islands(f.ink); return distance(need(form), f); };

  window.QUARTERS520 = { AT, POS, QN, BARS, AXIS, DOTS, slits: SL, EMPTY, ROUND, SQUARE, SLANT, glyph, recipe, key, pieces, narrow, need, needSVG, distance, features, search, fitOf, combinations, probe, sets, read: () => ({ combinations: cache.size, shapes: shapes.size }), forget: () => { cache.clear(); shapes.clear(); }, weight, LIMIT, FAR, MADE };
})();
