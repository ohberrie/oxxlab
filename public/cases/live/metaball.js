/* Metaball — the rule behind the I-LAND2 shell, so it can be read and tried on the page.
   Written out from the Grasshopper definition "METABALL EXPLORATION_mrtn.gh" (other/), which holds no script:
   the same inputs, values and order of components. One thing is not in the file: the falloff of the
   MetaBall(t) component. Here the field is Σ charge / distance², so an outline is close to, not identical
   with, the one in Rhino.

   A page asks for a part with a block  { t: "live", src: "metaball", part: "…" }  (see project.js):
     slice      one section in four steps: field, tube, union, smoothed and rebuilt     (SVG)
     elevation  the stack of plates seen from the front                                 (SVG)
     play       the whole stack, the definition's inputs as sliders                     (canvas, orbit)

   Order of the definition, per section plane z = 0, 1, … 52:
     MetaBall(points, charges, plane, threshold) → isocurves
     Pipe(Line(P0, P4), r) ∩ plane → tube section            (round caps: a capsule)
     Region Union → Smooth Polyline (0.95, 43×) → Rebuild Curve (degree 3, 55 points)
     → planar Surface → Extrude 0.6 along Z */
(() => {
  "use strict";
  /* ================= the definition's values ================= */
  const POINTS = [
    [-0.065, 105.725, 27.672],
    [52.730, 138.985, 15.742],
    [76.196, 117.184, 26.151],
    [69.725, 107.718, 31.047],
    [34.317, 110.863, 23.747],
  ];
  const DEFAULTS = {
    q: [36.79, 42.25, 77.30, 58.62, 100.00],   // Gene Pool, 0–100
    t: 0.56,                                     // threshold
    acc: 0.56,                                   // sampling step (the Accuracy slider)
    count: 53, step: 1,                          // Linear Array: planes z = 0, 1, … 52
    r: 4,                                        // Pipe radius, line from point 0 to point 4
    strength: 0.95, times: 43,                   // Smooth Polyline
    ctrl: 55,                                    // Rebuild Curve, degree 3
    thick: 0.6,                                  // Extrude along Z
  };
  const TUBE = [0, 4];

  /* ================= the rule ================= */
  const field = (P, x, y, z) => {
    let f = 0;
    for (let i = 0; i < POINTS.length; i++) {
      const p = POINTS[i], dx = x - p[0], dy = y - p[1], dz = z - p[2];
      f += P.q[i] / (dx * dx + dy * dy + dz * dz + 1e-9);
    }
    return f;
  };
  function segDist(x, y, z, a, b) {
    const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
    let u = ((x - a[0]) * abx + (y - a[1]) * aby + (z - a[2]) * abz) / (abx * abx + aby * aby + abz * abz);
    u = Math.max(0, Math.min(1, u));
    const dx = x - a[0] - u * abx, dy = y - a[1] - u * aby, dz = z - a[2] - u * abz;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  /* what is inside, as one number per kind: > 0 inside. The union of two regions is the larger of the two. */
  const gBlob = (P, x, y, z) => field(P, x, y, z) / P.t - 1;
  const gTube = (P, x, y, z) => P.r > 0 ? (P.r - segDist(x, y, z, POINTS[TUBE[0]], POINTS[TUBE[1]])) / P.r : -1;

  /* the plan area that can hold an outline, with a margin */
  function bounds(P) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const qs = P.q.reduce((a, b) => a + b, 0);
    POINTS.forEach((p, i) => {
      const R = Math.sqrt(Math.max(qs, P.q[i]) / P.t) + 2;      // no outline lies farther from every point than this
      x0 = Math.min(x0, p[0] - R); x1 = Math.max(x1, p[0] + R); y0 = Math.min(y0, p[1] - R); y1 = Math.max(y1, p[1] + R);
    });
    const pad = P.r + 2;
    [TUBE[0], TUBE[1]].forEach(i => { const p = POINTS[i]; x0 = Math.min(x0, p[0] - pad); x1 = Math.max(x1, p[0] + pad); y0 = Math.min(y0, p[1] - pad); y1 = Math.max(y1, p[1] + pad); });
    // a far-reaching field is clipped to a sane window around the points
    const cx = 38, cy = 122, lim = 90;
    return [Math.max(x0, cx - lim), Math.min(x1, cx + lim), Math.max(y0, cy - lim), Math.min(y1, cy + lim)];
  }

  /* marching squares: closed loops where g = 0. g is sampled on a grid one step larger than the window, kept negative at the rim. */
  function contour(g, box, h) {
    const [x0, x1, y0, y1] = box;
    const nx = Math.ceil((x1 - x0) / h) + 3, ny = Math.ceil((y1 - y0) / h) + 3;
    const X = i => x0 + (i - 1) * h, Y = j => y0 + (j - 1) * h;
    const v = new Float32Array(nx * ny);
    let any = false;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const rim = i === 0 || j === 0 || i === nx - 1 || j === ny - 1;
      const s = rim ? -1 : g(X(i), Y(j));
      v[j * nx + i] = s; if (s > 0) any = true;
    }
    if (!any) return [];
    // edge ids: horizontal edge (i,j)-(i+1,j) = 2*(j*nx+i), vertical (i,j)-(i,j+1) = 2*(j*nx+i)+1
    const pt = new Map();
    const at = e => {
      if (pt.has(e)) return pt.get(e);
      const k = e >> 1, i = k % nx, j = (k / nx) | 0, vert = e & 1;
      const a = v[k], b = vert ? v[k + nx] : v[k + 1], u = a / (a - b);
      const p = vert ? [X(i), Y(j) + u * h] : [X(i) + u * h, Y(j)];
      pt.set(e, p); return p;
    };
    const next = new Map();                              // edge → edge, walking with the inside on the left
    const link = (a, b) => next.set(a, b);
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const k = j * nx + i;
      const a = v[k] > 0, b = v[k + 1] > 0, c = v[k + nx + 1] > 0, d = v[k + nx] > 0;   // corners: (i,j) (i+1,j) (i+1,j+1) (i,j+1)
      const idx = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
      if (idx === 0 || idx === 15) continue;
      const S = 2 * k, E = 2 * (k + 1) + 1, N = 2 * (k + nx), W = 2 * k + 1;     // bottom, right, top, left edges
      const centre = (v[k] + v[k + 1] + v[k + nx + 1] + v[k + nx]) > 0;
      switch (idx) {
        case 1: link(W, S); break;            case 14: link(S, W); break;
        case 2: link(S, E); break;            case 13: link(E, S); break;
        case 4: link(E, N); break;            case 11: link(N, E); break;
        case 8: link(N, W); break;            case 7: link(W, N); break;
        case 3: link(W, E); break;            case 12: link(E, W); break;
        case 6: link(S, N); break;            case 9: link(N, S); break;
        case 5: if (centre) { link(W, N); link(E, S); } else { link(W, S); link(E, N); } break;
        case 10: if (centre) { link(S, W); link(N, E); } else { link(S, E); link(N, W); } break;
      }
    }
    const loops = [], seen = new Set();
    for (const start of next.keys()) {
      if (seen.has(start)) continue;
      const loop = [];
      let e = start;
      while (e !== undefined && !seen.has(e)) { seen.add(e); loop.push(at(e)); e = next.get(e); }
      if (loop.length > 3) loops.push(loop);
    }
    return loops;
  }
  /* Smooth Polyline: each vertex moves towards the middle of its two neighbours, `times` over */
  function smooth(loop, s, times) {
    let p = loop.map(q => q.slice());
    const n = p.length;
    for (let t = 0; t < times; t++) {
      const o = p.map((q, i) => {
        const a = p[(i - 1 + n) % n], b = p[(i + 1) % n];
        return [q[0] + s * ((a[0] + b[0]) / 2 - q[0]), q[1] + s * ((a[1] + b[1]) / 2 - q[1])];
      });
      p = o;
    }
    return p;
  }
  /* Rebuild Curve: `n` control points evenly along the outline, then a closed cubic B-spline through them */
  function resample(loop, n) {
    const L = [0];
    for (let i = 1; i <= loop.length; i++) { const a = loop[i - 1], b = loop[i % loop.length]; L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const total = L[L.length - 1], out = [];
    let k = 0;
    for (let m = 0; m < n; m++) {
      const d = total * m / n;
      while (L[k + 1] < d) k++;
      const a = loop[k], b = loop[(k + 1) % loop.length], u = (d - L[k]) / ((L[k + 1] - L[k]) || 1);
      out.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]);
    }
    return { ctrl: out, length: total };
  }
  function bspline(c, per = 4) {
    const n = c.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = c[(i - 1 + n) % n], p1 = c[i], p2 = c[(i + 1) % n], p3 = c[(i + 2) % n];
      for (let s = 0; s < per; s++) {
        const t = s / per, t2 = t * t, t3 = t2 * t;
        const b0 = (1 - t) ** 3 / 6, b1 = (3 * t3 - 6 * t2 + 4) / 6, b2 = (-3 * t3 + 3 * t2 + 3 * t + 1) / 6, b3 = t3 / 6;
        out.push([b0 * p0[0] + b1 * p1[0] + b2 * p2[0] + b3 * p3[0], b0 * p0[1] + b1 * p1[1] + b2 * p2[1] + b3 * p3[1]]);
      }
    }
    return out;
  }
  /* one plane, every step kept so the diagrams can show them */
  function section(P, z, box = bounds(P), h = P.acc) {
    const blob = contour((x, y) => gBlob(P, x, y, z), box, h);
    const tube = contour((x, y) => gTube(P, x, y, z), box, h);
    const union = contour((x, y) => Math.max(gBlob(P, x, y, z), gTube(P, x, y, z)), box, h);
    const done = union.map(l => {
      const sm = smooth(l, P.strength, P.times);
      const { ctrl, length } = resample(sm, Math.max(4, P.ctrl));
      return length > 1.2 ? { ctrl, curve: bspline(ctrl) } : null;     // a speck smaller than the sampling is dropped
    }).filter(Boolean);
    return { z, blob, tube, union, done };
  }
  /* the whole stack: only the finished outlines */
  function stack(P) {
    const box = bounds(P), out = [];
    for (let k = 0; k < P.count; k++) {
      const z = k * P.step;
      const union = contour((x, y) => Math.max(gBlob(P, x, y, z), gTube(P, x, y, z)), box, P.acc);
      const plates = union.map(l => {
        const { ctrl, length } = resample(smooth(l, P.strength, P.times), Math.max(4, P.ctrl));
        return length > 1.2 ? bspline(ctrl) : null;
      }).filter(Boolean);
      out.push({ z, plates });
    }
    return out;
  }

  /* ================= drawing helpers ================= */
  const css = (el, k) => getComputedStyle(el).getPropertyValue(k).trim();
  const path = (pts, X, Y) => pts.map((p, i) => `${i ? "L" : "M"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join("") + "Z";
  const fit = (box, W, H, pad) => {
    const [x0, x1, y0, y1] = box, s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const ox = (W - s * (x1 - x0)) / 2, oy = (H - s * (y1 - y0)) / 2;
    return [x => ox + (x - x0) * s, y => H - oy - (y - y0) * s, s];       // plan: y up
  };
  const loopsBox = (loops, m) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    loops.flat().forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    return [x0 - m, x1 + m, y0 - m, y1 + m];
  };

  /* ================= part: slice — one section in four steps ================= */
  function slice(el) {
    const P = { ...DEFAULTS, q: DEFAULTS.q.slice(), acc: 0.35 }, z = 25;
    const S = section(P, z);
    const lo = section({ ...P, t: P.t * 2 }, z).blob, hi = section({ ...P, t: P.t / 2 }, z).blob;
    const box = loopsBox([...S.union, ...hi], 3);
    const W = 340, H = 200, pad = 8;
    const [X, Y] = fit(box, W, H, pad);
    const d = loops => loops.map(l => path(l, X, Y)).join("");
    const dots = POINTS.map((p, i) => {
      const near = Math.abs(p[2] - z) < 9;
      return `<circle class="${near ? "pt" : "pt far"}" cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${(1.6 + P.q[i] / 40).toFixed(1)}"/><text x="${(X(p[0]) + 6).toFixed(1)}" y="${(Y(p[1]) - 5).toFixed(1)}">${i}</text>`;
    }).join("");
    const a = POINTS[TUBE[0]], b = POINTS[TUBE[1]];
    const axis = `<line class="axis dash" x1="${X(a[0]).toFixed(1)}" y1="${Y(a[1]).toFixed(1)}" x2="${X(b[0]).toFixed(1)}" y2="${Y(b[1]).toFixed(1)}"/>`;
    const panels = [
      ["1 · Field at the threshold", `<path class="faint" d="${d(hi) + d(lo)}"/><path class="ln" d="${d(S.blob)}"/>${dots}`],
      ["2 · Tube from point 0 to 4", `<path class="faint" d="${d(S.blob)}"/>${axis}<path class="ln" d="${d(S.tube)}"/>`],
      ["3 · Region union", `<path class="fill ln" d="${d(S.union)}"/>`],
      ["4 · Smoothed 43×, rebuilt", `<path class="fill ln" d="${d(S.done.map(o => o.curve))}"/>${S.done.map(o => o.ctrl.map(c => `<circle class="cp" cx="${X(c[0]).toFixed(1)}" cy="${Y(c[1]).toFixed(1)}" r="1.4"/>`).join("")).join("")}`],
    ];
    el.innerHTML = `<div class="mb-steps">${panels.map(([t, g]) => `<figure><svg class="lat-svg mb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t}">${g}</svg><figcaption>${t}</figcaption></figure>`).join("")}</div>`;
  }

  /* ================= part: elevation — the plates from the front ================= */
  function elevation(el) {
    const P = { ...DEFAULTS, q: DEFAULTS.q.slice(), acc: 0.5 };
    const st = stack(P);
    const bars = [];
    st.forEach(({ z, plates }) => plates.forEach(c => {
      let a = Infinity, b = -Infinity; c.forEach(([x]) => { a = Math.min(a, x); b = Math.max(b, x); });
      bars.push([a, b, z]);
    }));
    let x0 = Math.min(...bars.map(b => b[0])) - 3, x1 = Math.max(...bars.map(b => b[1])) + 3;
    const zs = bars.map(b => b[2]), z0 = Math.min(...zs) - 3, z1 = Math.max(...zs) + P.thick + 3;
    const W = 700, s = (W - 60) / (x1 - x0), H = Math.round((z1 - z0) * s) + 20;
    const X = x => 40 + (x - x0) * s, Z = z => H - 14 - (z - z0) * s;
    const g = bars.map(([a, b, z]) => `<rect class="plate" x="${X(a).toFixed(1)}" y="${Z(z + P.thick).toFixed(1)}" width="${((b - a) * s).toFixed(1)}" height="${(P.thick * s).toFixed(1)}"/>`).join("");
    const pa = POINTS[TUBE[0]], pb = POINTS[TUBE[1]];
    const pts = POINTS.map((p, i) => `<circle class="pt" cx="${X(p[0]).toFixed(1)}" cy="${Z(p[2]).toFixed(1)}" r="${(1.6 + P.q[i] / 40).toFixed(1)}"/><text x="${(X(p[0]) + 6).toFixed(1)}" y="${(Z(p[2]) - 5).toFixed(1)}">${i}</text>`).join("");
    const zl = [Math.min(...zs), Math.max(...zs)];
    const ticks = zl.map(z => `<text x="0" y="${(Z(z + P.thick / 2) + 3.5).toFixed(1)}">z ${z}</text>`).join("");
    el.innerHTML = `<svg class="lat-svg mb-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="The plates seen from the front">
      ${g}<line class="axis dash" x1="${X(pa[0]).toFixed(1)}" y1="${Z(pa[2]).toFixed(1)}" x2="${X(pb[0]).toFixed(1)}" y2="${Z(pb[2]).toFixed(1)}"/>${pts}${ticks}</svg>`;
  }

  /* ================= part: play — the stack, the definition's inputs as sliders ================= */
  function play(el) {
    const P = { ...DEFAULTS, q: DEFAULTS.q.slice(), acc: 0.7 };
    const V = { yaw: -0.62, pitch: 0.62, zoom: 1, mode: "plates", cut: null };
    const row = (k, label, min, max, step, val) => `<label class="lat-row"><span>${label}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"><output data-o="${k}"></output><em></em></label>`;
    el.innerHTML = `
      <div class="lat-main">
        <div class="lat-bar">
          <span class="lat-seg" role="group" aria-label="What to show">${[["plates", "Plates"], ["outlines", "Outlines"]].map(([m, t], i) => `${i ? "<i>/</i>" : ""}<button data-mode="${m}">${t}</button>`).join("")}</span>
          <span><button data-act="out" aria-label="Zoom out">−</button><button data-act="in" aria-label="Zoom in">+</button><button data-act="reset">Reset</button></span>
        </div>
        <div class="lat-stage"><canvas class="lat-2d" aria-label="The stack of plates, 3D view"></canvas></div>
        <div class="lat-order"><button data-act="build">▶ Build up</button><input type="range" data-k="cut" min="0" max="${P.count - 1}" step="1" value="${P.count - 1}" aria-label="Plates shown"><output data-o="cut"></output></div>
        <div class="lat-read"></div>
      </div>
      <div class="lat-panel">
        <small>Charges · the Gene Pool</small>
        ${P.q.map((q, i) => row("q" + i, "charge " + i, 0, 100, 0.01, q)).join("")}
        <small>Field</small>
        ${row("t", "threshold", 0.2, 2, 0.01, P.t)}
        ${row("r", "tube 0 → 4", 0, 10, 0.1, P.r)}
        <small>Sections</small>
        ${row("count", "planes", 1, 100, 1, P.count)}
        ${row("thick", "plate", 0.05, 1, 0.05, P.thick)}
        ${row("times", "smooth ×", 0, 100, 1, P.times)}
        ${row("ctrl", "rebuild", 6, 100, 1, P.ctrl)}
      </div>`;
    const $ = s => el.querySelector(s), cv = $("canvas"), cx = cv.getContext("2d");
    let ST = [], dirty = true, timer = 0;

    const show = () => {
      const get = k => k[0] === "q" && k.length === 2 ? P.q[+k[1]] : k === "cut" ? (V.cut ?? P.count - 1) : P[k];
      el.querySelectorAll("output[data-o]").forEach(o => {
        const k = o.dataset.o, v = get(k);
        o.textContent = k === "cut" ? `z ${v * P.step}` : Number.isInteger(v) ? v : (+v).toFixed(k === "t" ? 2 : k[0] === "q" ? 1 : 2);
      });
      el.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === V.mode));
      const cut = $("[data-k=cut]"); cut.max = P.count - 1; if (V.cut == null || V.cut > P.count - 1) cut.value = P.count - 1;
    };
    const compute = () => {
      ST = stack(P);
      const shown = ST.slice(0, (V.cut ?? P.count - 1) + 1), n = shown.filter(s => s.plates.length).length, loops = shown.reduce((a, s) => a + s.plates.length, 0);
      const lit = ST.filter(s => s.plates.length).map(s => s.z);
      $(".lat-read").innerHTML = `<span><b>${n}</b> plate${n === 1 ? "" : "s"}</span><span><b>${loops}</b> outline${loops === 1 ? "" : "s"}</span>` +
        (lit.length ? `<span>z ${lit[0]}–${lit[lit.length - 1]}</span>` : "") + `<span>gap ${Math.max(0, P.step - P.thick).toFixed(2)}</span>`;
      dirty = false;
    };
    const resize = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      cx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    };
    function draw() {
      if (dirty) compute();
      const W = cv.clientWidth, H = cv.clientHeight;
      if (!W) return;
      const ink = css(el, "--ink") || "#111", paper = css(el, "--paper") || "#fff", soft = css(el, "--soft") || "#888";
      const edge = css(el, "--f1") || ink, rule = css(el, "--rule") || "#ddd";
      cx.clearRect(0, 0, W, H);
      const cyw = Math.cos(V.yaw), syw = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
      const zc = (P.count - 1) * P.step / 2, s = Math.min(W, H) / 88 * V.zoom;
      const pr = (x, y, z) => {
        const dx = x - 38, dy = y - 122, dz = z - zc;
        const xr = dx * cyw - dy * syw, yr = dx * syw + dy * cyw;
        return [W / 2 + s * xr, H / 2 - s * (dz * cp + yr * sp)];
      };
      const trace = (c, z) => { cx.beginPath(); c.forEach(([x, y], i) => { const [u, v] = pr(x, y, z); i ? cx.lineTo(u, v) : cx.moveTo(u, v); }); cx.closePath(); };
      const last = V.cut ?? P.count - 1;
      const shown = ST.slice(0, last + 1);
      if (V.mode === "plates") {
        shown.forEach(({ z, plates }, k) => plates.forEach(c => {
          const top = k === last;
          trace(c, z); cx.fillStyle = edge; cx.fill();
          trace(c, z + P.thick); cx.fillStyle = paper; cx.fill();
          cx.strokeStyle = ink; cx.lineWidth = top ? 1.5 : 0.6; cx.stroke();
        }));
      } else {
        shown.forEach(({ z, plates }, k) => plates.forEach(c => {
          trace(c, z); cx.strokeStyle = k === last ? ink : soft; cx.lineWidth = k === last ? 1.5 : 0.7; cx.stroke();
        }));
        const a = pr(...POINTS[TUBE[0]]), b = pr(...POINTS[TUBE[1]]);
        cx.setLineDash([5, 4]); cx.strokeStyle = rule; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.stroke(); cx.setLineDash([]);
        POINTS.forEach((p, i) => {
          const [u, v] = pr(...p);
          cx.fillStyle = ink; cx.beginPath(); cx.arc(u, v, 2 + P.q[i] / 30, 0, 7); cx.fill();
          cx.font = "11px " + (css(el, "--f") || "sans-serif"); cx.fillText(String(i), u + 7, v - 6);
        });
      }
    }
    const later = () => { dirty = true; clearTimeout(timer); timer = setTimeout(() => requestAnimationFrame(draw), 30); };

    el.addEventListener("input", e => {
      const k = e.target.dataset.k; if (!k) return;
      const v = +e.target.value;
      if (k === "cut") { V.cut = v >= P.count - 1 ? null : v; show(); compute(); draw(); return; }
      if (k[0] === "q" && k.length === 2) P.q[+k[1]] = v; else P[k] = v;
      show(); later();
    });
    let build = 0;
    el.addEventListener("click", e => {
      const m = e.target.closest("[data-mode]"), act = e.target.closest("[data-act]");
      if (m) { V.mode = m.dataset.mode; show(); draw(); }
      if (!act) return;
      const a = act.dataset.act;
      if (a === "in" || a === "out") { V.zoom = Math.max(0.4, Math.min(4, V.zoom * (a === "in" ? 1.25 : 0.8))); draw(); }
      if (a === "reset") {
        Object.assign(P, { ...DEFAULTS, q: DEFAULTS.q.slice(), acc: P.acc }); Object.assign(V, { yaw: -0.62, pitch: 0.62, zoom: 1, cut: null });
        el.querySelectorAll("input[data-k]").forEach(i => { const k = i.dataset.k; i.value = k === "cut" ? P.count - 1 : k[0] === "q" && k.length === 2 ? P.q[+k[1]] : P[k]; });
        dirty = true; show(); draw();
      }
      if (a === "build") {
        cancelAnimationFrame(build);
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now(), dur = reduce ? 0 : 3200;
        const tick = now => {
          const k = Math.min(P.count - 1, Math.floor((now - t0) / Math.max(1, dur) * P.count));
          V.cut = k >= P.count - 1 ? null : k; $("[data-k=cut]").value = k; show(); compute(); draw();
          if (k < P.count - 1) build = requestAnimationFrame(tick);
        };
        build = requestAnimationFrame(tick);
      }
    });
    /* orbit: drag; zoom: Ctrl + scroll or pinch */
    let drag = null;
    cv.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY, V.yaw, V.pitch]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => {
      if (!drag) return;
      V.yaw = drag[2] + (e.clientX - drag[0]) * 0.008;
      V.pitch = Math.max(0.05, Math.min(Math.PI / 2, drag[3] + (e.clientY - drag[1]) * 0.006));
      draw();
    });
    const lift = () => { drag = null; };
    cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift);
    cv.addEventListener("wheel", e => {
      if (!e.ctrlKey && !e.metaKey) return;              // a plain scroll keeps scrolling the page
      e.preventDefault();
      V.zoom = Math.max(0.4, Math.min(4, V.zoom * Math.exp(-e.deltaY * 0.002))); draw();
    }, { passive: false });
    new ResizeObserver(resize).observe(cv);
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    show(); resize();
  }

  window.LIVE = window.LIVE || {};
  window.LIVE.metaball = { slice, elevation, play, section, stack, DEFAULTS, POINTS };
})();
