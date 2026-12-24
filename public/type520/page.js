/* TYPE 520 page: draws every part from the variables (type520.js), the kit (kit.js) and the set (set.js), and redraws
   when a variable moves. The set is written by the study (type520/_study/rules.html); nothing about a letter is decided here.
   Parts: hero · playground · origin · discovery · grammar · rules (sums, the study, the simulator) · selection · typeface · variations. */
(() => {
  const { DEFAULTS, RANGE, layout, svg, inked, K } = TYPE520, KIT = KIT520, SET = (window.SET520 || { letters: {} }).letters, GEN = window.GEN520;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const STILL = /[?&]still=1/.test(location.search), CALM = STILL || matchMedia("(prefers-reduced-motion: reduce)").matches;   // still: every part in its end state
  const P = { ...DEFAULTS };
  const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"].filter(c => SET[c]);
  const BUILD = Object.fromEntries(LETTERS.map(c => [c, KIT.parse(SET[c].st)]));
  /* Set as text, a character whose ink is no wider than half a square takes half a square, wherever in its square it was built:
     I stands in the right half of its square, and at a whole square's advance it left a gap after it. */
  const mv = (sh, dx) => !dx ? sh : sh.k === "r" ? { ...sh, x0: sh.x0 - dx, x1: sh.x1 - dx } : sh.k === "d" ? { ...sh, cx: sh.cx - dx } : sh.k === "s" ? { ...sh, x: sh.x - dx } : { ...sh, pts: sh.pts.map(([x, y]) => [x - dx, y]) };
  const slim = g => { if (g.adv < 1) return null; let a = 9, b = -9;
    g.body.forEach(sh => { const [x0, x1] = sh.k === "r" ? [sh.x0, sh.x1] : sh.k === "d" ? [sh.cx - sh.r, sh.cx + sh.r] : [Math.min(...sh.pts.map(p => p[0])), Math.max(...sh.pts.map(p => p[0]))]; a = Math.min(a, x0); b = Math.max(b, x1); });
    a = Math.max(a, 0); b = Math.min(b, 1); return b - a > 0.53 || b < a ? null : a > 0.47 ? 0.5 : a < 0.03 ? 0 : a; };
  const typed = st => p => { const g = KIT.glyph(st, p), dx = slim(g); return dx === null ? g : { adv: 0.5, body: g.body.map(sh => mv(sh, dx)), cut: g.cut.map(sh => mv(sh, dx)) }; };
  /* The one exception (TYPE520.IDOT): the i with its dot in ink. Whether the set has it on is the designer's choice in the study;
     a visitor can switch it either way under the tester. A visitor's own i, built in the simulator, comes before it. */
  let iDot = !!(SET.i && SET.i.dot);
  const tableFor = builds => { const t = { ...TYPE520.GLYPHS }; Object.entries(builds).forEach(([ch, st]) => { t[ch] = typed(st); }); if (iDot && t.i && !mine.i) t.i = TYPE520.IDOT; return t; };
  let mine = {}, T = tableFor(BUILD);                               // a visitor's own builds, by letter; the glyph table in use
  const ONE = "\u0001", tableOf = st => ({ [ONE]: p => KIT.glyph(st, p) });
  const num = n => n.toLocaleString("en"), sleep = ms => new Promise(r => setTimeout(r, ms));
  const copy = s => ({ q: s.q.slice(), b: s.b.slice(), x: s.x.slice(), d: s.d.slice(), s: s.s.slice() });
  const fmt = (k, v) => k === "a" ? v.toFixed(1) + "°" : v.toFixed(3);
  const B0 = SET.B ? "B" : LETTERS[0];

  /* ----- drawing: one build in a square that never changes size, so builds can be compared and swapped in place ----- */
  const BIG = [-K, -K, 3 * K, 3 * K];                                // a mask area that covers a glyph wherever it sits in its square
  const SQV = `viewBox="${-0.13 * K} ${-0.06 * K} ${1.26 * K} ${1.12 * K}"`;
  const gridD = () => KIT.lines(P).map(v => `M${v * K} 0V${K}M0 ${v * K}H${K}`).join("");
  const gridOf = () => `<g class="guides"><rect width="${K}" height="${K}"/><path d="${gridD()}"/></g>`;
  const inkOf = st => `<g transform="translate(${(KIT.narrow(st) ? 0.25 : 0) * K} 0)">${inked(layout(ONE, P, tableOf(st)), BIG)}</g>`;
  const dotI = () => `<svg class="t520" ${SQV} xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(${0.25 * K} 0)">${inked(layout(ONE, P, { [ONE]: TYPE520.IDOT }), BIG)}</g></svg>`;
  const fixed = (st, opt = {}) => `<svg class="t520" ${SQV} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inkOf(st)}${opt.grid ? gridOf() : ""}${opt.over || ""}</svg>`;
  const pathOf = shape => layout(ONE, P, { [ONE]: () => ({ adv: 1, body: [shape], cut: [] }) }).body[0];
  const frameOf = key => layout(ONE, P, { [ONE]: p => ({ ...KIT.glyph(KIT.parse(key + "||||"), p), adv: 1, cut: [] }) }).body.map(d => `<path class="sh" d="${d}"/>`).join("");

  /* the logo's own outline (가로형.svg), in its file units: the 5's square starts at (34.89, 33.21), U = 124.22 */
  const LOGO = { x: 34.89, y: 33.21, u: 124.22, paths: [
    "M162.72,66.33h-10.78c4.55,8.65,7.17,18.52,7.17,28.96,0,34.31-27.82,62.13-62.09,62.13s-62.13-27.82-62.13-62.13v-11.08l43.3,31.77,8.69-11.8-51.99-38.18v-32.79h127.82v33.13Z",
    "M297.42,124.24v33.17h-65.73c-14.46,0-27.74-4.93-38.33-13.25l30.66-30.67-10.36-10.36-30.7,30.7c-8.35-10.63-13.36-23.99-13.36-38.56,0-34.31,27.82-62.09,62.09-62.09s62.13,27.78,62.13,62.09c0,10.47-2.62,20.3-7.17,28.96h10.78Z",
    "M366.77,33.19c-34.31,0-62.13,27.78-62.13,62.09s27.82,62.13,62.13,62.13,62.09-27.82,62.09-62.13-27.82-62.09-62.09-62.09ZM345.49,81.95c-4.55,0-8.21-3.7-8.21-8.21s3.66-8.25,8.21-8.25,8.21,3.7,8.21,8.25-3.66,8.21-8.21,8.21Z",
  ], dot: [428.91, 148.52, 8.02] };
  const logoShapes = () => LOGO.paths.map(d => `<path d="${d}"/>`).join("") + `<circle cx="${LOGO.dot[0]}" cy="${LOGO.dot[1]}" r="${LOGO.dot[2]}"/>`;
  const NUMS = [
    ["t", "bar thickness", "the flag of the 5 and the foot of the 2: 33.1 of 124.2"],
    ["o", "bar overshoot", "a bar runs 3.6 past the square at its free end"],
    ["w", "slit width", "14.65 in both the 5 and the 2"],
    ["d", "dot radius", "the hole of the 0 (8.21) and the full stop (8.02)"],
    ["g", "division", "both slits end at (g, 1 − g) of their square: the golden division, 0.382"],
    ["h", "hole position", "the hole of the 0 sits on the diagonal at (h, h)"],
    ["a", "slit angle of the 5", "36.3°; the slit of the 2 runs along the square’s diagonal, 45°"],
    ["gap", "letter gap", "10.5 and 10.8 between the squares"],
  ];
  const WHY = Object.fromEntries(NUMS.map(([k, , why]) => [k, why]));

  /* ================= 00 — hero: the three numerals, turning into letters piece by piece ================= */
  const HERO = { slots: [null, null, null], run: [0, 0, 0], busy: 0, next: 0, intro: !CALM };
  const hero = $("#hero"), stage = $("#heroStage");
  const stOf = ch => copy(mine[ch] || BUILD[ch]);
  /* from one build to another, one piece at a time: cuts out, bars out, quarters turned, then bars and cuts in */
  function steps(a, b) {
    const out = [], c = copy(a), push = () => out.push(copy(c)), put = (f, k) => { c[f] = [...c[f], k].sort((u, v) => u - v); push(); };
    ["s", "d", "b", "x"].forEach(f => a[f].forEach(k => { if (!b[f].includes(k)) { c[f] = c[f].filter(v => v !== k); push(); } }));
    for (let i = 0; i < 4; i++) if (c.q[i] !== b.q[i]) { c.q[i] = b.q[i]; push(); }
    ["b", "x", "d", "s"].forEach(f => b[f].forEach(k => { if (!c[f].includes(k)) put(f, k); }));
    return out;
  }
  function heroDraw() {
    const x = i => i * (1 + DEFAULTS.gap) * K, W = 3 + 2 * DEFAULTS.gap;
    stage.innerHTML = `<svg class="t520" viewBox="${-0.13 * K} ${-0.06 * K} ${(W + 0.26) * K} ${1.12 * K}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three squares. The numerals 5, 2 and 0 turn into letters of the set.">` +
      [0, 1, 2].map(i => `<g class="slot" data-i="${i}" transform="translate(${x(i)} 0)"><g class="gl"></g>${gridOf()}<rect class="hit" width="${K}" height="${K}"><title>another character</title></rect></g>`).join("") +
      `<circle class="ink stop" cx="${x(2) + K}" cy="${(1 - DEFAULTS.d) * K}" r="${DEFAULTS.d * K}"/></svg>`;
    HERO.slots.forEach((s, i) => s && slotSet(i, s));
  }
  function slotSet(i, s) {
    HERO.slots[i] = s; const g = stage.querySelector(`.slot[data-i="${i}"] .gl`);
    if (g) g.innerHTML = s.logo ? inked(layout(s.logo, P), BIG) : inkOf(s.st);
    const word = HERO.slots.map(v => v ? v.logo || v.ch : "").join("");
    stage.firstChild.classList.toggle("is520", word === "520");
    $$("#heroCtl button").forEach(b => b.classList.toggle("on", b.dataset.show === word));
    $$("#heroSet button").forEach(b => b.classList.toggle("on", HERO.slots.some(v => v && v.ch === b.dataset.c)));
  }
  async function morph(i, ch) {
    const run = ++HERO.run[i], from = HERO.slots[i], to = stOf(ch), a = from && from.st ? from.st : stOf(from && from.logo || "0");   // the logo's numeral and the set's are the same shape
    HERO.busy++; stage.classList.add("busy");
    for (const s of CALM ? [] : steps(a, to)) { if (run !== HERO.run[i]) break; slotSet(i, { st: s, ch: "" }); await sleep(74); }
    if (run === HERO.run[i]) slotSet(i, { st: to, ch });
    if (!--HERO.busy) stage.classList.remove("busy");
  }
  const show = word => Promise.all([...word].slice(0, 3).map((ch, i) => sleep(CALM ? 0 : i * 150).then(() => morph(i, ch))));
  const any3 = () => { const pool = LETTERS.slice(), out = []; while (out.length < 3) out.push(pool.splice(Math.random() * pool.length | 0, 1)[0]); return out.join(""); };
  const take = () => { if (HERO.intro) { HERO.intro = false; hero.classList.add("done"); hero.classList.remove("grid"); } };   // a visitor's click ends the opening sequence
  function heroSet() {
    $("#heroSet").innerHTML = LETTERS.map((c, i) => `<button data-c="${c}" style="--i:${i}" aria-label="${c}">${c === "i" && iDot && !mine.i ? dotI() : fixed(mine[c] || BUILD[c])}</button>`).join("");
  }
  async function intro() {
    ["5", "2", "0"].forEach((c, i) => { HERO.slots[i] = { logo: c }; }); heroDraw(); heroSet();          // the logo's own numerals, as measured
    if (CALM) { hero.classList.add("done"); return; }
    const on = () => HERO.intro;
    await sleep(1500); if (!on()) return; hero.classList.add("grid");                                     // the squares and their divisions appear
    await sleep(1000); if (!on()) return;
    for (const w of ["ABC", "JOY", "xyz"].filter(w => [...w].every(c => SET[c]))) { await show(w); if (!on()) return; await sleep(520); if (!on()) return; }
    hero.classList.add("done");                                                                           // the whole set, under them
    await show("520"); if (!on()) return; await sleep(900); if (!on()) return;
    hero.classList.remove("grid"); HERO.intro = false;
  }
  $("#heroCtl").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; take(); show(b.dataset.show === "?" ? any3() : b.dataset.show); });
  $("#heroSet").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; take(); const i = HERO.next; HERO.next = (i + 1) % 3; morph(i, b.dataset.c); });
  stage.addEventListener("click", e => { const g = e.target.closest(".slot"); if (!g) return; take(); const now = HERO.slots.map(s => s && s.ch), pool = LETTERS.filter(c => !now.includes(c)); morph(+g.dataset.i, pool[Math.random() * pool.length | 0]); });

  /* ================= under the hero: the page's name, set in the typeface itself ================= */
  const introName = () => { $("#introName").innerHTML = ["TYPE", "520."].map(w => svg(w, P, { table: T }).replace(/aria-label="[^"]*"/, 'aria-hidden="true"')).join(""); };

  /* ================= 02 — discovery: the logo in its squares, measured, and drawn again from the numbers ================= */
  if ($("#nums")) $("#nums").innerHTML = NUMS.map(([k, name, note]) => `<tr><td>${k}</td><td>${fmt(k, DEFAULTS[k])}</td><td><b>${name}</b> — ${note}</td></tr>`).join("");
  function logoFig() {
    const D = DEFAULTS, L = layout("520.", D), s = K / LOGO.u, VB = [-0.2 * K, -0.3 * K, (L.width + 0.4) * K, 1.6 * K], k = v => (v * K).toFixed(1), x = i => i * (1 + D.gap);
    const at = (u, v) => `left:${((u * K - VB[0]) / VB[2] * 100).toFixed(2)}%;top:${((v * K - VB[1]) / VB[3] * 100).toFixed(2)}%`;
    const labels = [], lab = (u, v, name, key) => labels.push(`<span class="dl m" tabindex="0" style="${at(u, v)}">${name} <b>${fmt(key, D[key])}</b><i>${esc(WHY[key])}</i></span>`);
    const e = 0.02, dim = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy), nx = -dy / n * e, ny = dx / n * e;                // a measured length, with a tick at each end
      return `M${k(x0)} ${k(y0)}L${k(x1)} ${k(y1)}M${k(x0 - nx)} ${k(y0 - ny)}L${k(x0 + nx)} ${k(y0 + ny)}M${k(x1 - nx)} ${k(y1 - ny)}L${k(x1 + nx)} ${k(y1 + ny)}`; };
    const top = -0.17, low = 1.2, x2 = x(1), x0 = x(2), c = [x2 + D.g - 0.7071 * 0.36, 1 - D.g + 0.7071 * 0.36], hw = D.w / 2 * 0.7071;
    let dims = dim(-0.07, 0, -0.07, D.t), ext = "";                                                        // the flag of the 5
    lab(-0.08, top, "Bar thickness", "t");
    dims += dim(0, 1.09, D.g, 1.09); ext += `M${k(D.g)} ${k(1 - D.g)}V${k(1.09)}`;                         // the point both slits end on
    lab(0, low, "Division", "g");
    dims += dim(c[0] - hw, c[1] - hw, c[0] + hw, c[1] + hw); ext += `M${k(c[0])} ${k(c[1] + 0.03)}V${k(1.09)}`;   // across the slit of the 2
    lab(x2, low, "Slit width", "w");
    ext += `M${k(x0 + D.h)} ${k(D.h - D.d - 0.02)}V${k(top + 0.06)}`;                                      // the hole of the 0
    lab(x0 + D.h - 0.01, top, "Dot radius", "d");
    /* the division: every square cut at g, the short part to the long part 1 : 1.618. In the 5 and the 2 the lines cross where the
       slit ends; in the 0 the crossing is mirrored to the top, beside the hole. The ball's path is one line through all three. */
    const tan = Math.tan(D.a * Math.PI / 180), bx = [VB[0] / K, 0, 0, 0, 0, 0, 0], by = [0, 0, 0, 0, 0, 0, 0];
    by[0] = (1 - D.g) + tan * (bx[0] - D.g);                                                              // in from the left, along the slit of the 5
    bx[1] = D.g + D.g / tan; by[1] = 1; bx[2] = x2; by[2] = 1; bx[3] = x2 + 1; by[3] = 0; bx[4] = x0; by[4] = 0;
    bx[5] = x0 + 1 - D.d; by[5] = 1 - D.d; bx[6] = x0 + 1; by[6] = 1 - D.d;                               // through the hole of the 0, to the full stop
    const ball = bx.map((v, i) => `${i ? "L" : "M"}${k(v)} ${k(by[i])}`).join("");
    const cross = [0, 1, 2].map(i => { const h = i === 2 ? D.g : 1 - D.g; return `M${k(x(i) + D.g)} 0V${K}M${k(x(i))} ${k(h)}H${k(x(i) + 1)}`; }).join("");
    const ratio = [0, 1, 2].map(i => dim(x(i), 1.09, x(i) + D.g, 1.09) + dim(x(i) + D.g, 1.09, x(i) + 1, 1.09)).join("");
    labels.push(`<span class="dl g" tabindex="0" style="${at(x2, low)}">Golden ratio <b>1 : ${((1 - D.g) / D.g).toFixed(3)}</b><i>Every square is cut at ${fmt("g", D.g)} of its side, both ways: the short part to the long part is 1 : 1.618.</i></span>`);
    return `<svg viewBox="${VB.join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The logo in three squares, divided, measured, and drawn again from its numbers">` +
      `<g class="l-re">${inked(L, VB)}</g>` +
      `<g class="l-logo" transform="scale(${s}) translate(${-LOGO.x} ${-LOGO.y})">${logoShapes()}</g>` +
      `<g class="l-sq">${[0, 1, 2].map(i => `<rect x="${k(x(i))}" y="0" width="${K}" height="${K}"/>`).join("")}</g>` +
      `<g class="l-div"><path class="ball" d="${ball}"/><path d="${cross}"/><path class="rt" d="${ratio}"/></g>` +
      `<g class="l-dim"><path d="${dims}"/><path class="ext" d="${ext}"/><circle class="pt" cx="${k(D.g)}" cy="${k(1 - D.g)}" r="9"/><circle cx="${k(x0 + D.h)}" cy="${k(D.h)}" r="${k(D.d + 0.02)}"/></g></svg>` + labels.join("");
  }
  /* the whole process in one row: what each of the next four parts does, and what it hands to the next */
  function process() {
    const L = SET[B0], mini = k => fixed(KIT.parse(k)), rs = rulesOf(B0), D = DEFAULTS, x = i => i * (1 + D.gap) * K;
    const logo = `<svg viewBox="${-0.06 * K} ${-0.2 * K} ${(3 + 2 * D.gap + 0.12) * K} ${1.4 * K}" aria-hidden="true"><g class="p-sq">${[0, 1, 2].map(i => `<rect x="${x(i)}" width="${K}" height="${K}"/>`).join("")}</g><g transform="scale(${K / LOGO.u}) translate(${-LOGO.x} ${-LOGO.y})">${logoShapes()}</g></svg>`;
    const four = `<div class="p-four">${[frameOf("1020"), `<path class="sh" d="${pathOf(KIT.bar(4, 0, P.t))}"/>`, `<path class="sh" d="${pathOf(KIT.dot(1, P))}"/>`, `<path class="sh" d="${pathOf(KIT.slit(23, P))}"/>`].map((inner, i) => `<svg ${SQ}><clipPath id="pf${i}"><rect width="${K}" height="${K}"/></clipPath><g clip-path="url(#pf${i})">${inner}</g><rect class="sq" width="${K}" height="${K}"/></svg>`).join("")}</div>`;
    const rule = `<div class="p-rule">${mini(L.st)}<ul>${rs.slice(0, 4).map(r => `<li>${r.want ? "" : "never: "}${esc(r.text)}</li>`).join("")}<li class="more">+ ${rs.length - 4} more</li></ul></div>`;
    const pool = [...new Set([...(L.alts || []).filter(k => k !== L.st).slice(0, 11), L.st])].sort(), space = `<div class="p-wall">${pool.map(k => `<span class="${k === L.st ? "on" : ""}">${mini(k)}</span>`).join("")}</div>`;
    const steps = [
      ["discovery", "02", "Measure", "Read the logo backwards: three numerals in three squares, and the few numbers they are drawn with.", logo, `${NUMS.length} numbers`],
      ["grammar", "03", "Grammar", "Turn the numbers into pieces that can be put together again: quarters and bars add, dots and slits take away.", four, "4 pieces"],
      ["rules", "04", "Rule set", `For each character, the fewest rules under which every build still reads as that character.`, rule, `${num(LETTERS.reduce((t, c) => t + SET[c].rules.length, 0))} rules, ${LETTERS.length} characters`],
      ["selection", "05", "Choose", "Draw every build the rules allow, reject what breaks them, and choose one by eye.", space, `${num(L.nAlts)} valid forms of ${B0}, 1 chosen`],
    ];
    if ($("#proc")) $("#proc").innerHTML = steps.map(([to, n, name, text, vis, fact]) => `<li><a href="#${to}"><div class="p-vis">${vis}</div><small>${n}</small><h3>${name}</h3><p>${text}</p><code>${fact}</code></a></li>`).join("");
  }
  /* the study's window: one recording of the tool in use; the caption follows what is on screen */
  function film() {
    const CUES = [[0, "Build the letter in the square: quarters, bars, dots, slits."], [20.5, "Read what the build is made of, and pin what the letter cannot lose."], [27, "Set the direction of its slits: how many open to each side."],
      [30, "Generate every build these rules allow, and look for what does not read as the letter."], [33.2, "Choose one. The set redraws with it."]];
    const v = $(".film video"), list = $("#cues"); if (!v || !list) return;
    list.innerHTML = CUES.map(([t, text], i) => `<li><button data-t="${t}"><small>0${i + 1}</small><span>${text}</span></button></li>`).join("");
    const say = () => { const at = CUES.filter(q => q[0] <= v.currentTime).length - 1; [...list.children].forEach((li, i) => li.classList.toggle("on", i === at)); };
    v.addEventListener("timeupdate", say); say();
    list.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; v.currentTime = +b.dataset.t; say(); if (!CALM) v.play().catch(() => {}); });
    if (CALM) { v.controls = true; return; }
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }), { threshold: .35 }).observe(v);
  }
  function discovery() {
    const html = logoFig(), root = $("#disc"); root.querySelectorAll(".logofig").forEach(f => { f.innerHTML = html; });
    if (CALM || innerWidth < 900) return;                                         // otherwise: one figure per step, one under the other
    /* the drawing and its three steps stay in place while the page scrolls on, and the scroll moves from step to step */
    const pin = root.querySelector(".sc-pin"), lis = [...root.querySelectorAll(".sc-steps li")], main = $("#logoFig"), TOP = 47;
    root.classList.add("on");
    if (innerHeight < pin.offsetHeight + TOP + 24) return root.classList.remove("on");    // it has to fit in the window to stay in place
    const upd = () => { root.style.setProperty("--pin", pin.offsetHeight + "px");
      const r = root.getBoundingClientRect(), p = Math.max(0, Math.min(0.999, (TOP - r.top) / Math.max(1, r.height - pin.offsetHeight))), on = p * lis.length | 0;
      main.dataset.step = on + 1; lis.forEach((li, i) => li.classList.toggle("on", i === on)); };
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  }

  /* ================= 03 — grammar: the four pieces, each moving through the places it can take; then glyphs as sums ================= */
  const SQ = `viewBox="-12 -12 ${K + 24} ${K + 24}" aria-hidden="true"`;
  /* what each piece shows at step n: the shape, and the words under it */
  const QSEQ = ["1020", "1120", "1122", "2122", "2112", "2110", "0110", "0120", "1121", "1111", "2222", "2002"];
  const PIECES = [
    { name: "Quarter", role: "Base", how: "Empty, round or square", n: QSEQ.length, unit: "of 12 shown · 81 frames", at: k => frameOf(QSEQ[k]), pick: () => 0 },
    { name: "Bar", role: "Addition", how: "Extend an edge", n: 12, unit: "of 12 positions", at: k => `<path class="sh" d="${pathOf(k < 8 ? KIT.bar(k, 0, P.t) : KIT.axis(k - 8, P.t))}"/>`, pick: R => R.b.length ? R.b[0] : R.x.length ? 8 + R.x[0] : 4 },
    { name: "Dot", role: "Subtraction", how: "Remove a circle", n: 9, unit: "of 9 positions", at: k => `<path class="sh" d="${pathOf(KIT.dot(k, P))}"/>`, pick: R => R.d.length ? R.d[0] : 1 },
    { name: "Slit", role: "Subtraction", how: "Cut through an edge", n: 32, unit: "of 32 positions", at: k => `<path class="sh" d="${pathOf(KIT.slit(k, P))}"/>`, pick: R => R.s.length ? R.s[0] : 23 },
  ];
  let pieceAt = null, pieceTimer = 0;
  function pieces() {
    const R = BUILD.R || BUILD[LETTERS[0]];
    if (!pieceAt) pieceAt = PIECES.map(pc => pc.pick(R));
    const ghost = (n, shape) => Array.from({ length: n }, (_, k) => `<path class="gh" d="${pathOf(shape(k))}"/>`).join("");
    const lines = () => Array.from({ length: 32 }, (_, k) => { const b = CHECK520.band(KIT.slit(k, P), P.w); return `<path class="sl" d="M${b.x * K} ${b.y * K}L${(b.x + b.ux * b.len) * K} ${(b.y + b.uy * b.len) * K}"/>`; }).join("");
    /* the lines a piece is placed on, red and dashed, over it: a quarter on the two halves, the others on the square's three lines each way */
    const half = `<path class="gd" d="M${K / 2} 0V${K}M0 ${K / 2}H${K}"/>`, grid = `<path class="gd" d="${gridD()}"/>`;
    const under = ["", ghost(8, k => KIT.bar(k, 0, P.t)) + ghost(4, k => KIT.axis(k, P.t)), ghost(9, k => KIT.dot(k, P)), lines()];
    $("#pieces").innerHTML = PIECES.map((pc, i) => `<div class="piece" data-i="${i}"><svg ${SQ}><clipPath id="psq${i}"><rect width="${K}" height="${K}"/></clipPath><g clip-path="url(#psq${i})">${under[i]}<g class="now">${pc.at(pieceAt[i])}</g>${i ? grid : half}</g><rect class="sq" width="${K}" height="${K}"/></svg>` +
      `<b>${pc.name}</b><small>${pc.role}</small><span>${pc.how}</span><code><i>${pieceAt[i] + 1}</i> ${pc.unit}</code></div>`).join("");
    if (CALM || pieceTimer) return;
    /* one piece moves at a time, in turn, while the part is on screen */
    let turn = 0; pieceTimer = setInterval(() => { const box = $("#pieces"), r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || document.hidden) return;
      const i = turn++ % PIECES.length, pc = PIECES[i], el = box.querySelector(`.piece[data-i="${i}"]`); if (!el) return;
      pieceAt[i] = (pieceAt[i] + 1) % pc.n; el.querySelector(".now").innerHTML = pc.at(pieceAt[i]); el.querySelector("code i").textContent = pieceAt[i] + 1; }, 260);
  }
  /* a glyph as a sum: quarters + bars − cuts = glyph. Red is what the step adds or takes away; a faded cell is a step the glyph skips. */
  const EQV = `viewBox="${-0.06 * K} ${-0.06 * K} ${1.12 * K} ${1.12 * K}" aria-hidden="true"`;
  let eqN = 0;
  const whole = st => layout(ONE, P, { [ONE]: p => ({ ...KIT.glyph(st, p), adv: 1 }) });               // in its own square, whatever its width
  const QCOUNT = q => { const n = [0, 1, 2].map(v => q.filter(x => x === v).length); return n[1] === 4 ? "a disc" : n[2] === 4 ? "a square" : [n[1] && `${n[1]} round`, n[2] && `${n[2]} square`, n[0] && `${n[0]} empty`].filter(Boolean).join(", "); };
  const short = t => t.replace(/^a /, "").replace("slanting slit", "slit, slanting,").replace(/ on the centre line,/, ",").replace(/ along the (\w+) line/, ", $1 line");
  function eqRow(st, label, cls = "") {
    const id = "eqm" + (eqN++), frame = { ...st, d: [], s: [] }, F = whole(frame), Q = whole({ ...frame, b: [], x: [] }), G = whole(st), ink = L => `<g class="inkg">${L.body.map(d => `<path class="ink" d="${d}"/>`).join("")}</g>`;
    const bars = [...st.b.map(k => KIT.bar(k, 0, P.t)), ...st.x.map(k => KIT.axis(k, P.t))], nq = st.q.some(Boolean), nb = bars.length, nc = st.d.length + st.s.length;
    const cell = (inner, cap, off) => `<figure class="${off ? "off" : ""}"><svg class="t520" ${EQV}><rect class="sq" width="${K}" height="${K}"/>${inner}</svg><figcaption>${cap}</figcaption></figure>`;
    return `<div class="eq ${cls}">` +
      cell(ink(Q), nq ? QCOUNT(st.q) : "—", !nq) + `<i>+</i>` +
      cell(ink(nb ? F : Q) + bars.map(sh => `<path class="add" d="${pathOf(sh)}"/>`).join(""), nb ? esc([...st.b.map(KIT.NAMES.b), ...st.x.map(KIT.NAMES.x)].map(short).join(" · ")) : "—", !nb) + `<i>−</i>` +
      cell(`<clipPath id="${id}">${F.body.map(d => `<path d="${d}"/>`).join("")}</clipPath>` + ink(F) + `<g clip-path="url(#${id})">${G.cut.map(d => `<path class="cut" d="${d}"/>`).join("")}</g>`,
        nc ? esc([...st.d.map(KIT.NAMES.d), ...st.s.map(KIT.NAMES.s)].map(short).join(" · ")) : "—", !nc) + `<i>=</i>` +
      cell(inked(G, BIG), label) + `</div>`;
  }
  let liveAt = 0, liveTimer = 0;
  function build() {
    eqN = 0;
    const rows = [["5", "logo"], ["2", "logo"], ["0", "logo"]].filter(([c]) => BUILD[c]);
    const pool = LETTERS.filter(c => !rows.some(r => r[0] === c)), live = () => { const c = pool[liveAt % pool.length]; return eqRow(BUILD[c], `<b>${c}</b><span>and the other ${LETTERS.length - 1}, one after another</span>`, "live"); };
    if (!liveAt) liveAt = Math.max(0, pool.indexOf("K"));
    $("#eqs").innerHTML = `<div class="eq head"><b>Quarters</b><i></i><b>Bars</b><i></i><b>Dots and slits</b><i></i><b>Glyph</b></div>` +
      rows.map(([c, note]) => eqRow(BUILD[c], `<b>${c}</b><span>${note}</span>`)).join("") + `<div id="eqLive">${live()}</div>`;
    if ($("#buildNote")) $("#buildNote").innerHTML = `Read a row from left to right. Red is what the step adds or takes away; a faded cell is a step that glyph skips. Every glyph on this page is made by these steps, and stored as one line: R is <code>${esc(SET.R ? SET.R.st : "")}</code>.`;
    if (CALM || liveTimer) return;
    liveTimer = setInterval(() => { const box = $("#eqLive"); if (!box) return; const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || document.hidden) return; liveAt++; eqN = 1000 + liveAt; box.innerHTML = live(); }, 1100);
  }

  /* ================= 04 — rules: the simulator. Construction · the rules the samples share · the possibilities they allow ================= */
  let st = KIT.parse("1111||||"), refused = "", rules = [], letter = B0, openAll = false, kept = {}, keepNote = "";
  const SLANT = [[24, 16, 13], [25, 17, 12], [27, 20, 13], [26, 19, 14], [28, 21, 15], [29, 22, 14], [31, 18, 15], [30, 23, 12]];   // side × lean → from the centre line, from a golden crossing, to the corner
  const flip = (list, k) => list.includes(k) ? list.filter(v => v !== k) : [...list, k].sort((a, b) => a - b);
  const some = s => s.q.some(Boolean) || s.b.length > 0 || s.x.length > 0;
  const rulesOf = c => SET[c].rules.filter(r => r[4]).map(r => ({ id: r[4], want: !!r[0], text: r[1], off: false }));
  /* the rules handed to the generator. A count that was taken out ("dots: 2") stops being a fixed number, but the search still
     goes no further than that number: without it the generator would try one piece of the kind at most, and show less, not more. */
  let caps = {};
  const drop = (r, build) => { const m = r.want && r.id && r.id.match(/^n([bxds])=(\d+)$/); if (!m) return; const n = Math.max(+m[2], build ? build[m[1]].length : 0); if (n > 1) caps["n" + m[1]] = Math.max(caps["n" + m[1]] || 0, n); };
  const live = () => [...rules, ...Object.entries(caps).filter(([f]) => !rules.some(r => r.id.startsWith(f + "="))).map(([f, n]) => ({ id: `${f}<=${n}`, want: true }))];
  /* the rules in three groups: what the frame is, what the drawn shape reads as, and how many pieces of each kind */
  const GROUPS = [["Structure", /^(q\d=|adv=)/], ["Topology", /^(parts=|holes=|hole:|bays=|open:|c\d=)/], ["Detail", /./]];
  const groupOf = id => GROUPS.findIndex(([, re]) => re.test(id));
  const NW = ["no", "one", "two", "three", "four", "five", "six"], count = (n, w) => `${NW[n] || n} ${w}${n === 1 ? "" : "s"}`;
  function summary(gi, rs) {
    const on = rs.filter(r => !r.off && r.want), val = p => { const r = on.find(r => r.id.startsWith(p + "=")); return r ? r.id.slice(p.length + 1) : null; }, out = [], w = v => KIT.QW[v];
    if (rs.length && rs.every(r => r.off)) return "Off.";
    if (gi === 0) { const q = [0, 1, 2, 3].map(i => val("q" + i));
      if (q.every(v => v !== null)) out.push(q.every(v => v === q[0]) ? `all four quarters ${w(q[0])}` : q[0] === q[3] && q[1] === q[2] ? `left ${w(q[0])}, right ${w(q[1])}` : q[0] === q[1] && q[2] === q[3] ? `top ${w(q[0])}, bottom ${w(q[2])}` : q.map((v, i) => `${KIT.QN[i]} ${w(v)}`).join(", "));
      else q.forEach((v, i) => { if (v !== null) out.push(`${KIT.QN[i]} ${w(v)}`); });
      if (val("adv") === "0.5") out.push("half a square wide"); if (!out.length) out.push(rs.length ? "a whole square wide" : "any quarters"); }
    if (gi === 1) { const p = val("parts"); out.push(p && p !== "1" ? `${NW[+p] || p} separate pieces` : "one connected body");
      if (val("holes") !== null) out.push(count(+val("holes"), "enclosed counter")); if (val("bays") !== null) out.push(count(+val("bays"), "opening")); }
    if (gi === 2) { if (val("nd") !== null) out.push(count(+val("nd"), "dot")); const nb = val("nb"), nx = val("nx"); if (nb !== null || nx !== null) out.push(count(+nb + +nx, "bar")); if (val("ns") !== null) out.push(count(+val("ns"), "slit"));
      if (!out.length) out.push(rs.filter(r => !r.off).slice(0, 2).map(r => (r.want ? "" : "never ") + r.text).join("; ") || "any pieces"); }
    const t = out.join(", "); return t[0].toUpperCase() + t.slice(1) + ".";
  }
  /* the samples of a letter: the build in the set, the builds kept as examples in the study (samples.js), then the builds kept here. The rules are what all of them share:
     keeping a build takes out the rules it breaks, and the possibilities are drawn again from what is left. */
  const STUDY = window.SAMPLES520 || {}, samplesOf = c => [...new Set([SET[c].st, ...(STUDY[c] || []), ...(kept[c] || [])])];
  const passes = k => { const s = KIT.parse(k); return rules.every(r => GEN.holds(r, s)); };
  const keep = () => { const k = KIT.key(st);
    if (!some(st)) keepNote = "Nothing to keep yet: click a quarter.";
    else if (samplesOf(letter).includes(k)) keepNote = "Already a sample.";
    else { (kept[letter] = kept[letter] || []).push(k); const n = rules.length; rules.filter(r => !GEN.holds(r, st)).forEach(r => drop(r, st)); rules = rules.filter(r => GEN.holds(r, st)); const d = n - rules.length;
      keepNote = d ? `Kept. ${d} rule${d === 1 ? "" : "s"} this build breaks ${d === 1 ? "was" : "were"} taken out: the rules are what all samples share.` : "Kept. It follows every rule."; return changed(); }
    rulesUI(); };
  function rulesUI() {
    if (!GEN) return;
    const key = KIT.key(st);
    $("#smpOf").textContent = letter;
    $("#samples").innerHTML = samplesOf(letter).map((k, i) => { const ok = passes(k); return `<button class="smp${k === key ? " on" : ""}${ok ? "" : " out"}" data-k="${esc(k)}" title="${i ? ((kept[letter] || []).includes(k) ? "a build kept here" : "a build from the study") : "the build in the set"}${ok ? "" : ": the rules now exclude it"}">${fixed(KIT.parse(k))}</button>`; }).join("") +
      `<button class="smp add" data-keep="1" aria-label="keep the build in the square as a sample">+</button>`;
    $("#keepNote").textContent = keepNote || "saved beside the rules, as one more way the letter can be made";
    $("#ruleList").innerHTML = rules.map((r, i) => { const ok = some(st) && GEN.holds(r, st);
      return `<li class="${ok ? "ok" : "no"}"><i>${ok ? "✓" : "✗"}</i><span><b>${r.want ? "must" : "never"}</b> ${esc(r.text)}</span><button data-rx="${i}" aria-label="take this rule out">×</button></li>`; }).join("") || `<li class="none"><i></i><span>No rules left: every build passes.</span></li>`;
    $("#groups").innerHTML = GROUPS.map(([name], gi) => { const all = rules.filter(r => groupOf(r.id) === gi), bad = all.some(r => some(st) && !GEN.holds(r, st));
      return `<li class="${bad ? "no" : ""}"><small>0${gi + 1}</small><b>${name}</b><em>${all.length}</em><p>${esc(summary(gi, all))}</p></li>`; }).join("");
    const b = $("#allRules"); b.textContent = openAll ? "Show less −" : `View all ${rules.length} rules, take one out or add one +`; b.setAttribute("aria-expanded", openAll);
    const have = new Set(rules.map(r => r.id)); $("#factsWrap").hidden = !openAll; $("#ruleList").hidden = !openAll;
    $("#facts").innerHTML = some(st) ? GEN.facts(st).filter(f => !have.has(f.id) && !/^(hole|open):/.test(f.id) && !/^so:[NESW]=0$/.test(f.id)).map(f => `<button data-fact="${esc(f.id)}">${esc(f.text)}</button>`).join("") : "";
  }
  function bench() {
    const m = 60, vb = [-m, -m, K + 2 * m, K + 2 * m], L = layout(ONE, P, { [ONE]: p => ({ ...KIT.glyph(st, p), adv: 1 }) }), G = KIT.lines(P).map(v => v * K), l = P.l * K;
    const seg = k => { const c = G[k % 3]; return [[c, 0, c, l], [K, c, K - l, c], [c, K, c, K - l], [0, c, l, c]][k / 3 | 0]; };
    const sq = $("#sq"); sq.setAttribute("viewBox", vb.join(" "));
    sq.innerHTML = `<rect x="0" y="0" width="${K}" height="${K}" fill="none" stroke="var(--mark)" stroke-width="1" vector-effect="non-scaling-stroke" opacity=".45"/>` + inked(L, vb) +
      [0, 1, 2, 3].map(i => `<rect class="hitq" data-q="${i}" x="${i === 1 || i === 2 ? K / 2 : 0}" y="${i > 1 ? K / 2 : 0}" width="${K / 2}" height="${K / 2}"><title>${KIT.QN[i]}: ${KIT.QW[st.q[i]]}</title></rect>`).join("") +
      G.map(v => `<path class="gl" d="M${v} 0V${K}M0 ${v}H${K}"/>`).join("") +
      Array.from({ length: 12 }, (_, k) => { const [x0, y0, x1, y1] = seg(k), d = `M${x0} ${y0}L${x1} ${y1}`; return `<path class="ln${st.s.includes(k) ? " on" : ""}" d="${d}"/><path class="lnhit" data-s="${k}" d="${d}"><title>${KIT.NAMES.s(k)}</title></path>`; }).join("") +
      Array.from({ length: 9 }, (_, k) => `<circle class="pt${st.d.includes(k) ? " on" : ""}" data-d="${k}" cx="${G[k % 3]}" cy="${G[k / 3 | 0]}" r="24"><title>${KIT.NAMES.d(k)}</title></circle>`).join("");
    const thumb = (f, k, shape) => `<button data-${f}="${k}" class="${st[f].includes(k) ? "on" : ""}" title="${KIT.NAMES[f](k)}"><svg viewBox="-30 -30 ${K + 60} ${K + 60}" aria-hidden="true"><rect class="sq" width="${K}" height="${K}"/><path d="${pathOf(shape)}"/></svg></button>`;
    $("#tb").innerHTML = Array.from({ length: 8 }, (_, k) => thumb("b", k, KIT.bar(k, 0, P.t))).join("") + Array.from({ length: 4 }, (_, k) => thumb("x", k, KIT.axis(k, P.t))).join("");
    /* slanting slits: eight tiles, one per side and lean, in the order top · bottom · right · left. A tile shows the slit it holds
       (or the first it would cut); the dots are its three places along that side. */
    const SIDES = [0, 2, 1, 3];
    $("#ts").innerHTML = SIDES.map(sd => `<span>${KIT.NAMES.side[sd]}</span>`).join("") + SIDES.flatMap(sd => [0, 1].map(a => { const g = sd * 2 + a, ids = SLANT[g], on = ids.findIndex(k => st.s.includes(k));
      return `<button data-g="${g}" class="${on < 0 ? "" : "on"}" title="slanting slit from the ${KIT.NAMES.side[sd]}: click to cut, click again to move it along the side"><svg viewBox="-30 -30 ${K + 60} ${K + 60}" aria-hidden="true"><rect class="sq" width="${K}" height="${K}"/>` +
        `<path d="${pathOf(KIT.slit(ids[Math.max(on, 0)], P))}"/></svg><i>${ids.map((_, i) => `<b class="${i === on ? "on" : ""}"></b>`).join("")}</i></button>`; })).join("");
    $("#words").innerHTML = esc(some(st) ? KIT.words(st) : "Nothing yet: click a quarter.") + (refused ? `<br><span class="refused">${esc(refused)}</span>` : "");
    const n = Object.keys(mine).length; $("#back").style.display = n ? "" : "none";
    $("#mineNote").textContent = n ? `Yours, on this page only: ${Object.keys(mine).join(" ")}. The set itself is not changed.` : "";
    const key = KIT.key(st); $$("#wall .tile").forEach(t => t.classList.toggle("on", t.dataset.k === key));
    rulesUI();
  }
  /* what the rules that are switched on generate (generate.js): drawn and checked a little at a time */
  let job = null, limit = 0, shownN = 0, timer = 0, wait = 0, seen = false;
  function tell(busy) {
    if (!job) { $("#genN").textContent = ""; return $("#genNote").innerHTML = ""; }
    const o = job.info, out = o.i - o.found.length;
    $("#genN").textContent = num(shownN) + (o.done ? "" : " +");
    $("#genNote").innerHTML = `<span>${o.done ? `All ${num(o.total)} builds drawn and checked, ${num(out)} rejected.` : `${num(o.i)} of ${num(o.total)} builds drawn and checked${busy ? " …" : ""}.`}</span>`;
    const more = !busy && !o.done; $("#genMore").style.display = more ? "" : "none"; if (more) $("#genMore").textContent = `Generate more (${num(o.total - o.i)} builds not checked yet) +`;
  }
  const wallTile = c => { const k = KIT.key(c); return `<button class="tile${k === SET[letter].st ? " pick" : ""}${k === KIT.key(st) ? " on" : ""}" data-k="${esc(k)}" title="${esc(KIT.words(c))}">${fixed(c)}</button>`; };
  const wall = () => { if (job) $("#wall").innerHTML = job.info.found.slice(0, shownN).map(wallTile).join(""); };
  function generate(more) {
    if (!GEN) return; clearTimeout(timer); clearTimeout(wait);
    if (!more || !job) { job = GEN.start(live()); limit = 0; shownN = 0; $("#wall").innerHTML = ""; }
    limit += 48; $("#wall").classList.remove("old");
    const tick = () => { const t0 = performance.now(), f = job.info.found;
      while (performance.now() - t0 < (STILL ? 400 : 24) && !job.info.done && f.length < limit) job.more(30);
      if (f.length > shownN) { $("#wall").insertAdjacentHTML("beforeend", f.slice(shownN).map(wallTile).join("")); shownN = f.length; }
      const busy = !job.info.done && f.length < limit; tell(busy); if (busy) timer = setTimeout(tick, 0); };
    tick();
  }
  /* a rule switched: the forms on show no longer follow from the rules, so they are drawn again (once the part has been seen) */
  const changed = () => { rulesUI(); clearTimeout(timer); clearTimeout(wait); if (!seen) return; $("#wall").classList.add("old"); wait = setTimeout(() => generate(false), 280); };
  const loadLetter = c => { letter = c; st = copy(mine[c] || BUILD[c]); caps = {}; rules = rulesOf(c).filter(r => { const out = GEN && (kept[c] || []).map(k => KIT.parse(k)).filter(s => !GEN.holds(r, s)); if (out && out.length) out.forEach(s => drop(r, s)); return !(out && out.length); }); refused = ""; keepNote = ""; $("#from").value = c; $("#as").value = c; job = null; shownN = 0; $("#wall").innerHTML = ""; bench(); tell(); if (seen) generate(false); };
  /* never, in any build (checks.js): two slits overlapping, a slit running along an edge of the ink, a slit that does not run
     through ink. A slit that would do any of these is not added; a slit left doing so by a change to the frame is taken out with it. */
  const faults = c => { const g = KIT.glyph(c, P); return CHECK520.faults(g.body, g.cut.slice(c.d.length), P.w); };
  const toggle = t => { const d = t.dataset; let next; if (d.q) { const q = st.q.slice(); q[+d.q] = (q[+d.q] + 1) % 3; next = { ...st, q }; } else if (d.s) next = { ...st, s: flip(st.s, +d.s) }; else if (d.d) next = { ...st, d: flip(st.d, +d.d) };
    else if (d.b) next = { ...st, b: flip(st.b, +d.b) }; else if (d.x) next = { ...st, x: flip(st.x, +d.x) }; else return false;
    refused = ""; keepNote = ""; const f = faults(next);
    if (CHECK520.any(f)) {
      if (d.s && next.s.length > st.s.length) { refused = `Not added: ${f.overlap.length ? "it would overlap another slit" : f.step.length ? "it would run along an edge of the ink and leave a step" : "it would not run through ink"}.`; next = st; }
      else { const out = new Set([...f.step, ...f.air, ...f.overlap.map(([, j]) => j)]), gone = next.s.filter((_, i) => out.has(i)); next = { ...next, s: next.s.filter((_, i) => !out.has(i)) };
        refused = `Taken out with it: ${gone.map(KIT.NAMES.s).join(", ")}. It would have ${f.air.length && !f.step.length ? "been left with no ink to cut" : "run along an edge of the ink"}.`; }
    }
    st = next; bench(); return true; };
  /* the twenty slanting slits, by the side they leave through and the way they lean: two on the side, then the corner.
     Slits of one group lie side by side and overlap, so a group holds one at most; a click moves it to the next place that is free. */
  const cycle = g => { const ids = SLANT[g], i = ids.findIndex(k => st.s.includes(k)), base = st.s.filter(k => !ids.includes(k)); refused = "";
    for (let j = i + 1; j < ids.length; j++) { const next = { ...st, s: [...base, ids[j]].sort((a, b) => a - b) }; if (!CHECK520.any(faults(next))) { st = next; return bench(); } }
    if (i < 0) refused = "Not added: every place on that side would overlap another slit, run along an edge of the ink, or miss the ink."; else st = { ...st, s: base };
    bench(); };
  $("#sq").addEventListener("click", e => toggle(e.target));
  $("#win").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (b.id === "keep" || d.keep) return keep();
    keepNote = "";
    if (d.rx) { drop(rules[+d.rx]); rules.splice(+d.rx, 1); return changed(); }
    if (d.fact) { const f = GEN.facts(st).find(x => x.id === d.fact); if (f) rules.push({ id: f.id, want: true, text: f.text, off: false, added: true }); return changed(); }
    if (d.k) { st = KIT.parse(d.k); refused = ""; return bench(); }
    if (d.g) return cycle(+d.g);
    if (b.id === "allRules") { openAll = !openAll; return rulesUI(); }
    if (b.id === "genMore") return generate(true);
    refused = ""; if (d.start) { st = KIT.parse(d.start + "||||"); return bench(); }
    if (b.id === "use") { mine[$("#as").value] = copy(st); T = tableFor({ ...BUILD, ...mine }); return draw(); }
    if (b.id === "back") { mine = {}; T = tableFor(BUILD); return draw(); }
    toggle(b);
  });
  $("#from").addEventListener("change", () => loadLetter($("#from").value));

  /* ================= 05 — selection: every build of B that passes its rules, and the one that was chosen ================= */
  const COMPARE = { B: ["2112|||0,6|", "2112|||1,7|", "2112|||2,8|"] };
  let passing = null;                                                   // B's passing builds: from wall.js when it was made from these rules, else drawn here
  function selection() {
    const L = SET[B0], sig = rulesOf(B0).map(r => (r.want ? "" : "!") + r.id).join(","), W = (window.WALL520 || {})[B0];
    $$('[data-n="valid"]').forEach(e => { e.textContent = num(L.nAlts); });
    const count = [[L.tried, "Generated"], [Math.max(L.tried - L.nAlts, 0), "Rejected"], [L.nAlts, "Valid"], [1, "Selected"]].map(([n, w], i) => `<div class="${["", "out", "", "last"][i]}"><dt>${num(n)}</dt><dd>${w}</dd></div>`);
    $("#funnel").innerHTML = count.join("");
    if (!passing) passing = W && W.sig === sig ? W.keys : L.alts;      // (without the file: the twelve the study kept)
    if ($("#bwall")) $("#bwall").innerHTML = passing.map(k => `<div class="bt${k === L.st ? " on" : ""}">${fixed(KIT.parse(k))}</div>`).join("");
    if ($("#bwall")) $("#bwall").classList.toggle("few", passing.length <= 32);          // a small space: larger tiles, eight to a row
    const i = L.alts.indexOf(L.st), near = (COMPARE[B0] || []).every(k => L.alts.includes(k)) && COMPARE[B0].includes(L.st) ? COMPARE[B0] : [L.alts[i - 1], L.st, L.alts[i + 1]].filter(Boolean);
    const cuts = s => ["b", "x", "d", "s"].flatMap(f => s[f].map(KIT.NAMES[f])).map(t => t.replace(/^a /, "")).join(" · ");
    $("#compare").innerHTML = near.map(k => { const s = KIT.parse(k); return `<figure class="${k === L.st ? "on" : ""}">${fixed(s, { grid: true })}<figcaption><b>${k === L.st ? "Chosen" : "Passed"}</b><span>${esc(cuts(s))}</span><code>${esc(k)}</code></figcaption></figure>`; }).join("");
  }

  /* ================= 06 — typeface: the set, shown as glyphs, as construction, or as data ================= */
  const OPEN = k => k < 12 ? "NESW"[k / 3 | 0] : k < 16 ? ["NW", "NE", "ES", "SW"][k - 12] : k < 24 ? "NWNEESWS"[k - 16] : "NNEESSWW"[k - 24];   // the side a slit leaves through
  function sheet() {
    $("#sheet").innerHTML = LETTERS.map(c => `<div class="cell${mine[c] ? " mine" : ""}" data-c="${c}" title="${c}: open in the simulator">${svg(c, P, { guides: "grid", table: T })}<span>${c}${mine[c] ? " · yours" : SET[c].src === "picked" ? "" : " · not chosen yet"}</span><code>${esc(KIT.key(mine[c] || BUILD[c]))}</code></div>`).join("");
    const open = LETTERS.filter(c => SET[c].src !== "picked");
    $("#setNote").textContent = open.length ? `Not chosen yet: ${open.join(" ")}. Each stands as its first example, or as a generated build, until one is chosen.` : "";
  }
  function matrix() {
    const B = c => mine[c] || BUILD[c], short = s => s.replace(/^a /, "").replace("slanting slit", "slit 45°").replace(" on the ", " · ").replace(" from the ", " · ").replace(" to the ", " → ").replace(", ·", " ·");
    const rows = [], group = (title, list) => { if (list.length) rows.push({ title }, ...list); };
    group("quarters", KIT.QN.map((n, i) => ({ name: n, cell: c => ["", "r", "s"][B(c).q[i]] })));
    const used = (f, n, names) => Array.from({ length: n }, (_, k) => k).filter(k => LETTERS.some(c => B(c)[f].includes(k))).map(k => ({ name: short(names(k)), cell: c => B(c)[f].includes(k) ? "s" : "" }));
    group("bars", [...used("b", 8, KIT.NAMES.b), ...used("x", 4, KIT.NAMES.x)]);
    group("dots", used("d", 9, KIT.NAMES.d)); const sl = used("s", 32, KIT.NAMES.s); group("slits", sl);
    group("slits open to", [["N", "top"], ["E", "right"], ["S", "bottom"], ["W", "left"]].map(([k, w]) => ({ name: "the " + w, num: c => B(c).s.filter(i => OPEN(i).includes(k)).length })));
    $("#matrix").innerHTML = `<div class="mr mh"><span></span>${LETTERS.map(c => `<b>${c}</b>`).join("")}<span></span></div>` + rows.map(r => r.title ? `<div class="mr mt"><span>${r.title}</span></div>` :
      `<div class="mr"><span>${r.name}</span>${LETTERS.map(c => r.num ? `<i class="n">${r.num(c) || ""}</i>` : `<i class="${r.cell(c)}"></i>`).join("")}<em>${r.num ? LETTERS.reduce((n, c) => n + r.num(c), 0) : LETTERS.filter(c => r.cell(c)).length}</em></div>`).join("");
    $("#matrixNote").textContent = `Round cell: a round quarter. Square cell: a square quarter, or a piece in use. ${sl.length} of the 32 slits are used by at least one character. The last column counts a row.`;
  }
  $("#views").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; $$("#views button").forEach(x => x.classList.toggle("on", x === b)); $("#sheet").dataset.view = b.dataset.view; });
  $("#sheet").addEventListener("click", e => { const c = e.target.closest(".cell"); if (!c) return; loadLetter(c.dataset.c); $("#simulator").scrollIntoView({ block: "start", behavior: CALM ? "auto" : "smooth" }); });

  /* ================= 07 — playground: type, size, spacing; and every character swapped for another build that passed ================= */
  const STYLE0 = { corner: "round", cr: 0.5, slit: "straight", seg: 0.12, amp: 0.8, dot: "round", cap: 0 };
  const PRESETS = [["520", {}], ["Fillet", { cr: 0.2 }], ["Squircle", { corner: "squircle" }], ["Chamfer", { corner: "chamfer", cr: 0.26, dot: "diamond" }],
    ["Zigzag", { slit: "zigzag", seg: 0.1, amp: 0.9 }], ["Wave", { slit: "wave", seg: 0.19, amp: 0.9 }], ["Wedge", { slit: "wedge", amp: 0.8 }]];
  const LAB = { style: { ...STYLE0 } };                                // one style for the playground and the variations; both open on the logo's pieces
  const LP = () => ({ ...P, style: LAB.style });
  let gridOn = false, gridT = 0, sized = false;                      // the squares and their division, while the division moves
  let variants = null;                                                 // after "Regenerate": one build line per character typed, in order
  const charsOf = () => [...$("#text").value].filter(ch => /\S/.test(ch));
  function tester() {
    const size = +$("#size").value, lines = $("#text").value.split("\n"); let at = 0;
    const mx = -0.13 * size, sp = (0.42 + 2 * P.gap) * size;                 // undo each word's side padding; a space between words, ink to ink
    $("#sizeOut").textContent = size + " px"; $("#gapOut").textContent = P.gap.toFixed(3);
    const word = w => { const tbl = variants ? { ...T } : T, text = [...w].map((ch, i) => { const v = variants && variants[at + i]; if (!v || (ch === "i" && iDot && !mine.i)) return ch; const u = String.fromCharCode(0xE000 + i); tbl[u] = typed(KIT.parse(v)); return u; }).join("");
      at += [...w].length;
      return svg(text, { ...P, style: LAB.style }, { table: tbl, guides: gridOn ? "grid" : undefined }).replace(/aria-label="[^"]*"/, `aria-label="${esc(w)}"`).replace("<svg ",                 // a word never breaks: one too long for the line is scaled down to fit
        `<svg style="width:${(layout(text, P, tbl).width + 0.26) * size}px;max-width:calc(100% + ${-2 * mx}px);height:auto;margin:0 ${mx}px" `); };
    $("#tester").innerHTML = lines.map(line => `<div class="line" style="gap:${0.14 * size}px ${sp}px;margin:0 0 ${0.14 * size}px;padding:0 ${0.03 * size}px">` + line.split(/\s+/).filter(Boolean).map(word).join("") + `</div>`).join("");
    $("#regenBack").style.display = variants ? "" : "none";
  }
  /* the size at which the longest line fills the measure */
  function fit() { const units = Math.max(1, ...$("#text").value.split("\n").map(l => { const ws = l.split(/\s+/).filter(Boolean); return ws.reduce((n, w) => n + layout(w, P, T).width, 0) + Math.max(ws.length - 1, 0) * (0.42 + 2 * P.gap) + 0.06; }));
    const s = $("#size"); s.value = Math.max(+s.min, Math.min(+s.max, Math.floor($("#tester").clientWidth / units))); }
  $("#regen").addEventListener("click", () => { const before = variants || [];
    variants = charsOf().map((ch, i) => { const L = SET[ch] || SET[ch.toUpperCase()]; if (!L || mine[ch]) return ""; const pool = L.alts.filter(k => k !== (before[i] || L.st)); return pool.length ? pool[Math.random() * pool.length | 0] : ""; });
    tester(); });
  $("#regenBack").addEventListener("click", () => { variants = null; tester(); });
  $("#text").addEventListener("input", () => { variants = null; $("#labText").value = $("#text").value.replace(/\s+/g, " ").trim(); tester(); lab(); });
  $("#size").addEventListener("input", () => { sized = true; tester(); });
  if ("ResizeObserver" in window) { let w0 = 0; new ResizeObserver(() => { const w = $("#tester").clientWidth; if (w === w0) return; w0 = w; if (!sized) { fit(); tester(); } }).observe($("#tester")); }   // the line fills its measure again when the measure changes
  if (BUILD.i) { $("#iDot").checked = iDot; $("#iDot").addEventListener("change", e => { iDot = e.target.checked; T = tableFor({ ...BUILD, ...mine }); draw(); }); } else $("#iDot").closest("label").hidden = true;
  $("#vars").innerHTML = ["w", "l", "g", "d", "t"].map(k => { const [min, max, step, label] = RANGE[k];
    return `<label class="var"><code>${k}</code><small>${label.replace(/\s*\(.*\)/, "")}</small><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${P[k]}" aria-label="${label}"><output data-out="${k}"></output></label>`; }).join("");
  $("#vars").querySelector('[data-k="l"]').closest(".var").insertAdjacentHTML("afterend", `<label class="var"><code>e</code><small>slit end, round</small><input type="range" id="capTop" min="0" max="1" step="0.01" value="0" aria-label="How round the inner end of a slit is"><output>0.00</output></label>`);
  $("#capTop").addEventListener("input", e => { LAB.style.cap = +e.target.value; tester(); lab(); });
  $("#gap").value = P.gap;
  $("#gap").addEventListener("input", e => { P.gap = +e.target.value; draw(); });
  $("#vars").addEventListener("input", e => { const k = e.target.dataset.k; if (!k) return; P[k] = +e.target.value;
    if (k === "g") { gridOn = true; clearTimeout(gridT); gridT = setTimeout(() => { gridOn = false; $("#ratio").classList.remove("on"); tester(); }, 2200);
      $("#ratio").textContent = `division ${P.g.toFixed(3)}  ·  ${P.g.toFixed(3)} : ${(1 - P.g).toFixed(3)}  =  1 : ${((1 - P.g) / P.g).toFixed(3)}` + (Math.abs(P.g - DEFAULTS.g) < 0.0015 ? "  ·  golden" : ""); $("#ratio").classList.add("on"); }
    draw(); });
  const syncVars = () => { $$("#vars input").forEach(i => { i.value = P[i.dataset.k]; }); $("#gap").value = P.gap; };
  const resetAll = () => { Object.assign(P, DEFAULTS); LAB.style = { ...STYLE0 }; syncVars(); draw(); };
  $("#reset").addEventListener("click", resetAll);

  /* ================= 08 — variations: the same builds, drawn with other pieces =================
     The set is not touched: a build says which pieces and where. p.style (type520.js, kit.js) says what a piece looks like. */
  const LABUI = [                                                      // [title, style key, kinds, sliders: s = of the style, p = a variable]
    ["Quarter", "corner", ["round", "squircle", "chamfer", "scoop", "step"], [["s", "cr", "corner radius", 0, 0.5, 0.005]]],
    ["Slit", "slit", ["straight", "zigzag", "wave", "wedge"], [["s", "seg", "bend length", 0.05, 0.3, 0.005], ["s", "amp", "bend depth", 0, 1.5, 0.01], ["s", "cap", "slit end, round", 0, 1, 0.01], ["p", "w"], ["p", "l"]]],
    ["Dot", "dot", ["round", "square", "diamond"], [["p", "d"]]],
    ["Bar", "", [], [["p", "t"]]],
  ];
  const labInk = (key, dx = 0) => `<svg class="t520" ${SQV} xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(${dx * K} 0)">${inked(layout(ONE, LP(), tableOf(KIT.parse(key))), BIG)}</g><g class="guides"><rect width="${K}" height="${K}"/></g></svg>`;
  /* the module with one of its four quarters in ink: the quarter is a quarter of this, not a piece of its own */
  const labMod = () => { const ink = k => inked(layout(ONE, LP(), tableOf(KIT.parse(k))), BIG);
    return `<svg class="t520 mod" ${SQV} xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g class="rest">${ink("1111||||")}</g>${ink("1000||||")}<g class="guides"><rect width="${K}" height="${K}"/><path d="M${K / 2} 0V${K}M0 ${K / 2}H${K}"/></g></svg>`; };
  function lab() {
    if (!$("#lab")) return;
    const text = $("#labText").value.trim() || "TYPE 520", L = layout(text, LP(), T), ratio = (L.width + 0.26) / 1.1;
    $("#labLine").innerHTML = svg(text, LP(), { table: T }).replace("<svg ", `<svg style="width:min(100%, ${Math.round(ratio * 200)}px);height:auto" `);
    $("#labSet").innerHTML = LETTERS.map(c => svg(c, LP(), { table: T })).join("");
    $("#labUnit").innerHTML = $("#playUnit").innerHTML = `<figure>${labMod()}<figcaption>module / quarter</figcaption></figure>` + [["2222||||1,14", "slit", 0], ["2222|||4|", "dot", 0]].map(([k, w, dx]) => `<figure>${labInk(k, dx)}<figcaption>${w}</figcaption></figure>`).join("");
    const S = LAB.style, same = o => Object.keys(STYLE0).filter(k => k !== "cap").every(k => (k in o ? o[k] : STYLE0[k]) === S[k]);
    $$(".presets button").forEach(b => b.classList.toggle("on", same(PRESETS[+b.dataset.i][1])));
    $$("#labCtl .seg button").forEach(b => b.classList.toggle("on", S[b.parentNode.dataset.k] === b.dataset.v));
    $$("#labCtl input").forEach(i => { const v = i.dataset.s ? S[i.dataset.s] : P[i.dataset.p]; i.value = v; i.nextElementSibling.textContent = (+v).toFixed(i.dataset.s === "amp" ? 2 : 3); });
    const bends = S.slit === "zigzag" || S.slit === "wave";            // a slider that does nothing in this setting steps back
    $$("#labCtl .var").forEach(r => { const s = r.querySelector("input").dataset.s; r.classList.toggle("off", s === "seg" ? !bends : s === "amp" ? S.slit === "straight" : s === "cap" ? S.slit === "wave" : false); });
    const ct = $("#capTop"); if (ct) { ct.value = S.cap; ct.nextElementSibling.textContent = (+S.cap).toFixed(2); ct.closest(".var").classList.toggle("off", S.slit === "wave"); }
  }
  if ($("#lab")) {
    const chips = keep => PRESETS.map(([n], i) => keep(n) ? `<button data-i="${i}">${n}</button>` : "").join("");
    $("#labPresets").innerHTML = chips(() => true);
    $("#playPresets").innerHTML = chips(n => n !== "Zigzag" && n !== "Wave");   // the bent slits are shown in 07 only (Berrie, 12-24)
    $("#labCtl").innerHTML = LABUI.map(([title, key, kinds, rows]) => `<div class="lab-g"><h5>${title}</h5>` +
      (key ? `<div class="seg" data-k="${key}">${kinds.map(v => `<button data-v="${v}">${v}</button>`).join("")}</div>` : "") +
      rows.map(([at, k, label, min, max, step]) => { if (at === "p") [min, max, step, label] = RANGE[k];
        return `<label class="var"><code>${at === "p" ? k : ""}</code><small>${label.replace(/\s*\(.*\)/, "")}</small><input type="range" data-${at}="${k}" min="${min}" max="${max}" step="${step}" aria-label="${label}"><output></output></label>`; }).join("") + `</div>`).join("");
    [$("#labPresets"), $("#playPresets")].forEach(el => el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; LAB.style = { ...STYLE0, cap: LAB.style.cap, ...PRESETS[+b.dataset.i][1] }; tester(); lab(); }));
    $("#labCtl").addEventListener("click", e => { const b = e.target.closest(".seg button"); if (!b) return; LAB.style[b.parentNode.dataset.k] = b.dataset.v; tester(); lab(); });
    $("#labCtl").addEventListener("input", e => { const i = e.target; if (i.dataset.s) { LAB.style[i.dataset.s] = +i.value; tester(); lab(); } else if (i.dataset.p) { P[i.dataset.p] = +i.value; syncVars(); draw(); } });
    $("#labText").addEventListener("input", () => { $("#text").value = $("#labText").value; variants = null; tester(); lab(); });
    $("#labReset").addEventListener("click", resetAll);
  }

  /* ================= everything ================= */
  function last() {
    const n = LETTERS.length, rs = LETTERS.reduce((t, c) => t + SET[c].rules.length, 0), tried = LETTERS.reduce((t, c) => t + SET[c].tried, 0), picked = LETTERS.filter(c => SET[c].src === "picked").length;
    $("#last").innerHTML = `${n} characters. ${num(rs)} rules. ${num(tried)} candidates. <b>${picked === n ? "Each final form chosen by eye." : `${picked} final forms chosen by eye so far.`}</b>`;
  }
  function draw() {
    heroDraw(); heroSet(); HERO.slots.forEach((s, i) => s && slotSet(i, s));
    $$("[data-out]").forEach(o => { o.textContent = fmt(o.dataset.out, P[o.dataset.out]); });
    introName(); process(); pieces(); build(); bench(); wall(); selection(); sheet(); matrix(); tester(); lab();
  }
  const options = LETTERS.map(c => `<option>${c}</option>`).join(""); $("#from").innerHTML = options; $("#as").innerHTML = options;
  letter = B0; rules = rulesOf(B0); st = copy(BUILD[B0]); $("#from").value = $("#as").value = B0;
  $("#labText").value = $("#text").value.replace(/\s+/g, " ").trim(); intro(); discovery(); last(); draw(); fit(); tester(); tell(); film();
  /* the simulator draws its first forms when it is about to come into view */
  const first = () => { if (seen) return; seen = true; generate(false); };
  if (STILL || !("IntersectionObserver" in window)) first();
  else new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); first(); } }, { rootMargin: "600px 0px" }).observe($("#rules"));
  window.T520READY = true;
})();
