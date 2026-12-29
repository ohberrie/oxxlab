/* Module lattice — the rule behind the MAMA Opening VCR set, so it can be read and tried on the page.
   Ported from the Grasshopper Python component (module_lattice_v6.py, v6.1; since 12-29 the rule is v7): same rules and the same variable names;
   the random stream is JavaScript's, so a seed does not give the same layout as it does in Rhino.

   A page asks for a part with a block  { t: "live", src: "lattice", part: "…" }  (see project.js):
     modules  the family of modules, to scale                       (SVG)
     bias     where each family looks first, by distance to edge    (SVG)
     member   the members of two neighbouring modules               (3D, still)
     play     draw a closed shape, fill it, change the variables    (3D, orbit / pan / zoom)
     study    one arrangement, three relations of size and depth    (3D, still)
     scales   one frame at the scales the set uses                  (SVG)
     hierarchy  one outline filled three ways, in plan              (SVG)

   Order of the rule (v7, 12-29):  closed curve → cells inside → distance to the edge → CENTER (deepest fifth)
                       → A (the deepest place left) → B … D, greedy → cells adjacency left empty are filled → a depth per family → small modules take a
                       neighbour's depth → touching modules of one depth are one piece → one frame per piece.
   module_lattice_v7.py (project files, mama-rule-v7/) is the same rule for Grasshopper. */
(() => {
  "use strict";
  const TYPES = ["CENTER", "A", "B", "Bh", "Bv", "C", "Ch", "Cv", "D"];
  const FAM = [0, 1, 2, 2, 2, 3, 3, 3, 4];                 // type → family
  const FAMILY = ["CENTER", "A", "B", "C", "D"];
  const TIMBER = 0.5;                                      // the frames are drawn in a middle grey, not black (Berrie, 12-18)
  const TONE = [0.12, 0.34, 0.54, 0.72, 0.86];             // share of paper in each family's grey (CSS: --f0 … --f4)
  const SHEET = { w: 6000, h: 3600 };                      // the drawing sheet, mm
  const DEFAULTS = { unit: 150, x: 6, y: 4, seed: 3, adj: 1, gp: 1, depths: [600, 450, 300, 200, 100], pipe: 30, absorb: 1 };

  /* ================= the rule ================= */
  function mulberry(seed) {
    let a = (seed * 2654435761) | 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(arr, rnd) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  /* generate_module_sizes: [type, w, h], largest first. A exists only when the CENTER is longer than 5 cells. */
  function moduleSizes(mx, my) {
    const out = [], max = Math.max(mx, my);
    if (max > 5) { const a = Math.floor((max + 3) / 2); if (a > 3 && a < max) out.push([1, a, a]); }
    out.push([2, 3, 3], [3, 4, 2], [4, 2, 4], [5, 2, 2], [6, 2, 1], [7, 1, 2], [8, 1, 1]);
    return out.sort((p, q) => (q[1] * q[2] - p[1] * p[2]) || (Math.min(q[1], q[2]) - Math.min(p[1], p[2])));
  }
  function inside(poly, x, y) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function segHitsRect(ax, ay, bx, by, x0, y0, x1, y1) {
    let t0 = 0, t1 = 1;
    const dx = bx - ax, dy = by - ay;
    const clip = (p, q) => {
      if (p === 0) return q >= 0;
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
      return true;
    };
    return clip(-dx, ax - x0) && clip(dx, x1 - ax) && clip(-dy, ay - y0) && clip(dy, y1 - ay);
  }
  function distToPoly(poly, x, y) {
    let best = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const ax = poly[j][0], ay = poly[j][1], dx = poly[i][0] - ax, dy = poly[i][1] - ay;
      const l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
      const ex = ax + t * dx - x, ey = ay + t * dy - y, d = ex * ex + ey * ey;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  }

  /* generate_placements: poly is the closed curve as [[x, y] …] in mm. */
  /* keep: the placements of the fill before a small change of the curve. Those that still lie inside stay where they are,
     in their order, and the rule fills only what is left: the cells the curve gave or took (12-18). */
  function generate(poly, P, keep) {
    const unit = P.unit, adj = P.adj, gp = P.gp;
    const at = (i, j, c) => {                               // a number in (0, 1) that belongs to this seed, this cell and this use
      let x = Math.imul(P.seed + 1, 374761393) ^ Math.imul(i, 668265263) ^ Math.imul(j, 1274126177) ^ Math.imul(c + 1, 2246822519);
      x = Math.imul(x ^ (x >>> 15), 2246822519); x = Math.imul(x ^ (x >>> 13), 3266489917);
      return (((x ^ (x >>> 16)) >>> 0) + 0.5) / 4294967296;
    };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    poly.forEach(([x, y]) => { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; });
    const i0 = Math.floor(minX / unit) - 1, i1 = Math.ceil(maxX / unit) + 1, j0 = Math.floor(minY / unit) - 1, j1 = Math.ceil(maxY / unit) + 1;
    const W = i1 - i0, H = j1 - j0, N = W * H;

    /* 1 — cells: a cell is in only if its four corners are inside and the curve does not touch it */
    const corner = new Uint8Array((W + 1) * (H + 1));
    for (let gy = 0; gy <= H; gy++) for (let gx = 0; gx <= W; gx++) corner[gy * (W + 1) + gx] = inside(poly, (i0 + gx) * unit, (j0 + gy) * unit) ? 1 : 0;
    const cut = new Uint8Array(N);
    for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
      const ax = poly[b][0], ay = poly[b][1], bx = poly[a][0], by = poly[a][1];
      const ca = Math.max(0, Math.floor(Math.min(ax, bx) / unit) - i0), cb = Math.min(W - 1, Math.floor(Math.max(ax, bx) / unit) - i0);
      const ra = Math.max(0, Math.floor(Math.min(ay, by) / unit) - j0), rb = Math.min(H - 1, Math.floor(Math.max(ay, by) / unit) - j0);
      for (let j = ra; j <= rb; j++) for (let i = ca; i <= cb; i++) {
        if (!cut[j * W + i] && segHitsRect(ax, ay, bx, by, (i0 + i) * unit, (j0 + j) * unit, (i0 + i + 1) * unit, (j0 + j + 1) * unit)) cut[j * W + i] = 1;
      }
    }
    /* 2 — distance field: how far each cell is from the curve */
    const active = new Uint8Array(N), dist = new Float32Array(N), cells = [];
    let maxDist = 0;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i, c = j * (W + 1) + i;
      if (cut[k] || !(corner[c] && corner[c + 1] && corner[c + W + 1] && corner[c + W + 2])) continue;
      active[k] = 1; cells.push(k);
      dist[k] = distToPoly(poly, (i0 + i + 0.5) * unit, (j0 + j + 0.5) * unit);
      if (dist[k] > maxDist) maxDist = dist[k];
    }
    if (maxDist <= 0) maxDist = 1;

    const type = new Uint8Array(N);                         // 0 = empty, else type index + 1
    const placements = [];
    const typeAt = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : type[j * W + i]);
    const free = (oi, oj, w, h) => {
      if (oi < 0 || oj < 0 || oi + w > W || oj + h > H) return false;
      for (let dj = 0; dj < h; dj++) for (let di = 0; di < w; di++) { const k = (oj + dj) * W + oi + di; if (!active[k] || type[k]) return false; }
      return true;
    };
    const ring = (oi, oj, w, h, pred) => {                  // the cells that touch the module from outside
      for (let di = 0; di < w; di++) { let t = typeAt(oi + di, oj - 1); if (t && pred(t - 1)) return true; t = typeAt(oi + di, oj + h); if (t && pred(t - 1)) return true; }
      for (let dj = 0; dj < h; dj++) { let t = typeAt(oi - 1, oj + dj); if (t && pred(t - 1)) return true; t = typeAt(oi + w, oj + dj); if (t && pred(t - 1)) return true; }
      return false;
    };
    /* adjacency: 0 anything may touch · 1 the same type may not · 2 the same family may not */
    const banned = (oi, oj, w, h, t) => adj <= 0 ? false : adj === 1 ? ring(oi, oj, w, h, n => n === t) : ring(oi, oj, w, h, n => FAM[n] === FAM[t]);
    const placeable = (oi, oj, w, h, t) => free(oi, oj, w, h) && !banned(oi, oj, w, h, t);
    const commit = (oi, oj, w, h, t) => {
      for (let dj = 0; dj < h; dj++) for (let di = 0; di < w; di++) type[(oj + dj) * W + oi + di] = t + 1;
      placements.push({ i: i0 + oi, j: j0 + oj, w, h, t });
    };

    /* How deep a cell is, 0 at the outline and 1 from `reach` inwards. Measured in millimetres, not against the deepest
       cell of the shape, so pulling the curve somewhere else does not change it here (12-18). */
    const reach = 6 * unit, deep = k => Math.min(1, dist[k] / reach);
    /* 3 — CENTER: the largest module, centred on one of the deepest fifth of the cells; which one is the seed's choice.
           (v7: the same rule as the Python. Until v6 the browser weighed every place that could hold it.) */
    const cx = P.x, cy = P.y;
    const spots = (w, h, t, ok) => { const out = []; for (let oj = 0; oj + h <= H; oj++) for (let oi = 0; oi + w <= W; oi++) if (placeable(oi, oj, w, h, t) && (!ok || ok(oi, oj))) out.push([oi, oj]); return out; };
    const floor = (oi, oj, w, h) => { let m = Infinity; for (let dj = 0; dj < h; dj++) for (let di = 0; di < w; di++) m = Math.min(m, dist[(oj + dj) * W + oi + di]); return m; };   // the shallowest cell under a module
    const deepest = (list, w, h, c) => {                    // of the places in the list, one of those that lie deepest (within half a cell of the best)
      let top = -1; const f = list.map(([oi, oj]) => { const v = floor(oi, oj, w, h); if (v > top) top = v; return v; });
      let best = null, bk = -1;
      list.forEach(([oi, oj], n) => { if (f[n] < top - unit / 2) return; const k = at(i0 + oi, j0 + oj, c); if (k > bk) { bk = k; best = [oi, oj]; } });
      return best;
    };
    let center = null, hasA = false;
    for (const q of keep || []) {
      const oi = q.i - i0, oj = q.j - j0;
      if (!free(oi, oj, q.w, q.h)) continue;
      commit(oi, oj, q.w, q.h, q.t);
      if (q.t === 0) center = [oi, oj]; else if (q.t === 1) hasA = true;
    }
    if (!center && !placements.length) {
      const byDepth = cells.slice().sort((p, q) => dist[q] - dist[p] || p - q), fifth = byDepth.slice(0, Math.max(5, Math.floor(byDepth.length / 5)));
      const list = fifth.map(k => [(k % W) - (cx >> 1), Math.floor(k / W) - (cy >> 1)]).filter(([oi, oj]) => placeable(oi, oj, cx, cy, 0));
      let bk = -1;
      for (const [oi, oj] of list) { const k = at(i0 + oi, j0 + oj, 0); if (k > bk) { bk = k; center = [oi, oj]; } }
      if (!center) center = deepest(spots(cx, cy, 0), cx, cy, 0);   // a shape too thin for that: the deepest place that holds it
      if (center) commit(center[0], center[1], cx, cy, 0);
    }
    /* 4 — A: the second-largest module takes the deepest place the CENTER has left: the second centre of the shape.
           It keeps its own width away from the CENTER, so the two never read as one block.
           (v7. Until v6: the place farthest from the CENTER, however shallow.) */
    const sizes = moduleSizes(cx, cy), aMod = sizes.find(m => m[0] === 1), others = sizes.filter(m => m[0] !== 1);
    if (aMod && center && !hasA) {
      const s = aMod[1];
      const gap = (oi, oj) => Math.max(center[0] - (oi + s), oi - (center[0] + cx), center[1] - (oj + s), oj - (center[1] + cy));   // cells between the two rectangles
      let list = spots(s, s, 1, (oi, oj) => gap(oi, oj) >= s);
      if (!list.length) list = spots(s, s, 1, (oi, oj) => gap(oi, oj) >= 1);   // no room that far away: anywhere that does not touch
      const best = deepest(list, s, s, 1);
      if (best) commit(best[0], best[1], s, s, 1);
    }
    /* 5 — B … D: each size is placed until no more fit, then the next size down.
           Where it looks first depends on the family: B deep inside, D at the edge, C in between. */
    const weight = (k, fam) => {
      const n = deep(k), base = fam === 2 ? n : fam === 4 ? 1 - n : 4 * n * (1 - n);
      return Math.pow(Math.max(base, 0.001), gp);
    };
    for (const [t, w, h] of others) {
      /* The chance of a cell is tied to the cell itself (seed, place, type), not to the order of a random stream:
         moving the curve a little changes the fill only where the cells changed, instead of reshuffling all of it (12-17).
         One pass in the order of the keys is the same search: a cell that fails once can only fail again later. */
      const fam = FAM[t], key = new Float64Array(N);
      const cand = cells.filter(k => !type[k]);
      for (const k of cand) { const r = at(i0 + (k % W), j0 + Math.floor(k / W), t + 1); key[k] = gp <= 0 ? r : Math.pow(r, 1 / weight(k, fam)); }
      cand.sort((p, q) => key[q] - key[p] || p - q);
      for (const k of cand) {
        if (type[k]) continue;
        const ci = k % W, cj = Math.floor(k / W), origins = [];
        for (let di = 0; di < w; di++) for (let dj = 0; dj < h; dj++) origins.push([ci - di, cj - dj, at(i0 + ci - di, j0 + cj - dj, 64 + t)]);
        origins.sort((p, q) => q[2] - p[2]);
        for (const [oi, oj] of origins) if (placeable(oi, oj, w, h, t)) { commit(oi, oj, w, h, t); break; }
      }
    }
    /* 5b — what is left (v7): a cell stays empty only because adjacency forbade every size there. Those cells are
            filled last with adjacency switched off, largest size first, so the fill has no holes. */
    if (adj > 0) for (const [t, w, h] of others) for (const k of cells) {
      if (type[k]) continue;
      const ci = k % W, cj = Math.floor(k / W);
      search: for (let di = 0; di < w; di++) for (let dj = 0; dj < h; dj++) if (free(ci - di, cj - dj, w, h)) { commit(ci - di, cj - dj, w, h, t); break search; }
    }
    let occupied = 0;
    for (const k of cells) if (type[k]) occupied++;
    return {
      placements, unit,
      cells: cells.map(k => [i0 + (k % W), j0 + Math.floor(k / W), type[k]]),
      coverage: cells.length ? occupied / cells.length : 0,
    };
  }

  /* 6 — depth, 7 — small modules, 8 — pieces (v7).
     Every module takes the depth of its family. A module of `absorb` cells or fewer that is closed in on every side then
     takes the depth of the larger neighbour it shares the longest edge with (the shallower one when two are equal), so no
     sliver stands alone between deeper frames. One with a side open to the curve keeps its own depth: small and shallow
     at the edge is the rule's intent. Modules that touch along an edge and have the same depth are one piece: one thing to cut and to carry.
     Returns d (depth), f (the family that depth belongs to) and piece (index) per module, and the pieces. */
  function assemble(list, P) {
    const n = list.length, cell = new Map(), key = (i, j) => (i + 4096) * 8192 + j + 4096;
    list.forEach((p, a) => { for (let x = 0; x < p.w; x++) for (let y = 0; y < p.h; y++) cell.set(key(p.i + x, p.j + y), a); });
    const share = list.map(() => new Map());                // module → neighbour → cells of shared edge
    list.forEach((p, a) => {
      const touch = (i, j) => { const b = cell.get(key(i, j)); if (b !== undefined && b !== a) share[a].set(b, (share[a].get(b) || 0) + 1); };
      for (let x = 0; x < p.w; x++) { touch(p.i + x, p.j - 1); touch(p.i + x, p.j + p.h); }
      for (let y = 0; y < p.h; y++) { touch(p.i - 1, p.j + y); touch(p.i + p.w, p.j + y); }
    });
    const f0 = list.map(p => FAM[p.t]), f = f0.slice(), absorb = P.absorb || 0;
    list.forEach((p, a) => {
      if (p.w * p.h > absorb) return;
      let around = 0; share[a].forEach(l => (around += l));
      if (around < 2 * (p.w + p.h)) return;                 // a side is open (the curve, or an empty cell): it stays as shallow as its family
      let best = -1, len = 0;
      share[a].forEach((l, b) => {
        if (list[b].w * list[b].h <= absorb) return;
        const shallower = best >= 0 && P.depths[f0[b]] < P.depths[f0[best]];
        if (l > len || (l === len && (shallower || (P.depths[f0[b]] === P.depths[f0[best]] && b < best)))) { best = b; len = l; }
      });
      if (best >= 0) f[a] = f0[best];
    });
    const d = f.map(k => Math.max(P.depths[k], 1));
    const root = list.map((_, a) => a), find = a => { while (root[a] !== a) a = root[a] = root[root[a]]; return a; };
    share.forEach((m, a) => m.forEach((_, b) => { if (d[a] === d[b]) root[find(a)] = find(b); }));
    const ids = new Map(), pieces = [], piece = list.map((_, a) => { const r = find(a); if (!ids.has(r)) { ids.set(r, pieces.length); pieces.push({ d: d[a], mods: [] }); } const k = ids.get(r); pieces[k].mods.push(a); return k; });
    return { d, f, piece, pieces, cell, key };
  }

  /* 9 — frame: one frame per piece, front and back. Every edge of a module is one member: an edge two modules of the piece
     share is cut once, not twice. The outline of the piece is inset by one section, members run out to the piece's edge,
     and a post stands wherever members meet, one section proud. A module on its own gives the 8 members and 4 posts of v6. */
  function pieceFrame(asm, list, k, u, pipe) {
    const { cell, key, piece } = asm, inP = (i, j) => { const a = cell.get(key(i, j)); return a !== undefined && piece[a] === k ? a : -1; };
    const inset = u <= 2 * pipe ? 0 : pipe;
    let a = Infinity, b = Infinity, c = -Infinity, e = -Infinity;
    asm.pieces[k].mods.forEach(m => { const p = list[m]; a = Math.min(a, p.i); b = Math.min(b, p.j); c = Math.max(c, p.i + p.w); e = Math.max(e, p.j + p.h); });
    /* a unit of edge on a grid line: 0 none · 2 shared by two modules of the piece · ±1 outline, the sign pointing inwards */
    const vSeg = (i, j) => { const l = inP(i - 1, j), r = inP(i, j); return l < 0 && r < 0 ? 0 : l < 0 ? 1 : r < 0 ? -1 : l !== r ? 2 : 0; };
    const hSeg = (i, j) => { const lo = inP(i, j - 1), hi = inP(i, j); return lo < 0 && hi < 0 ? 0 : lo < 0 ? 1 : hi < 0 ? -1 : lo !== hi ? 2 : 0; };
    const side = (p, q) => { const x = Math.abs(p) === 1 ? p : 0, y = Math.abs(q) === 1 ? q : 0; return x && y && x !== y ? 0 : x || y; };
    const dx = (i, j) => side(vSeg(i, j - 1), vSeg(i, j)) * inset, dy = (i, j) => side(hSeg(i - 1, j), hSeg(i, j)) * inset;
    const runs = [], posts = [];
    for (let i = a; i <= c; i++) for (let j = b, from = b, was = 0; j <= e; j++) {
      const s = j < e ? vSeg(i, j) : 0;
      if (s !== was) { if (was) runs.push([0, i * u + (was === 2 ? 0 : was * inset), from * u + dy(i, from) - pipe, j * u + dy(i, j) + pipe]); from = j; was = s; }
    }
    for (let j = b; j <= e; j++) for (let i = a, from = a, was = 0; i <= c; i++) {
      const s = i < c ? hSeg(i, j) : 0;
      if (s !== was) { if (was) runs.push([1, j * u + (was === 2 ? 0 : was * inset), from * u + dx(from, j) - pipe, i * u + dx(i, j) + pipe]); from = i; was = s; }
    }
    for (let i = a; i <= c; i++) for (let j = b; j <= e; j++) if ((vSeg(i, j - 1) || vSeg(i, j)) && (hSeg(i - 1, j) || hSeg(i, j))) posts.push([i * u + dx(i, j), j * u + dy(i, j)]);
    return { runs, posts };
  }

  /* solid: what is drawn. mode: cells · modules · depth · frame; `upto` = how many placements are shown. */
  function boxes(res, P, mode, upto) {
    const out = [], u = res.unit, gap = P.gap || Math.max(8, u * 0.07);   // P.gap: a wider joint, for the small still figures
    const box = (cx, cy, cz, sx, sy, sz, tone) => out.push(cx, cy, cz, sx, sy, sz, tone);
    boxes.last = { pieces: 0, members: 0, absorbed: 0 };
    if (mode === "cells" || mode === "modules") {
      const shown = new Set();
      if (mode === "modules") res.placements.slice(0, upto).forEach(p => {
        for (let a = 0; a < p.w; a++) for (let b = 0; b < p.h; b++) shown.add((p.i + a) + "," + (p.j + b));
        box((p.i + p.w / 2) * u, (p.j + p.h / 2) * u, 0, p.w * u - gap, p.h * u - gap, 14, TONE[FAM[p.t]]);
      });
      res.cells.forEach(([i, j]) => { if (!shown.has(i + "," + j)) box((i + 0.5) * u, (j + 0.5) * u, 0, u - gap, u - gap, 6, mode === "cells" ? 0.84 : 0.93); });
      return new Float32Array(out);
    }
    const list = res.placements.slice(0, upto), asm = assemble(list, P), pipe = P.pipe;
    boxes.last.pieces = asm.pieces.length;
    boxes.last.absorbed = list.filter((p, a) => asm.f[a] !== FAM[p.t]).length;
    if (mode === "depth") {
      list.forEach((p, a) => box((p.i + p.w / 2) * u, (p.j + p.h / 2) * u, 0, p.w * u - gap, p.h * u - gap, asm.d[a], TONE[asm.f[a]]));
      return new Float32Array(out);
    }
    asm.pieces.forEach((pc, k) => {
      const { runs, posts } = pieceFrame(asm, list, k, u, pipe), d = pc.d;
      for (const s of [1, -1]) for (const [axis, at, from, to] of runs) {
        if (axis) box((from + to) / 2, at, s * d / 2, to - from, pipe, pipe, TIMBER); else box(at, (from + to) / 2, s * d / 2, pipe, to - from, pipe, TIMBER);
      }
      for (const [x, y] of posts) box(x, y, 0, pipe, pipe, d + 3 * pipe, TIMBER);
      boxes.last.members += 2 * runs.length + posts.length;
    });
    return new Float32Array(out);
  }

  /* ================= curves ================= */
  function catmull(pts, per = 14) {                        // closed curve through hand-set points
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let s = 0; s < per; s++) {
        const t = s / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(a => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * t3)));
      }
    }
    return out;
  }
  function tidy(raw) {                                     // a hand-drawn stroke → an even, closed, slightly smoothed outline
    const pts = raw.concat([raw[0]]), step = 120, out = [raw[0]];
    let need = step;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1]; const b = pts[i];
      let seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (seg >= need) { const t = need / seg; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); seg -= need; need = step; }
      need -= seg;
    }
    let cur = out;
    for (let r = 0; r < 2; r++) {
      const nx = [];
      for (let i = 0; i < cur.length; i++) { const a = cur[i], b = cur[(i + 1) % cur.length]; nx.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
      cur = nx;
    }
    return cur;
  }
  const area = poly => Math.abs(poly.reduce((s, p, i) => { const q = poly[(i + 1) % poly.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const BEAN_PTS = [[650, 2250], [1100, 2950], [2100, 3150], [3000, 2800], [3550, 2150], [4300, 1950], [5200, 1750], [5450, 1050], [4900, 500], [3900, 450], [3050, 900], [2300, 1250], [1300, 1250], [750, 1650]], BEAN = catmull(BEAN_PTS);
  /* the simulator opens on a circle: the plainest closed curve, for the visitor to pull into a shape (Berrie, 12-17) */
  const ROUND_PTS = Array.from({ length: 12 }, (_, i) => { const a = Math.PI / 2 - i * Math.PI / 6; return [3000 + 1350 * Math.cos(a), 1800 + 1350 * Math.sin(a)]; });
  /* the plain field of the two comparisons under "Order within variation" (12-17): a rectangle, not the set's own outline */
  const FIELD = [[0, 0], [3300, 0], [3300, 2100], [0, 2100]];

  /* ================= a small 3D view: boxes only, WebGL2, drawn when something changes ================= */
  const VS = `#version 300 es
    in vec3 aPos; in vec3 aNor; in vec3 iC; in vec3 iS; in float iT;
    uniform mat4 uVP; uniform mat4 uV; uniform vec3 uInk; uniform vec3 uPaper; uniform vec3 uL; uniform vec2 uFog;
    out vec3 vCol;
    void main() {
      vec3 p = iC + aPos * iS;
      float s = clamp(.5 + .5 * dot(aNor, uL), 0., 1.);
      vec3 c = mix(uInk, uPaper, iT);
      c = mix(c, uPaper, .17 * s);
      c = mix(c, uInk, .14 * (1. - s));
      float f = clamp((-(uV * vec4(p, 1.)).z - uFog.x) / uFog.y, 0., 1.);
      vCol = mix(c, uPaper, .6 * f);
      gl_Position = uVP * vec4(p, 1.);
    }`;
  const FS = `#version 300 es
    precision mediump float; in vec3 vCol; out vec4 o; void main() { o = vec4(vCol, 1.); }`;
  const CUBE = (() => {
    const f = [], face = (n, a, b) => {                    // n: normal, a / b: the two in-plane axes
      const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      q.forEach(([s, t]) => f.push(...[0, 1, 2].map(k => 0.5 * (n[k] + a[k] * s + b[k] * t)), ...n));
    };
    face([0, 0, 1], [1, 0, 0], [0, 1, 0]); face([0, 0, -1], [0, 1, 0], [1, 0, 0]);
    face([1, 0, 0], [0, 1, 0], [0, 0, 1]); face([-1, 0, 0], [0, 0, 1], [0, 1, 0]);
    face([0, 1, 0], [0, 0, 1], [1, 0, 0]); face([0, -1, 0], [1, 0, 0], [0, 0, 1]);
    return new Float32Array(f);
  })();
  const FOV = 0.46, TAN = Math.tan(FOV / 2);
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const hex = s => { const m = s.trim().replace("#", ""); const v = m.length === 3 ? m.split("").map(c => c + c).join("") : m; return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16) / 255); };

  function View(stage) {
    const glc = stage.querySelector(".lat-gl"), top = stage.querySelector(".lat-2d");
    const gl = glc.getContext("webgl2", { antialias: true, alpha: false });
    const ctx = top.getContext("2d");
    const cam = { yaw: -0.5, pitch: 0.2, dist: 9000, t: [3000, 1800, 0] };
    const V = { cam, w: 1, h: 1, dpr: 1, count: 0, ok: !!gl, radius: 4000, onDraw: null, ortho: true };   // ortho: parallel projection (every view since 12-17), half the view's height = dist × TAN
    let prog, vao, ibuf, loc = {};
    if (gl) {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) V.ok = false;
      else {
        vao = gl.createVertexArray(); gl.bindVertexArray(vao);
        const at = n => gl.getAttribLocation(prog, n);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, CUBE, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(at("aPos")); gl.vertexAttribPointer(at("aPos"), 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(at("aNor")); gl.vertexAttribPointer(at("aNor"), 3, gl.FLOAT, false, 24, 12);
        ibuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
        [["iC", 3, 0], ["iS", 3, 12], ["iT", 1, 24]].forEach(([n, size, off]) => { const l = at(n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 28, off); gl.vertexAttribDivisor(l, 1); });
        ["uVP", "uV", "uInk", "uPaper", "uL", "uFog"].forEach(n => (loc[n] = gl.getUniformLocation(prog, n)));
        gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
      }
    }
    V.setBoxes = arr => { V.count = arr.length / 7; if (V.ok) { gl.bindBuffer(gl.ARRAY_BUFFER, ibuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); } };
    V.resize = () => {
      const r = stage.getBoundingClientRect(); if (!r.width) return false;
      V.w = r.width; V.h = r.height; V.dpr = Math.min(2, devicePixelRatio || 1);
      [glc, top].forEach(c => { c.width = Math.round(V.w * V.dpr); c.height = Math.round(V.h * V.dpr); });
      return true;
    };
    const basis = () => {
      const c = cam, eye = [c.t[0] + c.dist * Math.sin(c.yaw) * Math.cos(c.pitch), c.t[1] + c.dist * Math.sin(c.pitch), c.t[2] + c.dist * Math.cos(c.yaw) * Math.cos(c.pitch)];
      const f = norm([c.t[0] - eye[0], c.t[1] - eye[1], c.t[2] - eye[2]]), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
      return { eye, f, r, u };
    };
    V.basis = basis;
    V.project = p => {                                     // world → CSS pixels on the stage
      const { eye, f, r, u } = basis(), d = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], z = V.ortho ? cam.dist : dot(d, f);
      if (z <= 1) return null;
      return [V.w / 2 + dot(d, r) / (z * TAN) * (V.h / 2), V.h / 2 - dot(d, u) / (z * TAN) * (V.h / 2)];
    };
    V.onPlane = (sx, sy) => {                              // CSS pixels → the point under them on the curve's plane (z = 0)
      const { eye, f, r, u } = basis(), nx = (sx - V.w / 2) / (V.h / 2) * TAN, ny = (V.h / 2 - sy) / (V.h / 2) * TAN;
      if (V.ortho) {                                       // parallel: the ray starts beside the eye and runs along the view
        if (Math.abs(f[2]) < 1e-6) return null;
        const k = cam.dist, o = [0, 1, 2].map(i => eye[i] + (r[i] * nx + u[i] * ny) * k), t = -o[2] / f[2];
        return [o[0] + f[0] * t, o[1] + f[1] * t];
      }
      const d = [f[0] + r[0] * nx + u[0] * ny, f[1] + r[1] * nx + u[1] * ny, f[2] + r[2] * nx + u[2] * ny];
      if (Math.abs(d[2]) < 1e-6) return null;
      const t = -eye[2] / d[2];
      return t > 0 ? [eye[0] + d[0] * t, eye[1] + d[1] * t] : null;
    };
    V.fitRect = (w, h) => Math.max(h / 2 / TAN, w / 2 / (TAN * V.w / V.h)) * 1.08;
    V.fitRadius = r => r / Math.sin(Math.atan(TAN * Math.min(1, V.w / V.h))) * 1.02;
    V.draw = () => {
      const css = getComputedStyle(stage), ink = hex(css.getPropertyValue("--ink")), paper = hex(css.getPropertyValue("--paper"));
      if (V.ok) {
        const { eye, f, r, u } = basis(), near = V.ortho ? cam.dist - V.radius * 2.5 : Math.max(10, cam.dist - V.radius * 2.5), far = cam.dist + V.radius * 2.5, a = V.w / V.h;
        const view = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
        const hh = cam.dist * TAN;
        const pr = V.ortho ? [1 / (hh * a), 0, 0, 0, 0, 1 / hh, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]
          : [1 / (TAN * a), 0, 0, 0, 0, 1 / TAN, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
        const vp = new Float32Array(16);
        for (let c = 0; c < 4; c++) for (let rw = 0; rw < 4; rw++) { let s = 0; for (let k = 0; k < 4; k++) s += pr[k * 4 + rw] * view[c * 4 + k]; vp[c * 4 + rw] = s; }
        gl.viewport(0, 0, glc.width, glc.height);
        gl.clearColor(paper[0], paper[1], paper[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (V.count) {
          gl.useProgram(prog); gl.bindVertexArray(vao);
          gl.uniformMatrix4fv(loc.uVP, false, vp); gl.uniformMatrix4fv(loc.uV, false, view);
          gl.uniform3fv(loc.uInk, ink); gl.uniform3fv(loc.uPaper, paper); gl.uniform3fv(loc.uL, norm([-0.45, 0.8, 0.6]));
          gl.uniform2f(loc.uFog, cam.dist - V.radius * 0.55, V.clear ? 1e9 : V.radius * (V.ortho ? 2.6 : 1.1));   // in parallel view the far side fades less
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, V.count);
        }
      }
      ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.clearRect(0, 0, V.w, V.h);
      if (V.onDraw) V.onDraw(ctx, css);
    };
    let queued = false;
    V.redraw = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; V.draw(); }); };
    new MutationObserver(V.redraw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return V;
  }
  const stageHtml = label => `<canvas class="lat-gl"></canvas><canvas class="lat-2d" aria-label="${label}"></canvas>`;
  const path = (ctx, V, pts, close) => {
    ctx.beginPath();
    let pen = false;
    pts.forEach(p => { const s = V.project([p[0], p[1], p[2] || 0]); if (!s) { pen = false; return; } if (pen) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); pen = true; });
    if (close) ctx.closePath();
  };

  /* the one view every figure of the lattice is seen in: parallel, from the front left and a little above (12-17) */
  const AXO = { yaw: -0.62, pitch: 0.36 };
  const outline = (ctx, V, stage, poly = BEAN) => {                     // the default curve, as a hairline on the plane of the fill
    ctx.strokeStyle = getComputedStyle(stage).getPropertyValue("--ink").trim(); ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
    path(ctx, V, poly, true); ctx.stroke(); ctx.globalAlpha = 1;
  };

  /* ================= part: play ================= */
  function play(el) {
    const P = JSON.parse(JSON.stringify(DEFAULTS));
    const S = { pts: ROUND_PTS.map(p => p.slice()), poly: catmull(ROUND_PTS), mode: "frame", res: null, upto: 0, drawing: false, stroke: null, note: "", grab: -1 };   // pts: the control points of the curve, which can be dragged (12-17)
    const slider = (k, label, min, max, step, unit = "") => `<label class="lat-row"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${k.startsWith("d") && k.length === 2 ? P.depths[+k[1]] : P[k]}"><output data-o="${k}"></output>${unit ? `<em>${unit}</em>` : "<em></em>"}</label>`;
    el.innerHTML = `
      <div class="lat-main">
        <div class="lat-bar">
          <span><button data-act="draw">Draw a shape</button><button data-act="reset">Reset</button></span>
          <span class="lat-seg" role="group" aria-label="What to show">${[["cells", "Cells"], ["modules", "Modules"], ["depth", "Depth"], ["frame", "Frame"]].map(([m, t], i) => `${i ? "<i>/</i>" : ""}<button data-mode="${m}">${t}</button>`).join("")}</span>
          <span><span class="lat-seg" role="group" aria-label="View"><button data-view="front">Front</button><i>/</i><button data-view="axo">Axo</button></span><button data-act="out" aria-label="Zoom out">−</button><button data-act="in" aria-label="Zoom in">+</button></span>
        </div>
        <div class="lat-stage">${stageHtml("Module lattice, 3D view")}<div class="lat-note"></div><div class="lat-hint" aria-hidden="true"><span><svg viewBox="0 0 16 16"><path d="M2.5 9.5a5.5 3 0 1 0 2-3.2M2 4.5l2.4 1.9L6.3 4"/></svg>Drag to rotate</span><span><svg viewBox="0 0 16 16"><path d="M8 2v12M2 8h12M8 2 6.3 3.8M8 2l1.7 1.8M8 14l-1.7-1.8M8 14l1.7-1.8M2 8l1.8-1.7M2 8l1.8 1.7M14 8l-1.8-1.7M14 8l-1.8 1.7"/></svg>Shift-drag to pan</span><span><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3"/></svg>Drag a point to reshape</span></div></div>
        <div class="lat-order"><button data-act="replay">▶ Replay the order</button><input type="range" data-k="upto" min="0" max="1" step="1" value="1" aria-label="Modules placed"><output data-o="upto"></output></div>
        <div class="lat-read"></div>
      </div>
      <div class="lat-panel">
        <div class="lat-group"><small>Grid</small>
        ${slider("unit", "unit_size", 100, 300, 10, "mm")}
        <small>Largest module (CENTER), in cells</small>
        ${slider("x", "x", 2, 10, 1)}${slider("y", "y", 2, 10, 1)}</div>
        <div class="lat-group"><small>Search</small>
        ${slider("seed", "seed", 0, 99, 1)}
        ${slider("gp", "gradient_power", 0, 4, 0.1)}
        <div class="lat-row"><span>adjacency</span><span class="lat-seg" data-adj>${[0, 1, 2].map((v, i) => `${i ? "<i>/</i>" : ""}<button data-adj="${v}">${v}</button>`).join("")}</span><output data-o="adj"></output><em></em></div></div>
        <div class="lat-group"><small>Depth by family</small>
        ${FAMILY.map((f, i) => slider("d" + i, f, 50, 900, 50, "mm")).join("")}</div>
        <div class="lat-group"><small>Pieces</small>
        <div class="lat-row"><span>absorb</span><span class="lat-seg" data-abs>${[0, 1, 2].map((v, i) => `${i ? "<i>/</i>" : ""}<button data-abs="${v}">${v}</button>`).join("")}</span><output data-o="abs"></output><em></em></div></div>
        <div class="lat-group"><small>Timber section</small>
        ${slider("pipe", "pipe_unit", 15, 60, 5, "mm")}</div>
      </div>`;
    const $ = s => el.querySelector(s), stage = $(".lat-stage"), top = $(".lat-2d"), note = $(".lat-note");
    const V = View(stage);
    V.ortho = true;                                        // the simulator is seen in parallel projection (Berrie, 12-17)
    V.clear = true;                                        // and without the haze over what stands further back (12-18)
    if (!V.ok) { note.textContent = "This view needs WebGL 2, which this browser does not offer."; note.classList.add("on"); }

    const bounds = () => {
      let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
      S.poly.forEach(([x, y]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
      return { cx: (a + c) / 2, cy: (b + d) / 2, w: c - a, h: d - b, r: Math.hypot(c - a, d - b) / 2 };
    };
    const home = () => { const b = bounds(); V.radius = b.r + 500; return { ...AXO, dist: V.fitRect(b.w + 200, b.h + 500), t: [b.cx, b.cy, 0] }; };   // the axonometric view
    const face = () => { const b = bounds(); V.radius = b.r + 500; return { yaw: 0, pitch: 0, dist: V.fitRect(b.w + 500, b.h + 500), t: [b.cx, b.cy, 0] }; };          // the elevation
    const front = () => { V.radius = 4000; return { yaw: 0, pitch: 0, dist: V.fitRect(SHEET.w, SHEET.h) * 1.09, t: [SHEET.w / 2, SHEET.h / 2 - 90, 0] }; };

    /* camera moves: straight when asked for less motion */
    let anim = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fly = (to, ms = 520) => {
      cancelAnimationFrame(anim);
      const c = V.cam, from = { yaw: c.yaw, pitch: c.pitch, dist: c.dist, t: c.t.slice() }, t0 = performance.now();
      const step = now => {
        const k = calm ? 1 : Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, mix = (a, b) => a + (b - a) * e;
        c.yaw = mix(from.yaw, to.yaw); c.pitch = mix(from.pitch, to.pitch); c.dist = mix(from.dist, to.dist); c.t = from.t.map((v, i) => mix(v, to.t[i]));
        V.draw();
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    };

    const ADJ = ["anything may touch", "same type may not touch", "same family may not touch"];
    const ABS = ["every module keeps its family's depth", "a single cell closed in on all sides takes a neighbour's depth", "modules of 1 or 2 cells closed in on all sides take a neighbour's depth"];
    const read = () => {
      const n = S.res.placements.length, shown = Math.min(S.upto, n), by = [0, 0, 0, 0, 0];
      let filled = 0;
      S.res.placements.slice(0, shown).forEach(p => { by[FAM[p.t]]++; filled += p.w * p.h; });
      $(".lat-read").innerHTML = `<span><b>${shown}</b> module${shown === 1 ? "" : "s"}</span>` + FAMILY.map((f, i) => `<span><i class="f${i}"></i>${f} ${by[i]}</span>`).join("") +
        `<span>${S.res.cells.length} cells, ${S.res.cells.length ? Math.round(filled / S.res.cells.length * 100) : 0}% filled</span>${S.mode === "depth" || S.mode === "frame" ? `<span>${boxes.last.pieces} piece${boxes.last.pieces === 1 ? "" : "s"}</span>` : ""}${S.mode === "frame" ? `<span>${boxes.last.members.toLocaleString("en")} members</span>` : ""}`;
      $('[data-o="upto"]').textContent = `${shown} / ${n}`;
    };
    const outputs = () => {
      ["unit", "x", "y", "seed", "pipe"].forEach(k => ($(`[data-o="${k}"]`).textContent = P[k]));
      $('[data-o="gp"]').textContent = P.gp.toFixed(1);
      P.depths.forEach((d, i) => ($(`[data-o="d${i}"]`).textContent = d));
      $('[data-o="adj"]').textContent = ADJ[P.adj];
      el.querySelectorAll("[data-adj] button").forEach(b => b.classList.toggle("on", +b.dataset.adj === P.adj));
      $('[data-o="abs"]').textContent = ABS[P.absorb];
      el.querySelectorAll("[data-abs] button").forEach(b => b.classList.toggle("on", +b.dataset.abs === P.absorb));
      el.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === S.mode));
      $('[data-act="draw"]').textContent = S.drawing ? "Cancel" : "Draw a shape";
      el.classList.toggle("drawing", S.drawing);
      note.textContent = S.note || (S.drawing ? "Drag one outline. It closes itself when you let go." : "");
      note.classList.toggle("on", !!note.textContent);
    };
    const build = () => { V.setBoxes(S.drawing ? new Float32Array(0) : boxes(S.res, P, S.mode, S.upto)); read(); V.redraw(); };
    const solve = held => {                                // run the rule again; held: the curve only moved a little, keep what still fits
      stopReplay();
      S.res = generate(S.poly, P, held === true ? S.base || S.res.placements : null);   // S.base: the fill as it was when the point was taken
      const k = $('[data-k="upto"]'); k.max = S.res.placements.length; k.value = S.upto = S.res.placements.length;
      build();
    };

    /* what is drawn over the 3D view: the curve, and the sheet while drawing */
    V.onDraw = (ctx, css) => {
      const ink = css.getPropertyValue("--ink").trim(), soft = css.getPropertyValue("--soft").trim();
      ctx.lineJoin = ctx.lineCap = "round";
      if (S.drawing) {
        ctx.strokeStyle = ink; ctx.globalAlpha = 0.09; ctx.lineWidth = 1;
        for (let x = 0; x <= SHEET.w + 1; x += P.unit) { path(ctx, V, [[x, 0], [x, SHEET.h]]); ctx.stroke(); }
        for (let y = 0; y <= SHEET.h + 1; y += P.unit) { path(ctx, V, [[0, y], [SHEET.w, y]]); ctx.stroke(); }
        ctx.globalAlpha = 0.35; path(ctx, V, [[0, 0], [SHEET.w, 0], [SHEET.w, SHEET.h], [0, SHEET.h]], true); ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = soft; ctx.setLineDash([4, 5]); path(ctx, V, S.poly, true); ctx.stroke(); ctx.setLineDash([]);
        if (S.stroke && S.stroke.length > 1) {
          ctx.strokeStyle = ink; ctx.lineWidth = 1.8; path(ctx, V, S.stroke); ctx.stroke();
          ctx.lineWidth = 1; ctx.setLineDash([3, 4]); path(ctx, V, [S.stroke[S.stroke.length - 1], S.stroke[0]]); ctx.stroke(); ctx.setLineDash([]);
        }
      } else {
        const flat = S.mode === "cells" || S.mode === "modules", paper = css.getPropertyValue("--paper").trim();
        ctx.strokeStyle = ink; ctx.lineWidth = 1.1; ctx.globalAlpha = flat || S.grab >= 0 ? 1 : 0.5; path(ctx, V, S.poly.map(p => [p[0], p[1], 12]), true); ctx.stroke(); ctx.globalAlpha = 1;
        S.pts.forEach((p, i) => {                            // the control points: drag one and the rule fills the new curve
          const q = V.project([p[0], p[1], 12]); if (!q) return;
          ctx.beginPath(); ctx.arc(q[0], q[1], i === S.grab || i === S.over ? 6 : 4.5, 0, 7);
          ctx.fillStyle = i === S.grab ? ink : paper; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke();
        });
      }
    };

    /* ----- replaying the order in which the modules were placed ----- */
    let replay = 0;
    const stopReplay = () => { cancelAnimationFrame(replay); replay = 0; };
    const startReplay = () => {
      stopReplay();
      const n = S.res.placements.length, ms = Math.min(5200, 900 + n * 34), t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / ms);
        S.upto = Math.round(k * n); $('[data-k="upto"]').value = S.upto; build();
        replay = k < 1 ? requestAnimationFrame(step) : 0;
      };
      replay = requestAnimationFrame(step);
    };

    /* ----- controls ----- */
    let pending = 0;
    el.addEventListener("input", e => {
      const k = e.target.dataset.k; if (!k) return;
      const v = +e.target.value;
      if (k === "upto") { stopReplay(); S.upto = v; build(); return; }
      if (k[0] === "d" && k.length === 2) { P.depths[+k[1]] = v; outputs(); build(); return; }
      P[k] = v; outputs();
      if (k === "pipe") { build(); return; }
      cancelAnimationFrame(pending); pending = requestAnimationFrame(solve);
    });
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.mode) { S.mode = b.dataset.mode; outputs(); build(); }
      else if (b.dataset.adj) { P.adj = +b.dataset.adj; outputs(); solve(); }
      else if (b.dataset.abs) { P.absorb = +b.dataset.abs; outputs(); build(); }
      else if (b.dataset.view) { if (S.drawing) setDrawing(false); fly(b.dataset.view === "front" ? face() : home()); }
      else if (b.dataset.act === "in" || b.dataset.act === "out") { V.cam.dist *= b.dataset.act === "in" ? 0.82 : 1.22; V.redraw(); }
      else if (b.dataset.act === "replay") startReplay();
      else if (b.dataset.act === "draw") setDrawing(!S.drawing);
      else if (b.dataset.act === "reset") { S.pts = ROUND_PTS.map(p => p.slice()); S.poly = catmull(S.pts); S.note = ""; S.drawing = false; outputs(); solve(); fly(face()); }
    });
    const setDrawing = on => { stopReplay(); S.drawing = on; S.stroke = null; S.note = ""; outputs(); build(); fly(on ? front() : face()); };
    addEventListener("keydown", e => { if (e.key === "Escape" && S.drawing) setDrawing(false); });

    /* ----- pointer: orbit · pan (shift or right button, or two fingers) · zoom (ctrl + wheel, or pinch) · draw ----- */
    const ptr = new Map();
    const at = e => { const r = top.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const sheetPoint = e => { const p = V.onPlane(...at(e)); return p ? [Math.max(0, Math.min(SHEET.w, p[0])), Math.max(0, Math.min(SHEET.h, p[1]))] : null; };
    let drag = "";
    const hit = e => {                                     // the control point under the pointer, or -1
      const [x, y] = at(e); let best = -1, d = e.pointerType === "touch" ? 22 : 11;
      S.pts.forEach((p, i) => { const q = V.project([p[0], p[1], 12]); if (!q) return; const k = Math.hypot(q[0] - x, q[1] - y); if (k < d) { d = k; best = i; } });
      return best;
    };
    top.addEventListener("pointermove", e => {             // hovering: show which point would be taken
      if (ptr.size || S.drawing) return;
      const i = hit(e); if (i === S.over) return;
      S.over = i; top.style.cursor = i >= 0 ? "grab" : ""; V.redraw();
    });
    top.addEventListener("contextmenu", e => e.preventDefault());
    top.addEventListener("pointerdown", e => {
      cancelAnimationFrame(anim); stopReplay();
      try { top.setPointerCapture(e.pointerId); } catch (err) {}
      ptr.set(e.pointerId, at(e));
      if (S.drawing) { Object.assign(V.cam, front()); const p = sheetPoint(e); S.stroke = p ? [p] : null; S.note = ""; outputs(); V.redraw(); }
      else {
        S.grab = e.button === 0 && !e.shiftKey && ptr.size === 1 ? hit(e) : -1;
        drag = S.grab >= 0 ? "pt" : e.button === 2 || e.shiftKey ? "pan" : "orbit";
        /* While one point is dragged the rule keeps the modules of the fill it started from, not those of the frame before.
           Kept frame by frame, a curve pulled outwards gave the rule one thin strip at a time, and a strip only holds the
           smallest modules: the whole gained area filled up with them (12-28). */
        if (S.grab >= 0) { S.base = S.res.placements; V.redraw(); }
      }
      e.preventDefault();
    });
    top.addEventListener("pointermove", e => {
      if (!ptr.has(e.pointerId)) return;
      const was = ptr.get(e.pointerId), now = at(e), dx = now[0] - was[0], dy = now[1] - was[1], c = V.cam;
      const pan = (px, py) => { const { r, u } = V.basis(), k = 2 * c.dist * TAN / V.h; c.t = c.t.map((v, i) => v - r[i] * px * k + u[i] * py * k); };
      if (S.drawing) {
        const p = sheetPoint(e), last = S.stroke && S.stroke[S.stroke.length - 1];
        if (p && last && Math.hypot(p[0] - last[0], p[1] - last[1]) > 30) S.stroke.push(p);
      } else if (ptr.size === 2) {
        const other = [...ptr.entries()].find(([id]) => id !== e.pointerId)[1];
        const d0 = Math.hypot(was[0] - other[0], was[1] - other[1]), d1 = Math.hypot(now[0] - other[0], now[1] - other[1]);
        if (d0 > 0 && d1 > 0) c.dist *= d0 / d1;
        pan(dx / 2, dy / 2);
      } else if (drag === "pt") {
        const q = sheetPoint(e);
        if (q) { S.pts[S.grab] = q; S.poly = catmull(S.pts); cancelAnimationFrame(pending); pending = requestAnimationFrame(() => solve(true)); }
      } else if (drag === "pan") pan(dx, dy);
      else { c.yaw -= dx * 0.006; c.pitch = Math.max(-1.35, Math.min(1.35, c.pitch + dy * 0.006)); }
      ptr.set(e.pointerId, now);
      V.redraw();
    });
    const lift = e => {
      if (!ptr.delete(e.pointerId)) return;
      if (S.grab >= 0) { S.grab = -1; S.base = null; drag = ""; V.redraw(); }
      if (!S.drawing || !S.stroke) return;
      const raw = S.stroke; S.stroke = null;
      if (e.type === "pointerup" && raw.length >= 6 && area(raw) > 5e5) { const t = tidy(raw), n = 14; S.pts = Array.from({ length: n }, (_, i) => t[Math.floor(i * t.length / n)].slice(0, 2)); S.poly = catmull(S.pts); S.drawing = false; S.note = ""; outputs(); solve(); fly(face(), 700); }
      else { S.note = "That was too small to fill — draw a larger outline."; outputs(); V.redraw(); }
    };
    top.addEventListener("pointerup", lift); top.addEventListener("pointercancel", lift);
    top.addEventListener("wheel", e => {
      if (!e.ctrlKey && !e.metaKey) return;                // plain scrolling still scrolls the page
      e.preventDefault(); V.cam.dist *= Math.exp(e.deltaY * 0.0022); V.redraw();
    }, { passive: false });

    let placed = false;
    new ResizeObserver(() => {
      if (!V.resize()) return;
      if (!placed) { placed = true; Object.assign(V.cam, S.drawing ? front() : face()); }   // it opens on the elevation; Axo and dragging turn it
      V.redraw();
    }).observe(stage);
    outputs(); solve();
  }

  /* ================= part: member — two neighbouring modules, still ================= */
  function member(el) {
    el.innerHTML = `<div class="lat-stage still">${stageHtml("The members of two modules")}</div>`;
    const stage = el.firstChild, V = View(stage);
    const P = { ...DEFAULTS, depths: DEFAULTS.depths.slice() };
    const res = { unit: 150, placements: [{ i: 0, j: 0, w: 3, h: 3, t: 2 }, { i: 3, j: 0, w: 4, h: 2, t: 3 }, { i: 3, j: 2, w: 2, h: 2, t: 5 }], cells: [] };
    V.setBoxes(boxes(res, P, "frame", 3));
    V.radius = 700;
    new ResizeObserver(() => { if (!V.resize()) return; Object.assign(V.cam, { yaw: -0.62, pitch: 0.36, dist: V.fitRadius(520), t: [525, 290, 0] }); V.redraw(); }).observe(stage);
  }

  /* ================= part: study — one flat arrangement, three relations between size and depth, still =================
     The same placements each time (default curve, default seed); only the depth of each family changes. */
  function study(el) {
    const P = { ...DEFAULTS, depths: DEFAULTS.depths.slice() }, res = generate(FIELD, P);
    const SETS = [
      ["Uniform depth", "Every module has the same depth.", [300, 300, 300, 300, 300], "d = 300"],
      ["Scale-dependent depth", "The larger the module, the deeper: the rule as built.", DEFAULTS.depths.slice(), "d = 600, 450, 300, 200, 100"],
      ["Reversed depth", "The smaller the module, the deeper.", DEFAULTS.depths.slice().reverse(), "d = 100, 200, 300, 450, 600"],
    ];
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    FIELD.forEach(([x, y]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
    el.innerHTML = SETS.map(([t, cap, , line]) => `<figure><div class="lat-stage still">${stageHtml(t)}</div><figcaption><b>${t}</b>${cap}</figcaption></figure>`).join("");
    [...el.querySelectorAll(".lat-stage")].forEach((stage, i) => {
      const V = View(stage);
      V.setBoxes(boxes(res, { ...P, depths: SETS[i][2], gap: 34 }, "depth", res.placements.length));
      V.radius = Math.hypot(c - a, d - b) / 2 + 500;
      new ResizeObserver(() => { if (!V.resize()) return; Object.assign(V.cam, { ...AXO, dist: V.fitRect(c - a + 300, d - b + 300) * 1.16, t: [(a + c) / 2, (b + d) / 2, 0] }); V.redraw(); }).observe(stage);
      V.onDraw = ctx => outline(ctx, V, stage, FIELD);
    });
  }

  /* ================= part: scales — one frame at the scales the set uses, no names ================= */
  function scales(el) {
    const c = 18, gap = 30, list = [[1, 1], [2, 2], [3, 3], [4, 4], [6, 4]], base = 4 + 4 * c, t = 3;
    let X = 1, g = "";
    list.forEach(([w, h]) => {
      const y0 = base - h * c;
      g += `<rect fill="none" x="${X}" y="${y0}" width="${w * c}" height="${h * c}"/>`;
      if (w > 1) g += `<rect fill="none" x="${X + t}" y="${y0 + t}" width="${w * c - 2 * t}" height="${h * c - 2 * t}"/>`;
      g += `<text x="${X}" y="${base + 17}">${w} × ${h}</text>`;
      X += w * c + gap;
    });
    el.innerHTML = `<svg class="lat-svg" viewBox="0 0 ${X - gap + 2} ${base + 24}" role="img" aria-label="One rectangular frame at five scales">${g}</svg>`;
  }

  /* ================= part: hierarchy — one outline filled three ways, in plan =================
     A  one size, repeated on the grid.   B  every size, wherever it happens to fit.   C  the rule as built:
     large modules deep inside, small ones at the edge. A and B are drawn here for the comparison only. */
  function hierarchy(el) {
    const P = { ...DEFAULTS, depths: DEFAULTS.depths.slice() }, res = generate(FIELD, P), u = res.unit;
    const inSet = new Set(res.cells.map(([i, j]) => i + "," + j));
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    FIELD.forEach(([x, y]) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); });
    const i0 = Math.floor(a / u), i1 = Math.ceil(c / u), j0 = Math.floor(b / u), j1 = Math.ceil(d / u);
    const fits = (i, j, w, h, used) => { for (let p = 0; p < w; p++) for (let q = 0; q < h; q++) { const k = (i + p) + "," + (j + q); if (!inSet.has(k) || (used && used.has(k))) return false; } return true; };
    const uniform = [];
    for (let j = j0; j <= j1; j += 2) for (let i = i0; i <= i1; i += 2) if (fits(i, j, 2, 2)) uniform.push({ i, j, w: 2, h: 2, t: 5 });
    const rnd = mulberry(11), used = new Set(), random = [], sizes = [[0, P.x, P.y], ...moduleSizes(P.x, P.y)];
    shuffle(res.cells.map(([i, j]) => [i, j]), rnd).forEach(([i, j]) => {
      if (used.has(i + "," + j)) return;
      for (const [t, w, h] of shuffle(sizes.slice(), rnd)) {
        if (!fits(i, j, w, h, used)) continue;
        for (let p = 0; p < w; p++) for (let q = 0; q < h; q++) used.add((i + p) + "," + (j + q));
        random.push({ i, j, w, h, t }); break;
      }
    });
    const SETS = [
      ["Uniform repetition", "One size, repeated: a pattern.", uniform, "modules = [('C', 2, 2)]"],
      ["Random variation", "Every size, wherever it fits: no order.", random, "shuffle(cells), shuffle(modules)"],
      ["Hierarchical composition", "Large inside, small at the edge: the set.", res.placements, "largest first, cells by weight(n)"],
    ];
    /* drawn like the simulator (12-17): the same parallel view, every module a thin slab in its family's grey */
    const flat = { ...P, depths: [24, 24, 24, 24, 24], gap: 34 };
    el.innerHTML = SETS.map(([t, cap, , line]) => `<figure><div class="lat-stage still">${stageHtml(t)}</div><figcaption><b>${t}</b>${cap}</figcaption></figure>`).join("");
    [...el.querySelectorAll(".lat-stage")].forEach((stage, n) => {
      const V = View(stage), list = SETS[n][2];
      V.setBoxes(boxes({ unit: u, placements: list, cells: [] }, flat, "depth", list.length));
      V.radius = Math.hypot(c - a, d - b) / 2 + 500;
      V.onDraw = ctx => outline(ctx, V, stage, FIELD);
      new ResizeObserver(() => { if (!V.resize()) return; Object.assign(V.cam, { ...AXO, dist: V.fitRect(c - a + 300, d - b + 300) * 1.16, t: [(a + c) / 2, (b + d) / 2, 0] }); V.redraw(); }).observe(stage);
    });
  }

  /* ================= part: modules — the family, to scale ================= */
  function modules(el) {
    const x = 6, y = 4, c = 16, gap = 24, top = 4;
    const list = [[0, x, y, "x × y"], ...moduleSizes(x, y).map(m => [...m, m[0] === 1 ? "(max + 3) // 2" : `${m[1]} × ${m[2]}`])];
    const rows = Math.max(...list.map(m => m[2])), base = top + rows * c;
    let X = 1, g = "";
    list.forEach(([t, w, h, size]) => {
      const y0 = base - h * c;
      g += `<rect class="f${FAM[t]}" style="fill:color-mix(in srgb, var(--paper) ${TONE[FAM[t]] * 100}%, var(--ink))" x="${X}" y="${y0}" width="${w * c}" height="${h * c}"/>`;
      for (let i = 1; i < w; i++) g += `<line class="cellline" x1="${X + i * c}" y1="${y0}" x2="${X + i * c}" y2="${base}"/>`;
      for (let j = 1; j < h; j++) g += `<line class="cellline" x1="${X}" y1="${y0 + j * c}" x2="${X + w * c}" y2="${y0 + j * c}"/>`;
      g += `<text class="nm" x="${X}" y="${base + 17}">${TYPES[t]}</text><text x="${X}" y="${base + 31}">${size}</text>`;
      X += w * c + gap;
    });
    const W = X - gap + 22, H = base + 38;
    el.innerHTML = `<svg class="lat-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="The module family, drawn to scale on the cell grid">${g}</svg>`;
  }

  /* ================= part: bias — where each family looks first ================= */
  function bias(el) {
    const W = 600, H = 196, x0 = 8, x1 = 592, y0 = 150, y1 = 34;
    const curve = fn => Array.from({ length: 49 }, (_, i) => { const n = i / 48; return `${(x0 + (x1 - x0) * n).toFixed(1)},${(y0 - (y0 - y1) * fn(n)).toFixed(1)}`; }).join(" ");
    el.innerHTML = `<svg class="lat-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Search weight of each family against distance from the edge">
      <line class="axis" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}"/>
      <polyline class="ln" points="${curve(n => n)}"/>
      <polyline class="ln dash" points="${curve(n => 4 * n * (1 - n))}"/>
      <polyline class="ln dot" points="${curve(n => 1 - n)}"/>
      <text x="${x0}" y="14"><tspan class="nm">D</tspan>  1 − n · small, at the edge</text>
      <text x="${W / 2}" y="14" text-anchor="middle"><tspan class="nm">C</tspan>  4n(1 − n) · between</text>
      <text x="${x1}" y="14" text-anchor="end"><tspan class="nm">B</tspan>  n · large, deep inside</text>
      <text x="${x0}" y="${y0 + 18}">n = 0 · at the curve</text><text text-anchor="end" x="${x1}" y="${y0 + 18}">n = 1 · deepest inside</text>
      <text x="${W / 2}" y="${y0 + 38}" text-anchor="middle">weight ^ gradient_power — 0 switches the bias off, larger sorts harder</text>
    </svg>`;
  }

  window.LIVE = window.LIVE || {};
  window.LIVE.lattice = { play, member, modules, bias, study, scales, hierarchy, generate, moduleSizes, assemble, pieceFrame, boxes, shapes: { BEAN, ROUND: catmull(ROUND_PTS) }, DEFAULTS };
})();
