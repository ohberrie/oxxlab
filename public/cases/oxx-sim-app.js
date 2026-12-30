/* OXX — the engine window of oxx.html. The interface around oxx-core.js: one form in 3D, its values tuned by hand,
   and every form one rule change away. Loaded by oxx-sim.js when the window comes near the screen. */
import * as THREE from './assets/vendor/three.module.min.js';
import { U, CATEGORIES, FAMILIES, num, defaultState, defaultMod, neighbors, build, families, isActive, omissionRuleName, resolveSpacing, applySpacing } from './oxx-core.js';
const clone = o => JSON.parse(JSON.stringify(o)), int = x => Math.trunc(x), f_ = (v, d = 0) => { const x = Number(v); return Number.isNaN(x) ? d : x; };
// ================================================================ the window's interface
const root = document.getElementById('oxEngine'), $ = s => root.querySelector(s.replace('#', '#oe-')), NS = 'http://www.w3.org/2000/svg';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const css = name => getComputedStyle(root).getPropertyValue(name).trim();

// ---------------------------------------------------------------- plain words
const PRIM_NAME = { rect_frame: 'Rectangle', triangle: 'Triangle', circle: 'Circle', line: 'Line', polygon: 'Polygon' };
const FACE = { parallel: 'the axis', path_aligned: 'along the path', facing_target: 'a target point', radial_to_target: 'around a target' };
const SPACE = { uniform: 'even', power: 'accelerating', sine: 'pulsing', alternating: 'paired', jitter: 'irregular' };
const GAPRULE = { constant: 'fixed', progressive: 'progressive', alternating: 'alternating', sine: 'sine' };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const pct = v => num(Number(v) * 100) + '%';
function plain(label) {
  let m;
  if ((m = label.match(/^(\w+) amp (\S+) -> (\S+)$/))) { const [, p, a, b] = m;
    if (p === 'rotation' || p === 'fold') return `${cap(p)} ${Math.abs(a)}° → ${Math.abs(b)}°`;
    if (p === 'gap_length') return `Gap ${pct(a)} → ${pct(b)} of the outline`;
    if (p === 'offset') return `Offset ${Math.abs(a)} → ${Math.abs(b)} m`;
    return `Scale change ${pct(Math.abs(a))} → ${pct(Math.abs(b))}`; }
  if ((m = label.match(/^gap count (\d+) -> (\d+)/))) return `${m[1]} → ${m[2]} gaps in each element`;
  if ((m = label.match(/^count (\d+) -> (\d+)/))) return `${m[1]} → ${m[2]} elements`;
  if ((m = label.match(/^pitch (\S+) -> (\S+) m/))) return `Spacing ${Number(m[1]).toFixed(2)} → ${Number(m[2]).toFixed(2)} m`;
  if ((m = label.match(/^omission: (\w+) -> (\w+)/))) return `Gap position: ${GAPRULE[m[1]] || m[1]} → ${GAPRULE[m[2]] || m[2]}`;
  if ((m = label.match(/^(\w+): (\w+) -> (\w+)/))) return `${cap(m[1])}: ${m[2]} → ${m[3]}`;
  if ((m = label.match(/^orientation (\w+) -> (\w+)/))) return `Facing ${FACE[m[1]]} → ${FACE[m[2]]}`;
  if ((m = label.match(/^spacing (\w+) -> (\w+)/))) return `Spacing rule: ${SPACE[m[1]]} → ${SPACE[m[2]]}`;
  if ((m = label.match(/^\+ (\w+)/))) return `Add ${m[1]}`;
  if ((m = label.match(/^- (\w+)/))) return `Remove ${m[1]}`;
  if ((m = label.match(/^primitive (\w+) -> (\w+)/))) return `${PRIM_NAME[m[1]]} → ${PRIM_NAME[m[2]]}`;
  if ((m = label.match(/^path (\w+) -> (\w+)/))) return `Path: ${m[1]} → ${m[2]}`;
  if ((m = label.match(/^axis plane (\w+) -> (\w+)/))) return m[2] === 'elevation' ? 'Axes: lying flat → standing up' : 'Axes: standing up → lying flat';
  if ((m = label.match(/^single -> bi-axial 90/))) return 'One axis → two axes at 90°';
  if ((m = label.match(/^single -> radial x(\d+)/))) return `One axis → ${m[1]} axes around a centre`;
  if ((m = label.match(/^axes -> single/))) return 'Back to one axis';
  if ((m = label.match(/^axes (\d+) -> (\d+)/))) return `${m[1]} → ${m[2]} axes`;
  if ((m = label.match(/^radial x(\d+) -> x(\d+)/))) return `${m[1]} → ${m[2]} axes around the centre`;
  if ((m = label.match(/^inter-axis (\S+) -> (\S+) deg/))) return `Angle between axes ${m[1]}° → ${m[2]}°`;
  if ((m = label.match(/^multi -> radial x(\d+)/))) return `Fan → ${m[1]} axes around a centre`;
  if ((m = label.match(/^radial -> multi x(\d+)/))) return `Around a centre → fan of ${m[1]}`;
  return cap(label.replace(/->/g, '→'));
}
const PART_OF = { primitive: 'Element', distribution: 'Count and spacing', path: 'Path', axis: 'Axes', orientation: 'Facing' };
const partOf = c => c.category === 'Composition' ? 'Add an operation' : (PART_OF[c.touches[0]] || cap(c.touches[0]));
const KIND_NOTE = { Refinement: 'The same rules, tuned.', 'Rule variation': 'A rule is exchanged for another of its kind.', Composition: 'An operation is added.',
  Substitution: 'The element is replaced; the rules stay.', Reconfiguration: 'The structure underneath is rearranged.', Reduction: 'An operation is taken away.' };
function parts(st) {      // the sentence, one chip per layer of the form
  const [, n, pt] = resolveSpacing(st), ax = st.axis, pa = st.path, out = [];
  out.push(['Element', PRIM_NAME[st.primitive.type]]);
  out.push(['Count and spacing', `×${n}, ${(pt / U).toFixed(2)} m apart` + (st.distribution.spacing !== 'uniform' ? `, ${SPACE[st.distribution.spacing]}` : '')]);
  out.push(['Path', (pa.type === 'straight_arc' ? (f_(pa.curvature) < 1e-3 ? 'Straight' : 'Arc') : cap(pa.type)) + ` ${num(pa.length / U)} m`]);
  out.push(['Axes', (ax.type === 'single' ? 'One axis' : ax.type === 'multi' ? `${int(ax.count)} axes, ${num(ax.angle)}° apart` : `${int(ax.count)} axes around a centre`) + (ax.plane === 'elevation' ? ', standing' : '')]);
  out.push(['Facing', cap(FACE[st.orientation.mode])]);
  for (const f of families(st)) out.push([cap(f), f === 'omission' ? `Omission · ${GAPRULE[omissionRuleName(st)] || omissionRuleName(st)}` : `${cap(f)} · ${st.modifiers[f].function}`, true]);
  return out;
}

// the same form as one sentence: each phrase is a part of the engine's state, and a button
const A_ = { rect_frame: 'A rectangle', triangle: 'A triangle', circle: 'A circle', line: 'A line', polygon: 'A polygon' };
const VERB = { rotation: 'turned', scale: 'resized', offset: 'shifted', fold: 'folded', omission: 'left open' };
const ADV = { constant: 'by the same amount', linear: 'a little more each time', power: 'slowly, then sharply', sine: 'in a wave', alternating: 'every other one', random: 'without a pattern' };
const GAPADV = { constant: 'at the same place', progressive: 'further round each time', alternating: 'on alternate sides', sine: 'in a wave' };
const ONE_CENTRE = 0.5 * U;      // a path this short puts every element on one centre
function phrases(st) {    // -> [part, words, glue before it]
  const [, n] = resolveSpacing(st), ax = st.axis, pa = st.path, out = [];
  out.push(['Element', A_[st.primitive.type], '']);
  out.push(['Count and spacing', `repeated ${n} times` + (st.distribution.spacing !== 'uniform' ? ` at ${SPACE[st.distribution.spacing]} spacing` : ''), ', ']);
  out.push(['Path', f_(pa.length) < ONE_CENTRE ? 'on one centre' : pa.type === 'straight_arc' ? (f_(pa.curvature) < 1e-3 ? 'in a row' : 'along an arc') : `along a ${pa.type}`, ' ']);
  out.push(['Axes', (ax.type === 'single' ? 'along one axis' : ax.type === 'multi' ? `on ${int(ax.count)} axes ${num(ax.angle)}° apart` : `on ${int(ax.count)} axes around a centre`) + (ax.plane === 'elevation' ? ', standing up' : ''), ' ']);
  out.push(['Facing', { parallel: 'each facing the same way', path_aligned: 'each facing along the path', facing_target: 'each facing one point', radial_to_target: 'each turned about one point' }[st.orientation.mode], ', ']);
  for (const f of families(st)) { const fn = f === 'omission' ? st.modifiers.gap_length.function : st.modifiers[f].function;
    out.push([cap(f), `${VERB[f]} ${f === 'omission' && fn === 'constant' ? GAPADV[omissionRuleName(st)] || '' : ADV[fn] || ''}`.trim(), ', ']); }
  return out;
}
// forms read from the stages, written as engine states (the translation is a reading, not a measurement)
const stage = f => () => { const s = defaultState(); f(s, (p, o) => { s.modifiers[p] = { ...defaultMod(p), ...o }; }); return applySpacing(s); };
const STAGES = {
  taeyong: ['TAEYONG', stage((s, m) => { s.primitive.type = 'triangle'; s.path.length = 0.02 * U; s.distribution.count = 9; s.primitive.width = s.primitive.height = 8 * U; s.assemble.thickness = 0.05 * U; m('scale', { function: 'linear', base: 1, amplitude: -0.85 }); })],
  izna: ['izna', stage((s, m) => { s.primitive.type = 'triangle'; s.distribution.count = 9; m('scale', { function: 'linear', base: 1, amplitude: -0.8 }); m('rotation', { function: 'linear', amplitude: 100 }); })],
  yeonjun: ['YEONJUN', stage((s, m) => { s.primitive.type = 'rect_frame'; s.distribution.count = 9; m('fold', { function: 'constant', amplitude: 30 }); m('offset', { function: 'alternating', amplitude: 1 * U }); })],
  jihoon: ['PARK JIHOON', stage((s, m) => { s.primitive.type = 'circle'; s.path.length = 0.02 * U; s.distribution.count = 9; s.primitive.width = s.primitive.height = 8 * U; s.assemble.thickness = 0.05 * U; m('scale', { function: 'linear', base: 1, amplitude: -0.85 }); m('gap_length', { function: 'linear', amplitude: 0.75 }); })],
};

// ---------------------------------------------------------------- 3D view (z is up, metres)
const canvas = $('#view'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.05, 4000); camera.up.set(0, 0, 1);
scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 1.9)); const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-3, -5, 8); scene.add(sun);
const cam = { target: new THREE.Vector3(), r: 40, theta: -Math.PI / 3, phi: Math.PI / 3 };
const VIEW = { iso: [-Math.PI / 3, Math.PI / 3], front: [-Math.PI / 2, Math.PI / 2], side: [0, Math.PI / 2], top: [-Math.PI / 2, 0.0015] };
let model = null, floor = null, shownRes = null;
const camDir = () => new THREE.Vector3(Math.sin(cam.phi) * Math.cos(cam.theta), Math.sin(cam.phi) * Math.sin(cam.theta), Math.cos(cam.phi));
function paint() {
  camera.position.copy(cam.target).addScaledVector(camDir(), cam.r); camera.lookAt(cam.target);
  camera.near = Math.max(0.05, cam.r / 200); camera.far = cam.r * 40 + 400; camera.updateProjectionMatrix(); renderer.render(scene, camera);
}
function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); camera.aspect = w / h; paint(); }
new ResizeObserver(resize).observe(canvas);
const M = p => new THREE.Vector3(p[0] / U, p[1] / U, p[2] / U);
function boundsOf(res) { const b = new THREE.Box3(); for (const e of res.elements) for (const p of e.pts) b.expandByPoint(M(p)); return b; }
function fit(res, keepAngles = true) {
  const b = boundsOf(res), c = b.getCenter(new THREE.Vector3()), rad = Math.max(1, b.getSize(new THREE.Vector3()).length() / 2);
  cam.target.copy(c); cam.r = rad / Math.sin(camera.fov * Math.PI / 360) * 1.12 / Math.min(1, camera.aspect);
  if (!keepAngles) [cam.theta, cam.phi] = VIEW.iso;
}
function show(res, isPreview = false) {
  shownRes = res;
  if (model) { scene.remove(model); model.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  model = new THREE.Group();
  const t = Math.max(0.02, res.thickness / U), segs = [];
  for (const e of res.elements) for (let i = 0; i < e.pts.length - 1; i++) segs.push([M(e.pts[i]), M(e.pts[i + 1])]);
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: css(isPreview ? '--accent' : '--bar') }), segs.length);
  const X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), d = new THREE.Vector3(), mid = new THREE.Vector3(), s = new THREE.Vector3();
  let k = 0;
  for (const [a, b] of segs) { d.subVectors(b, a); const L = d.length(); if (L < 1e-6) continue; d.divideScalar(L); q.setFromUnitVectors(X, d); mid.addVectors(a, b).multiplyScalar(0.5);
    m4.compose(mid, q, s.set(L + t * 0.9, t, t)); bars.setMatrixAt(k++, m4); }
  bars.count = k; model.add(bars);
  const thin = (lists, color, opacity) => { const v = []; for (const pts of lists) for (let i = 0; i < pts.length - 1; i++) { const a = M(pts[i]), b = M(pts[i + 1]); v.push(a.x, a.y, a.z, b.x, b.y, b.z); }
    if (!v.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    model.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity }))); };
  thin(res.ghosts.map(e => e.pts), css('--mut'), 0.55);          // what the omission took away
  thin(res.paths, css('--accent'), 0.9);                           // the path each axis follows
  scene.add(model);
  if (!floor) { floor = new THREE.Group(); const g1 = new THREE.GridHelper(200, 200, css('--line'), css('--line')), g2 = new THREE.GridHelper(200, 40, css('--mut'), css('--mut'));
    for (const g of [g1, g2]) { g.rotation.x = Math.PI / 2; g.material.transparent = true; } g1.material.opacity = 0.45; g2.material.opacity = 0.35; floor.add(g1, g2); scene.add(floor); }
  const c = boundsOf(res).getCenter(new THREE.Vector3()); floor.position.set(Math.round(c.x / 5) * 5, Math.round(c.y / 5) * 5, 0);
  paint();
}
// orbit: drag turns, shift-drag / right-drag / two fingers move, wheel or pinch zooms
const ptrs = new Map(); let moved = false, engaged = false;
canvas.parentElement.addEventListener('pointerleave', () => { engaged = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.button === 1 || e.shiftKey }); moved = false; engaged = true; });
const endPtr = e => { if (ptrs.delete(e.pointerId) && !ptrs.size && moved) rethumb(); };
canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
function pan(dx, dy) { const k = 2 * cam.r * Math.tan(camera.fov * Math.PI / 360) / canvas.clientHeight, right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  cam.target.addScaledVector(right, -dx * k).addScaledVector(up, dy * k); }
canvas.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (ptrs.size === 2) { const o = [...ptrs.entries()].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(p.x - o.x, p.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y);
    if (d0 > 0 && d1 > 0) cam.r *= d0 / d1; pan(dx / 2, dy / 2); }
  else if (p.pan) pan(dx, dy);
  else { cam.theta -= dx * 0.008; cam.phi = Math.max(0.0015, Math.min(Math.PI - 0.0015, cam.phi - dy * 0.008)); }
  p.x = e.clientX; p.y = e.clientY; moved = true; $('#hint').hidden = true; setView(null); paint(); });
canvas.addEventListener('wheel', e => { if (!engaged && !e.ctrlKey) return; e.preventDefault(); cam.r *= Math.exp(e.deltaY * 0.0012); $('#hint').hidden = true; paint(); }, { passive: false });
canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
  if (k) { cam.theta += k[0]; cam.phi = Math.max(0.0015, Math.min(Math.PI - 0.0015, cam.phi - k[1])); setView(null); paint(); rethumb(); e.preventDefault(); }
  else if (e.key === '+' || e.key === '=') { cam.r *= 0.9; paint(); } else if (e.key === '-') { cam.r /= 0.9; paint(); } });
function setView(name) { root.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === name)); }
root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { [cam.theta, cam.phi] = VIEW[b.dataset.view]; setView(b.dataset.view); fit(field.cur); paint(); rethumb(); }));
$('#fit').addEventListener('click', () => { fit(field.cur); paint(); });
$('#zin').addEventListener('click', () => { cam.r *= 0.8; paint(); }); $('#zout').addEventListener('click', () => { cam.r /= 0.8; paint(); });

// ---------------------------------------------------------------- thumbnails: drawn from where the camera stands
function thumb(svg, res) {
  const d = camDir(), right = new THREE.Vector3(-Math.sin(cam.theta), Math.cos(cam.theta), 0), up = new THREE.Vector3().crossVectors(d, right);
  const pr = p => [p[0] * right.x + p[1] * right.y, -(p[0] * up.x + p[1] * up.y + p[2] * up.z)];
  const all = [...res.ghosts.map(e => ['g', e.pts.map(pr)]), ...res.elements.map(e => ['e', e.pts.map(pr)])];
  let x0 = 1e300, y0 = 1e300, x1 = -1e300, y1 = -1e300;
  for (const [, l] of all) for (const [x, y] of l) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), s = Math.max(w, h), m = s * 0.1;
  svg.setAttribute('viewBox', `${(x0 + x1 - s) / 2 - m} ${(y0 + y1 - s) / 2 - m} ${s + 2 * m} ${s + 2 * m}`);
  svg.innerHTML = all.map(([c, l]) => `<path class="${c}" d="M${l.map(q => q[0].toFixed(0) + ' ' + q[1].toFixed(0)).join('L')}"/>`).join('');
}
let cards = [], armed = true, lastAt = [0, 0];
addEventListener('pointermove', e => { if (Math.abs(e.clientX - lastAt[0]) + Math.abs(e.clientY - lastAt[1]) > 4) armed = true; }, true);   // a preview only after the mouse really moves
addEventListener('click', e => { lastAt = [e.clientX, e.clientY]; armed = false; }, true);
const rethumb = () => { for (const [svg, res] of cards) thumb(svg, res); };

// ---------------------------------------------------------------- values: tuned by hand (Refinement), not by a move
const mm = (get, set) => ({ get: s => get(s) / U, set: (s, v) => set(s, v * U) });
const fx = (d, unit = '') => v => Number(v).toFixed(d) + unit, pc = v => Math.round(v * 100) + '%';
const C = (key, label, min, max, step, fmt, get, set) => ({ key, label, min, max, step, fmt, get, set });
const DRIVE_OF = { pitch: 'length_count', length: 'pitch_count', count: 'length_pitch' };       // which one is computed -> the engine's drive
const derived = st => ({ length_count: 'pitch', pitch_count: 'length', length_pitch: 'count' })[st.distribution.drive || 'length_count'];
const COMMON = [
  C('length', 'Length', 2, 60, 0.5, fx(2, ' m'), s => s.path.length / U, (s, v) => { s.path.length = v * U; }),
  C('count', 'Count', 2, 48, 1, fx(0), s => s.distribution.count, (s, v) => { s.distribution.count = v; }),
  C('pitch', 'Pitch', 0.2, 10, 0.05, fx(2, ' m'), s => s.distribution.pitch / U, (s, v) => { s.distribution.pitch = v * U; }),
  C('intensity', 'Intensity', 0, 2, 0.05, v => '×' + Number(v).toFixed(2), s => s.global.intensity, (s, v) => { s.global.intensity = v; }),
];
const AXIS_WORD = { normal: 'Its normal', horizontal: 'Its width', vertical: 'Its height' }, DIR_WORD = { local_x: 'Sideways', local_y: 'Upward', normal: 'Along' };
function controlsFor(part, st) {     // -> [sliders], [options]
  const pr = st.primitive, pa = st.path, ax = st.axis, o = st.orientation, sl = [], op = [];
  if (part === 'Element') {
    if (pr.type !== 'line') sl.push(C('width', 'Width', 0.5, 10, 0.25, fx(2, ' m'), s => s.primitive.width / U, (s, v) => { s.primitive.width = v * U; }));
    sl.push(C('height', pr.type === 'line' ? 'Length of the line' : 'Height', 0.5, 10, 0.25, fx(2, ' m'), s => s.primitive.height / U, (s, v) => { s.primitive.height = v * U; }));
    if (pr.type === 'polygon') sl.push(C('sides', 'Sides', 5, 12, 1, fx(0), s => s.primitive.sides, (s, v) => { s.primitive.sides = v; }));
    sl.push(C('thickness', 'Bar thickness', 0.02, 0.5, 0.01, fx(2, ' m'), s => s.assemble.thickness / U, (s, v) => { s.assemble.thickness = v * U; }));
  } else if (part === 'Count and spacing') {
    if (st.distribution.spacing !== 'uniform') sl.push(C('spacing_amp', 'Unevenness', -1, 1, 0.05, fx(2), s => s.distribution.spacing_amp, (s, v) => { s.distribution.spacing_amp = v; }));
  } else if (part === 'Path') {
    if (pa.type === 'straight_arc' && f_(pa.curvature) >= 1e-3) sl.push(C('curvature', 'How far round', 0.05, 1, 0.05, pc, s => s.path.curvature, (s, v) => { s.path.curvature = v; }));
    if (pa.type === 'wave' || pa.type === 'zigzag') sl.push(C('path_amp', 'Swing', 0.25, 6, 0.25, fx(2, ' m'), s => s.path.amp / U, (s, v) => { s.path.amp = v * U; }),
      C('freq', pa.type === 'wave' ? 'Waves' : 'Turns back', 0.5, 6, 0.5, fx(1), s => s.path.freq, (s, v) => { s.path.freq = v; }));
    if (pa.type === 'spiral') sl.push(C('turns', 'Turns', 0.5, 5, 0.25, fx(2), s => s.path.turns, (s, v) => { s.path.turns = v; }));
  } else if (part === 'Axes') {
    if (ax.type !== 'single') sl.push(C('axis_count', 'Axes', ax.type === 'multi' ? 2 : 3, ax.type === 'multi' ? 8 : 12, 1, fx(0), s => s.axis.count, (s, v) => { s.axis.count = v; }));
    if (ax.type === 'multi') sl.push(C('axis_angle', 'Opening', 10, 170, 5, fx(0, '°'), s => s.axis.angle, (s, v) => { s.axis.angle = v; }));
  } else if (part === 'Facing') {
    if (o.mode !== 'parallel') sl.push(C('blend', 'How strongly', 0, 1, 0.05, pc, s => s.orientation.blend, (s, v) => { s.orientation.blend = v; }));
    if (o.mode === 'facing_target' || o.mode === 'radial_to_target') sl.push(
      C('target_x', 'Target, across', -30, 30, 0.5, fx(1, ' m'), s => s.orientation.target[0] / U, (s, v) => { s.orientation.target[0] = v * U; }),
      C('target_y', 'Target, along', -30, 30, 0.5, fx(1, ' m'), s => s.orientation.target[1] / U, (s, v) => { s.orientation.target[1] = v * U; }));
  } else {
    const f = part.toLowerCase(), p = f === 'omission' ? 'gap_length' : f, M = s => s.modifiers[p];
    if (!FAMILIES.includes(f)) return [sl, op];
    const A = (label, min, max, step, fmt, k = 1) => C(p + '_amp', label === 'Amount' ? cap(f) + ' amount' : label, min, max, step, fmt, s => M(s).amplitude / k, (s, v) => { M(s).amplitude = v * k; });
    if (f === 'rotation') sl.push(A('Amount', -180, 180, 5, fx(0, '°')));
    if (f === 'fold') sl.push(A('Amount', -90, 90, 5, fx(0, '°')));
    if (f === 'scale') sl.push(A('Amount', -0.95, 2, 0.05, v => (v > 0 ? '+' : '') + pc(v)));
    if (f === 'offset') sl.push(A('Amount', -4, 4, 0.1, fx(1, ' m'), U));
    if (f === 'omission') { sl.push(A('Gap', 0.05, 0.9, 0.025, v => num(v * 100) + '%'), C('gaps', 'Gaps in each element', 1, 6, 1, fx(0), s => s.omission.gaps, (s, v) => { s.omission.gaps = v; }));
      if (isActive(st, 'gap_position')) sl.push(C('gap_position_amp', 'Shift along the outline', 0, 1, 0.05, pc, s => s.modifiers.gap_position.amplitude, (s, v) => { s.modifiers.gap_position.amplitude = v; })); }
    const rp = f === 'omission' ? 'gap_position' : p, fn = st.modifiers[rp].function, R = s => s.modifiers[rp];
    if (fn === 'sine') sl.push(C(rp + '_period', 'Waves', 0.5, 6, 0.5, fx(1), s => R(s).period, (s, v) => { R(s).period = v; }));
    if (fn === 'alternating') sl.push(C(rp + '_period', 'In groups of', 1, 6, 1, fx(0), s => R(s).period, (s, v) => { R(s).period = v; }));
    if (fn === 'power') sl.push(C(rp + '_exp', 'Curve', 0.5, 5, 0.25, fx(2), s => R(s).exponent, (s, v) => { R(s).exponent = v; }));
    if (fn === 'random') sl.push(C(rp + '_seed', 'Seed', 1, 99, 1, fx(0), s => R(s).seed, (s, v) => { R(s).seed = v; }));
    if (f === 'rotation') op.push({ key: 'rot_axis', label: 'Turns about', words: AXIS_WORD, get: s => s.assemble.rot_axis, set: (s, v) => { s.assemble.rot_axis = v; } });
    if (f === 'offset') op.push({ key: 'offset_dir', label: 'Moves', words: DIR_WORD, get: s => s.assemble.offset_dir, set: (s, v) => { s.assemble.offset_dir = v; } });
  }
  return [sl, op];
}
let live = [], openPart = null, refocus = null;
function commit(st, key, label, from, to) {
  const last = history[history.length - 1];
  if (last.tuneKey === key) { last.state = st; last.label = `${label} ${last.from} → ${to}`; if (to === last.from && history.length > 1) history.pop(); }
  else if (from !== to) history.push({ state: st, label: `${label} ${from} → ${to}`, kind: 'Refinement', tuneKey: key, from });
  refocus = key; render(false);
}
function slider(c, st, isAuto) {
  const w = el('div', 'ctl' + (isAuto ? ' auto' : '')), v = c.get(st), lab = el('div', 'lab'), l = el('label', '', c.label), out = el('output', '', c.fmt(v)), inp = el('input');
  inp.type = 'range'; inp.id = 'oe-c-' + c.key; l.htmlFor = inp.id; inp.min = Math.min(c.min, v); inp.max = Math.max(c.max, v); inp.step = c.step; inp.value = v; inp.disabled = !!isAuto; inp.dataset.ctl = c.key;
  lab.append(l); w.append(lab, out, inp);
  const make = () => { const n = clone(state()); c.set(n, Number(inp.value)); return applySpacing(n); };
  inp.addEventListener('input', () => { const n = make(); out.textContent = c.fmt(Number(inp.value)); show(build(n));
    for (const [c2, i2, o2] of live) if (i2 !== inp) { const x = c2.get(n); i2.value = x; o2.textContent = c2.fmt(x); } });
  inp.addEventListener('change', () => { const n = make(); commit(n, c.key, c.label, c.fmt(c.get(state())), c.fmt(c.get(n))); });
  live.push([c, inp, out]); return w;
}
function drawCommon() {
  const host = $('#common'), st = state(), d = derived(st); host.textContent = '';
  for (const c of COMMON) { const w = slider(c, st, c.key === d);
    if (c.key in DRIVE_OF) { const b = el('button', 'pin', c.key === d ? 'computed' : 'compute'); b.type = 'button'; b.setAttribute('aria-pressed', c.key === d); b.title = 'Two of length, count and pitch are set; the third follows. Choose the one that follows.';
      b.addEventListener('click', () => { if (c.key === d) return; const n = clone(state()); n.distribution.drive = DRIVE_OF[c.key]; applySpacing(n);
        history.push({ state: n, label: `${c.label} now follows`, kind: 'Refinement' }); render(false); });
      w.querySelector('.lab').append(b); }
    host.append(w); }
}
function drawPanel() {
  const host = $('#panel'), st = state(); host.textContent = '';
  const rules = field.out.filter(c => c.category !== 'Refinement' && partOf(c) === openPart);
  if (!openPart || !(parts(st).some(([p]) => p === openPart) || (openPart === 'Add an operation' && rules.length))) { openPart = null; host.hidden = true; return; }
  const [sl, op] = controlsFor(openPart, st), h = el('h4'), x = el('button', '', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => { openPart = null; drawPanel(); });
  h.append(el('span', '', openPart), x); host.append(h);
  if (rules.length) { const w = el('div', 'rules'), row = el('div'); w.append(el('span', '', openPart === 'Add an operation' ? 'One more operation' : 'Change the rule'), row);
    for (const c of rules) { const b = el('button', c.category === 'Reduction' ? 'less' : '', plain(c.label)); b.type = 'button'; b.title = c.category;
      b.addEventListener('click', () => { if (c.category === 'Composition') openPart = cap(c.touches[0]); go(c); });
      b.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && armed && shownRes !== c.result) { show(c.result, true); $('#peek').textContent = 'Preview: ' + plain(c.label); $('#peek').hidden = false; } });
      b.addEventListener('pointerleave', () => { if (shownRes === c.result) { show(field.cur); $('#peek').hidden = true; } }); row.append(b); }
    host.append(w); }
  if (sl.length || op.length) host.append(el('span', 'sub', 'Tune its values'));
  for (const c of sl) host.append(slider(c, st));
  for (const o of op) { const w = el('div', 'opt'), row = el('div'); w.append(el('span', '', o.label), row);
    for (const [k, word] of Object.entries(o.words)) { const b = el('button', '', word); b.type = 'button'; b.setAttribute('aria-pressed', o.get(st) === k);
      b.addEventListener('click', () => { if (o.get(state()) === k) return; const n = clone(state()), from = o.words[o.get(n)]; o.set(n, k); history.push({ state: n, label: `${o.label}: ${from} → ${word}`, kind: 'Refinement' }); render(false); }); row.append(b); }
    host.append(w); }
  if (openPart === 'Count and spacing') host.append(el('p', '', 'Length, count and pitch are in the row under the view.'));
  else if (!sl.length && !op.length && !rules.length) host.append(el('p', '', 'Nothing can change here for this form.'));
  host.hidden = false;
}

// ---------------------------------------------------------------- the chain of blocks, and the palette under it
const PATH_KIND = st => st.path.type === 'straight_arc' ? (f_(st.path.curvature) < 1e-3 ? 'straight' : 'arc') : st.path.type;
const PATH_WORD = { straight: 'Row', arc: 'Arc', wave: 'Wave', zigzag: 'Zigzag', spiral: 'Spiral' }, AXES_WORD = { single: 'One', multi: 'Crossed', radial: 'Around' };
function drawChain(open) {
  const host = $('#chain'), st = state(), [, n] = resolveSpacing(st); host.textContent = '';
  const node = (cls, small, big, part) => { const b = el('div', 'bk ' + cls); b.append(el('small', '', small), el('b', '', big));
    if (part) { b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', openPart === part); b.addEventListener('click', e => { if (!e.target.closest('select, .x')) open(part); });
      b.addEventListener('keydown', e => { if (e.target === b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(part); } }); }
    host.append(b); return b; };
  node('p', 'Primitive', PRIM_NAME[st.primitive.type], 'Element');
  node('r', 'Repetition', '×' + n + (st.distribution.spacing !== 'uniform' ? ' · ' + SPACE[st.distribution.spacing] : ''), 'Count and spacing');
  node('r', 'Path', f_(st.path.length) < ONE_CENTRE ? 'One centre' : PATH_WORD[PATH_KIND(st)], 'Path');
  node('r', 'Axes', st.axis.type === 'single' ? 'One' : int(st.axis.count) + (st.axis.type === 'multi' ? ' crossed' : ' around'), 'Axes');
  node('r', 'Facing', { parallel: 'Same way', path_aligned: 'Along path', facing_target: 'One point', radial_to_target: 'About a point' }[st.orientation.mode], 'Facing');
  for (const f of families(st)) { const part = cap(f), b = node('o', 'Operation', part, part), rules = field.out.filter(c => c.category === 'Rule variation' && partOf(c) === part);
    const cur = f === 'omission' ? (GAPRULE[omissionRuleName(st)] || omissionRuleName(st)) : st.modifiers[f].function, sel = el('select'); sel.setAttribute('aria-label', 'Rule of ' + part);
    sel.append(new Option(cap(cur), '', true, true)); rules.forEach((c, i) => sel.append(new Option(cap(plain(c.label).split('→ ')[1] || c.label), String(i))));
    sel.addEventListener('change', () => { const c = rules[+sel.value]; if (c) go(c); }); b.append(sel);
    const rm = field.out.find(c => c.category === 'Reduction' && partOf(c) === part);
    if (rm) { const x = el('button', 'x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Remove ' + f); x.addEventListener('click', () => go(rm)); b.append(x); } }
  node('end', 'Result', 'Form');
}
const AXES_SET = { single: { type: 'single' }, multi: { type: 'multi', count: 2, angle: 90 }, radial: { type: 'radial', count: 4 } };
function palMove(k, v) {      // -> a neighbour when the grammar has one, otherwise the state written directly (path and axes only)
  const st = state(), find = re => field.out.find(c => re.test(c.label));
  if (k === 'p') return st.primitive.type === v ? 'on' : find(new RegExp(`^primitive \\w+ -> ${v}$`));
  if (k === 'o') return find(new RegExp(`^- ${v}$`)) || find(new RegExp(`^\\+ ${v}\\b`));
  if (k === 'path') { if (PATH_KIND(st) === v) return 'on'; const c = find(new RegExp(`^path \\w+ -> ${v}$`)); if (c) return c;
    const n = clone(st); if (v === 'straight' || v === 'arc') { n.path.type = 'straight_arc'; n.path.curvature = v === 'arc' ? 0.5 : 0; } else n.path.type = v;
    return { state: applySpacing(n), label: `path ${PATH_KIND(st)} -> ${v}`, category: 'Reconfiguration' }; }
  if (st.axis.type === v) return 'on';
  const n = clone(st); Object.assign(n.axis, AXES_SET[v]); return { state: n, label: `Axes: ${AXES_WORD[st.axis.type].toLowerCase()} → ${AXES_WORD[v].toLowerCase()}`, category: 'Reconfiguration', said: true };
}
function drawPal() {
  const st = state();
  root.querySelectorAll('#oe-pal button').forEach(b => { const { k, v } = b.dataset, m = palMove(k, v);
    b.setAttribute('aria-pressed', k === 'o' ? families(st).includes(v) : m === 'on'); b.setAttribute('aria-disabled', !m); });
}
$('#pal').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const m = palMove(b.dataset.k, b.dataset.v); if (!m || m === 'on') return;
  if (b.dataset.k === 'o' && m.category === 'Composition') openPart = cap(b.dataset.v);
  history.push({ state: m.state, label: m.said ? m.label : plain(m.label), kind: m.category }); render(true); });

// ---------------------------------------------------------------- the walk
let history = [{ state: defaultState(), label: 'Start', kind: '' }], field = null, grouping = 'part';
const state = () => history[history.length - 1].state;
function go(c) { history.push({ state: c.state, label: plain(c.label), kind: c.category }); render(true); }
function render(refit) {
  field = neighbors(state());
  if (refit) fit(field.cur, history.length > 1 || refit !== 'first');
  show(field.cur);
  // the sentence
  const sen = $('#sentence'); sen.textContent = '';
  const open = part => { openPart = openPart === part ? null : part; render(false); if (openPart) { jump(part); if (part === 'Count and spacing') { const c = $('#common'); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); } } };
  for (const [part, text, glue] of phrases(state())) { const b = el('button', 'ph', text); b.type = 'button';
    b.title = part + ': change its rule or tune its values'; b.setAttribute('aria-expanded', openPart === part); b.addEventListener('click', () => open(part)); sen.append(glue, b); }
  if (!field.notes.some(n => n.startsWith('modifier '))) { const b = el('button', 'ph add', '+ an operation'); b.type = 'button'; b.setAttribute('aria-expanded', openPart === 'Add an operation'); b.addEventListener('click', () => open('Add an operation')); sen.append(', ', b); }
  else sen.append('.');
  drawChain(open); drawPal();
  live = []; drawPanel(); drawCommon();
  if (refocus) { root.querySelector(`[data-ctl="${refocus}"]`)?.focus(); refocus = null; }
  // the neighbours (Refinement is done by hand, so only rule changes are listed)
  const moves = field.out.filter(c => c.category !== 'Refinement');
  const host = $('#field'); host.textContent = ''; cards = [];
  $('#count').textContent = `${moves.length} forms are one rule change away`;
  const keyOf = grouping === 'part' ? partOf : c => c.category, order = grouping === 'part'
    ? ['Element', 'Count and spacing', 'Path', 'Axes', 'Facing', ...families(state()).map(cap), 'Add an operation'] : CATEGORIES;
  for (const g of order) { const items = moves.filter(c => keyOf(c) === g);
    if (g === 'Refinement') { const sec = el('section'), h = el('h3'); h.append(el('span', '', g), el('small', '', KIND_NOTE[g])); sec.append(h, el('p', 'byhand', 'Done by hand: the sliders under the view, and the values inside each chip.')); host.append(sec); continue; }
    if (!items.length) continue;
    const sec = el('section'); sec.dataset.group = g; const h = el('h3'); h.append(el('span', '', g), el('small', '', grouping === 'kind' ? KIND_NOTE[g] : String(items.length))); sec.append(h);
    const grid = el('div', 'grid');
    for (const c of items) { const b = el('button'); b.type = 'button'; const s = document.createElementNS(NS, 'svg'); cards.push([s, c.result]);
      const cap2 = el('span'); cap2.append(el('b', '', plain(c.label)), el('i', '', grouping === 'part' ? c.category : partOf(c))); b.append(s, cap2);
      b.addEventListener('click', () => go(c));
      const on = () => { show(c.result, true); $('#peek').textContent = 'Preview: ' + plain(c.label); $('#peek').hidden = false; }, off = () => { if (shownRes === c.result) { show(field.cur); $('#peek').hidden = true; } };
      b.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && armed && shownRes !== c.result) on(); }); b.addEventListener('pointerleave', off);
      grid.append(b); }
    sec.append(grid); host.append(sec); }
  rethumb(); $('#peek').hidden = true;
  // the trail
  const tr = $('#trail'); tr.textContent = '';
  history.forEach((hst, i) => { const li = el('li'), b = el('button', '', hst.label); b.type = 'button'; if (hst.kind) b.title = hst.kind;
    if (i === history.length - 1) b.setAttribute('aria-current', 'step'); else b.addEventListener('click', () => { history.length = i + 1; render(true); });
    li.append(b); tr.append(li); });
  tr.scrollLeft = tr.scrollWidth;
  $('#back').disabled = $('#reset').disabled = history.length < 2;
  $('#notes').textContent = field.notes.join('\n') || 'Nothing left out.';
}
function jump(part) { if (grouping !== 'part') { grouping = 'part'; setGrouping(); render(false); }
  const sec = root.querySelector(`#field section[data-group="${part}"]`); if (!sec) return;
  const pane = $('#pane'); pane.scrollTo({ top: sec.offsetTop - pane.querySelector('.rhead').offsetHeight - 4, behavior: 'smooth' }); sec.classList.remove('flash'); void sec.offsetWidth; sec.classList.add('flash'); }
function setGrouping() { root.querySelectorAll('[data-group-by]').forEach(b => b.setAttribute('aria-pressed', b.dataset.groupBy === grouping)); }
root.querySelectorAll('[data-group-by]').forEach(b => b.addEventListener('click', () => { grouping = b.dataset.groupBy; setGrouping(); render(false); }));
$('#back').addEventListener('click', () => { if (history.length > 1) { history.pop(); render(true); } });
$('#reset').addEventListener('click', () => { history.length = 1; render(true); });
root.querySelectorAll('[data-stage]').forEach(b => b.addEventListener('click', () => { const [name, make] = STAGES[b.dataset.stage]; history = [{ state: make(), label: name, kind: '' }]; openPart = null; fit(build(state()), false); render(true); }));
$('#random').addEventListener('click', () => { const o = field.out.filter(c => c.category !== 'Refinement'); if (o.length) go(o[Math.floor(Math.random() * o.length)]); });
$('#more').addEventListener('click', () => { const on = root.classList.toggle('open'); $('#more').setAttribute('aria-expanded', on); $('#more').textContent = on ? 'Fold them away' : 'Show them all'; if (on) rethumb(); });
if (matchMedia('(pointer: coarse)').matches) $('#hint').textContent = 'Drag sideways to turn';
resize(); render('first');
