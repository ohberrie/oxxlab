/* OXX — the small drawings of oxx.html. Every <svg data-d="name"> is filled here.
   They are diagrams of the rules, drawn in 2D from the same idea as the engine (oxx_core.py):
   an element is a primitive, repeated along a path, and each property of it follows a function of its position. */
(() => {
  const P = (pts, close = true) => `<path d="M${pts.map(p => p.map(v => +v.toFixed(2)).join(" ")).join("L")}${close ? "Z" : ""}"/>`;
  const rot = (pts, a, cx = 0, cy = 0) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
  const mv = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
  const sc = (pts, k, cx = 0, cy = 0) => pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  const rect = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const ngon = (n, r, a0 = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [r * Math.cos(a0 + i * 2 * Math.PI / n), r * Math.sin(a0 + i * 2 * Math.PI / n)]);
  const circ = (cx, cy, r) => `<circle cx="${+cx.toFixed(2)}" cy="${+cy.toFixed(2)}" r="${+r.toFixed(2)}"/>`;
  const arc = (cx, cy, r, a0, a1) => { const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)], [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `<path d="M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}"/>`; };
  const D = Math.PI / 180;
  const FN = { constant: () => 0, linear: t => t, power: t => t * t, sine: t => Math.sin(t * 2 * Math.PI), alternating: (t, i) => (i % 2 ? 1 : -1) * .5, random: (t, i) => [.1, -.7, .5, .9, -.3, .2, -.9, .6, -.1][i % 9] };
  // a row of n elements along a straight path; rotation and scale each follow a function
  const row = (prim, n, w, { rf = "constant", ra = 0, sf = "constant", sa = 0, step = 26 } = {}) => {
    let s = ""; const x0 = -((n - 1) * step) / 2;
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, k = 1 + sa * FN[sf](t, i);
      if (prim === "circle") { s += `<ellipse cx="${(x0 + i * step).toFixed(2)}" cy="0" rx="${(w * .32 * k * Math.abs(Math.cos(ra * D * FN[rf](t, i) + .5))).toFixed(2)}" ry="${(w * .5 * k).toFixed(2)}"/>`; continue; }
      const base = prim === "triangle" ? ngon(3, w * .58) : prim === "polygon" ? ngon(6, w * .52) : rect(w * .56, w);
      s += P(mv(rot(sc(base, k), ra * D * FN[rf](t, i)), x0 + i * step, 0)); }
    return s;
  };
  const stack = (prim, n, { r = 0, k = 1, dx = 0, dy = 0, w = 60 } = {}) => {   // elements piled on one origin: each turned, scaled and shifted a little more
    let s = "";
    for (let i = 0; i < n; i++) { const kk = Math.pow(k, i);
      if (prim === "circle") { s += circ(dx * i, dy * i, w * .5 * kk); continue; }
      const base = prim === "triangle" ? ngon(3, w * .6) : rect(w, w);
      s += P(mv(rot(sc(base, kk), r * D * i), dx * i, dy * i)); }
    return s;
  };
  const curve = f => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([-30 + 60 * t, 22 - 44 * f(t)]); } return `<path d="M-30 -24V24M-30 22H34"/>` + P(pts, false); };

  const DRAW = {
    // the five stages, each as the relationship taken from it
    mama: () => [1, .8, .6, .4, .22].map(k => P(rect(92 * k, 70 * k))).join(""),
    izna: () => { const t = [[-46, 34], [46, 34], [-6, -44]]; let s = ""; for (let i = 0; i < 7; i++) s += P(rot(sc(t, 1 - i * .11, 46, 34), -i * 3.2 * D, 46, 34)); return s; },
    yeonjun: () => { let s = ""; for (let i = 0; i < 6; i++) s += P(mv([[-44, 38], [-36, -14], [-24, -40], [-14, 6]], i * 13, 0), false); return s; },
    jihoon: () => { let s = ""; for (let i = 0; i < 5; i++) s += arc(-6 + i * 7, 2 + i * 1.5, 42 - i * 6, (150 - i * 12) * D, (382 - i * 22) * D); return s; },
    blackhole: () => { let s = ""; for (let i = 0; i < 9; i++) { const a = (-160 + i * 17.5) * D; s += P([[0, 30], [56 * Math.cos(a), 30 + 70 * Math.sin(a)]], false); } return s + P([[-50, 40], [0, 30], [50, 40]], false); },
    // primitives
    "p-rect": () => P(rect(56, 56)), "p-tri": () => P(mv(ngon(3, 36), 0, 6)), "p-circle": () => circ(0, 0, 30), "p-line": () => P([[-28, 26], [28, -26]], false), "p-poly": () => P(ngon(6, 32)),
    // relations
    "r-rep": () => stack("rect", 5, { dx: 13, dy: 4, w: 46 }).replace(/^/, '<g transform="translate(-26 -8)">') + "</g>",
    "r-conv": () => { let s = ""; for (let i = 0; i < 5; i++) s += P([[18, 34], [-40 + i * 17, -34]], false); return s; },
    "r-conc": () => [34, 25, 16, 8].map(r => circ(0, 0, r)).join(""),
    // operations
    "o-rot": () => stack("rect", 4, { r: 15, k: .9, w: 54 }),
    "o-scale": () => { let s = ""; for (let i = 0; i < 5; i++) s += P(mv(rect(58 * Math.pow(.74, i), 58 * Math.pow(.74, i)), i * 7 - 8, 0)); return s; },
    "o-offset": () => { let s = ""; for (let i = 0; i < 6; i++) s += P(mv(rect(12, 40), -35 + i * 14, 12 * Math.sin(i * 1.25)), true); return s; },
    "o-fold": () => { let s = ""; for (let i = 0; i < 5; i++) s += P(mv([[-34, 30], [-28, -8], [-16, -32], [-8, 4]], i * 14, 0), false); return s; },
    "o-omit": () => { let s = ""; for (let i = 0; i < 5; i++) s += arc(0, 0, 34 - i * 6.5, (-90 + i * 8) * D, (250 - i * 44) * D); return s; },
    // functions
    "f-constant": () => curve(() => .5), "f-linear": () => curve(t => t), "f-power": () => curve(t => t * t * t),
    "f-sine": () => curve(t => .5 + .46 * Math.sin(t * 2 * Math.PI)), "f-alt": () => `<path d="M-30 -24V24M-30 22H34"/>` + P([[-30, 12], [-20, 12], [-20, -14], [-10, -14], [-10, 12], [0, 12], [0, -14], [10, -14], [10, 12], [20, 12], [20, -14], [30, -14]], false),
    "f-random": () => `<path d="M-30 -24V24M-30 22H34"/>` + [[-24, 2], [-16, -16], [-8, 10], [0, -6], [8, -18], [16, 6], [24, -10]].map(([x, y]) => circ(x, y, 1.6)).join(""),
    // attribute x variation function: the same nine frames, their rotation following five different functions
    "v-constant": () => row("rect", 9, 34, { step: 30 }), "v-linear": () => row("rect", 9, 34, { rf: "linear", ra: 78, step: 30 }),
    "v-power": () => row("rect", 9, 34, { rf: "power", ra: 78, step: 30 }), "v-sine": () => row("rect", 9, 34, { rf: "sine", ra: 38, step: 30 }),
    "v-alt": () => row("rect", 9, 34, { rf: "alternating", ra: 44, step: 30 }),
    // shaper / oxx
    "s-alg": () => [0, 1, 2].map(i => P(mv(rect(46 - i * 9, 32 - i * 7), i * 4.5, i * 3.5))).join("") + P(rect(64, 46)),
    "s-out": () => [0, 1, 2, 3].map(i => P(mv(rect(96 - i * 14, 62 - i * 10), i * 7, i * 5))).join(""),
    "x-a": () => stack("rect", 5, { r: 12, k: .93, w: 54 }), "x-b": () => stack("triangle", 5, { dx: 7, dy: 3, k: .96, w: 52 }).replace(/^/, '<g transform="translate(-12 0)">') + "</g>",
    "x-c": () => { let s = ""; for (let i = 0; i < 6; i++) s += P(rot([[-34, 34], [-34, -30 + i * 6], [10 - i * 5, -30 + i * 6]], i * 9 * D, -34, 34), false); return s; },
    // research structure: what comes out
    "n-a": () => row("rect", 5, 40, { rf: "linear", ra: 55, step: 22 }), "n-b": () => stack("rect", 5, { dx: 6, dy: 6, k: .95, w: 52 }).replace(/^/, '<g transform="translate(-12 -12)">') + "</g>",
    "n-c": () => row("circle", 5, 54, { sf: "linear", sa: .5, step: 20 }),
    // study 01: one relation (repeat + progressive rotation + scale), four primitives
    "s1-rect": () => stack("rect", 6, { r: 9, k: .9, w: 58 }), "s1-tri": () => stack("triangle", 6, { r: 9, k: .9, w: 62 }),
    "s1-circle": () => stack("circle", 6, { k: .9, dx: 4.5, dy: -1.5, w: 62 }).replace(/^/, '<g transform="translate(-10 4)">') + "</g>", "s1-poly": () => { let s = ""; for (let i = 0; i < 6; i++) s += P(rot(ngon(6, 34 * Math.pow(.9, i)), i * 9 * D)); return s; },
  };
  document.querySelectorAll("svg[data-d]").forEach(el => {
    const name = el.dataset.d, f = DRAW[name]; if (!f) return;
    if (!el.hasAttribute("viewBox")) el.setAttribute("viewBox", name.startsWith("v-") ? "-150 -30 300 60" : name.startsWith("n-") ? "-70 -36 140 72" : name === "s-out" ? "-60 -40 130 86" : "-60 -50 120 100");
    el.classList.add("ox-svg"); el.innerHTML = f();
  });
  /* —— the composer of section 03: a form as a sentence ——
     primitive (noun) · relation (syntax) · one or two operations (verbs) · function (adverb).
     Nine elements; the relation places them, each operation changes them by the function's value at that position. */
  const comp = document.getElementById("composer");
  if (comp) {
    const N = 9, out = document.getElementById("oxOut"), blocks = document.getElementById("oxBlocks"), words = document.getElementById("oxWords");
    const S = { p: "rect", r: "repetition", o: ["rotation"], f: "linear" };
    const PRESET = { mama: ["rect", "concentricity", ["scale"], "linear"], izna: ["triangle", "convergence", ["rotation"], "linear"],
      yeonjun: ["rect", "repetition", ["fold"], "constant"], jihoon: ["circle", "concentricity", ["omission"], "linear"] };
    const V = { constant: () => .5, linear: t => t, power: t => t * t * t, sine: t => Math.sin(t * 2 * Math.PI), alternating: (t, i) => i % 2, random: (t, i) => [.1, .8, .35, 1, .2, .6, 0, .9, .45][i % 9] };
    const shape = p => p === "triangle" ? mv(ngon(3, 30), 0, 5) : p === "polygon" ? ngon(6, 27) : p === "circle" ? ngon(48, 25) : p === "line" ? [[-17, 24], [17, -24]] : rect(34, 48);
    const cut = (pts, keep) => {                       // omission: only the first part of the outline is drawn
      const seg = pts.map((a, i) => [a, pts[(i + 1) % pts.length]]), len = seg.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
      let left = keep * len.reduce((x, y) => x + y, 0); const res = [pts[0]];
      for (let i = 0; i < seg.length && left > 0; i++) { const [a, b] = seg[i], k = Math.min(1, left / len[i]); res.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); left -= len[i]; }
      return res; };
    const crease = (pts, closed) => {                 // fold: a point is added where an edge crosses the fold line (y = 0)
      const res = []; pts.forEach((a, i) => { res.push(a); const b = pts[(i + 1) % pts.length]; if ((closed || i < pts.length - 1) && a[1] * b[1] < 0) { const k = a[1] / (a[1] - b[1]); res.push([a[0] + (b[0] - a[0]) * k, 0]); } });
      return res; };
    const draw = () => {
      let s = ""; const has = o => S.o.includes(o), open = S.p === "line";
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), v = V[S.f](t, i); let pts = shape(S.p), x = 0, y = 0, k = 1, closed = !open;
        if (S.r === "repetition") x = -128 + 256 * t;
        else if (S.r === "convergence") { x = -130 + 250 * (1 - Math.pow(1 - t, 1.7)); y = 26 * t; k = 1 - .82 * t; }
        else k = 1.5 - 1.32 * t;
        if (has("fold")) pts = crease(pts, !open).map(([px, py]) => py < 0 ? [px + (-py) * 1.1 * v, py * (1 - .35 * Math.abs(v))] : [px, py]);
        if (has("omission") && !open) { pts = cut(pts, 1 - .78 * Math.abs(v)); closed = false; }
        if (has("omission") && open) pts = [pts[0], [pts[0][0] + (pts[1][0] - pts[0][0]) * (1 - .78 * Math.abs(v)), pts[0][1] + (pts[1][1] - pts[0][1]) * (1 - .78 * Math.abs(v))]];
        if (has("scale")) k *= S.f === "sine" ? 1 + .45 * v : 1.15 - .8 * v;
        if (has("rotation")) pts = rot(pts, (S.f === "sine" || S.f === "alternating" ? 50 : 100) * D * v);
        if (has("offset")) { if (S.r === "concentricity") x += 60 * (v - .5); else y += -46 * (v - (S.f === "sine" ? 0 : .5)); }
        s += P(mv(sc(pts, k), x, y), closed);
      }
      out.innerHTML = s;
    };
    const NAME = { rect: ["Rectangle", "rectangles"], triangle: ["Triangle", "triangles"], circle: ["Circle", "circles"], line: ["Line", "lines"], polygon: ["Polygon", "polygons"],
      repetition: ["Repetition", "set in a row"], convergence: ["Convergence", "drawn toward one point"], concentricity: ["Concentricity", "set on one centre"],
      rotation: ["Rotation", "turned"], scale: ["Scale", "resized"], offset: ["Offset", "shifted"], fold: ["Fold", "folded"], omission: ["Omission", "left open"],
      constant: ["Constant", "by the same amount"], linear: ["Linear", "a little more each time"], power: ["Power", "slowly, then sharply"], sine: ["Sine", "in a wave"], alternating: ["Alternating", "every other one"], random: ["Random", "without a pattern"] };
    const say = () => {
      const b = (cls, role, v) => `<span class="${cls}"><small>${role}</small>${NAME[v][0]}</span>`;
      blocks.innerHTML = b("p", "Primitive", S.p) + b("r", "Relation", S.r) + S.o.map(o => b("o", "Operation", o)).join("") + b("f", "Function", S.f);
      words.textContent = `Nine ${NAME[S.p][1]}, ${NAME[S.r][1]}` + (S.o.length ? `, each ${S.o.map(o => NAME[o][1]).join(" and ")} ${NAME[S.f][1]}.` : ".");
      comp.parentNode.querySelectorAll(".ox-gram.pick button").forEach(el => el.setAttribute("aria-pressed", el.dataset.k === "o" ? S.o.includes(el.dataset.v) : S[el.dataset.k] === el.dataset.v));
      draw();
    };
    comp.parentNode.querySelector(".ox-gram.pick").addEventListener("click", e => {
      const el = e.target.closest("button[data-k]"); if (!el) return; const { k, v } = el.dataset;
      if (k === "o") { S.o = S.o.includes(v) ? S.o.filter(o => o !== v) : [...S.o, v].slice(-2); } else S[k] = v;
      say();
    });
    comp.querySelector(".try").addEventListener("click", e => {
      const el = e.target.closest("button[data-preset]"); if (!el) return;
      const pick = a => a[Math.floor(Math.random() * a.length)], ops = ["rotation", "scale", "offset", "fold", "omission"];
      const [p, r, o, f] = PRESET[el.dataset.preset] || [pick(["rect", "triangle", "circle", "line", "polygon"]), pick(["repetition", "convergence", "concentricity"]), [...new Set([pick(ops), pick(ops)])], pick(Object.keys(V))];
      Object.assign(S, { p, r, o: [...o], f }); say();
    });
    say();
  }
})();
