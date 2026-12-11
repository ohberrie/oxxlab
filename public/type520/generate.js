/* TYPE 520 — from rules to builds. The same steps as the study (type520/_study/rules.html), without its page.

   A rule is { id, want }: want true = must, false = never. Ids: q0=1 (a quarter), b3 x1 d4 s17 (a piece in place), nb= nx= nd= ns=
   (how many), ns>=2 nd<=1 (a range), so:E=1 (slits open to a side), adv= parts= holes= bays= c0=… (what the drawn shape reads as).

   GEN520.start(rules) lists every build the rules about pieces allow, plainest first (no slit, then one, then two), and
   job.more(n) draws and checks the next n of them. A build is left out when it
     fault   has two slits overlapping, or a slit lying along an edge of the ink (checks.js): never, whatever the rules say
     near    has two cuts closer than a slit is wide
     rule    goes against a rule that needs the drawn shape
     loose   is not one piece of ink (unless a rule asks for more pieces)
     idle    has a cut that takes nothing away
     thin    leaves ink thinner than a slit where the frame had none
     same    draws the same shape as one already kept */
(() => {
  const P = TYPE520.DEFAULTS, Q = QUARTERS520, X = PIECES520, opt = {}, S = Q.slits(opt), QW = ["empty", "round", "square"], NN = X.N * X.N;
  const SIDE = { N: "to the top", E: "to the right", S: "to the bottom", W: "to the left" };
  const OPEN = k => k < 12 ? "NESW"[k / 3 | 0] : k < 16 ? ["NW", "NE", "ES", "SW"][k - 12] : k < 24 ? "NWNEESWS"[k - 16] : "NNEESSWW"[k - 24];
  const openTo = (s, side) => s.s.filter(k => OPEN(k).includes(side)).length;
  const where = o => ((o.y < 0.4 ? "upper" : o.y > 0.6 ? "lower" : "") + (o.x < 0.4 ? " left" : o.x > 0.6 ? " right" : "")).trim() || "middle";
  let memo = new Map();
  function facts(s) {
    const k = Q.key(s); if (memo.has(k)) return memo.get(k); if (memo.size > 4000) memo = new Map();
    const f = Q.features(s, opt), list = [], add = (g, id, text) => { if (!list.some(x => x.id === id)) list.push({ g, id, text }); };
    s.q.forEach((v, i) => add(0, `q${i}=${v}`, `${Q.QN[i]} quarter: ${QW[v]}`));
    add(0, `nb=${s.b.length}`, `bars: ${s.b.length}`); s.b.forEach(i => add(0, `b${i}`, Q.BARS[i].name));
    add(0, `nx=${s.x.length}`, `bars on the centre lines: ${s.x.length}`); s.x.forEach(i => add(0, `x${i}`, Q.AXIS[i].name));
    add(0, `nd=${s.d.length}`, `dots: ${s.d.length}`); s.d.forEach(i => add(0, `d${i}`, Q.DOTS[i].name));
    add(0, `ns=${s.s.length}`, `slits: ${s.s.length}`); s.s.forEach(i => add(0, `s${i}`, S[i].name));
    Object.keys(SIDE).forEach(k => add(0, `so:${k}=${openTo(s, k)}`, `slits open ${SIDE[k]}: ${openTo(s, k)}`));
    add(1, `adv=${f.adv}`, f.adv <= 0.5 ? "half a square wide" : "a whole square wide");
    add(1, `parts=${f.islands}`, `pieces of ink: ${f.islands}`);
    f.corners.forEach((v, i) => add(1, `c${i}=${X.cornerWord(v)}`, `${Q.QN[i]} corner reads ${X.cornerWord(v)}`));
    add(1, `holes=${f.holes.length}`, `shut counters: ${f.holes.length}`); f.holes.forEach(h => add(1, `hole:${where(h)}`, `a shut counter, ${where(h)}`));
    const bays = f.bays.filter(b => b.wt > 0.4); add(1, `bays=${bays.length}`, `openings: ${bays.length}`);
    bays.forEach(b => { const to = X.side(b.dx, b.dy); add(1, `open:${to}:${where(b)}`, `open to ${to}, ${where(b)}`); });
    memo.set(k, list); return list;
  }
  const COUNT = { nb: ["b", "bars"], nx: ["x", "bars on the centre lines"], nd: ["d", "dots"], ns: ["s", "slits"], ...Object.fromEntries(Object.entries(SIDE).map(([k, w]) => ["so:" + k, [null, `slits open ${w}`]])) };
  const countOf = (p, s) => p.startsWith("so:") ? openTo(s, p[3]) : s[COUNT[p][0]].length;
  const range = id => { const m = id.match(/^(n[bxds]|so:[NESW])(>=|<=)(\d+)$/); return m ? { p: m[1], least: m[2] === ">=", n: +m[3] } : null; };
  const holds = (rule, s) => { if (!rule.id || rule.id.startsWith("own:")) return null; const r = range(rule.id); if (r) { const n = countOf(r.p, s); return (r.least ? n >= r.n : n <= r.n) === rule.want; } return facts(s).some(f => f.id === rule.id) === rule.want; };

  const fault = c => { if (!c.s.length) return ""; const g = Q.glyph(c, opt); return CHECK520.why(CHECK520.faults(g.body, g.cut.slice(c.d.length), P.w)); };
  /* spacing, on a finer drawing, 96 by 96 */
  const M = 96, MM = M * M, HW = P.w / 2, WIDE = P.w * M, REACH = (P.w * M - 1.5) * 3;
  const inside = sh => sh.k === "r" ? (x, y) => x >= sh.x0 && x <= sh.x1 && y >= sh.y0 && y <= sh.y1
    : sh.k === "d" ? (x, y) => Math.hypot(x - sh.cx, y - sh.cy) <= sh.r
    : sh.k === "s" ? (() => { const r = sh.deg * Math.PI / 180, ux = Math.cos(r), uy = Math.sin(r); return (x, y) => { const dx = x - sh.x, dy = y - sh.y; return dx * ux + dy * uy >= 0 && Math.abs(-dx * uy + dy * ux) <= HW; }; })()
    : (x, y) => { let c = false; const p = sh.pts; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
  const fine = new Map(), fineOf = sh => { let m = fine.get(sh); if (!m) { m = new Uint8Array(MM); const f = inside(sh); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) m[j * M + i] = f((i + 0.5) / M, (j + 0.5) / M) ? 1 : 0; fine.set(sh, m); } return m; };
  function far(src, edge) {
    const d = new Int16Array(MM);
    for (let i = 0; i < MM; i++) { const x = i % M, y = (i - x) / M; d[i] = src[i] ? 0 : edge && (x === 0 || y === 0 || x === M - 1 || y === M - 1) ? 3 : 30000; }
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const i = y * M + x; let v = d[i]; if (x > 0) v = Math.min(v, d[i - 1] + 3); if (y > 0) { v = Math.min(v, d[i - M] + 3); if (x > 0) v = Math.min(v, d[i - M - 1] + 4); if (x < M - 1) v = Math.min(v, d[i - M + 1] + 4); } d[i] = v; }
    for (let y = M - 1; y >= 0; y--) for (let x = M - 1; x >= 0; x--) { const i = y * M + x; let v = d[i]; if (x < M - 1) v = Math.min(v, d[i + 1] + 3); if (y < M - 1) { v = Math.min(v, d[i + M] + 3); if (x < M - 1) v = Math.min(v, d[i + M + 1] + 4); if (x > 0) v = Math.min(v, d[i + M - 1] + 4); } d[i] = v; }
    return d;
  }
  const labF = new Uint8Array(MM), stackF = new Int32Array(MM);
  function clump(on, least) { labF.fill(0);
    for (let s0 = 0; s0 < MM; s0++) if (on[s0] && !labF[s0]) { let sp = 0, size = 0; labF[s0] = 1; stackF[sp++] = s0;
      while (sp) { const i = stackF[--sp], x = i % M; size++; for (const k of [x > 0 ? i - 1 : -1, x < M - 1 ? i + 1 : -1, i - M, i + M]) if (k >= 0 && k < MM && on[k] && !labF[k]) { labF[k] = 1; stackF[sp++] = k; } }
      if (size >= least) return true; }
    return false; }
  function thinOf(ink) { const r = (WIDE - 1.5) / 2 * 3, out = new Uint8Array(MM), bg = new Uint8Array(MM); for (let i = 0; i < MM; i++) bg[i] = ink[i] ? 0 : 1;
    const d = far(bg, true), core = new Uint8Array(MM); for (let i = 0; i < MM; i++) core[i] = d[i] > r ? 1 : 0; const back = far(core, false); for (let i = 0; i < MM; i++) out[i] = ink[i] && back[i] > r + 3 ? 1 : 0; return out; }
  let frames = new Map();
  const frameOf = c => { const k = c.q.join("") + "|" + c.b.join(",") + "|" + c.x.join(","); let fr = frames.get(k);
    if (!fr) { if (frames.size > 90) frames = new Map(); const F = new Uint8Array(MM); Q.glyph({ ...c, d: [], s: [] }, opt).body.forEach(sh => { const m = fineOf(sh); for (let i = 0; i < MM; i++) F[i] |= m[i]; }); frames.set(k, fr = { F, thin: null, cut: new Map() }); }
    return fr; };
  function tight(c, near = true, thin = true) {
    const fr = frameOf(c), shapes = [...c.d.map(k => Q.DOTS[k].shape), ...c.s.map(k => S[k].shape)]; if (!shapes.length) return "";
    const cutOf = sh => { let o = fr.cut.get(sh); if (!o) { const m = fineOf(sh), e = new Uint8Array(MM); for (let i = 0; i < MM; i++) e[i] = m[i] & fr.F[i]; fr.cut.set(sh, o = { e, nearby: null, pair: new Map() }); } return o; };
    if (near) for (let a = 0; a < shapes.length; a++) for (let b = a + 1; b < shapes.length; b++) { const A = cutOf(shapes[a]), B = cutOf(shapes[b]); let v = A.pair.get(shapes[b]);
      if (shapes[a].k === "d" && shapes[b].k === "d") v = Math.hypot(shapes[a].cx - shapes[b].cx, shapes[a].cy - shapes[b].cy) - shapes[a].r - shapes[b].r < HW - 1e-6;
      if (v === undefined) { if (!A.nearby) { const d = far(A.e, false); A.nearby = new Uint8Array(MM); for (let i = 0; i < MM; i++) A.nearby[i] = d[i] < REACH ? 1 : 0; } v = false; for (let i = 0; i < MM; i++) if (A.nearby[i] && B.e[i]) { v = true; break; } A.pair.set(shapes[b], v); }
      if (v) return "near"; }
    if (thin) { if (!fr.thin) fr.thin = thinOf(fr.F); const ink = fr.F.slice(); for (const sh of shapes) { const m = fineOf(sh); for (let i = 0; i < MM; i++) if (m[i]) ink[i] = 0; }
      const t = thinOf(ink); for (let i = 0; i < MM; i++) t[i] = t[i] && !fr.thin[i] ? 1 : 0; if (clump(t, WIDE * WIDE / 2)) return "thin"; }
    return "";
  }
  const choose = (list, n) => { const out = []; (function go(from, set) { if (set.length === n) return out.push(set); for (let i = from; i < list.length; i++) go(i + 1, [...set, list[i]]); })(0, []); return out; };
  const inkId = f => { let id = f.adv + ":"; for (let i = 0; i < NN; i += 16) { let v = 0; for (let j = 0; j < 16; j++) v = v << 1 | f.ink[i + j]; id += String.fromCharCode(v); } return id; };
  const differs = (a, b) => { for (let i = 0; i < NN; i++) if (a[i] !== b[i]) return true; return false; };
  function space(rs) {
    const must = rs.filter(r => r.want).map(r => r.id), never = rs.filter(r => !r.want).map(r => r.id), count = p => { const m = must.find(id => id.startsWith(p + "=")); return m ? +m.split("=")[1] : null; };
    const dim = (letter, n, size, free) => { const all = Array.from({ length: size }, (_, k) => k), req = all.filter(k => must.includes(letter + k)), rest = all.filter(k => !req.includes(k) && !never.includes(letter + k)), fixed = count(n);
      let lo = req.length, hi = null; rs.forEach(r => { const g = range(r.id); if (!g || g.p !== n) return; const least = g.least === r.want, v = r.want ? g.n : g.least ? g.n - 1 : g.n + 1; if (least) lo = Math.max(lo, v); else hi = hi === null ? v : Math.min(hi, v); });
      if (hi === null) hi = Math.max(lo, req.length + free[free.length - 1], n === "ns" ? rs.reduce((t, r) => { const m = r.want && r.id.match(/^so:[NESW](>?=)(\d+)$/); return m ? t + +m[2] : t; }, 0) : 0); const sizes = []; for (let z = lo; z <= Math.min(hi, rest.length + req.length); z++) sizes.push(z);
      return (fixed !== null ? [fixed] : sizes).filter(z => z >= req.length).map(z => [z, choose(rest, z - req.length).map(set => [...req, ...set].sort((a, b) => a - b))]); };
    const q = [0, 1, 2, 3].map(i => [1, 2, 0].filter(v => { const m = must.find(id => id.startsWith(`q${i}=`)); return (!m || m === `q${i}=${v}`) && !never.includes(`q${i}=${v}`); }));
    const flat = d => d.flatMap(([, sets]) => sets);
    return { head: [...q, flat(dim("b", "nb", 8, [0, 1])), flat(dim("x", "nx", 4, [0, 1])), flat(dim("d", "nd", 9, [0, 1]))], slits: dim("s", "ns", S.length, [0, 1, 2]) };
  }
  function start(rules) {
    const rs = rules.filter(r => r.id && !r.id.startsWith("own:")), sp = space(rs), headN = sp.head.reduce((n, d) => n * d.length, 1), parts = rs.some(r => r.id.startsWith("parts="));
    const levels = sp.slits.map(([, sets]) => ({ sets, total: headN * sets.length, i: 0 })), seen = new Set(), found = [];
    const info = { total: levels.reduce((n, l) => n + l.total, 0), i: 0, out: { fault: 0, near: 0, rule: 0, loose: 0, idle: 0, thin: 0, same: 0 }, found, done: false };
    info.done = info.total === 0;
    function more(n = 200) {
      const fresh = [], o = info.out; let left = n;
      while (left > 0) { const lv = levels.find(l => l.i < l.total); if (!lv) { info.done = true; break; }
        const dims = [...sp.head, lv.sets];
        for (; lv.i < lv.total && left > 0; lv.i++, info.i++, left--) {
          let k = lv.i; const p = dims.map(d => { const v = d[k % d.length]; k = Math.floor(k / d.length); return v; }), c = { q: p.slice(0, 4), b: p[4], x: p[5], d: p[6], s: p[7] };
          if (!c.q.some(Boolean) && !c.b.length && !c.x.length) { o.loose++; continue; }
          if (fault(c)) { o.fault++; continue; }
          if (tight(c, true, false)) { o.near++; continue; }
          const f = Q.features(c, opt);
          if (!rs.every(r => holds(r, c))) { o.rule++; continue; }
          if (f.islands !== 1 && !parts) { o.loose++; continue; }
          if (["d", "s"].some(t => c[t].some(v => !differs(f.ink, Q.features({ ...c, [t]: c[t].filter(z => z !== v) }, opt).ink)))) { o.idle++; continue; }
          if (tight(c, false, true)) { o.thin++; continue; }
          const id = inkId(f); if (seen.has(id)) { o.same++; continue; } seen.add(id); found.push(c); fresh.push(c);
        } }
      if (!levels.some(l => l.i < l.total)) info.done = true;
      return fresh;
    }
    return { info, more };
  }
  window.GEN520 = { facts, holds, fault, tight, start, OPEN };
})();
