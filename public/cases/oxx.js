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
    taeyong: () => { const arch = k => { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, x = -44 + 88 * t, u = Math.abs(2 * t - 1); pts.push([x * k, 40 - (82 * (1 - Math.pow(u, 1.7))) * k]); } return P(pts, false); }; return [1, .8, .62, .46, .32, .2].map(arch).join(""); },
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
    // the design space: many small forms, each the same vocabulary in another combination (g-0 … g-23)
    ...Object.fromEntries(Array.from({ length: 24 }, (_, i) => [`g-${i}`, () => {
      const prim = ["rect", "triangle", "circle", "polygon"][i % 4], f = ["linear", "sine", "power", "alternating", "random"][i % 5], kind = (i * 7 + 3) % 6;
      if (kind === 0) return row(prim, 5 + i % 3, 36, { rf: f, ra: 40 + (i * 13) % 50, step: 17 });
      if (kind === 1) return stack(prim === "polygon" ? "rect" : prim, 5, { r: 6 + (i * 5) % 14, k: .84 + (i % 3) * .04, w: 56 });
      if (kind === 2) return row(prim, 6, 30, { sf: f, sa: .5, rf: "linear", ra: (i * 17) % 60, step: 16 });
      if (kind === 3) return stack(prim === "polygon" ? "triangle" : prim, 6, { dx: 5 + i % 4, dy: (i % 3) * 3 - 3, k: .9, w: 44 }).replace(/^/, '<g transform="translate(-16 0)">') + "</g>";
      if (kind === 4) { let o = ""; for (let j = 0; j < 6; j++) o += P(rot(ngon(3 + i % 4, 30 * Math.pow(.84, j)), j * (8 + i % 9) * D)); return o; }
      let o = ""; for (let j = 0; j < 6; j++) o += arc(j * 3 - 8, 0, 30 - j * 4.4, (-80 + j * (10 + i % 12)) * D, (240 - j * (18 + i % 16)) * D); return o;
    }])),
    // study 01: one relation (repeat + progressive rotation + scale), four primitives
    "s1-rect": () => stack("rect", 6, { r: 9, k: .9, w: 58 }), "s1-tri": () => stack("triangle", 6, { r: 9, k: .9, w: 62 }),
    "s1-circle": () => stack("circle", 6, { k: .9, dx: 4.5, dy: -1.5, w: 62 }).replace(/^/, '<g transform="translate(-10 4)">') + "</g>", "s1-poly": () => { let s = ""; for (let i = 0; i < 6; i++) s += P(rot(ngon(6, 34 * Math.pow(.9, i)), i * 9 * D)); return s; },
  };
  /* —— the stage archive: one card per stage. Text from the "Stage map" frames in Figma (Final Project pages).
     Each observation: [perceived quality, formal relation, glyph, reference ids]. —— */
  const arcEl = document.getElementById("oxArc");
  if (arcEl) {
    const A = [
      ["e904", "MONSTA X", "N THE FRONT", "14_MCountdown_E_904_stage-s.webp", "Graffiti trailer · Exposed steel", [["Identity · Continuity", "Graphic wrap", "a-wrap", "01_005 / 009"], ["Focus · Reveal", "Framed opening", "a-frame", "01_011 / 013"], ["Density · Rhythm", "Repeated scaffolding bays", "a-bays", "01_023 / 024"]], ["Layer", "Frame", "Repeat"]],
      ["e909", "BABYMONSTER", "WE GO UP", "15_MCountdown_E_909_stage-s.webp", "Underground arena · Marked floor", [["Focus · Enclosure", "Marked performance zone", "a-zone", "02_011 / 014"], ["Depth · Rhythm", "Serial structural bays", "a-bays", "02_006 / 017"], ["Focus · Contrast", "Illuminated threshold", "a-frame", "02_031 / 033"]], ["Bound", "Repeat", "Frame"]],
      ["e912", "ALD1", "Freak Alarm", "11_MCountdown_E_912_stage-s.webp", "Escape room · Distorted scale", [["Disorientation · Emphasis", "Scale mismatch", "a-scale", "03_056 / 057"], ["Instability · Direction", "Tilted or suspended stair", "a-tilt", "03_022 / 026"], ["Tension · Fragmentation", "Displaced surface fragments", "a-frag", "03_037 / 041"]], ["Scale", "Tilt", "Split"]],
      ["e917", "IVE", "BLACKHOLE", "08_Blackhole_-_IVE-s.webp", "Powerful sparkle · Radiating lines", [["Depth · Directionality", "Convergence · Alignment", "r-conv", "04_003 / 007"], ["Rhythm · Order", "Repetition · Alignment", "a-bays", "04_016 / 019"], ["Dynamism", "Orientation variation", "o-rot", "04_005 / 012"]], ["Repeat", "Align", "Rotate"]],
      ["e920", "ALL(H)OURS", "DEAD MAN WALKING", "e920-s.webp", "Secret auction · Caged displays", [["Focus · Hierarchy", "Axial framing", "a-frame", "05_003 / 004"], ["Enclosure · Tension", "Cubic frame and infill", "a-zone", "05_009 / 012"], ["Density · Entanglement", "Overlapping strands", "a-strand", "05_010 / 011"]], ["Enclose", "Intersect", "Isolate"]],
      ["e923", "KickFlip", "Eye-Poppin’", "13_Lovely_Court-_KickFlip-s.webp", "Street court · Love confession", [["Clarity · Direction", "Court-line geometry", "a-zone", "06_007 / 008"], ["Rhythm · Progression", "Stepped bands", "a-step", "06_023 / 028"], ["Recognition · Playfulness", "Heart-shaped contour", "a-wrap", "06_037 / 040"]], ["Outline", "Repeat", "Substitute"]],
      ["e926", "PARK JIHOON", "Bodyelse", "04_Circular_Clock_-_Park_Ji_hoon-s.webp", "Time loop · Infinity", [["Rhythm · Fluidity", "Repetition · Curvature", "jihoon", "07_015 / 016"], ["Balance · Enclosure", "Symmetry · Framing", "a-sym", "07_012 / 034"], ["Depth · Focus", "Layering · Hierarchy", "r-conc", "07_021 / 020"]], ["Repeat", "Rotate", "Scale"]],
      ["e929", "TAEYONG", "WYLD", "09_Snake_-_NCT_Taeyong-s.webp", "Wild instinct · Bone and fang", [["Rhythm · Fluidity", "Repetition · Curvature", "taeyong", "08_005 / 009"], ["Balance · Enclosure", "Symmetry · Curvature", "a-sym", "08_010 / 014"], ["Focus · Tension", "Convergence · Contrast", "r-conv", "08_019 / 020"]], ["Repeat", "Rotate", "Scale"]],
      ["e932", "izna", "Metronome", "02_Triangular_Metronome_-_IZNA-s.webp", "Futuristic · Pendulum motion", [["Depth · Directionality", "Sequential repetition · Nested contours", "izna", "09_008 / 009"], ["Rhythm · Dynamism", "Repetition · Orientation variation", "o-rot", "09_007 / 011"], ["Fluidity", "Continuous curvature", "a-wrap", "09_002 / 004"]], ["Repeat", "Rotate", "Scale"]],
      ["e938", "YEONJUN", "Ice Cream", "03_Rectangular_room_-Yeonjoon-s.webp", "Minimal · Layered transparency", [["Depth", "Layering · Framing", "o-scale", "10_017 / 020"], ["Focus", "Contrast · Framing", "a-frame", "10_003 / 016"], ["Tension · Dynamism", "Orientation variation", "a-tilt", "10_019 / 004"]], ["Repeat", "Scale", "Rotate"]],
      ["e949", "MEOVV", "GO HARD", "01_Collapsed_Club_-_MEOVV-s.webp", "Concrete ruins · Cyberpunk rave", [["Instability · Roughness", "Broken perimeter", "a-frag", "13_010 / 011"], ["Depth · Mass", "Openings in thick planes", "a-frame", "13_018 / 020"], ["Emphasis · Contrast", "Lettering on a dark field", "a-zone", "13_029 / 032"]], ["Subtract", "Layer", "Illuminate"]],
    ];
    Object.assign(DRAW, {
      "a-frame": () => P(rect(84, 70)) + P(rect(40, 46)), "a-bays": () => [-36, -18, 0, 18, 36].map(x => P([[x, -34], [x, 34]], false)).join("") + P([[-36, -34], [36, -34]], false),
      "a-wrap": () => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push([-42 + 84 * t, 22 * Math.sin(t * 3 * Math.PI)]); } return P(pts, false) + P(mv(pts, 0, 14), false); },
      "a-zone": () => P(rect(88, 64)) + circ(0, 0, 18) + P([[0, -32], [0, 32]], false), "a-scale": () => P(mv(rect(64, 64), -10, 0)) + P(mv(rect(16, 16), 36, 24)),
      "a-tilt": () => [0, 1, 2, 3].map(i => P(rot(mv(rect(16, 62), -30 + i * 20, 0), (i * 9 - 6) * D, -30 + i * 20, 0))).join(""),
      "a-frag": () => P([[-40, -30], [-4, -34], [-10, 2], [-38, 8]]) + P([[6, -26], [40, -20], [34, 10], [4, 4]]) + P([[-22, 16], [20, 14], [26, 36], [-28, 34]]),
      "a-strand": () => [0, 1, 2, 3].map(i => { const pts = []; for (let j = 0; j <= 30; j++) { const t = j / 30; pts.push([-42 + 84 * t, (16 + i * 4) * Math.sin(t * (2 + i) * Math.PI + i)]); } return P(pts, false); }).join(""),
      "a-step": () => [0, 1, 2, 3, 4].map(i => P(mv(rect(84 - i * 14, 10), 0, 28 - i * 14))).join(""),
      "a-sym": () => [1, .7, .4].map(k => arc(0, 20, 40 * k, Math.PI, 2 * Math.PI)).join("") + P([[0, -30], [0, 36]], false),
    });
    arcEl.innerHTML = A.map(([id, artist, song, img, given, obs, ops], i) =>
      `<a class="ox-card" id="card-${id}" href="project.html?id=${id}"><div class="top"><span>No. ${String(i + 1).padStart(2, "0")}</span><i>E.${id.slice(1)}</i></div>` +
      `<div class="ph"><img src="assets/thumbs/${img}" alt="${artist}, ${song}: the stage" loading="lazy"><img class="bw" src="assets/oxx/stage/${id}.webp" alt="${artist}, ${song}: the set drawn in black and white" loading="lazy"></div><h4>${artist}<span>${song}</span></h4>` +
      `<div class="gi"><small>Given intention</small><b>${given}</b></div>` +
      `<div class="obs">${obs.map(([q, r, d, ref]) => `<div><svg data-d="${d}"></svg><p style="margin:0"><b>${q}</b><span>${r}</span><em>${ref}</em></p></div>`).join("")}</div>` +
      `<div class="ops"><small>OXX candidates</small><div>${ops.map(o => `<span>${o}</span>`).join("")}</div></div></a>`).join("");
    const n = document.getElementById("oxArcN"), step = () => (arcEl.querySelector(".ox-card").offsetWidth + 16);
    const upd = () => { n.textContent = `${String(Math.min(A.length, Math.round(arcEl.scrollLeft / step()) + 1)).padStart(2, "0")} / ${A.length}`; };
    document.getElementById("oxArcPrev").addEventListener("click", () => arcEl.scrollBy({ left: -step() * 2, behavior: "smooth" }));
    document.getElementById("oxArcNext").addEventListener("click", () => arcEl.scrollBy({ left: step() * 2, behavior: "smooth" }));
    arcEl.addEventListener("scroll", upd, { passive: true }); upd();
    /* oxx.html?stage=e938#archive — the way in from a stage page (oxx-link.js): that stage's card is brought to the front and marked */
    const want = new URLSearchParams(location.search).get("stage"), at = A.findIndex(a => a[0] === want);
    if (at >= 0) { const card = arcEl.children[at]; card.classList.add("sel");
      const go = () => { arcEl.scrollLeft += card.getBoundingClientRect().left - arcEl.getBoundingClientRect().left - parseFloat(getComputedStyle(arcEl).paddingLeft || 0); upd(); };
      go(); addEventListener("load", go); }
  }

  document.querySelectorAll("svg[data-d]").forEach(el => {
    const name = el.dataset.d, f = DRAW[name]; if (!f) return;
    if (!el.hasAttribute("viewBox")) el.setAttribute("viewBox", name.startsWith("v-") ? "-150 -30 300 60" : name.startsWith("n-") || name.startsWith("g-") ? "-70 -36 140 72" : name === "s-out" ? "-60 -40 130 86" : "-60 -50 120 100");
    el.classList.add("ox-svg"); el.innerHTML = f();
  });
  /* —— the composer of section 03: a form as a sentence, built as a chain of nodes ——
     The chain starts with a primitive (the noun). Each node after it acts on what the chain has made so far, in order:
     a relation multiplies and places the elements, an operation changes each of them by its own function (the adverb).
     So the order is part of the meaning. An element is a set of points around an anchor; operations act around the anchor. */
  const comp = document.getElementById("composer");
  if (comp) {
    const out = document.getElementById("oxOut"), words = document.getElementById("oxWords"), chainEl = document.getElementById("oxChain"),
      wires = document.getElementById("oxWires"), graph = document.getElementById("oxGraph"), pal = document.getElementById("oxPal");
    const MAX = 6;
    const S = { p: "rect", chain: [{ k: "r", v: "repetition" }, { k: "o", v: "rotation", f: "linear" }] };
    const PRESET = { taeyong: ["triangle", [["r", "concentricity"], ["o", "scale", "linear"]]], izna: ["triangle", [["r", "convergence"], ["o", "rotation", "linear"]]],
      yeonjun: ["rect", [["o", "fold", "constant"], ["r", "repetition"], ["o", "offset", "alternating"]]], jihoon: ["circle", [["r", "concentricity"], ["o", "omission", "linear"]]] };
    const V = { constant: () => .5, linear: t => t, power: t => t * t * t, sine: t => Math.sin(t * 2 * Math.PI), alternating: (t, i) => i % 2, random: (t, i) => [.1, .8, .35, 1, .2, .6, 0, .9, .45][i % 9] };
    const shape = p => p === "triangle" ? mv(ngon(3, 30), 0, 5) : p === "polygon" ? ngon(6, 27) : p === "circle" ? ngon(48, 25) : p === "line" ? [[-17, 24], [17, -24]] : rect(34, 48);
    const cut = (pts, keep, closed) => {                // omission: only the first part of the outline is kept
      const n = closed ? pts.length : pts.length - 1, seg = Array.from({ length: n }, (_, i) => [pts[i], pts[(i + 1) % pts.length]]), len = seg.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
      let left = keep * len.reduce((x, y) => x + y, 0); const res = [pts[0]];
      for (let i = 0; i < n && left > 1e-6; i++) { const [a, b] = seg[i], q = Math.min(1, left / len[i]); res.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); left -= len[i]; }
      return res; };
    const crease = (pts, closed) => {                   // fold: a point is added where an edge crosses the fold line (y = 0)
      const res = []; pts.forEach((a, i) => { res.push(a); const b = pts[(i + 1) % pts.length]; if ((closed || i < pts.length - 1) && a[1] * b[1] < 0) { const q = a[1] / (a[1] - b[1]); res.push([a[0] + (b[0] - a[0]) * q, 0]); } });
      return res; };
    const run = () => {
      let els = [{ pts: shape(S.p), ax: 0, ay: 0, closed: S.p !== "line" }], rel = 0;
      S.chain.forEach(nd => {
        if (nd.k === "r") {
          const first = els.length === 1, n = first ? 9 : rel < 2 ? 3 : 1; if (n === 1) return; rel++;
          const next = [];
          for (let c = 0; c < n; c++) { const t = c / (n - 1);
            els.forEach(e => {
              let { pts, ax, ay } = e, q = 1;
              if (nd.v === "repetition") { if (first) ax += -128 + 256 * t; else ay += -72 + 144 * t; }
              else if (nd.v === "convergence") { if (first) { ax += -130 + 250 * (1 - Math.pow(1 - t, 1.7)); ay += 26 * t; q = 1 - .82 * t; } else { q = 1 - .5 * t; ax *= q; ay = ay * q - 78 * t; } }
              else { q = first ? 1.5 - 1.32 * t : 1 - .34 * t; if (!first) { ax *= q; ay *= q; } }
              next.push({ pts: sc(pts, q), ax, ay, closed: e.closed });
            }); }
          els = next;
        } else {
          const n = els.length;
          els = els.map((e, i) => { const v = V[nd.f](n > 1 ? i / (n - 1) : .5, i); let { pts, closed } = e;
            if (nd.v === "rotation") pts = rot(pts, (nd.f === "sine" || nd.f === "alternating" ? 50 : 100) * D * v);
            else if (nd.v === "scale") pts = sc(pts, nd.f === "sine" ? 1 + .45 * v : 1.15 - .8 * v);
            else if (nd.v === "offset") pts = mv(pts, 0, -44 * v);
            else if (nd.v === "fold") pts = crease(pts, closed).map(([x, y]) => y < 0 ? [x + (-y) * 1.1 * v, y * (1 - .35 * Math.abs(v))] : [x, y]);
            else if (nd.v === "omission") { pts = cut(pts, 1 - .78 * Math.abs(v), closed); closed = false; }
            return { ...e, pts, closed }; });
        }
      });
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, s = "";
      shape(S.p).forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });   // the view holds where the primitive started, so a shift of the whole form is seen
      els.forEach(e => { const pts = mv(e.pts, e.ax, e.ay); pts.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); s += P(pts, e.closed); });
      const w = Math.max(x1 - x0, 200), h = Math.max(y1 - y0, 100), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      out.setAttribute("viewBox", [cx - w / 2 - 8, cy - h / 2 - 8, w + 16, h + 16].map(v => +v.toFixed(1)).join(" ")); out.innerHTML = s;
    };
    const NAME = { rect: ["Rectangle", "A rectangle"], triangle: ["Triangle", "A triangle"], circle: ["Circle", "A circle"], line: ["Line", "A line"], polygon: ["Polygon", "A polygon"],
      repetition: ["Repetition", "repeated in a row", "repeated in rows"], convergence: ["Convergence", "repeated toward one point", "and the whole drawn toward one point"], concentricity: ["Concentricity", "repeated on one centre", "and the whole nested in itself"],
      rotation: ["Rotation", "turned"], scale: ["Scale", "resized"], offset: ["Offset", "shifted"], fold: ["Fold", "folded"], omission: ["Omission", "left open"],
      constant: ["Constant", "by the same amount"], linear: ["Linear", "a little more each time"], power: ["Power", "slowly, then sharply"], sine: ["Sine", "in a wave"], alternating: ["Alternating", "every other one"], random: ["Random", "without a pattern"] };
    const wire = () => {
      const g = graph.getBoundingClientRect(), nds = [...chainEl.children]; let d = "";
      for (let i = 0; i < nds.length - 1; i++) { const a = nds[i].getBoundingClientRect(), b = nds[i + 1].getBoundingClientRect();
        const ax = a.right - g.left + 4, ay = a.top + a.height / 2 - g.top, bx = b.left - g.left - 4, by = b.top + b.height / 2 - g.top, f = v => v.toFixed(1);
        if (Math.abs(by - ay) < 4) { const k = Math.max(16, (bx - ax) / 2); d += `M${f(ax)} ${f(ay)}C${f(ax + k)} ${f(ay)} ${f(bx - k)} ${f(by)} ${f(bx)} ${f(by)}`; }
        else { const my = (a.bottom + b.top) / 2 - g.top, r = 10;      // the chain wrapped: the wire goes down between the rows and comes in from the left
          d += `M${f(ax)} ${f(ay)}h${14 - r}q${r} 0 ${r} ${r}V${f(my - r)}q0 ${r} ${-r} ${r}H${f(bx - 14 + r)}q${-r} 0 ${-r} ${r}V${f(by - r)}q0 ${r} ${r} ${r}H${f(bx)}`; } }
      wires.innerHTML = `<path d="${d}"/>`;
    };
    const render = () => {
      const fsel = (nd, i) => `<select data-i="${i}" aria-label="Function of ${NAME[nd.v][0]}">${Object.keys(V).map(f => `<option value="${f}"${f === nd.f ? " selected" : ""}>${NAME[f][0]}</option>`).join("")}</select>`;
      chainEl.innerHTML = `<div class="nd p"><small>Primitive</small><b>${NAME[S.p][0]}</b></div>` +
        S.chain.map((nd, i) => `<div class="nd ${nd.k}" draggable="true" data-i="${i}"><span class="ctl"><button type="button" data-act="left" data-i="${i}" aria-label="Move earlier">‹</button><button type="button" data-act="right" data-i="${i}" aria-label="Move later">›</button><button type="button" data-act="del" data-i="${i}" aria-label="Remove">×</button></span>` +
          `<small>${nd.k === "r" ? "Relation" : "Operation"}</small><b>${NAME[nd.v][0]}</b>${nd.k === "o" ? fsel(nd, i) : ""}</div>`).join("") +
        `<div class="nd end"><small>Result</small><b>Form</b></div>`;
      let rel = 0, many = false; const parts = [NAME[S.p][1]];
      S.chain.forEach(nd => { if (nd.k === "r") { if (rel < 2) parts.push((rel ? "" : "") + NAME[nd.v][rel ? 2 : 1].replace(/^and /, rel ? "and " : "")); rel++; many = true; } else parts.push(`${NAME[nd.v][1]} ${many ? NAME[nd.f][1] : "once"}`); });
      words.innerHTML = parts.map((t, i) => i === 0 ? t : (i === 1 ? ", " : /^and /.test(t) ? ", " : ", <i>then</i> ") + t).join("") + ".";
      pal.querySelectorAll("button").forEach(el => el.setAttribute("aria-pressed", el.dataset.k === "p" ? S.p === el.dataset.v : S.chain.some(nd => nd.v === el.dataset.v)));
      const full = S.chain.length >= MAX, rels = S.chain.filter(nd => nd.k === "r").length >= 2;      // a third relation would draw nothing, and the chain holds six nodes
      pal.querySelectorAll("button").forEach(el => { const off = el.dataset.k !== "p" && (full || (el.dataset.k === "r" && rels)); el.setAttribute("aria-disabled", off); });
      run(); wire();
    };
    const move = (from, to) => { if (to < 0 || to >= S.chain.length || from === to) return; const [nd] = S.chain.splice(from, 1); S.chain.splice(to, 0, nd); render(); };
    pal.addEventListener("click", e => { const el = e.target.closest("button[data-k]"); if (!el) return; const { k, v } = el.dataset;
      if (k === "p") S.p = v; else if (el.getAttribute("aria-disabled") === "true") return; else S.chain.push(k === "o" ? { k, v, f: "linear" } : { k, v }); render(); });
    chainEl.addEventListener("click", e => { const el = e.target.closest("button[data-act]"); if (!el) return; const i = +el.dataset.i;
      if (el.dataset.act === "del") { S.chain.splice(i, 1); render(); } else move(i, i + (el.dataset.act === "left" ? -1 : 1)); });
    chainEl.addEventListener("change", e => { if (e.target.matches("select")) { S.chain[+e.target.dataset.i].f = e.target.value; render(); } });
    let dragI = null;
    chainEl.addEventListener("dragstart", e => { const nd = e.target.closest(".nd[draggable]"); if (!nd) return; dragI = +nd.dataset.i; nd.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(dragI)); });
    chainEl.addEventListener("dragover", e => { const nd = e.target.closest(".nd[draggable]"); if (dragI === null || !nd) return; e.preventDefault(); chainEl.querySelectorAll(".over").forEach(x => x.classList.remove("over")); nd.classList.add("over"); });
    chainEl.addEventListener("drop", e => { const nd = e.target.closest(".nd[draggable]"); if (dragI === null || !nd) return; e.preventDefault(); const to = +nd.dataset.i, from = dragI; dragI = null; move(from, to); });
    chainEl.addEventListener("dragend", () => { dragI = null; chainEl.querySelectorAll(".drag,.over").forEach(x => x.classList.remove("drag", "over")); });
    comp.querySelector(".try").addEventListener("click", e => { const el = e.target.closest("button[data-preset]"); if (!el) return; const name = el.dataset.preset;
      if (name === "clear") S.chain = []; else if (name === "swap") S.chain.reverse();
      else { S.p = PRESET[name][0]; S.chain = PRESET[name][1].map(([k, v, f]) => k === "o" ? { k, v, f } : { k, v }); }
      render(); });
    addEventListener("resize", wire); if (document.fonts && document.fonts.ready) document.fonts.ready.then(wire);
    render();
  }
})();
