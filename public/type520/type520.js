/* TYPE 520 — a typeface grown from the Club 520 logo.  First pass: the rules read off the three numerals, and an
   alphabet drawn with them.

   Everything is in units of U, the side of the square each numeral of the logo sits in (y runs down).
   Measured from mockup/assets/club520/_source/vector_ai/가로형.svg, where U = 124.22:

     t   0.267   thickness of a bar (the flag of the 5, the foot of the 2)
     o   0.029   how far a bar runs past the square at its free end
     w   0.118   width of a slit (5 and 2: 14.65 / 124.22)
     d   0.066   radius of a dot (the hole of the 0: 8.21, the full stop: 8.02)
     g   0.382   the golden division: both slits end at (g, 1 - g); the 2's slit is the square's diagonal
     h   0.328   where the hole of the 0 sits on the other diagonal
     a   36.3    angle of the 5's slit, in degrees (the 2's is 45)
     gap 0.085   space between two squares (10.5 and 10.8 in the logo)
     l   0.382   length of a straight slit of the kit (kit.js), in from the side: to the golden line

   p.style (optional, 2026-12-15) changes what a piece looks like and nothing else: where the pieces are stays the same.
     slit   "straight" (as measured) | "zigzag" | "wave" | "wedge";  seg = length of one bend, amp = its depth in slit widths
     dot    "round" | "square" | "diamond"
     corner, cr: the round quarter of the kit (kit.js)
   Without p.style everything is drawn exactly as before.

   A glyph is { adv, body: [shape], cut: [shape] }: the body is filled, the cuts are taken out of it.
   Shapes: rect, disc, polygon, and slit — a band w wide that starts square at a point and runs out of the glyph. */
(() => {
  const DEFAULTS = { t: 0.267, o: 0.029, w: 0.118, l: 0.382, d: 0.066, g: 0.382, h: 0.328, a: 36.3, gap: 0.085 };
  const RANGE = {                                   // for the sliders: [min, max, step, label]
    t: [0.12, 0.4, 0.001, "bar thickness"], o: [0, 0.12, 0.001, "bar overshoot"], w: [0.03, 0.24, 0.001, "slit width"],
    l: [0.1, 0.5, 0.001, "slit length (a straight slit, in from the side)"],
    d: [0.02, 0.16, 0.001, "dot radius"], g: [0.25, 0.5, 0.001, "division (golden = 0.382)"],
    h: [0.2, 0.5, 0.001, "hole position"], a: [0, 60, 0.1, "slit angle of the 5"], gap: [0, 0.3, 0.001, "letter gap"],
  };

  const R = (x0, y0, x1, y1) => ({ k: "r", x0, y0, x1, y1 });
  const D = (cx = 0.5, cy = 0.5, r = 0.5) => ({ k: "d", cx, cy, r });
  const Pg = (...pts) => ({ k: "p", pts });
  const S = (x, y, deg, len) => ({ k: "s", x, y, deg, len });          // (x, y) = middle of the slit's inner end

  /* ---------- the glyphs ----------
     Rules used (see index.html):  1 square module, mass = disc, squared where the letter has a stem or a corner
                                   2 horizontal strokes are bars: t thick, o past the square at the free end
                                   3 an open counter is one slit, w wide, from the outline to a division point
                                   4 a closed counter is a dot
                                   5 nothing else: no thin strokes, no second weight */
  const GLYPHS = {
    /* --- from the logo --- */
    "5": p => ({ body: [D(), R(0, 0, 0.5, 0.5), R(0, 0, 1 + p.o, p.t)], cut: [S(p.g, 1 - p.g, 180 + p.a)] }),
    "2": p => ({ body: [D(), R(0.5, 1 - p.t, 1 + p.o, 1)], cut: [S(p.g, 1 - p.g, 135)] }),
    "0": p => ({ body: [D()], cut: [D(p.h, p.h, p.d)] }),
    ".": p => ({ adv: 0, body: [D(-p.gap, 1 - p.d, p.d)], cut: [] }),      // sits on the edge of the square before it

    /* --- the other numerals --- */
    "1": p => ({ adv: 0.5, body: [R(0.5 - p.g, 0, 0.5, 1), R(-p.o, 0, 0.5, p.t)], cut: [] }),
    "3": p => ({ body: [D()], cut: [S(0.5, p.t + p.w / 2, 180), S(0.5, 1 - p.t - p.w / 2, 180), S(1 - p.w, 0.5, 0)] }),   // two slits from the left, a notch at the waist
    "4": p => ({ body: [Pg([0.5, 0], [1, 0], [1, 1], [0.5, 1], [0.5, 0.5 + p.t], [-p.o, 0.5 + p.t], [-p.o, 0.5])], cut: [D(0.37, 0.37, p.d)] }),
    "6": p => ({ body: [D(), R(0.5, 0, 1 + p.o, p.t)], cut: [S(1 - p.t, p.t + p.w / 2, 0), D(0.5, 0.5, p.d)] }),             // the O with a flag, a slit under the flag
    "7": p => ({ body: [R(-p.o, 0, 1, p.t), Pg([0.5, p.t], [1, p.t], [0.6, 1], [0.1, 1])], cut: [] }),
    "8": p => ({ body: [D()], cut: [S(0.3, 0.5, 180), S(0.7, 0.5, 0), D(0.5, 0.28, p.d), D(0.5, 0.72, p.d)] }),
    "9": p => ({ body: [D(), R(0.5, 1 - p.t, 1 + p.o, 1)], cut: [S(1 - p.t, 1 - p.t - p.w / 2, 0), D(0.5, 0.5, p.d)] }),     // the 6 turned round: a foot, a slit over the foot

    /* --- capitals --- */
    A: p => ({ body: [D(), R(0, 0.5, 1, 1)], cut: [S(0.5, 1 - p.g, 90), D(0.5, p.h, p.d)] }),
    B: p => ({ body: [D(), R(0, 0, 0.5, 1)], cut: [S(0.7, 0.5, 0), D(0.45, 0.28, p.d), D(0.45, 0.72, p.d)] }),
    C: p => ({ body: [D()], cut: [S(0.5, 0.5, 0)] }),
    D: p => ({ body: [D(), R(0, 0, 0.5, 1)], cut: [D(0.5, 0.5, p.d)] }),
    E: p => ({ body: [R(0, 0, 1, 1), R(0, 0, 1 + p.o, p.t), R(0, 1 - p.t, 1 + p.o, 1)], cut: [S(p.g, p.t + p.w / 2, 0), S(p.g, 1 - p.t - p.w / 2, 0), R(0.84, p.t, 1.2, 1 - p.t)] }),
    F: p => ({ body: [R(0, 0, p.g, 1), R(0, 0, 1 + p.o, p.t), R(0, p.t + p.w, 0.84, 1 - p.t - p.w)], cut: [] }),
    G: p => ({ body: [D(), R(0.5, 0.5, 1, 1)], cut: [S(0.5, 0.5, 0)] }),
    H: p => ({ body: [R(0, 0, 1, 1)], cut: [S(0.5, p.g, 270), S(0.5, 1 - p.g, 90)] }),
    I: p => ({ adv: p.g, body: [R(0, 0, p.g, 1)], cut: [] }),
    J: p => ({ body: [D(), R(0.5, 0, 1, 0.5)], cut: [S(0.5, 0.5, 225)] }),
    K: p => ({ body: [R(0, 0, 1, 1)], cut: [S(0.42, 0.3, -45), S(0.42, 0.7, 45), S(0.6, 0.5, 0)] }),
    L: p => ({ body: [R(0, 0, p.g, 1), R(0, 1 - p.t, 1 + p.o, 1)], cut: [] }),
    M: p => ({ body: [R(0, 0, 1, 1)], cut: [S(0.5, 0.32, 270), S(0.3, p.g, 90), S(0.7, p.g, 90)] }),
    N: p => ({ body: [R(0, 0, 1, 1)], cut: [S(1 - p.g, 1 - p.g, 270), S(p.g, p.g, 90)] }),
    O: p => ({ body: [D()], cut: [D(0.5, 0.5, p.d)] }),
    P: p => { const r = (1 - p.g) / 2; return { body: [R(0, 0, p.g, 1), R(0, 0, 1 - r, 2 * r), D(1 - r, r, r)], cut: [D(1 - p.g, r, p.d)] }; },
    Q: p => ({ body: [D(), R(0.5, 1 - p.t, 1 + p.o, 1)], cut: [D(0.5, 0.5, p.d)] }),
    R: p => ({ body: [D(), R(0, 0, 0.5, 1), R(0.5, 1 - p.t, 1 + p.o, 1)], cut: [D(0.45, p.h, p.d), S(0.42, 0.6, 50)] }),
    S: p => ({ body: [D()], cut: [S(p.g, p.g, 0), S(1 - p.g, 1 - p.g, 180)] }),
    T: p => ({ body: [R(-p.o, 0, 1 + p.o, p.t), R(0.5 - p.g / 2, 0, 0.5 + p.g / 2, 1)], cut: [] }),
    U: p => ({ body: [D(), R(0, 0, 1, 0.5)], cut: [S(0.5, 1 - p.g, 270)] }),
    V: p => ({ body: [Pg([0, 0], [1, 0], [0.66, 1], [0.34, 1])], cut: [S(0.5, 0.5, 270)] }),
    W: p => ({ body: [R(0, 0, 1, 1)], cut: [S(0.5, 0.68, 90), S(0.3, 1 - p.g, 270), S(0.7, 1 - p.g, 270)] }),
    X: p => ({ body: [R(0, 0, 1, 1)], cut: [S(0.5, 0.3, 270), S(0.5, 0.7, 90), S(0.3, 0.5, 180), S(0.7, 0.5, 0)] }),
    Y: p => ({ body: [Pg([0, 0], [1, 0], [1, 0.3], [0.5 + p.g / 2, 0.62], [0.5 + p.g / 2, 1], [0.5 - p.g / 2, 1], [0.5 - p.g / 2, 0.62], [0, 0.3])], cut: [S(0.5, 0.42, 270)] }),
    Z: p => ({ body: [R(0, 0, 1, 1)], cut: [S(1 - p.g, p.t + p.w / 2, 180), S(p.g, 1 - p.t - p.w / 2, 0)] }),

    /* --- a little punctuation --- */
    " ": () => ({ adv: 0.42, body: [], cut: [] }),
    "-": p => ({ adv: 0.5, body: [R(0, 0.5 - p.w, 0.5, 0.5 + p.w)], cut: [] }),
    ":": p => ({ adv: 2 * p.d, body: [D(p.d, p.h, p.d), D(p.d, 1 - p.d, p.d)], cut: [] }),
    "!": p => ({ adv: p.g, body: [R(0, 0, p.g, 1 - 3 * p.d - p.w), D(p.g / 2, 1 - 1.5 * p.d, 1.5 * p.d)], cut: [] }),
  };

  /* ---------- drawing ---------- */
  const K = 1000;                                              // path units per U
  const n = v => Math.round(v * K);
  function slitPoly(s, adv, p) {
    const r = s.deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux, hw = p.w / 2, m = 0.09;
    let L = s.len;
    if (!L) {                                                  // run until the band is clear of the glyph
      const ts = [];
      if (ux > 1e-9) ts.push((adv + m - s.x) / ux); if (ux < -1e-9) ts.push((-m - s.x) / ux);
      if (uy > 1e-9) ts.push((1 + m - s.y) / uy); if (uy < -1e-9) ts.push((-m - s.y) / uy);
      L = Math.min(...ts) + p.w;
    }
    const st = p.style, kind = st && st.slit;
    if (kind && kind !== "straight") {                         // the same band, bent: a = along the slit from its inner end, o = across it
      const at = (a, o) => [s.x + ux * a + nx * o, s.y + uy * a + ny * o], amp = st.amp == null ? 0.8 : +st.amp;
      const cr = st.cap ? Math.min(1, +st.cap) * hw : 0;       // the slit end variable: here it rounds every corner of the bent band
      const soft = pts => !cr ? pts : pts.flatMap((q, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
        const la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), r = Math.min(cr, la / 2, lb / 2);
        if (r < 1e-6) return [q];
        const p0 = [q[0] + (a[0] - q[0]) * r / la, q[1] + (a[1] - q[1]) * r / la], p1 = [q[0] + (b[0] - q[0]) * r / lb, q[1] + (b[1] - q[1]) * r / lb], out = [];
        for (let j = 0; j <= 6; j++) { const u = j / 6, v = 1 - u; out.push([v * v * p0[0] + 2 * v * u * q[0] + u * u * p1[0], v * v * p0[1] + 2 * v * u * q[1] + u * u * p1[1]]); }
        return out; });
      if (kind === "wedge") { const i = hw * Math.max(0.08, 1 - amp), e = hw * (1 + amp); return soft([at(0, i), at(L, e), at(L, -e), at(0, -i)]); }
      const seg = Math.max(0.04, +st.seg || 0.12), A = amp * p.w / 2, up = [], dn = [];
      if (kind === "wave") {                                     // a band of constant width along a sine, its inner end round
        const W = Math.PI / seg, step = seg / 20, tan = a => { const s = A * W * Math.cos(W * a), h = Math.hypot(1, s); return [1 / h, s / h]; };
        for (let a = 0; a < L + step; a += step) { const o = A * Math.sin(W * a), [tx, ty] = tan(a); up.push(at(a - ty * hw, o + tx * hw)); dn.push(at(a + ty * hw, o - tx * hw)); }
        const [tx, ty] = tan(0), cap = [];
        for (let j = 1; j < 12; j++) { const f = Math.PI * j / 12, cs = Math.cos(f), sn = Math.sin(f); cap.push(at((ty * cs - tx * sn) * hw, (-tx * cs - ty * sn) * hw)); }
        return [...up, ...dn.reverse(), ...cap];
      }
      else { const k = hw * Math.hypot(1, 2 * A / seg);        // zigzag: the band keeps its width across the slope
        for (let i = 0, a = 0; a < L; i++) { a = i ? (i - 0.5) * seg : 0; const o = i ? (i % 2 ? A : -A) : 0; up.push(at(a, o + k)); dn.push(at(a, o - k)); } }
      return soft([...up, ...dn.reverse()]);
    }
    const capR = st && st.cap ? Math.min(1, +st.cap) * hw : 0;
    if (capR > 0) {                                            // the inner end of a straight slit, rounded: cap 1 is a half circle
      const at = (a, o) => [s.x + ux * a + nx * o, s.y + uy * a + ny * o], pts = [at(capR, hw), at(L, hw), at(L, -hw), at(capR, -hw)];
      for (let j = 1; j <= 8; j++) { const f = Math.PI / 2 * j / 8; pts.push(at(capR - capR * Math.sin(f), -(hw - capR) - capR * Math.cos(f))); }
      for (let j = 0; j < 8; j++) { const f = Math.PI / 2 * j / 8; pts.push(at(capR - capR * Math.cos(f), (hw - capR) + capR * Math.sin(f))); }
      return pts;
    }
    return [[s.x + nx * hw, s.y + ny * hw], [s.x + nx * hw + ux * L, s.y + ny * hw + uy * L], [s.x - nx * hw + ux * L, s.y - ny * hw + uy * L], [s.x - nx * hw, s.y - ny * hw]];
  }
  function d(shape, dx, adv, p) {
    const X = v => n(v + dx);
    if (shape.k === "r") return `M${X(shape.x0)} ${n(shape.y0)}H${X(shape.x1)}V${n(shape.y1)}H${X(shape.x0)}Z`;
    if (shape.k === "d" && p.style && shape.r < 0.2 && p.style.dot && p.style.dot !== "round") {   // a dot (not a disc of the body) in another shape
      const c = shape.cx, e = shape.cy, r = shape.r * (p.style.dot === "diamond" ? 1.3 : 0.9);
      const pts = p.style.dot === "diamond" ? [[c, e - r], [c + r, e], [c, e + r], [c - r, e]] : [[c - r, e - r], [c + r, e - r], [c + r, e + r], [c - r, e + r]];
      return "M" + pts.map(([x, y]) => `${X(x)} ${n(y)}`).join("L") + "Z";
    }
    if (shape.k === "d") { const r = n(shape.r); return `M${X(shape.cx - shape.r)} ${n(shape.cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
    const pts = shape.k === "s" ? slitPoly(shape, adv, p) : shape.pts;
    return "M" + pts.map(([x, y]) => `${X(x)} ${n(y)}`).join("L") + "Z";
  }
  /* table: another set of glyphs than the first pass above (the set made with the kit: kit.js, set.js) */
  const glyph = (ch, p, table = GLYPHS) => {
    const f = table[ch] || table[ch.toUpperCase()];
    const g = f ? f(p) : { adv: 0.6, body: [R(0.04, 0.04, 0.56, 0.96)], cut: [R(0.1, 0.1, 0.5, 0.9)], missing: true };
    return { adv: 1, ...g };
  };

  /* one line of text → { width, body, cut, glyphs, boxes } with path data, x already laid out */
  function layout(text, p, table) {
    let x = 0; const body = [], cut = [], boxes = [], glyphs = [];
    [...text].forEach((ch, i) => {
      const g = glyph(ch, p, table), one = { body: g.body.map(s => d(s, x, g.adv, p)), cut: g.cut.map(s => d(s, x, g.adv, p)) };
      glyphs.push(one); body.push(...one.body); cut.push(...one.cut);
      if (g.adv > 0) boxes.push({ x, adv: g.adv, ch });
      x += g.adv + (i < text.length - 1 ? p.gap : 0);
    });
    return { width: Math.max(x, 0.01), body, cut, glyphs, boxes };
  }

  let uid = 0;
  const paths = list => list.map(d => `<path d="${d}"/>`).join("");     // one element per shape: shapes overlap, and must add up
  /* the ink of a laid-out line. Each glyph gets its own mask: a slit runs out past its glyph, and must not cut the next one. */
  function inked(L, vb) {
    const at = `x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"`;
    return L.glyphs.map(g => {
      if (!g.cut.length) return `<g class="ink">${paths(g.body)}</g>`;
      const id = "t520m" + (++uid);
      return `<mask id="${id}" maskUnits="userSpaceOnUse" ${at}><rect ${at} fill="#fff"/>${paths(g.cut)}</mask><g class="ink" mask="url(#${id})">${paths(g.body)}</g>`;
    }).join("");
  }
  /* SVG for a line.  opt: { guides } draws the square, the divisions and the disc behind each glyph */
  function svg(text, p, opt = {}) {
    const L = layout(text, p, opt.table), padX = 0.13, padY = 0.05;
    const vb = [n(-padX), n(-padY), n(L.width + 2 * padX), n(1 + 2 * padY)];
    let guides = "";
    if (opt.guides) guides = L.boxes.map(b => {
      const x0 = n(b.x), x1 = n(b.x + b.adv), gx = n(b.x + p.g * b.adv), gy = n(1 - p.g);
      if (opt.guides === "grid") return `<rect x="${x0}" y="0" width="${x1 - x0}" height="${K}"/><path d="${[p.g, 0.5, 1 - p.g].map(v => (v < b.adv ? `M${n(b.x + v)} 0V${K}` : "") + `M${x0} ${n(v)}H${x1}`).join("")}"/>`;
      return `<rect x="${x0}" y="0" width="${x1 - x0}" height="${K}"/>` + (b.adv > 0.9 ? `<circle cx="${n(b.x + 0.5)}" cy="${K / 2}" r="${K / 2}"/><path d="M${gx} 0V${K}M${x0} ${gy}H${x1}"/>` : "");
    }).join("");
    return `<svg class="t520" viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${text.replace(/[&<>"]/g, "")}">` +
      inked(L, vb) + (guides ? `<g class="guides">${guides}</g>` : "") + `</svg>`;
  }

  /* The one exception to the pieces (Berrie, 2026-12-13): a lowercase i may carry its dot in ink. A stem, which is the bottom
     left quarter as a square; a gap one slit wide; and a disc filling what is left above it. Half a square wide. It is not a
     build: no piece adds a disc, so no rule and no generator ever makes it. It is switched on by hand, for i alone. */
  const IDOT = p => { const r = (0.5 - p.w) / 2; return { adv: 0.5, body: [R(0, 0.5, 0.5, 1), D(0.25, r, r)], cut: [] }; };

  window.TYPE520 = { DEFAULTS, RANGE, GLYPHS, IDOT, layout, svg, inked, paths, K };
})();
