/* OXX core v1.1 — the web engine.
   A line-for-line port of oxx_core.py (Rhino / Grasshopper) without Rhino: points are [x, y, z], curves are polylines.
     Library : primitive / axis system / path / distribution / orientation / variation function / omission + fold / transform
     Grammar : neighbors() — refine, vary a rule, add, substitute, reconfigure, remove
     Field   : fieldLayout() — the alternatives laid out in a ring around the current form
   G_i = T_i( D_i( P_i ) ).  Units: U = 1 metre in model units (the Rhino file is in millimetres, U = 1000). */
export const U = 1000;
export const PRIMS = ['rect_frame', 'triangle', 'circle', 'line', 'polygon'];
export const AXIS_TYPES = ['single', 'multi', 'radial'];
export const AXIS_PLANES = ['plan', 'elevation'];
export const PATHS = ['straight_arc', 'wave', 'zigzag', 'spiral'];
export const SPACINGS = ['uniform', 'power', 'sine', 'alternating', 'jitter'];
export const DRIVES = ['length_count', 'pitch_count', 'length_pitch'];
export const ORIENTS = ['parallel', 'path_aligned', 'facing_target', 'radial_to_target'];
export const FUNCS = ['none', 'constant', 'linear', 'power', 'sine', 'alternating', 'random'];
export const PROPS = ['rotation', 'scale', 'offset', 'fold', 'gap_position', 'gap_length'];
export const DEFAULT_BASE = { rotation: 0, scale: 1, offset: 0, fold: 0, gap_position: 0, gap_length: 0 };
export const ROT_AXES = ['normal', 'horizontal', 'vertical'];
export const OFF_DIRS = ['local_x', 'local_y', 'normal'];
export const FAMILIES = ['rotation', 'scale', 'offset', 'fold', 'omission'];
export const FAMILY_PROPS = { rotation: ['rotation'], scale: ['scale'], offset: ['offset'], fold: ['fold'], omission: ['gap_length', 'gap_position'] };
export const CATEGORIES = ['Refinement', 'Rule variation', 'Composition', 'Substitution', 'Reconfiguration', 'Reduction'];
const CORE_KEYS = ['primitive', 'axis', 'path', 'distribution', 'orientation', 'omission', 'modifiers', 'assemble', 'global'];
export const MIN_SCALE = 0.05;
const AMP_STEP = { rotation: 15, scale: 0.25, offset: 0.5, fold: 15, gap_length: 0.125 };
const COUNT_LADDER = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48];
const ONE_SIDED = ['linear', 'power'], TWO_SIDED = ['sine', 'alternating', 'random'];

// ---------------------------------------------------------------- utils
const clone = o => JSON.parse(JSON.stringify(o));
const f_ = (v, d = 0) => { const x = Number(v); return v === null || v === undefined || v === '' || Number.isNaN(x) ? d : x; };
const pyRound = x => { const r = Math.round(x); return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r; };   // Python rounds halves to even
const int = x => Math.trunc(x);
const at = (lst, i, d) => (!lst || !lst.length) ? d : Number(i < lst.length ? lst[i] : lst[lst.length - 1]);
export const num = x => String(parseFloat((Math.round(Number(x) * 1000) / 1000).toPrecision(6)));
export function rng(seed) {            // mulberry32, the same sequence as _Rng in oxx_core.py
  let s = int(seed) >>> 0;
  const random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
    t = (t ^ ((t + Math.imul(t ^ (t >>> 7), t | 61)) >>> 0)) >>> 0; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { random, uniform: (a, b) => a + (b - a) * random() };
}
// vectors, planes, transforms
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const l = len(a); return l < 1e-300 ? [a[0], a[1], a[2]] : [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dist = (a, b) => len(sub(a, b));
const plane = (o, x, y) => { x = unit(x); const z = unit(cross(x, y)); return { o: [...o], x, y: unit(cross(z, x)), z }; };
const WORLD = plane([0, 0, 0], [1, 0, 0], [0, 1, 0]);
const mul = (a, b) => { const m = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[i * 4 + k] * b[k * 4 + j]; m.push(s); } return m; };
const toPlane = b => [b.x[0], b.y[0], b.z[0], b.o[0], b.x[1], b.y[1], b.z[1], b.o[1], b.x[2], b.y[2], b.z[2], b.o[2], 0, 0, 0, 1];
const translation = v => [1, 0, 0, v[0], 0, 1, 0, v[1], 0, 0, 1, v[2], 0, 0, 0, 1];
const scaling = k => [k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1];
const rotation = (a, [x, y, z]) => { const C = Math.cos(a), S = Math.sin(a), t = 1 - C;
  return [t * x * x + C, t * x * y - S * z, t * x * z + S * y, 0, t * x * y + S * z, t * y * y + C, t * y * z - S * x, 0, t * x * z - S * y, t * y * z + S * x, t * z * z + C, 0, 0, 0, 0, 1]; };
export const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
// polyline curves, parameterised by length
const cumOf = pts => { const c = [0]; for (let j = 1; j < pts.length; j++) c.push(c[j - 1] + dist(pts[j], pts[j - 1])); return c; };
const curve = pts => ({ p: pts, c: cumOf(pts) });
const clen = c => c.c[c.c.length - 1];
function pointAt(c, t) {
  const cu = c.c; let lo = 1, hi = cu.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (cu[m] < t - 1e-12) lo = m + 1; else hi = m; }
  const j = lo, seg = cu[j] - cu[j - 1], f = seg < 1e-15 ? 0 : (t - cu[j - 1]) / seg, a = c.p[j - 1], b = c.p[j];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
const tangentAt = (c, t) => { const L = clen(c), h = L * 1e-3; return unit(sub(pointAt(c, Math.min(L, t + h)), pointAt(c, Math.max(0, t - h)))); };
const xformed = (c, m) => curve(c.p.map(p => apply(m, p)));
const isClosed = pts => pts.length > 2 && dist(pts[0], pts[pts.length - 1]) < 1e-9;
function bbox(lists) { const b = { min: [1e300, 1e300, 1e300], max: [-1e300, -1e300, -1e300] };
  for (const pts of lists) for (const p of pts) for (let k = 0; k < 3; k++) { if (p[k] < b.min[k]) b.min[k] = p[k]; if (p[k] > b.max[k]) b.max[k] = p[k]; }
  b.valid = b.min[0] <= b.max[0]; b.center = [0, 1, 2].map(k => (b.min[k] + b.max[k]) / 2); return b; }

// ---------------------------------------------------------------- state
export const defaultMod = p => ({ function: 'none', base: DEFAULT_BASE[p], amplitude: 0, period: 1, exponent: 2, seed: 3 + 7 * PROPS.indexOf(p) });
export function defaultState() {
  return {
    primitive: { type: 'circle', width: 4 * U, height: 4 * U, sides: 6 },
    axis: { type: 'single', count: 2, angle: 90, plane: 'plan', shared_origin: true, spread: 0, origin: [-40 * U, 0, 6 * U] },
    path: { type: 'straight_arc', length: 20 * U, curvature: 0, amp: 2 * U, freq: 1, turns: 1.5 },
    distribution: { count: 12, pitch: 20 * U / 11, drive: 'length_count', spacing: 'uniform', spacing_amp: 0.5, seed: 1 },
    orientation: { mode: 'path_aligned', blend: 1, target: [6 * U, 6 * U, 0] },
    omission: { gaps: 1 },
    modifiers: Object.fromEntries(PROPS.map(p => [p, defaultMod(p)])),
    assemble: { rot_axis: 'normal', offset_dir: 'local_y', thickness: 0.15 * U },
    global: { intensity: 1 },
  };
}
export const isActive = (st, p) => { const m = st.modifiers[p]; return (m.function || 'none') !== 'none' || Math.abs(f_(m.base) - DEFAULT_BASE[p]) > 1e-9; };
export const famActive = (st, f) => isActive(st, f === 'omission' ? 'gap_length' : f);
export const families = st => FAMILIES.filter(f => famActive(st, f));
export function canonical(st) {
  const d = clone(Object.fromEntries(CORE_KEYS.map(k => [k, st[k]])));
  const ax = d.axis;
  if (ax.type === 'single') for (const k of ['count', 'angle', 'shared_origin', 'spread']) delete ax[k];
  else if (ax.type === 'radial') delete ax.angle;
  if (ax.shared_origin === undefined || ax.shared_origin) delete ax.spread;
  const pa = d.path, drop = { straight_arc: ['amp', 'freq', 'turns'], wave: ['curvature', 'turns'], zigzag: ['curvature', 'turns'], spiral: ['curvature', 'amp', 'freq'] }[pa.type] || [];
  for (const k of drop) delete pa[k];
  const di = d.distribution;
  if (di.spacing === 'uniform') delete di.spacing_amp;
  if (di.spacing !== 'jitter') delete di.seed;
  for (const k of ['length', 'pitch']) for (const sec of [pa, di]) if (k in sec) sec[k] = Math.round(f_(sec[k]) * 1e6) / 1e6;
  for (const p of Object.keys(d.modifiers)) { const m = d.modifiers[p], fn = m.function || 'none';
    if (fn === 'none') { d.modifiers[p] = { function: 'none', base: m.base }; continue; }
    if (fn !== 'random') delete m.seed;
    if (fn !== 'sine' && fn !== 'alternating') delete m.period;
    if (fn !== 'power') delete m.exponent; }
  if (!isActive(st, 'gap_length')) { d.omission = {}; d.modifiers.gap_position = { function: 'none', base: 0 }; }
  return d;
}
const stable = o => Array.isArray(o) ? '[' + o.map(stable).join(',') + ']' : (o && typeof o === 'object') ? '{' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + stable(o[k])).join(',') + '}' : JSON.stringify(o);
export const signature = st => stable(canonical(st));
export function omissionRuleName(st) {
  if (!isActive(st, 'gap_position')) return 'constant';
  const fn = st.modifiers.gap_position.function; return { linear: 'progressive', alternating: 'alternating', sine: 'sine' }[fn] || fn;
}
export function summary(st) {
  const ax = st.axis, pa = st.path;
  const axd = ax.type === 'single' ? 'single axis' : ax.type === 'multi' ? `multi-axial x${int(ax.count)} (${num(ax.angle)} deg)` : `radial x${int(ax.count)}`;
  const pd = pa.type === 'straight_arc' ? (f_(pa.curvature) < 1e-3 ? 'straight' : 'arc ' + f_(pa.curvature).toFixed(2)) : pa.type;
  const mods = families(st).map(f => f === 'omission' ? `omission(${omissionRuleName(st)}, gaps ${int(st.omission.gaps ?? 1)})` : `${f}(${st.modifiers[f].function})`);
  const [, n, pt] = resolveSpacing(st);
  return `${st.primitive.type} . ${axd} . ${pd} . x${n} @ ${num(pt / U)}m . ${st.orientation.mode} | ${mods.length ? mods.join(', ') : 'no modifier'}`;
}

// ---------------------------------------------------------------- 01 primitive
export function primitivePts(spec) {
  const k = spec.type || 'rect_frame', w = f_(spec.width, 1) || 1, h = f_(spec.height, 1) || 1, n = Math.max(5, int(f_(spec.sides, 6)));
  let P, closed = true;
  if (k === 'rect_frame') P = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  else if (k === 'triangle') P = [[-w / 2, -h / 2], [w / 2, -h / 2], [0, h / 2]];
  else if (k === 'circle') P = Array.from({ length: 96 }, (_, i) => [w / 2 * Math.cos(2 * Math.PI * i / 96), h / 2 * Math.sin(2 * Math.PI * i / 96)]);
  else if (k === 'line') { P = [[0, -h / 2], [0, h / 2]]; closed = false; }
  else P = Array.from({ length: n }, (_, i) => [w / 2 * Math.cos(2 * Math.PI * i / n + Math.PI / 2), h / 2 * Math.sin(2 * Math.PI * i / n + Math.PI / 2)]);
  const pts = P.map(([x, y]) => [x, y, 0]);
  if (closed) pts.push([...pts[0]]);
  return [pts, closed];
}
// ---------------------------------------------------------------- 02 axis system
export function axisFrames(spec) {
  const t = spec.type || 'single'; let n = Math.max(1, int(f_(spec.count, 2)));
  const a = f_(spec.angle, 90), pl = spec.plane || 'plan', shared = spec.shared_origin === undefined ? true : !!spec.shared_origin, spread = f_(spec.spread, 0), O = spec.origin || [0, 0, 0];
  let angs;
  if (t === 'single') angs = [0];
  else if (t === 'multi') { n = Math.max(2, n); angs = Array.from({ length: n }, (_, k) => -a / 2 + a * k / (n - 1)); }
  else { n = Math.max(2, n); angs = Array.from({ length: n }, (_, k) => 360 * k / n); }
  const frames = angs.map((th, k) => { const r = th * Math.PI / 180;
    const d = pl === 'plan' ? [Math.sin(r), Math.cos(r), 0] : [0, Math.cos(r), Math.sin(r)], x = pl === 'plan' ? [Math.cos(r), -Math.sin(r), 0] : [1, 0, 0];
    const off = (shared || angs.length === 1) ? 0 : spread * (k - (angs.length - 1) / 2);
    return plane([f_(O[0]) + off, f_(O[1]), f_(O[2])], x, d); });
  return [frames, shared && angs.length > 1];
}
// ---------------------------------------------------------------- 03 path
function pathRaw(spec) {
  const k = spec.type || 'straight_arc', L = f_(spec.length, 10) || 10, c = Math.max(0, Math.min(1, f_(spec.curvature, 0))), A = f_(spec.amp, 0), fq = f_(spec.freq, 1) || 1, tr = f_(spec.turns, 1) || 1;
  if (k === 'straight_arc') {
    if (c < 1e-3) return curve([[0, 0, 0], [0, L, 0]]);
    const th = c * 2 * Math.PI * 0.995, R = L / th;
    return curve(Array.from({ length: 401 }, (_, i) => [R - R * Math.cos(th * i / 400), R * Math.sin(th * i / 400), 0]));
  }
  if (k === 'wave') return curve(Array.from({ length: 101 }, (_, s) => [A * Math.sin(2 * Math.PI * fq * s / 100), L * s / 100, 0]));
  if (k === 'zigzag') { const m = Math.max(1, pyRound(fq * 2)); return curve(Array.from({ length: m + 1 }, (_, j) => [(j === 0 || j === m) ? 0 : A * (j % 2 ? 1 : -1), L * j / m, 0])); }
  const R0 = L / 4;
  return curve(Array.from({ length: 201 }, (_, s) => { const u = s / 200, r = R0 * (1 - 0.85 * u), a = 2 * Math.PI * tr * u; return [r * Math.cos(a), r * Math.sin(a), 0]; }));
}
export function pathLocal(spec) {
  const L = f_(spec.length, 10) || 10; let c = pathRaw(spec);
  if ((spec.type || 'straight_arc') === 'straight_arc') return c;
  let s2 = { ...spec }, Lf = L;
  for (let i = 0; i < 10; i++) { const a = clen(c); if (a < 1e-9 || Math.abs(a - L) <= L * 1e-4) break; Lf *= L / a; s2.length = Lf; c = pathRaw(s2); }
  const a = clen(c);
  if (Math.abs(a - L) > L * 1e-3 || Lf < L * 0.3) {
    s2 = { ...spec }; c = pathRaw(s2);
    const k = L / Math.max(1e-9, clen(c));
    s2.length = L * k; s2.amp = f_(spec.amp, 0) * k; c = pathRaw(s2);
    const k2 = L / Math.max(1e-9, clen(c));
    if (Math.abs(k2 - 1) > 1e-6) c = xformed(c, scaling(k2));
  }
  return c;
}
export const makePath = (spec, frame) => xformed(pathLocal(spec), toPlane(frame));
// ---------------------------------------------------------------- 04 distribution
export function distribute(paths, spec, shared) {
  const n = Math.max(2, int(f_(spec.count, 12))), k = spec.spacing || 'uniform', a = f_(spec.spacing_amp, 0), sd = int(f_(spec.seed, 0)), out = [];
  paths.forEach((path, ax) => {
    const rnd = rng(sd + ax), den = isClosed(path.p) ? n : n - 1, t = Array.from({ length: n }, (_, i) => i / den);
    let u;
    if (k === 'power') { const e = 1 + 3 * Math.abs(a); u = a >= 0 ? t.map(x => x ** e) : t.map(x => 1 - (1 - x) ** e); }
    else if (k === 'sine') u = t.map(x => x + a * Math.sin(4 * Math.PI * x) / (4 * Math.PI));
    else if (k === 'alternating') u = t.map((x, i) => x + (i % 2 ? a * 0.5 / den : 0));
    else if (k === 'jitter') u = t.map((x, i) => x + ((0 < i && i < n - 1) ? rnd.uniform(-0.5, 0.5) * a / den : 0));
    else u = t.slice();
    for (let i = 0; i < n; i++) { if (shared && ax > 0 && i === 0) continue; out.push([ax, i, t[i], Math.max(0, Math.min(1, u[i])) * clen(path)]); }
  });
  return out;
}
export function resolveSpacing(st) {
  const pa = st.path, di = st.distribution, drive = di.drive || 'length_count';
  let L = Math.max(1e-6, f_(pa.length, 10)), n = Math.max(2, pyRound(f_(di.count, 12)));
  const p = f_(di.pitch, 0);
  if (drive === 'pitch_count' && p > 0) L = p * (n - 1);
  else if (drive === 'length_pitch' && p > 0) { n = Math.max(2, Math.floor(L / p + 1e-6) + 1); L = p * (n - 1); }
  return [L, n, L / (n - 1)];
}
export function applySpacing(st) {
  let [L, n] = resolveSpacing(st); const q = U * 1e-4;
  L = Math.max(q, pyRound(L / q) * q);
  st.path.length = L; st.distribution.count = n; st.distribution.pitch = L / (n - 1); return st;
}
export function setPitch(st, p) {
  if ((st.distribution.drive || 'length_count') === 'length_count') st.path.length = p * (int(st.distribution.count) - 1); else st.distribution.pitch = p;
  return applySpacing(st);
}
export function setCount(st, n) {
  if ((st.distribution.drive || 'length_count') === 'length_pitch') st.path.length = f_(st.distribution.pitch) * (n - 1);
  st.distribution.count = n; return applySpacing(st);
}
// ---------------------------------------------------------------- 05 orientation
function frameFromNormal(o, nrm, up = [0, 0, 1], fallback = [1, 0, 0]) {
  const n = unit(nrm); let x = cross(up, n);
  if (len(x) < 1e-6) x = [...fallback];
  x = unit(x); return plane(o, x, unit(cross(n, x)));
}
export function orient(paths, frames, elems, spec, origin) {
  const mode = spec.mode || 'path_aligned', b = Math.max(0, Math.min(1, f_(spec.blend, 1))), tr = spec.target || [0, 0, 0];
  const T = [origin[0] + f_(tr[0]), origin[1] + f_(tr[1]), origin[2] + f_(tr[2])];
  return elems.map(e => { const ax = e[0], path = paths[ax], o = pointAt(path, e[3]), base = frames[ax].y; let m;
    if (mode === 'parallel') m = [...base];
    else if (mode === 'path_aligned') m = tangentAt(path, e[3]);
    else if (mode === 'facing_target') m = sub(T, o);
    else m = cross([0, 0, 1], [o[0] - T[0], o[1] - T[1], 0]);
    if (len(m) < 1e-9) m = [...base];
    m = unit(m);
    let v = [0, 1, 2].map(k => base[k] * (1 - b) + m[k] * b);
    if (len(v) < 1e-6) v = m;
    return frameFromNormal(o, v, frames[ax].z, frames[ax].x); });
}
// ---------------------------------------------------------------- 08 variation function
export function varfn(m, T, I = null, gain = 1) {
  const k = m.function || 'none', b = f_(m.base, 0), a = f_(m.amplitude, 0), P = f_(m.period, 1) || 1, e = f_(m.exponent, 2) || 2, rnd = rng(int(f_(m.seed, 0)));
  return T.map((x, j) => { const i = pyRound(I ? I[j] : j); let f;
    if (k === 'none') f = 0; else if (k === 'constant') f = 1; else if (k === 'linear') f = x; else if (k === 'power') f = x ** e;
    else if (k === 'sine') f = Math.sin(2 * Math.PI * P * x); else if (k === 'alternating') f = Math.floor(i / Math.max(1, pyRound(P))) % 2 ? 1 : -1; else f = rnd.uniform(-1, 1);
    return b + a * gain * f; });
}
// ---------------------------------------------------------------- 07 omission + fold
const lerpAt = (pts, cum, s) => { for (let j = 1; j < cum.length; j++) if (s <= cum[j] + 1e-9) { const seg = cum[j] - cum[j - 1], f = seg < 1e-12 ? 0 : (s - cum[j - 1]) / seg, a = pts[j - 1], b = pts[j];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; } return [...pts[pts.length - 1]]; };
const subPts = (pts, cum, s0, s1) => { const out = [lerpAt(pts, cum, s0)]; for (let j = 0; j < pts.length; j++) if (s0 + 1e-9 < cum[j] && cum[j] < s1 - 1e-9) out.push([...pts[j]]); out.push(lerpAt(pts, cum, s1)); return out; };
const mod1 = x => ((x % 1) + 1) % 1;
export function omit(pts, closed, gaps, pos, length) {
  length = Math.max(0, Math.min(0.95, length)); const g = Math.max(1, int(gaps));
  if (length <= 1e-4) return [[pts], []];
  const cum = cumOf(pts), L = cum[cum.length - 1];
  if (L < 1e-9) return [[pts], []];
  const gl = length / g, kept = [], rem = [];
  if (closed) { const P2 = pts.concat(pts.slice(1)), c2 = cum.concat(cum.slice(1).map(c => L + c));
    for (let k = 0; k < g; k++) { const s = mod1(pos + k / g); rem.push(subPts(P2, c2, s * L, (s + gl) * L)); kept.push(subPts(P2, c2, (s + gl) * L, (s + 1 / g) * L)); } }
  else { const starts = Array.from({ length: g }, (_, k) => mod1(pos + k / g)).sort((a, b) => a - b); let cur = 0;
    for (const s of starts) { const e = Math.min(1, s + gl);
      if (s > cur + 1e-6) kept.push(subPts(pts, cum, cur * L, s * L));
      if (e > Math.max(s, cur) + 1e-6) rem.push(subPts(pts, cum, Math.max(s, cur) * L, e * L));
      cur = Math.max(cur, e); }
    if (cur < 1 - 1e-6) kept.push(subPts(pts, cum, cur * L, L)); }
  return [kept, rem];
}
export function foldPts(pts, deg) {
  if (Math.abs(deg) < 1e-9) return pts.map(p => [...p]);
  const out = [];
  for (let j = 0; j < pts.length; j++) { const p = pts[j]; out.push([...p]);
    if (j < pts.length - 1) { const q = pts[j + 1]; if ((p[0] < 0 && 0 < q[0]) || (q[0] < 0 && 0 < p[0])) { const s = p[0] / (p[0] - q[0]); out.push([0, p[1] + (q[1] - p[1]) * s, 0]); } } }
  const a = deg * Math.PI / 180; return out.map(p => [p[0] * Math.cos(a), p[1], Math.abs(p[0]) * Math.sin(a)]);
}
function modify(pts, closed, n, gaps, gp, gl, fold) {
  const pieces = [], ghosts = [];
  for (let e = 0; e < n; e++) { const [kept, rem] = omit(pts, closed, gaps, at(gp, e, 0), at(gl, e, 0)), fd = at(fold, e, 0);
    for (const seg of kept) if (seg.length >= 2) pieces.push([e, foldPts(seg, fd)]);
    for (const seg of rem) if (seg.length >= 2) ghosts.push([e, foldPts(seg, fd)]); }
  return [pieces, ghosts];
}
// ---------------------------------------------------------------- 06 transformation
function elementXforms(planes, rot, scale, offset, asm) {
  const ra = Math.max(0, ROT_AXES.indexOf(asm.rot_axis || 'normal')), odi = OFF_DIRS.indexOf(asm.offset_dir || 'local_y'), od = odi < 0 ? 1 : odi;
  const AX = [[0, 0, 1], [1, 0, 0], [0, 1, 0]], DV = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  return planes.map((pl, e) => { const s = Math.max(MIN_SCALE, at(scale, e, 1)), r = at(rot, e, 0) * Math.PI / 180, o = at(offset, e, 0);
    return mul(mul(mul(toPlane(pl), translation(DV[od].map(v => v * o))), rotation(r, AX[ra])), scaling(s)); });
}
// ---------------------------------------------------------------- full pipeline
/* build(state) -> { elements, ghosts: [{ e, pts }], paths, frames, planes, n, thickness }
   elements are the kept contours in world coordinates; ghosts are the omitted parts. */
export function build(st0) {
  const st = applySpacing(clone(st0)), gain = f_(st.global?.intensity, 1);
  const [pts, closed] = primitivePts(st.primitive), [frames, shared] = axisFrames(st.axis);
  const paths = frames.map(f => makePath(st.path, f)), elems = distribute(paths, st.distribution, shared);
  const T = elems.map(e => e[2]), I = elems.map(e => e[1]), O = st.axis.origin || [0, 0, 0];
  const planes = orient(paths, frames, elems, st.orientation, [f_(O[0]), f_(O[1]), f_(O[2])]);
  const vals = Object.fromEntries(PROPS.map(p => [p, varfn(st.modifiers[p], T, I, gain)]));
  const [pieces, ghosts] = modify(pts, closed, elems.length, int(st.omission.gaps ?? 1), vals.gap_position, vals.gap_length, vals.fold);
  const xfs = elementXforms(planes, vals.rotation, vals.scale, vals.offset, st.assemble);
  const place = list => list.filter(([e, p]) => p.length >= 2 && e < xfs.length).map(([e, p]) => ({ e, pts: p.map(q => apply(xfs[e], q)) }));
  return { elements: place(pieces), ghosts: place(ghosts), paths: paths.map(c => c.p), frames, planes, n: elems.length, thickness: f_(st.assemble.thickness, 0) };
}
function shapeSamples(pts) {
  if (isClosed(pts)) { const vs = pts.length > 1 ? pts.slice(0, -1) : [pts[0]], n = vs.length; return [[0, 1, 2].map(k => vs.reduce((s, v) => s + v[k], 0) / n)]; }
  const c = curve(pts); return [pointAt(c, 0.5 * clen(c)), pts[0], pts[pts.length - 1]];
}
export function fingerprint(res, tol) {
  const els = res.elements; if (!els.length) return null;
  const bb = bbox(els.map(e => e.pts)), q = v => pyRound(v / tol);
  const tot = els.reduce((s, e) => s + clen(curve(e.pts)), 0), gtot = res.ghosts.reduce((s, e) => s + clen(curve(e.pts)), 0);
  const S = [0, 0, 0], SS = [0, 0, 0]; let m = 0;
  for (const c of els.concat(res.ghosts)) for (const p of shapeSamples(c.pts)) { for (let k = 0; k < 3; k++) { S[k] += p[k]; SS[k] += p[k] * p[k]; } m++; }
  m = Math.max(1, m); const C = S.map(v => v / m), V = SS.map((v, k) => Math.sqrt(Math.max(0, v / m - C[k] * C[k])));
  const E = [0, 0, 0]; for (const e of els) { const b = bbox([e.pts]); for (let k = 0; k < 3; k++) E[k] += b.max[k] - b.min[k]; }     // each element's own extent, summed: tells a closed outline turned in its plane from one that is not
  return [els.length, q(tot), q(gtot), ...bb.min.map(q), ...bb.max.map(q), ...C.map(q), ...V.map(q), ...E.map(q)].map(v => v === 0 ? 0 : v).join(',');
}

// ---------------------------------------------------------------- GRAMMAR : neighbors
const RULE_EDGES = [['constant', 'linear'], ['constant', 'alternating'], ['linear', 'power'], ['linear', 'sine'], ['linear', 'alternating'], ['power', 'sine'], ['sine', 'alternating'], ['sine', 'random'], ['alternating', 'random']];
const OMISSION_RULES = [['progressive', { function: 'linear', base: 0, amplitude: 0.5 }], ['alternating', { function: 'alternating', base: 0.25, amplitude: 0.25, period: 1 }], ['sine', { function: 'sine', base: 0, amplitude: 0.25, period: 1 }]];
export function ruleAlternatives(fn) { const out = []; for (const [x, y] of RULE_EDGES) { if (x === fn) out.push(y); else if (y === fn) out.push(x); } return out.length ? out : ['linear', 'sine']; }
export function swapRule(m, to) {     // the rule changes, the span between least and most stays
  const old = m.function || 'none'; let a = f_(m.amplitude), b = f_(m.base);
  if (ONE_SIDED.includes(old) && TWO_SIDED.includes(to)) { b = b + a / 2; a = a / 2; }
  else if (TWO_SIDED.includes(old) && ONE_SIDED.includes(to)) { b = b - a; a = a * 2; }
  m.function = to; m.base = b; m.amplitude = a; return m;
}
const recipes = () => ({ rotation: { rotation: { function: 'linear', base: 0, amplitude: 45 } }, scale: { scale: { function: 'linear', base: 1, amplitude: -0.5 } },
  offset: { offset: { function: 'sine', base: 0, amplitude: 1 * U, period: 1 } }, fold: { fold: { function: 'constant', base: 0, amplitude: 30 } },
  omission: { gap_length: { function: 'constant', base: 0, amplitude: 0.25 } } });
function meaningfulAdd(st, f) {
  const pr = st.primitive, k = pr.type;
  if (f === 'fold' && k === 'line') return [false, 'a line has no width to fold'];
  if (f === 'rotation' && k === 'circle' && Math.abs(f_(pr.width) - f_(pr.height)) < 1e-6 && st.assemble.rot_axis === 'normal' && !famActive(st, 'omission'))
    return [false, 'a whole circle turned about its own normal does not change (an omission would make it visible)'];
  return [true, ''];
}
/* neighbors(state, locks, maxMods) -> { out: [{ category, label, state, touches, result }], notes, cur }
   Every candidate is built, and dropped when its state or its form repeats the current one or an earlier candidate. */
export function neighbors(st0, locks = [], maxMods = 2) {
  const st = applySpacing(clone(st0)), R = recipes(), lk = new Set((locks || []).map(x => String(x).trim()).filter(Boolean));
  const fams = families(st), prim = st.primitive.type, cands = [], notes = [];
  const add = (category, label, state, touches) => { const hit = touches.filter(t => lk.has(t));
    if (hit.length) { notes.push(`locked(${hit.sort().join(',')}): ${label}`); return; }
    cands.push({ category, label, state: applySpacing(state), touches: [...touches].sort() }); };
  // 1. Refinement
  for (const f of fams) { const p = f === 'omission' ? 'gap_length' : f, a0 = f_(st.modifiers[p].amplitude);
    if (Math.abs(a0) < 1e-9) continue;
    const k = p === 'offset' ? U : 1, step = AMP_STEP[p] * k, sg = a0 > 0 ? 1 : -1;
    for (const d of [-1, 1]) { const mag = Math.abs(a0) + d * step;
      if (mag < step * 0.5 - 1e-9) continue;
      if (p === 'gap_length' && mag > 0.875 + 1e-9) continue;
      if (p === 'fold' && mag > 90 + 1e-9) continue;
      const n = clone(st); n.modifiers[p].amplitude = sg * mag;
      add('Refinement', `${p} amp ${num(a0 / k)} -> ${num(sg * mag / k)}`, n, [f]); } }
  if (famActive(st, 'omission')) { const g = int(st.omission.gaps ?? 1);
    for (const g2 of [g - 1, g + 1]) if (1 <= g2 && g2 <= 6) { const n = clone(st); n.omission.gaps = g2; add('Refinement', `gap count ${g} -> ${g2}`, n, ['omission']); } }
  const c = int(st.distribution.count), lo = COUNT_LADDER.filter(x => x < c), hi = COUNT_LADDER.filter(x => x > c);
  for (const c2 of [...(lo.length ? [lo[lo.length - 1]] : []), ...(hi.length ? [hi[0]] : [])]) { const n = setCount(clone(st), c2); add('Refinement', `count ${c} -> ${n.distribution.count}`, n, ['distribution']); }
  const p0 = f_(st.distribution.pitch);
  for (const fac of [0.75, 4 / 3]) { const n = setPitch(clone(st), p0 * fac); add('Refinement', `pitch ${num(p0 / U)} -> ${num(n.distribution.pitch / U)} m`, n, ['distribution']); }
  // 2. Rule variation
  for (const f of fams) {
    if (f === 'omission') { const cur = omissionRuleName(st);
      for (const [name, spec] of OMISSION_RULES) { if (name === cur) continue; const n = clone(st); n.modifiers.gap_position = { ...defaultMod('gap_position'), ...spec }; add('Rule variation', `omission: ${cur} -> ${name}`, n, ['omission']); }
      if (cur !== 'constant') { const n = clone(st); n.modifiers.gap_position = defaultMod('gap_position'); add('Rule variation', `omission: ${cur} -> constant`, n, ['omission']); }
      continue; }
    const fn = st.modifiers[f].function;
    for (const alt of ruleAlternatives(fn)) { const n = clone(st); swapRule(n.modifiers[f], alt);
      if (Math.abs(f_(n.modifiers[f].amplitude)) < 1e-9) n.modifiers[f].amplitude = R[f][f].amplitude;
      add('Rule variation', `${f}: ${fn} -> ${alt}`, n, [f]); } }
  const om = st.orientation.mode;
  for (const mo of ORIENTS.filter(x => x !== om)) { const n = clone(st); n.orientation.mode = mo; add('Rule variation', `orientation ${om} -> ${mo}`, n, ['orientation']); }
  const sp = st.distribution.spacing || 'uniform';
  for (const s2 of (sp === 'uniform' ? ['power', 'sine', 'alternating'] : ['uniform'])) { const n = clone(st); n.distribution.spacing = s2;
    if (Math.abs(f_(n.distribution.spacing_amp)) < 1e-9) n.distribution.spacing_amp = 0.5;
    add('Rule variation', `spacing ${sp} -> ${s2}`, n, ['distribution']); }
  // 3. Composition
  if (fams.length >= maxMods) notes.push(`modifier ${fams.length}/${maxMods}: Composition closed (research condition)`);
  else for (const f of ['omission', 'rotation', 'scale', 'fold', 'offset']) { if (fams.includes(f)) continue;
    const [ok, why] = meaningfulAdd(st, f); if (!ok) { notes.push(`+${f} left out: ${why}`); continue; }
    const n = clone(st); for (const [p, spec] of Object.entries(R[f])) n.modifiers[p] = { ...defaultMod(p), ...spec };
    add('Composition', '+ ' + f + (f === 'rotation' && prim === 'circle' && famActive(st, 'omission') ? '  (made visible by the omission)' : ''), n, [f]); }
  // 4. Substitution
  for (const q of PRIMS.filter(x => x !== prim)) { if (q === 'line' && famActive(st, 'fold')) { notes.push('primitive -> line left out: the fold would mean nothing'); continue; }
    const n = clone(st); n.primitive.type = q; add('Substitution', `primitive ${prim} -> ${q}`, n, ['primitive']); }
  // 5. Reconfiguration
  const ax = st.axis, t = ax.type, cnt = int(f_(ax.count, 2)), ang = f_(ax.angle, 90); let opts;
  if (t === 'single') opts = [['single -> bi-axial 90', { type: 'multi', count: 2, angle: 90 }], ['single -> radial x4', { type: 'radial', count: 4 }]];
  else if (t === 'multi') opts = [...[cnt - 1, cnt + 1].filter(c2 => 2 <= c2 && c2 <= 8).map(c2 => [`axes ${cnt} -> ${c2}`, { count: c2 }]),
    ...[ang - 30, ang + 30].filter(a2 => 30 <= a2 && a2 <= 150).map(a2 => [`inter-axis ${num(ang)} -> ${num(a2)} deg`, { angle: a2 }]),
    [`multi -> radial x${Math.max(3, cnt)}`, { type: 'radial', count: Math.max(3, cnt) }], ['axes -> single', { type: 'single' }]];
  else opts = [...[cnt - 1, cnt + 1].filter(c2 => 3 <= c2 && c2 <= 12).map(c2 => [`radial x${cnt} -> x${c2}`, { count: c2 }]),
    [`radial -> multi x${Math.min(8, cnt)}`, { type: 'multi', count: Math.min(8, cnt), angle: ang }], ['axes -> single', { type: 'single' }]];
  const pl = ax.plane || 'plan', pl2 = pl === 'plan' ? 'elevation' : 'plan';
  opts.push([`axis plane ${pl} -> ${pl2}`, { plane: pl2 }]);
  for (const [label, upd] of opts) { const n = clone(st); Object.assign(n.axis, upd); add('Reconfiguration', label, n, ['axis']); }
  const pa = st.path;
  if (pa.type === 'straight_arc' && f_(pa.curvature) < 1e-3) { let n = clone(st); n.path.curvature = 0.5; add('Reconfiguration', 'path straight -> arc', n, ['path']);
    for (const k of ['wave', 'zigzag', 'spiral']) { n = clone(st); n.path.type = k; add('Reconfiguration', `path straight -> ${k}`, n, ['path']); } }
  else if (pa.type === 'straight_arc') { const n = clone(st); n.path.curvature = 0; add('Reconfiguration', 'path arc -> straight', n, ['path']); }
  else { const n = clone(st); n.path.type = 'straight_arc'; n.path.curvature = 0; add('Reconfiguration', `path ${pa.type} -> straight`, n, ['path']); }
  // 6. Reduction
  for (const f of fams) { const n = clone(st); for (const p of FAMILY_PROPS[f]) n.modifiers[p] = defaultMod(p); add('Reduction', '- ' + f, n, [f]); }
  // validity + dedupe
  const tol = U * 0.02, cur = build(st), seen = new Set([signature(st)]), fps = new Set([fingerprint(cur, tol)]), out = [];
  for (const cd of cands) { const sg = signature(cd.state);
    if (seen.has(sg)) { notes.push('same state: ' + cd.label); continue; }
    seen.add(sg);
    let res; try { res = build(cd.state); } catch (ex) { notes.push(`invalid (${ex.message}): ${cd.label}`); continue; }
    const fp = fingerprint(res, tol);
    if (fp === null) { notes.push('empty: ' + cd.label); continue; }
    if (fps.has(fp)) { notes.push('looks the same, left out: ' + cd.label); continue; }
    fps.add(fp); cd.result = res; out.push(cd); }
  return { out, notes, cur };
}

// ---------------------------------------------------------------- FIELD layout
/* fieldLayout(cur, cands, center) -> { R, cell, slots: [{ i, point, label, move }] }
   Each alternative takes an arc of the ring as long as it is large; categories are separated by a gap.
   `move` is the translation that carries the candidate's geometry from where it was built to its slot. */
export function fieldLayout(cur, cands, center = [0, 0, 0]) {
  const groups = [cur, ...cands.map(c => c.result)].map(r => r.elements.concat(r.ghosts).map(e => e.pts)), bbs = groups.map(bbox);
  const size = bbs.map(b => b.valid ? Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1]) : 1), med = [...size].sort((a, b) => a - b)[size.length >> 1];
  const present = CATEGORIES.filter(cat => cands.some(c => c.category === cat)), order = present.flatMap(cat => cands.map((c, i) => c.category === cat ? i : -1).filter(i => i >= 0));
  const arc = order.map(i => size[1 + i] * 1.15), sep = med * 0.9, circ = arc.reduce((s, v) => s + v, 0) + sep * present.length;
  const R = Math.max(size[0] * 1.2 + Math.max(0, ...arc) * 0.6, circ / (2 * Math.PI)), slots = []; let acc = 0, prev = null;
  order.forEach((i, j) => { const cat = cands[i].category; if (prev !== null && cat !== prev) acc += sep; prev = cat;
    const ang = Math.PI / 2 - (acc + arc[j] / 2) / R, P = [center[0] + R * Math.cos(ang), center[1] + R * Math.sin(ang), center[2]], rl = R + size[1 + i] * 0.5 + med * 0.35;
    slots.push({ i, point: P, move: sub(P, bbs[1 + i].center), label: [center[0] + rl * Math.cos(ang), center[1] + rl * Math.sin(ang), center[2]], angle: ang }); acc += arc[j]; });
  return { R, cell: med, slots, currentMove: sub(center, bbs[0].center) };
}
