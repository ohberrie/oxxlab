/* TYPE 520 — the kit: the pieces a letter of the set is put together from, drawn from the variables (type520.js).

   THE GRID     three lines each way, at g, 1/2 and 1 − g. They cross at nine points.
   A LETTER  =  quarters + bars − dots − slits
     quarter    each of the four quarters of the square: empty (0), a quarter disc (1) or a square (2)
     bar        t thick. On an outer edge of a quarter, lying or standing: 8 places. On a centre line, from a side to the centre: 4
     dot        radius d, on one of the nine crossings
     slit       w wide. Straight: along one of the three lines, in from a side, l long: 12.
                Slanting, at 45°, out of the square: from a golden crossing to its own corner (4) or across to a side
                farther off (8), and from a crossing on a centre line through the side it faces, turning either way (8). 32 in all.
   A build is written q|b|x|d|s — the four quarters (top left, top right, bottom right, bottom left), then the numbers of its
   edge bars, centre-line bars, dots and slits, e.g. "2112|||1,7|" for a B. A build whose right half is empty is half a square wide.
   The numbering is the study's (type520/_study/quarters.js), where the builds were made and chosen.

   p.style (optional, see type520.js) redraws the pieces without moving them:
     corner  what the outer corner of a round quarter is: "round" (an arc) | "squircle" | "chamfer" | "scoop" | "step"
     cr      how far in from the corner it starts, 0 to 0.5. Round at 0.5 is the quarter disc of the logo; smaller, the four
             quarters together are a square with filleted corners.
     slit    anything but "straight": a straight slit is handed on as a band (from its inner end outward), so it can be bent */
(() => {
  const R = (x0, y0, x1, y1) => ({ k: "r", x0, y0, x1, y1 }), D = (cx, cy, r) => ({ k: "d", cx, cy, r }), S = (x, y, deg, len) => (len ? { k: "s", x, y, deg, len } : { k: "s", x, y, deg });
  const QN = ["top left", "top right", "bottom right", "bottom left"], QW = ["empty", "round", "square"], QX = [0, 1, 1, 0], QY = [0, 0, 1, 1];
  const BESIDE = [1, 0, 3, 2], BELOW = [3, 2, 1, 0], lap = 0.02;     // pieces side by side overlap a little, so no seam shows
  const memo = new Map(), once = (k, make) => memo.get(k) || (memo.set(k, make()), memo.get(k));
  const quarter = (i, ex, ey, n = 40) => once(`q${i}${ex}${ey}`, () => {
    const a0 = [Math.PI, 1.5 * Math.PI, 0, 0.5 * Math.PI][i], sx = (QX[i] ? -1 : 1) * ex * lap, sy = (QY[i] ? -1 : 1) * ey * lap, pts = [[0.5 + sx, 0.5 + sy]];
    const arc = k => [0.5 + 0.5 * Math.cos(a0 + k / n * Math.PI / 2), 0.5 + 0.5 * Math.sin(a0 + k / n * Math.PI / 2)], first = arc(0), last = arc(n);
    pts.push(i % 2 ? [first[0] + sx, first[1]] : [first[0], first[1] + sy]);
    for (let k = 0; k <= n; k++) pts.push(arc(k));
    pts.push(i % 2 ? [last[0], last[1] + sy] : [last[0] + sx, last[1]]);
    return { k: "p", pts };
  });
  /* the same quarter with another outer corner. In the corner's own frame (1, 0) and (0, 1) are where the corner starts on
     its two sides, (1, 1) is the corner of the square, (0, 0) the centre of the fillet. */
  const corner = (i, ex, ey, kind, rho, n = 24) => once(`c${i}${ex}${ey}${kind}${rho}`, () => {
    const a0 = [Math.PI, 1.5 * Math.PI, 0, 0.5 * Math.PI][i], u0 = [Math.cos(a0), Math.sin(a0)], u1 = [-Math.sin(a0), Math.cos(a0)];
    const sx = (QX[i] ? -1 : 1) * ex * lap, sy = (QY[i] ? -1 : 1) * ey * lap, pts = [[0.5 + sx, 0.5 + sy]];
    const first = [0.5 + 0.5 * u0[0], 0.5 + 0.5 * u0[1]], last = [0.5 + 0.5 * u1[0], 0.5 + 0.5 * u1[1]], f = 0.5 - rho;
    const at = (a, b) => [0.5 + (f + rho * a) * u0[0] + (f + rho * b) * u1[0], 0.5 + (f + rho * a) * u0[1] + (f + rho * b) * u1[1]];
    pts.push(i % 2 ? [first[0] + sx, first[1]] : [first[0], first[1] + sy], first);
    if (kind === "chamfer") pts.push(at(1, 0), at(0, 1));
    else if (kind === "step") pts.push(at(1, 0), at(0, 0), at(0, 1));
    else for (let j = 0; j <= n; j++) { const t = j / n * Math.PI / 2, c = Math.cos(t), s = Math.sin(t);
      pts.push(kind === "scoop" ? at(1 - s, 1 - c) : kind === "squircle" ? at(Math.sqrt(c), Math.sqrt(s)) : at(c, s)); }
    pts.push(last, i % 2 ? [last[0], last[1] + sy] : [last[0] + sx, last[1]]);
    return { k: "p", pts };
  });
  const square = (i, ex, ey) => R(QX[i] ? 0.5 - ex * lap : 0, QY[i] ? 0.5 - ey * lap : 0, QX[i] ? 1 : 0.5 + ex * lap, QY[i] ? 1 : 0.5 + ey * lap);
  const bar = (k, ex, t) => { const i = k >> 1, l = ex * lap;
    return k % 2 ? R(QX[i] ? 1 - t : 0, QY[i] ? 0.5 - l : 0, QX[i] ? 1 : t, QY[i] ? 1 : 0.5 + l) : R(QX[i] ? 0.5 - l : 0, QY[i] ? 1 - t : 0, QX[i] ? 1 : 0.5 + l, QY[i] ? 1 : t); };
  const axis = (k, t) => [R(0.5 - t / 2, 0, 0.5 + t / 2, 0.5 + t / 2), R(0.5 - t / 2, 0.5 - t / 2, 1, 0.5 + t / 2), R(0.5 - t / 2, 0.5 - t / 2, 0.5 + t / 2, 1), R(0, 0.5 - t / 2, 0.5 + t / 2, 0.5 + t / 2)][k];
  const lines = p => [p.g, 0.5, 1 - p.g];
  const dot = (k, p) => { const L = lines(p); return D(L[k % 3], L[k / 3 | 0], p.d); };
  const OUT = [225, 315, 45, 135], ACROSS = [[315, 135], [225, 45], [315, 135], [225, 45]], MID = [[315, 225], [45, 315], [135, 45], [225, 135]];
  function slit(k, p) {
    const g = p.g, L = lines(p);
    if (k < 12) { const side = k / 3 | 0, lo = L[k % 3] - p.w / 2, hi = lo + p.w;
      return [R(lo, -0.2, hi, p.l), R(1 - p.l, lo, 1.2, hi), R(lo, 1 - p.l, hi, 1.2), R(-0.2, lo, p.l, hi)][side]; }
    const cross = [[g, g], [1 - g, g], [1 - g, 1 - g], [g, 1 - g]], mid = [[0.5, g], [1 - g, 0.5], [0.5, 1 - g], [g, 0.5]];
    if (k < 16) return S(...cross[k - 12], OUT[k - 12]);
    if (k < 24) { const i = (k - 16) >> 1; return S(...cross[i], ACROSS[i][(k - 16) % 2]); }
    const i = (k - 24) >> 1; return S(...mid[i], MID[i][(k - 24) % 2]);
  }
  const SIDE = ["top", "right", "bottom", "left"], LN = ["first", "centre", "last"];
  const NAMES = { side: SIDE,
    b: k => `a bar ${k % 2 ? "standing" : "lying"} on the ${QN[k >> 1]} edge`, x: k => `a bar on the centre line, from the ${SIDE[k]}`,
    d: k => `a dot, ${["upper", "middle", "lower"][k / 3 | 0]} ${["left", "centre", "right"][k % 3]}`,
    s: k => k < 12 ? `a slit from the ${SIDE[k / 3 | 0]} along the ${LN[k % 3]} line` : k < 16 ? `a slanting slit to the ${QN[k - 12]} corner`
      : k < 24 ? `a slanting slit from the ${QN[(k - 16) >> 1]} crossing, across` : `a slanting slit from the centre line, out through the ${SIDE[(k - 24) >> 1]}`,
  };
  const narrow = st => !st.x.length && !st.q[1] && !st.q[2] && !st.b.some(k => (k >> 1) === 1 || (k >> 1) === 2) && (st.q[0] || st.q[3]);
  function glyph(st, p) {
    const body = [], lay = (make, i, ex, ey) => ex && ey ? [make(i, 1, 0), make(i, 0, 1)] : [make(i, ex, ey)];
    const sty = p.style || {}, rho = sty.cr == null ? 0.5 : Math.max(0, Math.min(0.5, +sty.cr)), kind = sty.corner || "round";
    const round = kind === "round" && rho === 0.5 ? quarter : (i, ex, ey) => corner(i, ex, ey, kind, rho);
    const bent = (sty.slit && sty.slit !== "straight") || sty.cap > 0, out = 0.2;      // a straight slit as a band, so type520.js can bend it
    const band = (j, sh) => { if (!bent || sh.k !== "r") return sh; const c = lines(p)[j % 3]; return [S(c, p.l, 270, p.l + out), S(1 - p.l, c, 0, p.l + out), S(c, 1 - p.l, 90, p.l + out), S(p.l, c, 180, p.l + out)][j / 3 | 0]; };
    st.q.forEach((v, i) => { const ex = st.q[BESIDE[i]] ? 1 : 0, ey = st.q[BELOW[i]] ? 1 : 0; if (v === 1) body.push(...lay(round, i, ex, ey)); if (v === 2) body.push(...lay(square, i, ex, ey)); });
    st.x.forEach(k => body.push(axis(k, p.t)));
    st.b.forEach(k => { const i = k >> 1, next = k % 2 ? BELOW[i] : BESIDE[i]; body.push(bar(k, st.q[next] || st.b.includes(next * 2 + k % 2) ? 1 : 0, p.t)); });
    return { adv: narrow(st) ? 0.5 : 1, body, cut: [...st.d.map(k => dot(k, p)), ...st.s.map(k => band(k, slit(k, p)))] };
  }
  const list = v => v ? v.split(",").map(Number) : [];
  const parse = key => { const [q, b, x, d, s] = key.split("|"); return { q: [...q].map(Number), b: list(b), x: list(x), d: list(d), s: list(s) }; };
  const key = st => st.q.join("") + "|" + st.b.join(",") + "|" + st.x.join(",") + "|" + st.d.join(",") + "|" + st.s.join(",");
  const frame = st => ({ ...st, d: [], s: [] });
  const words = st => [st.q.every(v => v === 1) ? "four round quarters" : st.q.map((v, i) => `${QN[i]} ${QW[v]}`).join(", "),
    ...["b", "x", "d", "s"].flatMap(f => st[f].map(NAMES[f]))].join(" · ");
  /* a glyph table for TYPE520.layout / svg: the first pass's punctuation, and every build given, by letter */
  const table = builds => { const t = { ...TYPE520.GLYPHS }; Object.entries(builds).forEach(([ch, st]) => { t[ch] = p => glyph(st, p); }); return t; };
  window.KIT520 = { QN, QW, NAMES, lines, dot, slit, bar, axis, glyph, narrow, parse, key, frame, words, table };
})();
