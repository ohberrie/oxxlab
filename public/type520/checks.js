/* TYPE 520 — three things no build may have, whatever its letter's rules say. Checked on the shapes themselves, so the study
   (which generates builds) and the page (where a visitor puts one together) use the same test.

   OVERLAP   two slits that share any area: crossing, touching along their length, or one running into the other.
   STEP      a slit that runs along an edge of the ink instead of through it: part of its width is in ink and the rest is
             not, for a stretch longer than STEP times its width. It happens when a slit lies on the line between a filled
             quarter and an empty one (or along the side of a bar): the slit pares the edge back by half its width and
             stops, and a small stair is left. A slit that leaves the ink at a slant, through a round edge, is in ink on
             one side for a short way only, and is not a step.

   AIR       a slit that does not run through ink: less than AIR of its length (its centre line, inside the square) lies in
             ink. It happens when a slit is put where a quarter is empty: it cuts nothing, or only clips a tip, and yet it
             would count as a slit of the build ("one slit open to the top"). Added 2026-12-13, after the k space: 322 of
             its 586 builds were letters with a quarter missing and a slit lying in the gap. A slit to a corner through a
             round quarter has about 0.6 of its length in ink, and passes.

   CHECK520.faults(body, slits, w)  →  { overlap: [[i, j], …], step: [i, …], air: [i, …] }   indices into slits
     body    the shapes of ink before anything is cut (rectangles, discs, outlines), in units of the square
     slits   the slit shapes: a rectangle running out through a side, or { k: "s", x, y, deg } from its inner end outward
     w       the slit width */
(() => {
  const STEP = 1.5, AIR = 0.5, DS = 0.006, LANES = [-0.9, -0.45, 0, 0.45, 0.9];
  const inside = sh => sh.k === "r" ? (x, y) => x >= sh.x0 && x <= sh.x1 && y >= sh.y0 && y <= sh.y1
    : sh.k === "d" ? (x, y) => Math.hypot(x - sh.cx, y - sh.cy) <= sh.r
    : (x, y) => { let c = false; const p = sh.pts; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  /* a slit as a band inside the square: from (x, y) along (ux, uy) for len, hw to either side */
  function band(sh, w) {
    if (sh.k === "r") {
      const across = sh.x0 < 0 || sh.x1 > 1;                         // it leaves through the left or the right side
      if (across) { const x0 = Math.max(sh.x0, 0), x1 = Math.min(sh.x1, 1); return { x: x0, y: (sh.y0 + sh.y1) / 2, ux: 1, uy: 0, len: x1 - x0, hw: (sh.y1 - sh.y0) / 2 }; }
      const y0 = Math.max(sh.y0, 0), y1 = Math.min(sh.y1, 1); return { x: (sh.x0 + sh.x1) / 2, y: y0, ux: 0, uy: 1, len: y1 - y0, hw: (sh.x1 - sh.x0) / 2 };
    }
    const r = sh.deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), ts = [];
    if (ux > 1e-9) ts.push((1 - sh.x) / ux); if (ux < -1e-9) ts.push(-sh.x / ux);
    if (uy > 1e-9) ts.push((1 - sh.y) / uy); if (uy < -1e-9) ts.push(-sh.y / uy);
    return { x: sh.x, y: sh.y, ux, uy, len: sh.len || Math.min(...ts) + w, hw: w / 2 };
  }
  const within = (b, x, y) => { const dx = x - b.x, dy = y - b.y, a = dx * b.ux + dy * b.uy; return a >= 0 && a <= b.len && Math.abs(-dx * b.uy + dy * b.ux) <= b.hw; };
  function* points(b) {                                            // rows across the band, from its inner end outward
    for (let a = DS / 2; a < b.len; a += DS) { const row = [];
      for (const k of LANES) { const x = b.x + b.ux * a - b.uy * k * b.hw, y = b.y + b.uy * a + b.ux * k * b.hw; if (x >= 0 && x <= 1 && y >= 0 && y <= 1) row.push([x, y]); }
      if (row.length === LANES.length) yield row; }
  }
  function faults(body, slits, w) {
    const out = { overlap: [], step: [], air: [] }, B = slits.map(s => band(s, w)), ink = body.map(inside), inked = (x, y) => ink.some(f => f(x, y));
    B.forEach((b, i) => {
      let mixed = 0, rows = 0, mid = 0; const hit = new Set(), C = LANES.indexOf(0);
      for (const row of points(b)) {
        let n = 0; for (const [x, y] of row) { if (inked(x, y)) n++; for (let j = i + 1; j < B.length; j++) if (within(B[j], x, y)) hit.add(j); }
        if (n > 0 && n < row.length) mixed += DS;
        rows++; if (inked(row[C][0], row[C][1])) mid++;
      }
      if (rows && mid / rows < AIR) out.air.push(i);
      hit.forEach(j => out.overlap.push([i, j]));
      if (mixed > STEP * 2 * b.hw) out.step.push(i);
    });
    return out;
  }
  const any = f => f.overlap.length > 0 || f.step.length > 0 || f.air.length > 0;
  const why = f => [f.overlap.length ? "two slits overlap" : "", f.step.length ? "a slit runs along an edge of the ink and leaves a step" : "", f.air.length ? "a slit does not run through ink" : ""].filter(Boolean).join("; ");
  window.CHECK520 = { faults, any, why, band };
})();
