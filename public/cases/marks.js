/* marks.js — the marks of list.html: one small drawing of each work's logic.
   The twelve works of the map first, then the other works (archive.data.js): earlier projects and the stages one by one.

   One rule draws all of them (figure and ground, nothing outlined):
     field   48 × 48 units inside a 56 box (4 … 52), measured in steps of 2
     parts   square, disc, quarter disc, bar, dot — always solid; a mark is a few of these, repeated
     ground  white is only ever a gap or a cut: there are no outlines and no frames
     2       the gap between two parts          4   a bar, a wall, a ring          r 4   a dot
   A mark that moves (LIVE) is a work made by a rule; it moves the way the rule runs. All motion is SMIL inside the
   mark, so one svg.pauseAnimations() holds a mark still, and svg(id, true) leaves the motion out altogether.
   Every loop starts on the finished drawing, so a mark held at time 0 is complete.
   OXX : Stage and OXX : LAB share one mark (stage). hwanseung, mama2026 and mamazb1 are production design: no rule, no motion.

   MARKS.svg(id, still)  → inner SVG markup for a 0 0 56 56 viewBox
   MARKS.DRAWS[id]       → what the mark draws, in a few words
   MARKS.LIVE            → ids of the marks that move                                              */
window.MARKS = (() => {
  const f = n => +n.toFixed(2), rad = d => d * Math.PI / 180;
  const LIVE = ["shaper", "denoise", "mama", "stage", "club520", "saeng", "idol"];
  const ease = `calcMode="spline" keySplines="`;
  const splines = n => ease + Array(n).fill(".6 0 .3 1").join(";") + `"`;
  // a loop of n states: each held for `hold` of its slot, then eased into the next
  const loop = (n, hold) => { const kt = []; for (let i = 0; i < n; i++) kt.push((i / n).toFixed(4), ((i + hold) / n).toFixed(4)); kt.push(1); return `keyTimes="${kt.join(";")}" ${splines(2 * n)}`; };
  const held = a => a.flatMap(v => [v, v]).concat(a[0]).join(";");

  // the parts
  const rect = (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`;
  const disc = (cx, cy, r) => `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const solid = (d, attrs = "", inner = "") => `<path class="s" ${attrs} d="${d}">${inner}</path>`;
  const CUT = `fill-rule="evenodd"`;   // a part drawn inside another is cut out of it

  /* SHAPER — five criteria, scored, give a shape; a new score, a new shape, in quick succession */
  const SCORES = [[24, 44, 20, 36, 12], [40, 16, 48, 24, 32], [12, 28, 44, 36, 20], [48, 32, 16, 40, 24], [20, 36, 28, 12, 44], [36, 24, 40, 48, 16]];
  const shaper = still => SCORES[0].map((_, i) => { const bar = s => rect(28 - s[i] / 2, 4 + i * 10, s[i], 8);
    return solid(bar(SCORES[0]), "", still ? "" : `<animate attributeName="d" dur="${f(SCORES.length * .9)}s" repeatCount="indefinite" ${loop(SCORES.length, .5)} values="${held(SCORES.map(bar))}"/>`); }).join("");

  /* AIAA : DENOISE — cube frames of three sizes aggregate; the noise clears and leaves them */
  const FR = [[0, 0, 6], [6, 2, 4], [10, 4, 2], [6, 6, 6], [2, 6, 4], [0, 6, 2]];   // x, y, size — in 4-unit cells; a wall is one cell thick
  const rnd = (i, j, k) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(j + 1, 668265263) ^ Math.imul(k + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const denoise = still => { const D = `dur="9s" repeatCount="indefinite" calcMode="discrete"`; let s = "";
    s += FR.map(([x, y, n], k) => solid(rect(4 + x * 4, 4 + y * 4, n * 4, n * 4) + (n > 2 ? rect(8 + x * 4, 8 + y * 4, n * 4 - 8, n * 4 - 8) : ""), CUT, still ? "" :
      `<animate attributeName="opacity" ${D} keyTimes="0;.3;${(.36 + k * .05).toFixed(2)}" values="1;0;1"/>`)).join("");
    if (!still) for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (rnd(i, j, 0) < .4)   // the noise: there for a moment, then gone, cell by cell
      s += `<rect class="s" shape-rendering="crispEdges" x="${4 + i * 4}" y="${4 + j * 4}" width="4" height="4" opacity="0"><animate attributeName="opacity" ${D} keyTimes="0;.3;${(.34 + Math.floor(rnd(i, j, 1) * 6) * .05).toFixed(2)}" values="0;1;0"/></rect>`;
    return s; };

  /* MAMA Opening VCR — one family of square modules packed into a shape, the largest first */
  const MODS = [[1, 1, 4], [5, 2, 3], [1, 5, 2], [3, 5, 2], [5, 5, 2], [3, 0, 1], [4, 0, 1], [5, 1, 1], [6, 1, 1], [0, 2, 1], [0, 3, 1], [7, 5, 1], [3, 7, 1], [4, 7, 1]];   // column, row, size — in 6-unit cells
  const mama = still => MODS.map(([c, r, n], i) => solid(rect(5 + c * 6, 5 + r * 6, n * 6 - 2, n * 6 - 2), "", still ? "" :
    `<animate attributeName="opacity" dur="8s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.3;${(.34 + i * .036).toFixed(3)}" values="1;0;1"/>`)).join("");

  /* OXX (Stage + LAB) — one figure, repeated and scaled; then it is varied: triangle, square, circle, back to a point, a line, and again */
  const ANG = Array.from({ length: 24 }, (_, i) => rad(-90 + i * 15));
  const FIG = {
    tri: k => ANG.map(a => { const n = [90, 210, 330].map(rad).reduce((b, m) => (Math.cos(a - m) > Math.cos(a - b) ? m : b)), r = 13.86 * k / Math.cos(a - n); return [28 + r * Math.cos(a), 34.93 + r * Math.sin(a)]; }),
    square: k => ANG.map(a => { const r = 24 * k / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [28 + r * Math.cos(a), 28 + r * Math.sin(a)]; }),
    circle: k => ANG.map(a => [28 + 24 * k * Math.cos(a), 28 + 24 * k * Math.sin(a)]),
    point: k => ANG.map(a => [28 + 4 * k * Math.cos(a), 28 + 4 * k * Math.sin(a)]),
    line: k => ANG.map(a => { const r = Math.min(24 / Math.abs(Math.cos(a) || 1e-9), 2 / Math.abs(Math.sin(a) || 1e-9)) * k; return [28 + r * Math.cos(a), 28 + r * Math.sin(a)]; }),
  };
  const TURN = ["tri", "square", "circle", "point", "line"];
  const stage = still => { const poly = p => "M" + p.map(q => f(q[0]) + " " + f(q[1])).join("L") + "Z";
    // three copies of the figure, the middle one cut out; as a point and as a line there is only the one
    const d = TURN.map(t => { const one = t === "point" || t === "line"; return poly(FIG[t](1)) + poly(FIG[t](one ? 0 : 2 / 3)) + poly(FIG[t](one ? 0 : 1 / 3)); });
    return solid(d[0], CUT, still ? "" : `<animate attributeName="d" dur="${f(TURN.length * 1.3)}s" repeatCount="indefinite" ${loop(TURN.length, .58)} values="${held(d)}"/>`); };

  /* CLUB520 — the club's mark: the path of one ball, cut through the form, landing as the full stop */
  const club520 = () => { const R = 20, c = 24, k = Math.SQRT1_2, a = Math.asin(2 / R), on = t => f(c + R * Math.cos(t)) + " " + f(c + R * Math.sin(t)), tip = c + 6 * k;
    return solid(disc(c, c, R) + `M${f(tip + 2 * k)} ${f(tip - 2 * k)}L${on(rad(225) + a)}A${R} ${R} 0 0 0 ${on(rad(225) - a)}L${f(tip - 2 * k)} ${f(tip + 2 * k)}Z`, CUT) + solid(disc(48, 48, 4)); };

  /* TYPE 520 — a letter is four pieces, one in each quarter of its square (a quarter disc, a square, a bar, or nothing), then a dot and a slit
     are taken out; the pieces change one at a time and the letter becomes another: a, R, r, D, 0 */
  const H = 23, QD = (cx, cy) => `M${cx} ${cy}L${cx} ${H - cy}A${H} ${H} 0 0 ${cx === cy ? 0 : 1} ${H - cx} ${cy}Z`;   // a quarter disc, its centre on one corner of the cell
  const SQ = rect(0, 0, H, H), DOT = disc(6.5, 16.5, 4), SLIT = `M5.41 5.59L${H - .17} ${H}L${H - 5.83} ${H}L2.59 8.41Z`, NONE = "M0 0Z";
  // the letter is 44 across; its four cells are 23, so each piece runs one unit over the middle lines and no seam shows between them
  const CELLS = [[6, 6, [QD(H, H), SQ, SQ, SQ, QD(H, H)]], [27, 6, [QD(0, H) + DOT, QD(0, H) + DOT, rect(0, 0, H, 11), QD(0, H) + DOT, QD(0, H) + DOT]],
                 [6, 27, [QD(H, 0), SQ, SQ, SQ, QD(H, 0)]], [27, 27, [SQ, SQ + SLIT, NONE, QD(0, 0), QD(0, 0)]]];
  const type520 = still => CELLS.map(([x, y, seq], k) => `<g transform="translate(${x} ${y})">` + seq.map((d, m) => (still && m ? "" :
    solid(d, CUT + (m ? ` opacity="0"` : ""), still ? "" : `<animate attributeName="opacity" dur="8s" begin="${f(-8 + k * .15)}s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.2;.4;.6;.8" values="${seq.map((_, i) => +(i === m)).join(";")}"/>`))).join("") + `</g>`).join("");

  /* SAENG(생) — the ritual's water, answering a touch */
  const saeng = still => [[22, 0], [12, -.6]].map(([r, b]) => `<circle cx="28" cy="28" r="${r}" fill="none" stroke="currentColor" stroke-width="4">` +
    (still ? "" : `<animate attributeName="r" dur="5s" begin="${b}s" repeatCount="indefinite" keyTimes="0;.5;1" ${splines(2)} values="${r};${r === 22 ? 22 : 15};${r}"/>` +
      (r === 22 ? `<animate attributeName="stroke-width" dur="5s" repeatCount="indefinite" keyTimes="0;.5;1" ${splines(2)} values="4;2;4"/>` : "")) + `</circle>`).join("") + solid(disc(28, 28, 4));

  /* AA school — The Circle: straight timber laid into a ring, each log running past the next, hung from a tree */
  const aa = () => { let d = ""; const R = 15, C = [28, 32], v = k => [C[0] + R * Math.cos(rad(-90 + 60 * k)), C[1] + R * Math.sin(rad(-90 + 60 * k))];
    for (let k = 0; k < 6; k++) { const a = v(k), b = v(k + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1] * 2, u[0] * 2];
      const p = k === 0 ? [a[0] + u[0] * 6, a[1] + u[1] * 6] : [a[0] - u[0] * 9, a[1] - u[1] * 9];   // the two logs at the tree stop short of it
      const q = k === 5 ? [b[0] - u[0] * 6, b[1] - u[1] * 6] : [b[0] + u[0] * 9, b[1] + u[1] * 9];
      d += "M" + [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]].map(c => f(c[0]) + " " + f(c[1])).join("L") + "Z"; }
    return solid(d) + solid(disc(28, 12, 4)); };

  /* Working stones — coursed blocks carrying themselves, one bay left open */
  const workingstones = () => { let d = ""; const cut = (a, b, c, e) => (b <= c || a >= e ? [[a, b]] : [[a, Math.min(b, c)], [Math.max(a, e), b]].filter(s => s[1] - s[0] > 2));
    for (let r = 0; r < 5; r++) { const joints = r % 2 ? [8, 24, 40] : [16, 32], edge = [0, ...joints.flatMap(j => [j - 1, j + 1]), 48];
      for (let k = 0; k < edge.length; k += 2) { if (r === 0 && edge[k] > 30) continue;                                  // the course on top stops short
        for (const [a, b] of (r > 2 ? cut(edge[k], edge[k + 1], 15, 33) : [[edge[k], edge[k + 1]]])) d += rect(4 + a, 4 + r * 10, b - a, 8); } }
    return solid(d); };

  /* 아이돌스테이블 — a round table with an octagonal opening, made as four modules along the two axes; one quarter comes out, and goes back in */
  const idol = still => { const C = [26, 30], R = 21, r = 9, OUT = 4, pt = (q, d) => f(C[0] + q * Math.cos(rad(d))) + " " + f(C[1] + q * Math.sin(rad(d)));
    const inner = (a, b) => { let d = `L${pt(r * Math.cos(rad(22.5)), a)}`; for (let v = a - 22.5; v > b; v -= 45) d += `L${pt(r, v)}`; return d + `L${pt(r * Math.cos(rad(22.5)), b)}`; };   // back along the octagon
    return [0, 1, 2, 3].map(k => { const a = -90 + 90 * k, x = k < 2 ? 1 : -1, y = k % 3 ? 1 : -1, d = `M${pt(R, a)}A${R} ${R} 0 0 1 ${pt(R, a + 90)}${inner(a + 90, a)}Z`;
      return solid(d, `transform="translate(${k ? x : x + OUT} ${k ? y : y - OUT})"`, still || k ? "" :
        `<animateTransform attributeName="transform" type="translate" dur="6s" repeatCount="indefinite" keyTimes="0;.25;.45;.7;1" ${splines(4)} values="${1 + OUT} ${-1 - OUT};${1 + OUT} ${-1 - OUT};1 -1;1 -1;${1 + OUT} ${-1 - OUT}"/>`); }).join(""); };

  /* 환승연애 — twelve X-rooms around one sculpture room */
  const hwanseung = () => { let d = ""; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (r % 3 === 0 || c % 3 === 0) d += rect(4 + c * 14, 4 + r * 14, 6, 6);
    return solid(d) + solid(rect(18, 18, 20, 20) + disc(28, 28, 4), CUT); };

  /* MAMA2026 — production design: a laboratory shelf with a strand of DNA down it; each board stops at the strand, on a bead (no rule, no motion) */
  const mama2026 = () => { const X = y => { const t = (y - 4) / 48; return f(20 + 16 * t * t * (3 - 2 * t)); };   // the strand: top left to bottom right, one crossing
    return solid(rect(10, 4, 4, 48) + rect(42, 4, 4, 48) + [9, 19, 37, 47].map(y => (y < 28 ? rect(X(y), y - 2, 42 - X(y), 4) : rect(14, y - 2, X(y) - 14, 4))).join("")) +   // above the crossing the boards come from the right, below it from the left
      solid([9, 19, 28, 37, 47].map(y => disc(X(y), y, 4)).join("")); };

  /* ------------------------------------------------------------------------------------------------------------
     The other works (archive.data.js) — FIRST DRAFTS, drawn from the pictures on the old site with the same parts.
     None of them moves.  Two more ways of writing a part, used below:                                             */
  const poly = pts => "M" + pts.map(q => f(q[0]) + " " + f(q[1])).join("L") + "Z";
  const seg = (a, b, t) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * t / 2, (b[0] - a[0]) / L * t / 2];   // a bar between two points
    return poly([[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]); };
  // a piece of a ring from angle a0 clockwise to a1; each end is set back by g, so the gap between two pieces has parallel sides
  const arc = (cx, cy, R, r, a0, a1, g = 0) => { const p = (q, a, s) => { const t = rad(a) + s * Math.asin(g / q); return f(cx + q * Math.cos(t)) + " " + f(cy + q * Math.sin(t)); }, big = a1 - a0 > 180 ? 1 : 0;
    return `M${p(R, a0, 1)}A${R} ${R} 0 ${big} 1 ${p(R, a1, -1)}L${p(r, a1, -1)}A${r} ${r} 0 ${big} 0 ${p(r, a0, 1)}Z`; };

  /* Flow — one ceiling coming down into its piers */
  const flow = () => solid(rect(4, 8, 48, 40) + [10, 30].map(x => `M${x} 48v-20a8 8 0 0 1 16 0v20Z`).join(""), CUT);
  /* Post-COVID Showroom — two seats, a screen between them */
  const postcovid = () => solid(rect(26, 4, 4, 48) + "M24 10A18 18 0 0 0 24 46Z" + "M32 10A18 18 0 0 1 32 46Z");
  /* YOUTUBE : find yourself — the loop of the algorithm, and one person inside it */
  const youtube = () => [17, 39].map(x => solid(disc(x, 28, 13) + disc(x, 28, 9), CUT)).join("") + solid(disc(17, 28, 4));
  /* The HUB — one round room, four others docking onto it */
  const hub = () => solid(disc(28, 28, 11) + disc(28, 28, 5), CUT) +
    solid(rect(23, 4, 10, 10) + rect(23, 42, 10, 10) + rect(4, 23, 10, 10) + rect(42, 23, 10, 10) + rect(26, 13, 4, 5) + rect(26, 38, 4, 5) + rect(13, 26, 5, 4) + rect(38, 26, 5, 4));
  /* Elemental Herbology — arches set one inside the next */
  const herbology = () => solid([24, 18, 12, 6].map(w => `M${28 - w} 52V28A${w} ${w} 0 0 1 ${28 + w} 28V52h-4V28A${w - 4} ${w - 4} 0 0 0 ${32 - w} 28V52Z`).join(""));
  /* Art Basel — where hands touch the furniture of a fair, as a field of dots */
  const TOUCH = [[2, 2, 3, 2], [2, 4, 5, 3], [3, 5, 5, 4], [2, 3, 4, 2]];
  const artbasel = () => solid(TOUCH.map((row, j) => row.map((r, i) => disc(10 + i * 12, 10 + j * 12, r)).join("")).join(""));
  /* Broadgate Circle — terraces in a ring around an arena, open on one side */
  const broadgate = () => solid([0, 2, 3, 4, 5, 6, 7].map(k => arc(28, 28, 24, 13, 45 * k, 45 * k + 45, 1)).join("") + disc(28, 28, 9));
  /* Coquimbo : Ironbelt — city blocks either side of the old rail belt */
  const BLOCKS = [[0, 0, 12, 10], [14, 0, 14, 10], [0, 12, 18, 10], [20, 12, 8, 10], [0, 24, 14, 10], [0, 36, 14, 12], [34, 0, 14, 12], [34, 14, 14, 12], [20, 28, 28, 8], [20, 38, 12, 10], [34, 38, 14, 10]];
  const coquimbo = () => solid(BLOCKS.map(([x, y, w, h]) => rect(4 + x, 4 + y, w, h)).join(""));
  /* The Wave — plywood ribs, their tops cut to one wave */
  const wave = () => { const top = x => 24 - 12 * Math.sin((x - 4) / 48 * 2 * Math.PI);
    return solid(Array.from({ length: 8 }, (_, i) => 5 + i * 6).map(x => poly([[x, top(x)], [x + 4, top(x + 4)], [x + 4, 52], [x, 52]])).join("")); };
  /* I-LAND2 — metaballs: spheres that merge as they grow */
  /* MAMA 2025 — ZEROBASEONE VCR — production design, no rule: the tins on the set's table, stacked */
  const mamazb1 = () => solid(rect(6, 38, 12, 14) + rect(22, 38, 12, 14) + rect(38, 38, 12, 14) + rect(14, 21, 12, 14) + rect(30, 21, 12, 14) + rect(22, 4, 12, 14));
  const iland2 = () => solid(disc(22, 32, 16) + disc(38, 18, 10)) + solid(disc(46, 42, 5));
  /* Jungdong High School — a gate folded from two triangular planes */
  const jungdong = () => solid(poly([[4, 44], [29, 44], [39, 12]]) + poly([[31.2, 44], [52, 44], [41, 13]]));

  /* the stages, one by one (on the map they are OXX : Stage) */
  /* E.904 — frames and pipes set leaning across one another */
  const e904 = () => solid(seg([4, 42], [52, 18], 4) + seg([14, 4], [30, 52], 4) + seg([36, 4], [44, 52], 4));
  /* E.909 — rods hung from the roof, their ends drawing a point */
  const e909 = () => solid(rect(4, 4, 48, 4) + [14, 22, 30, 38, 38, 30, 22, 14].map((h, i) => rect(5 + i * 6, 10, 4, h)).join(""));
  /* ALD1 Showcase — planes hung at different heights, a small house under them */
  const ald1 = () => solid(rect(4, 6, 30, 6) + rect(22, 18, 30, 6) + rect(8, 30, 22, 6) + rect(36, 36, 16, 16));
  /* E.912 — one line of light turning at right angles through a wall of boxes */
  const e912 = () => solid(rect(4, 38, 16, 4) + rect(16, 6, 4, 36) + rect(16, 6, 24, 4) + rect(36, 6, 4, 22) + rect(36, 24, 16, 4)) +
    solid(rect(4, 10, 10, 26) + rect(22, 12, 12, 16) + rect(22, 30, 12, 22) + rect(42, 4, 10, 18) + rect(36, 30, 16, 22) + rect(4, 44, 16, 8));
  /* E.917 Blackhole — four planes in perspective, drawn to a black centre */
  const e917 = () => { const g = Math.SQRT2, t = [[4 + g, 4], [52 - g, 4], [38 - g, 18], [18 + g, 18]], turn = ([x, y]) => [56 - y, x];
    let d = "", q = t; for (let k = 0; k < 4; k++) { d += poly(q); q = q.map(turn); } return solid(d + disc(28, 28, 6)); };
  /* E.920 — square lights hung as a ceiling */
  const e920 = () => { let d = ""; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if ((r + c) % 2 === 0) d += rect(4 + c * 17, 4 + r * 17, 14, 14) + rect(8 + c * 17, 8 + r * 17, 6, 6); return solid(d, CUT); };
  /* E.923 Lovely Court — a ball court, its lines cut out */
  const e923 = () => solid(rect(4, 10, 23, 36) + "M27 19A9 9 0 0 0 27 37V35A7 7 0 0 1 27 21Z" + "M4 19A9 9 0 0 1 4 37V35A7 7 0 0 0 4 21Z", CUT) +
    solid(rect(29, 10, 23, 36) + "M29 19A9 9 0 0 1 29 37V35A7 7 0 0 0 29 21Z" + "M52 19A9 9 0 0 0 52 37V35A7 7 0 0 1 52 21Z", CUT);
  /* E.926 Circular Clock — a dial and its two hands */
  const e926 = () => solid(disc(28, 28, 24) + disc(28, 28, 20), CUT) + solid(rect(26, 12, 4, 18) + rect(26, 26, 14, 4));
  /* E.929 Snake — a spine bending twice, vertebra by vertebra */
  const e929 = () => solid(Array.from({ length: 6 }, (_, k) => arc(28, 18, 14, 6, 90 + 45 * k, 135 + 45 * k, 1) + arc(28, 38, 14, 6, -90 + 45 * k, -45 + 45 * k, 1)).join(""));
  /* E.932 Triangular Metronome — a triangle, and the arm that swings out of it */
  const e932 = () => solid(poly([[28, 4], [48, 52], [8, 52]]) + seg([28, 44], [44.9, 7.7], 4), CUT) + solid(disc(44.9, 7.7, 4));
  /* E.938 Rectangular Room — a room in plan: four walls, a door, one block inside */
  const e938 = () => solid(rect(4, 8, 48, 40) + rect(8, 12, 40, 32) + rect(30, 44, 12, 4) + rect(12, 16, 14, 10), CUT);
  /* E.944 Main Stage — two wings of light strips opening from the centre */
  const e944 = () => { const x = y => 4 + (y - 8) / 2; let d = rect(26, 8, 4, 40);
    for (let k = 0; k < 4; k++) { const a = 8 + 10 * k, b = a + 8; d += poly([[x(a), a], [24, a], [24, b], [x(b), b]]) + poly([[56 - x(a), a], [32, a], [32, b], [56 - x(b), b]]); } return solid(d); };
  /* E.949 Collapsed Club — a square of truss, its top beam come down at one end */
  const e949 = () => solid(rect(8, 10.5, 4, 41.5) + rect(8, 48, 40, 4) + rect(44, 25.5, 4, 26.5) + seg([4, 8], [52, 28], 4));
  /* Soda — bubbles rising through a glass */
  const soda = () => solid(rect(16, 4, 24, 48) + disc(24, 41, 5) + disc(33, 30, 4) + disc(25, 20, 3) + disc(32, 11, 2), CUT);

  const DRAW = { shaper, denoise, mama, stage, club520: type520, saeng,     // CLUB520 and TYPE 520 are one work now: it shows the typeface's mark; the club's own (club520, above) is kept but not shown
    aa, workingstones, idol, hwanseung, mama2026, mamazb1,
    flow, postcovid, youtube, hub, herbology, artbasel, broadgate, coquimbo, wave, iland2, jungdong,
    e904, e909, ald1, e912, e917, e920, e923, e926, e929, e932, e938, e944, e949, soda };
  const DRAWS = {
    shaper: "five criteria, scored, give a shape", denoise: "cube frames of three sizes, left as the noise clears", mama: "one family of modules packed into a shape, largest first",
    stage: "one figure, repeated; then varied: plane, point, line", club520: "four pieces to a letter, then a dot and a slit taken out",
    saeng: "the ritual’s water, answering a touch", aa: "straight timber laid into a ring, hung from a tree", workingstones: "coursed blocks, one bay left open",
    idol: "a round table in four modules; one comes out", hwanseung: "twelve X-rooms around one sculpture room", mama2026: "a laboratory shelf, its boards stopping at a strand of DNA", mamazb1: "tins stacked on the set’s table",
    flow: "one ceiling coming down into its piers", postcovid: "two seats, a screen between them", youtube: "the loop of the algorithm, one person inside it", hub: "one round room, four others docking onto it",
    herbology: "arches set one inside the next", artbasel: "where hands touch a fair’s furniture, as dots", broadgate: "terraces in a ring around an arena", coquimbo: "city blocks either side of the old rail belt",
    wave: "plywood ribs, their tops cut to one wave", iland2: "spheres that merge as they grow", jungdong: "a gate folded from two triangular planes",
    e904: "frames set leaning across one another", e909: "rods hung from the roof, their ends drawing a point", ald1: "planes hung at different heights, a house under them", e912: "one line of light through a wall of boxes",
    e917: "four planes in perspective, drawn to a black centre", e920: "square lights hung as a ceiling", e923: "a ball court, its lines cut out", e926: "a dial and its two hands", e929: "a spine bending twice, vertebra by vertebra",
    e932: "a triangle, and the arm that swings out of it", e938: "a room in plan: walls, a door, one block", e944: "two wings of light strips opening from the centre", e949: "a square of truss, its top beam come down at one end", soda: "bubbles rising through a glass",
  };
  // the solid parts carry their paint as attributes too, so a copy of the markup without the page's CSS (the Figma capture) keeps them unoutlined
  return { LIVE, DRAWS, svg: (id, still) => (DRAW[id] ? DRAW[id](still).replace(/class="s"/g, 'class="s" fill="currentColor" stroke="none"') : "") };
})();
