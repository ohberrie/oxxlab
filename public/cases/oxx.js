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
})();
