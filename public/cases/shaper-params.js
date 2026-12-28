/* SHAPER — the five parameters, live (shaper.html, Step 1).
   Each row of the table has a small figure and a slider from 1.0 to 5.0. At 1.0, 3.0 and 5.0 the figure is the drawing
   the table used to show; between them it is interpolated. On the right the five values are read together as one field
   of blocks in isometric: D sets how many, F the outline of the whole field, M their height, V how far they differ,
   Ma the grain on their tops. It is a diagram to explain the scales, not output of the Grasshopper definition. */
(() => {
  if (!document.querySelector(".sp-pm")) return;
  const INK = "#0a0a0a";
  const P = [
    { k: "F", name: "Flexibility", text: "The degree of freedom or regularity in the structure, balancing between strict geometric forms and organic flows.",
      say: ["Symmetrical, geometrically rigid", "Organic quality within geometric order", "Asymmetrical, organic, free-flowing"] },
    { k: "M", name: "Mass", text: "The volumetric sense and visual weight of the design, reflecting how prominently the structure stands out in its environment.",
      say: ["Light massing, airy and spacious feeling", "Moderate volumetric sense and weight", "Heavy massing, presence of large masses"] },
    { k: "D", name: "Density", text: "The spatial density of the structure, determining how filled or empty the space appears.",
      say: ["Wide and empty, open arrangement", "Balanced combination of dense areas and openness", "Dense and compact arrangement"] },
    { k: "V", name: "Variation", text: "The degree of variation in modules or patterns, showcasing whether the structure is diverse and dynamic or simply repetitive.",
      say: ["Low variability, simple and repetitive", "Repetition with moderate variation", "Diverse variations between modules"] },
    { k: "Ma", name: "Materiality", text: "The sensory impact of the material, highlighting texture, weight, and tactile characteristics.",
      say: ["Low texture, soft materiality", "Medium level of texture", "Tactile richness, hard texture"] },
  ];
  const state = { F: 3, M: 3, D: 3, V: 3, Ma: 3 };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const f = n => (Math.round(n * 100) / 100).toString();
  // a value on 1..5 as [segment, t]: segment 0 is 1.0 to 3.0, segment 1 is 3.0 to 5.0
  const seg = v => v <= 3 ? [0, (v - 1) / 2] : [1, (v - 3) / 2];

  /* F: the three outlines of the table, each walked as 160 points, the walks started at the closest matching point */
  const N = 160;
  const walk = id => { const p = document.getElementById(id), L = p.getTotalLength();
    return Array.from({ length: N }, (_, i) => { const q = p.getPointAtLength(L * i / N); return [q.x, q.y]; }); };
  const align = (ref, pts) => { let best = 0, bd = Infinity;
    for (let s = 0; s < N; s++) { let d = 0; for (let i = 0; i < N; i += 4) { const a = ref[i], b = pts[(i + s) % N]; d += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; } if (d < bd) { bd = d; best = s; } }
    return pts.map((_, i) => pts[(i + best) % N]); };
  const K1 = walk("pm-k1"), K3 = align(K1, walk("pm-k3")), K5 = align(K3, walk("pm-k5"));
  const outline = v => { const [s, t] = seg(v), A = s ? K3 : K1, B = s ? K5 : K3; return A.map((a, i) => [lerp(a[0], B[i][0], t), lerp(a[1], B[i][1], t)]); };
  const dOf = pts => "M" + pts.map(p => f(p[0]) + " " + f(p[1])).join("L") + "Z";
  const drawF = v => `<path fill="${INK}" d="${dOf(outline(v))}"/>`;

  /* M: the cube's faces fill outward from its near corner: the left face by 3.0, the top and right by 5.0 */
  const C = [20, 20], FACES = { left: [[6, 12], [20, 20], [20, 36], [6, 28]], top: [[20, 4], [34, 12], [20, 20], [6, 12]], right: [[34, 12], [20, 20], [20, 36], [34, 28]] };
  const grow = (pts, t) => "M" + pts.map(p => f(lerp(C[0], p[0], t)) + " " + f(lerp(C[1], p[1], t))).join("L") + "Z";
  const drawM = v => { const a = clamp((v - 1) / 2), b = clamp((v - 3) / 2);
    const edge = (x, y, t, col) => `<path stroke="${col}" d="M20 20L${f(lerp(20, x, t))} ${f(lerp(20, y, t))}"/>`;
    return `<g fill="none" stroke="${INK}" stroke-width="1" stroke-linejoin="round">` +
      `<path d="M6 12L20 20L34 12M20 20V36"/>` +
      `<g fill="${INK}" stroke="none">${a ? `<path d="${grow(FACES.left, a)}"/>` : ""}${b ? `<path d="${grow(FACES.top, b)}"/><path d="${grow(FACES.right, b)}"/>` : ""}</g>` +
      (b ? edge(6, 12, b, "#fff") + edge(34, 12, b, "#fff") + edge(20, 36, b, "#fff") : "") +
      `<path d="M20 4L34 12V28L20 36L6 28V12Z"/></g>`; };

  /* D: a count. 2 by 2, then 3, 4 and 5 a side; the squares shrink from 6 to 5 on the way to 5.0 */
  const side = v => v < 2 ? 2 : v < 3.5 ? 3 : v < 4.5 ? 4 : 5;
  const drawD = v => { const n = side(v), s = v <= 3 ? 6 : lerp(6, 5, (v - 3) / 2), step = (30 - s) / (n - 1); let d = "";
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d += `M${f(5 + i * step)} ${f(5 + j * step)}h${f(s)}v${f(s)}h${f(-s)}z`;
    return `<path fill="${INK}" d="${d}"/>`; };

  /* V: six modules as centre, side and turn. Four at 1.0 and 3.0; two more grow in towards 5.0 */
  const VK = [
    [[12, 12, 12, 0], [28, 12, 12, 0], [28, 28, 12, 0], [12, 28, 12, 0], [31.5, 18.5, 0, 0], [7.25, 27.75, 0, 0]],
    [[12, 12, 12, 0], [28, 12, 12, 45], [28, 28, 12, 0], [11.8, 28.2, 12, 24.2], [31.5, 18.5, 0, 15], [7.25, 27.75, 0, -8]],
    [[9.75, 15.25, 8.14, -10.6], [20.75, 9.25, 9.18, 29.4], [29.75, 32.25, 8.38, 17.4], [19.25, 25.75, 10.1, 8.5], [31.5, 18.5, 8.06, 29.7], [7.25, 27.75, 5.22, -16.7]],
  ];
  const drawV = v => { const [s, t] = seg(v);
    return `<g fill="${INK}">` + VK[s].map((a, i) => { const b = VK[s + 1][i], [x, y, w, r] = a.map((q, j) => lerp(q, b[j], t));
      return w < .05 ? "" : `<rect x="${f(-w / 2)}" y="${f(-w / 2)}" width="${f(w)}" height="${f(w)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(r)})"/>`; }).join("") + "</g>"; };

  /* Ma: lines are drawn in one after another. Four across by 3.0; the five between them and nine down by 5.0 */
  const drawMa = v => { const at = k => 5.5 + 2.9 * k, a = clamp((v - 1) / 2), b = clamp((v - 3) / 2); let d = "";
    const line = (horizontal, k, t) => { if (t <= 0) return; const e = f(lerp(5.5, 34.5, clamp(t))); d += horizontal ? `M5.5 ${f(at(k))}H${e}` : `M${f(at(k))} 5.5V${e}`; };
    [2, 4, 6, 8].forEach((k, i) => line(true, k, a * 4 - i));
    [1, 3, 5, 7, 9].forEach((k, i) => line(true, k, b * 14 - i));
    for (let k = 1; k <= 9; k++) line(false, k, b * 14 - 4 - k);
    return `<g fill="none" stroke="${INK}" stroke-width="1"><path d="M5.5 5.5H34.5V34.5H5.5Z"/>${d ? `<path d="${d}"/>` : ""}</g>`; };

  const DRAW = { F: drawF, M: drawM, D: drawD, V: drawV, Ma: drawMa };

  /* B: the five read together, drawn in isometric like the cube of the table.
     D sets how many modules stand on the field, F the outline of the field as a whole, M how high they rise,
     V how far they differ in turn, size and height, Ma the grain drawn on their tops. */
  const rnd = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const S = 124, iso = (x, y, z = 0) => [120 + (x - y) * .866, 148 + (x + y) * .5 - z];
  const area = q => { let a = 0; for (let i = 0; i < q.length; i++) { const p = q[i], n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; } return a; };
  const pos = q => area(q) < 0 ? q.slice().reverse() : q;
  // what of a polygon lies inside a convex one (Sutherland-Hodgman)
  const cut = (poly, win) => { let out = poly; const sgn = Math.sign(area(win)) || 1;
    for (let i = 0; i < win.length && out.length; i++) { const a = win[i], b = win[(i + 1) % win.length], inp = out; out = [];
      const side = p => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * sgn;
      for (let j = 0; j < inp.length; j++) { const p = inp[j], q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
        if (sp >= 0) out.push(p);
        if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } }
    return out; };
  const ORDER = [3, 1, 5, 0, 2, 4, 6];                      // grain lines come in evenly, the middle one first
  const drawOne = () => { const n = side(state.D), cell = S / n, edge = outline(state.F).map(p => [(p[0] - 20) * S / 30, (p[1] - 20) * S / 30]);   // F is the outline of the whole field
    const tm = (state.M - 1) / 4, tv = (state.V - 1) / 4, ga = clamp((state.Ma - 1) / 2) * 7, gb = clamp((state.Ma - 3) / 2) * 7, r = rnd(520), mods = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r1 = r() * 2 - 1, r2 = r() * 2 - 1, r3 = r() * 2 - 1;
      mods.push({ x: -S / 2 + cell * (i + .5), y: -S / 2 + cell * (j + .5), a: r1 * 40 * tv * Math.PI / 180, k: cell * .8 / 30 * (1 + r2 * .22 * tv),
        h: Math.max(.9, lerp(.9, 46, Math.pow(tm, 1.15)) * (1 + r3 * .6 * tv)) }); }
    mods.sort((p, q) => (p.x + p.y) - (q.x + q.y));              // the far ones first; each block has a thin white edge, so a near one reads apart from the one behind
    const g = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(c => iso(c[0] * (S / 2 + 5), c[1] * (S / 2 + 5)));
    let out = `<path d="${dOf(g)}" fill="none" stroke="rgba(10,10,10,.22)" stroke-width=".5"/>` +
      `<path d="${dOf(edge.map(p => iso(p[0], p[1])))}" fill="none" stroke="rgba(10,10,10,.4)" stroke-width=".5" stroke-dasharray="1.5 1.5"/>`, defs = "";
    mods.forEach((m, id) => { const co = Math.cos(m.a), si = Math.sin(m.a);
      const at = (u, v, z) => iso(m.x + (u * co - v * si) * m.k, m.y + (u * si + v * co) * m.k, z);
      // the module is a square of the grid, and only the part of it inside the outline stands
      const sq = [[-15, -15], [15, -15], [15, 15], [-15, 15]].map(c => [m.x + (c[0] * co - c[1] * si) * m.k, m.y + (c[0] * si + c[1] * co) * m.k]);
      const piece = cut(edge, sq); if (piece.length < 3 || Math.abs(area(piece)) < 16) return;
      const up = (q, z) => iso(q[0], q[1], z);
      const base = piece.map(q => up(q, 0)), top = piece.map(q => up(q, m.h)), L = base.length;
      let d = dOf(pos(base));
      if (m.h > 1.5) for (let i = 0; i < L; i++) { const k = (i + 1) % L; d += dOf(pos([base[i], base[k], top[k], top[i]])); }
      let grain = "";
      const line = (across, i, t) => { if (t <= 0) return; const o = -15 + 30 * (ORDER[i] + 1) / 8, e = lerp(-17, 17, clamp(t));
        const p = across ? at(-17, o, m.h) : at(o, -17, m.h), q = across ? at(e, o, m.h) : at(o, e, m.h); grain += `M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`; };
      for (let i = 0; i < 7; i++) { line(true, i, ga - i); line(false, i, gb - i); }
      const td = dOf(top);
      if (grain) defs += `<clipPath id="pm-t${id}"><path d="${td}"/></clipPath>`;
      const body = `<path d="${d}" fill="#fff" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width=".6" stroke-linejoin="round"/>`;
      const cap = `<path d="${td}" fill="#fff" stroke="${INK}" stroke-width=".6" stroke-linejoin="round"/>` +
        (grain ? `<path d="${grain}" clip-path="url(#pm-t${id})" fill="none" stroke="${INK}" stroke-width=".45"/>` : "");
      out += body + cap; });
    one.innerHTML = `<defs>${defs}</defs>` + out; };

  /* the rows are in the page; this fills them */
  const pm = document.querySelector(".sp-pm"), one = document.getElementById("pm-one"), code = document.getElementById("pm-code");
  const paint = k => { const v = state[k], p = P.find(q => q.k === k), row = pm.querySelector(`[data-row="${k}"]`);
    row.querySelector("svg").innerHTML = DRAW[k](v);
    row.querySelector(".val").textContent = v.toFixed(1);
    row.querySelector(".say").textContent = p.say[v < 2 ? 0 : v < 4 ? 1 : 2];
    row.querySelectorAll(".ticks button").forEach(b => b.classList.toggle("on", +b.dataset.v === v));
    const i = row.querySelector("input"); if (+i.value !== v) i.value = v; };
  const all = () => { P.forEach(p => paint(p.k)); drawOne();
    code.innerHTML = P.map(p => `<b><span>${p.k}</span>${state[p.k].toFixed(1)}</b>`).join("");
    const now = P.map(p => state[p.k]).join(",");
    pm.querySelectorAll(".pm-acts button").forEach(b => b.classList.toggle("on", b.dataset.set.split(",").map(Number).join(",") === now)); };
  const round = v => Math.round(clamp(+v, 1, 5) * 10) / 10;
  let raf = 0;
  const set = (k, v) => { cancelAnimationFrame(raf); state[k] = round(v); all(); };
  // a preset is travelled to, so the figure is seen changing
  const go = target => { cancelAnimationFrame(raf); const from = P.map(p => state[p.k]), t0 = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { P.forEach((p, i) => state[p.k] = target[i]); return all(); }
    const step = now => { const t = clamp((now - t0) / 700), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      P.forEach((p, i) => state[p.k] = t === 1 ? target[i] : round(lerp(from[i], target[i], e))); all(); if (t < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); };
  pm.addEventListener("input", e => { const k = e.target.dataset && e.target.dataset.k; if (k && e.target.type === "range") set(k, e.target.value); });
  pm.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.v) set(b.dataset.k, b.dataset.v);
    if (b.dataset.set) go(b.dataset.set.split(",").map(Number)); });
  all();
})();
