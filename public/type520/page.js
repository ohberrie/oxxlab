/* TYPE 520 page: draws every section from the variables (type520.js), the kit (kit.js) and the set (set.js), and redraws
   when a variable moves. The set is written by the study (type520/_study/rules.html); nothing about a letter is decided here. */
(() => {
  const { DEFAULTS, RANGE, layout, svg, inked, K } = TYPE520, KIT = KIT520, SET = (window.SET520 || { letters: {} }).letters;
  const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const P = { ...DEFAULTS };
  const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"].filter(c => SET[c]);
  const BUILD = Object.fromEntries(LETTERS.map(c => [c, KIT.parse(SET[c].st)]));
  let mine = {}, T = KIT.table(BUILD);                              // a visitor's own builds, by letter; the glyph table in use
  const ONE = "\u0001", tableOf = st => ({ [ONE]: p => KIT.glyph(st, p) });
  const one = (st, opt = {}) => svg(ONE, P, { ...opt, table: tableOf(st) }).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"');

  /* the logo's own outline (가로형.svg), in its file units: the 5's square starts at (34.89, 33.21), U = 124.22 */
  const LOGO = { x: 34.89, y: 33.21, u: 124.22, paths: [
    "M162.72,66.33h-10.78c4.55,8.65,7.17,18.52,7.17,28.96,0,34.31-27.82,62.13-62.09,62.13s-62.13-27.82-62.13-62.13v-11.08l43.3,31.77,8.69-11.8-51.99-38.18v-32.79h127.82v33.13Z",
    "M297.42,124.24v33.17h-65.73c-14.46,0-27.74-4.93-38.33-13.25l30.66-30.67-10.36-10.36-30.7,30.7c-8.35-10.63-13.36-23.99-13.36-38.56,0-34.31,27.82-62.09,62.09-62.09s62.13,27.78,62.13,62.09c0,10.47-2.62,20.3-7.17,28.96h10.78Z",
    "M366.77,33.19c-34.31,0-62.13,27.78-62.13,62.09s27.82,62.13,62.13,62.13,62.09-27.82,62.09-62.13-27.82-62.09-62.09-62.09ZM345.49,81.95c-4.55,0-8.21-3.7-8.21-8.21s3.66-8.25,8.21-8.25,8.21,3.7,8.21,8.25-3.66,8.21-8.21,8.21Z",
  ], dot: [428.91, 148.52, 8.02] };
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
  /* the variables, in two groups: those every letter of the set is drawn from, and those only the logo's numerals use */
  const VARS = [["The kit: every letter is drawn from these", ["g", "t", "w", "l", "d", "gap"]]];
  /* the side a slit leaves the square through (a slit to a corner opens to both of its sides) */
  const OPEN = k => k < 12 ? "NESW"[k / 3 | 0] : k < 16 ? ["NW", "NE", "ES", "SW"][k - 12] : k < 24 ? "NWNEESWS"[k - 16] : "NNEESSWW"[k - 24];
  const num = n => n.toLocaleString("en"), sup = n => String(n).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const uses = (f, k) => LETTERS.filter(c => BUILD[c][f].includes(k)).length;
  const fmt = (k, v) => k === "a" ? v.toFixed(1) + "°" : v.toFixed(3);

  /* ----- static parts ----- */
  $("#nums").innerHTML = NUMS.map(([k, name, note]) => `<tr><td>${k}</td><td data-num="${k}"></td><td><b>${name}</b> — ${note}</td></tr>`).join("");
  $("#vars").innerHTML = VARS.map(([, keys]) => keys.map(k => { const [min, max, step, label] = RANGE[k];
    return `<div class="var"><code>${k}</code><small>${label}</small><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${P[k]}" aria-label="${label}"><output data-out="${k}"></output></div>`; }).join("")).join("");
  const options = LETTERS.map(c => `<option>${c}</option>`).join(""); $("#from").innerHTML = options; $("#as").innerHTML = options;

  /* ----- 01: the logo over the numbers ----- */
  function overlay() {
    const L = layout("520.", P), pad = 0.16, vb = [-pad * K, -0.1 * K, (L.width + 2 * pad) * K, 1.2 * K], s = K / LOGO.u;
    return `<svg viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The logo outline over the rebuilt numerals">` + inked(L, vb) +
      `<g class="logo" transform="scale(${s}) translate(${-LOGO.x} ${-LOGO.y})">${LOGO.paths.map(d => `<path d="${d}"/>`).join("")}<circle cx="${LOGO.dot[0]}" cy="${LOGO.dot[1]}" r="${LOGO.dot[2]}"/></g></svg>`;
  }
  /* ----- hero: what the set is, in numbers ----- */
  function stats() {
    const rules = LETTERS.reduce((n, c) => n + SET[c].rules.length, 0), tried = LETTERS.reduce((n, c) => n + SET[c].tried, 0);
    $("#stats").innerHTML = [[LETTERS.length, "letters and numerals"], [57, "places for a piece"], [6, "variables"], [num(rules), "rules the letters keep"], [num(tried), "builds drawn and checked"]]
      .map(([n, w]) => `<div><dt>${n}</dt><dd>${w}</dd></div>`).join("");
  }
  /* ----- 02: the grammar: every place a piece can take, and how many letters use it ----- */
  const pathOf = shape => layout(ONE, P, { [ONE]: () => ({ adv: 1, body: [shape], cut: [] }) }).body[0];
  const gridD = () => KIT.lines(P).map(v => `M${v * K} 0V${K}M0 ${v * K}H${K}`).join("");
  const SQ = `viewBox="-12 -12 ${K + 24} ${K + 24}" aria-hidden="true"`;
  /* a piece in its square. Ink is drawn on an empty square; what is taken out is drawn out of a full one. */
  const piece = (shape, cut, n, grid) => `<div class="pc${cut ? " neg" : ""}${n ? "" : " off"}"><svg ${SQ}><rect class="sq" width="${K}" height="${K}"/>` +
    (grid ? `<path class="gd" d="${gridD()}"/>` : "") + `<path class="sh" d="${pathOf(shape)}"/></svg><i>${n || "·"}</i></div>`;
  const frameOf = key => layout(ONE, P, { [ONE]: p => ({ ...KIT.glyph(KIT.parse(key + "||||"), p), adv: 1, cut: [] }) }).body.map(d => `<path class="sh" d="${d}"/>`).join("");
  const quarters = (key, n) => `<div class="pc${n === 0 ? " off" : ""}"><svg ${SQ}><rect class="sq" width="${K}" height="${K}"/><path class="hf" d="M${K / 2} 0V${K}M0 ${K / 2}H${K}"/>${frameOf(key)}</svg>${n === undefined ? "" : `<i>${n}</i>`}</div>`;
  function grammar() {
    const most = f => Math.max(1, ...Array.from({ length: 32 }, (_, k) => uses(f, k))), tone = (f, k, m) => (0.03 + 0.42 * uses(f, k) / m).toFixed(2);
    const all = (f, n, shape) => { const m = most(f); return Array.from({ length: n }, (_, k) => `<path class="pl" style="fill-opacity:${tone(f, k, m)}" d="${pathOf(shape(k))}"/>`).join(""); };
    /* the 32 slits as their centre lines, from the crossing each starts on out to the side it leaves through */
    const lines = () => { const m = most("s"); return Array.from({ length: 32 }, (_, k) => { const b = CHECK520.band(KIT.slit(k, P), P.w), u = uses("s", k);
      return `<path class="sl" style="stroke-opacity:${(0.22 + 0.78 * u / m).toFixed(2)};stroke-width:${u ? 2.4 : 1}" d="M${b.x * K} ${b.y * K}L${(b.x + b.ux * b.len) * K} ${(b.y + b.uy * b.len) * K}"/>`; }).join("") +
      KIT.lines(P).flatMap(x => KIT.lines(P).map(y => `<circle class="cr" cx="${x * K}" cy="${y * K}" r="16"/>`)).join(""); };
    const fig = inner => `<svg ${SQ}><clipPath id="gsq"><rect width="${K}" height="${K}"/></clipPath><g clip-path="url(#gsq)">${inner}</g><rect class="sq" width="${K}" height="${K}"/></svg>`;
    const half = `<path class="hf" d="M${K / 2} 0V${K}M0 ${K / 2}H${K}"/>`, grid = `<path class="gd" d="${gridD()}"/>`;
    const term = (op, f, name, how, n) => `<i class="op">${op}</i><div class="term"><div class="fig">${f}</div><b>${name}</b><span>${how}</span><code>${n}</code></div>`;
    $("#grammar").innerHTML =
      term("", fig(frameOf("1201") + half), "quarter", "each of four: empty, round or square", `3${sup(4)}`) +
      term("+", fig(half + all("b", 8, k => KIT.bar(k, 0, P.t)) + all("x", 4, k => KIT.axis(k, P.t))), "bar", "on an edge of a quarter, or on a centre line", `2${sup(12)}`) +
      term("−", fig(grid + all("d", 9, k => KIT.dot(k, P))), "dot", "on a crossing of the grid", `2${sup(9)}`) +
      term("−", fig(grid + lines()), "slit", "from a crossing out through a side, straight or at 45°", `2${sup(32)}`) +
      `<i class="op">=</i><div class="term res"><div class="fig">${one(BUILD.B || BUILD[LETTERS[0]])}</div><b>letter</b><span>one choice in each</span><code>≈ 7.3 × 10${sup(17)}</code></div>` +
      `<p class="fnote">Each square shows every place its piece can take. The darker a place, the more of the ${LETTERS.length} letters use it.</p>`;
    const c = "B", st = BUILD[c] || BUILD[LETTERS[0]], parts = SET[c].st.split("|"), what = ["quarters: top left, top right, bottom right, bottom left (0 empty, 1 round, 2 square)", "bars on the outer edges", "bars on the centre lines", "dots, by crossing", "slits"];
    $("#keyfig").innerHTML = `<div class="kg">${one(st, { guides: "grid" })}</div><div><p class="kline">${c} = <b>${parts.map(p => p || "∅").join("</b><span>|</span><b>")}</b></p>` +
      `<ol>${parts.map((p, i) => `<li><code>${p || "∅"}</code>${what[i]}</li>`).join("")}</ol></div>`;
  }

  /* ----- 03: the process, one block per letter: rules → frames → builds tried → builds that pass → chosen ----- */
  let shown = ["B", "E", "R"].filter(c => SET[c]);
  if (shown.length < 3) shown = [...new Set([...shown, ...LETTERS.filter(c => SET[c].alts.length > 2), ...LETTERS])].slice(0, 3);
  function proc() {
    const rule = ([want, text, kind, , id]) => `<li class="${want ? "must" : "never"}${kind === "own" ? " own" : ""}"><i>${want ? "must" : "never"}</i><span>${esc(text)}</span><code>${esc(id || "by eye")}</code></li>`;
    const listOf = rs => rs.length ? `<ul>${rs.map(rule).join("")}</ul>` : `<p class="none">none written</p>`;
    const tiles = (keys, on, cls) => `<div class="tiles ${cls}">${keys.map(k => `<div class="tile${k === on ? " on" : ""}" title="${esc(KIT.words(KIT.parse(k)))}">${one(KIT.parse(k))}</div>`).join("")}</div>`;
    const more = (n, shownN, word) => n > shownN ? `<p class="count">+ ${num(n - shownN)} more ${word}</p>` : "";
    return shown.map(c => {
      const L = SET[c], st = BUILD[c], fk = KIT.key(KIT.frame(st)), fr = L.rules.filter(r => r[2] === "frame"), cr = L.rules.filter(r => r[2] !== "frame"), out = Math.max(L.tried - L.nAlts, 0);
      const step = (n, w, cls = "") => `<div class="${cls}"><b>${num(n)}</b><span>${w}</span></div>`;
      return `<article class="pl"><header><div class="name">${c}</div><code class="key">${esc(L.st)}</code>` +
        `<div class="funnel">${step(L.rules.length, "rules")}<i>→</i>${step(L.nFrames, L.nFrames === 1 ? "frame fits" : "frames fit")}<i>→</i>${step(L.tried, "builds drawn")}<i>→</i>${step(out, "rejected", "out")}<i>→</i>${step(L.nAlts, L.nAlts === 1 ? "passes" : "pass")}<i>→</i>${step(1, "chosen", "last")}</div></header>` +
        `<div class="pb"><div><h4>1 · Rules for the frame</h4>${listOf(fr)}</div>` +
        `<div><h4>2 · Frames that fit</h4>${tiles(L.frames, fk, "f")}${more(L.nFrames, L.frames.length, "frames")}</div>` +
        `<div><h4>3 · Rules for the cuts</h4>${listOf(cr)}</div>` +
        `<div><h4>4 · Builds that pass every rule</h4>${tiles(L.alts, L.st, "a")}${more(L.nAlts, L.alts.length, "builds")}</div>` +
        `<div class="res"><h4>5 · Chosen</h4>${one(st, { guides: "grid" })}</div></div></article>`; }).join("");
  }
  const picker = () => { $("#pick").innerHTML = LETTERS.map(c => `<button data-c="${c}"${shown.includes(c) ? ' class="on"' : ""}>${c}</button>`).join(""); };
  $("#pick").addEventListener("click", e => { const c = e.target.dataset.c; if (!c) return; shown = shown.includes(c) ? (shown.length > 1 ? shown.filter(x => x !== c) : shown) : [...shown, c].slice(-3); picker(); $("#proc").innerHTML = proc(); });

  /* ----- 06: the tester and the bench ----- */
  function tester() {
    const size = +$("#size").value, lines = $("#text").value.split("\n");
    const mx = -0.13 * size, sp = (0.42 + 2 * P.gap) * size;                 // undo each word's side padding; a space between words
    $("#sizeOut").textContent = size + " px";
    $("#tester").innerHTML = lines.map(line => `<div class="line" style="gap:${0.14 * size}px ${sp + 2 * -mx}px;margin:0 0 ${0.14 * size}px;padding:0 ${0.03 * size}px">` +
      line.split(/\s+/).filter(Boolean).map(word => svg(word, P, { table: T }).replace("<svg ",                 // a word never breaks: one too long for the line is scaled down to fit
        `<svg style="width:${(layout(word, P, T).width + 0.26) * size}px;max-width:calc(100% + ${-2 * mx}px);height:auto;margin:0 ${mx}px" `)).join("") + `</div>`).join("");
  }
  let st = KIT.parse("1111||||"), refused = "";
  const SLANT = [[16, 24, 13], [17, 25, 12], [20, 27, 13], [19, 26, 14], [21, 28, 15], [22, 29, 14], [18, 31, 15], [23, 30, 12]];   // side × lean → along the side, ending in the corner
  const copy = s => ({ q: s.q.slice(), b: s.b.slice(), x: s.x.slice(), d: s.d.slice(), s: s.s.slice() });
  const flip = (list, k) => list.includes(k) ? list.filter(v => v !== k) : [...list, k].sort((a, b) => a - b);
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
    $("#ts").innerHTML = ["", "top", "right", "bottom", "left"].map(w => `<span>${w}</span>`).join("") + [0, 1].map(a => `<span>${"/\\"[a]}</span>` + [0, 1, 2, 3].map(sd => { const g = sd * 2 + a, ids = SLANT[g], on = ids.findIndex(k => st.s.includes(k));
      return `<button data-g="${g}" class="${on < 0 ? "" : "on"}" title="slanting slits from the ${KIT.NAMES.side[sd]}: click to move along the side"><svg viewBox="-30 -30 ${K + 60} ${K + 60}" aria-hidden="true"><rect class="sq" width="${K}" height="${K}"/>` +
        ids.map((k, i) => `<path class="${i === on ? "" : "ghost"}" d="${pathOf(KIT.slit(k, P))}"/>`).join("") + `</svg><i>${ids.map((_, i) => `<b class="${i === on ? "on" : ""}"></b>`).join("")}</i></button>`; }).join("")).join("");
    $("#words").innerHTML = esc(st.q.some(Boolean) || st.b.length || st.x.length ? KIT.words(st) : "Nothing yet: click a quarter.") + (refused ? `<br><span class="refused">${esc(refused)}</span>` : "");
    const n = Object.keys(mine).length; $("#back").style.display = n ? "" : "none";
    $("#mineNote").textContent = n ? `Yours, on this page only: ${Object.keys(mine).join(" ")}. The set itself is not changed.` : "";
    rulesUI();
  }
  /* ----- the simulator's rules and what they generate (generate.js) ----- */
  const GEN = window.GEN520, some = s => s.q.some(Boolean) || s.b.length > 0 || s.x.length > 0;
  let rules = [], job = null, limit = 0, shownN = 0, timer = 0;
  const rulesOf = c => SET[c].rules.filter(r => r[4]).map(r => ({ id: r[4], want: !!r[0], text: r[1] }));
  function rulesUI() {
    if (!GEN) return;
    $("#rules").innerHTML = rules.length ? rules.map((r, i) => { const ok = some(st) && GEN.holds(r, st);
      return `<li class="${ok ? "ok" : "no"}"><i>${ok ? "✓" : "✗"}</i><button data-rw="${i}" class="${r.want ? "" : "never"}" title="switch between must and never">${r.want ? "must" : "never"}</button><span>${esc(r.text)}</span><button data-rx="${i}" aria-label="take this rule out">×</button></li>`; }).join("")
      : `<li class="none">No rules. Click a line below to make one.</li>`;
    const have = new Set(rules.map(r => r.id));
    $("#facts").innerHTML = some(st) ? GEN.facts(st).filter(f => !have.has(f.id) && !/^(hole|open):/.test(f.id) && !/^so:[NESW]=0$/.test(f.id)).map(f => `<button data-fact="${esc(f.id)}">${esc(f.text)}</button>`).join("") : "";
  }
  const WHY = { fault: "have slits overlapping or along an edge", near: "have cuts too close", rule: "go against a rule", loose: "are not one piece of ink", idle: "have a cut that takes nothing away", thin: "leave ink too thin", same: "repeat a shape" };
  function tell(busy) {
    if (!job) return $("#genNote").innerHTML = rules.length ? `<b>${rules.length}</b> rules are ready.` : "No rules: everything the kit can make will be tried.";
    const o = job.info, gone = Object.keys(WHY).filter(k => o.out[k]).map(k => `<b>${num(o.out[k])}</b> ${WHY[k]}`).join(", ");
    $("#genNote").innerHTML = `<b>${num(o.total)}</b> builds fit the rules about pieces. ${o.done ? "All" : `<b>${num(o.i)}</b>`} checked${gone ? `; left out: ${gone}` : ""} → <b>${num(shownN)}</b> different shapes${busy ? " …" : ""}`;
    const more = !busy && !o.done; $("#genMore").style.display = more ? "" : "none"; if (more) $("#genMore").textContent = `generate more (${num(o.total - o.i)} not checked yet)`;
  }
  const wallTile = (c, i) => `<button class="tile" data-w="${i}" title="${esc(KIT.words(c))}">${one(c)}</button>`;
  const wall = () => { if (job) $("#wall").innerHTML = job.info.found.slice(0, shownN).map(wallTile).join(""); };
  function generate(more) {
    if (!GEN) return; clearTimeout(timer);
    if (!more || !job) { job = GEN.start(rules); limit = 0; shownN = 0; $("#wall").innerHTML = ""; }
    limit += 72; $("#wall").classList.remove("old");
    const tick = () => { const t0 = performance.now(), f = job.info.found;
      while (performance.now() - t0 < 28 && !job.info.done && f.length < limit) job.more(30);
      if (f.length > shownN) { $("#wall").insertAdjacentHTML("beforeend", f.slice(shownN).map((c, i) => wallTile(c, shownN + i)).join("")); shownN = f.length; }
      const busy = !job.info.done && f.length < limit; tell(busy); if (busy) timer = setTimeout(tick, 0); };
    tick();
  }
  const changed = () => { clearTimeout(timer); if (job) { $("#wall").classList.add("old"); $("#genNote").innerHTML = "The rules changed since this was generated. Press Generate again."; $("#genMore").style.display = "none"; } else tell(); rulesUI(); };
  const loadLetter = c => { st = copy(mine[c] || BUILD[c]); rules = rulesOf(c); refused = ""; $("#from").value = c; $("#as").value = c; job = null; shownN = 0; clearTimeout(timer); $("#wall").innerHTML = ""; bench(); tell(); };
  /* never, in any build (checks.js): two slits overlapping, or a slit running along an edge of the ink. A slit that would do
     either is not added; a slit left doing so by a change to the frame is taken out with it. */
  const faults = c => { const g = KIT.glyph(c, P); return CHECK520.faults(g.body, g.cut.slice(c.d.length), P.w); };
  const toggle = t => { const d = t.dataset; let next; if (d.q) { const q = st.q.slice(); q[+d.q] = (q[+d.q] + 1) % 3; next = { ...st, q }; } else if (d.s) next = { ...st, s: flip(st.s, +d.s) }; else if (d.d) next = { ...st, d: flip(st.d, +d.d) };
    else if (d.b) next = { ...st, b: flip(st.b, +d.b) }; else if (d.x) next = { ...st, x: flip(st.x, +d.x) }; else return false;
    refused = ""; const f = faults(next);
    if (CHECK520.any(f)) {
      if (d.s && next.s.length > st.s.length) { refused = `Not added: ${f.overlap.length ? "it would overlap another slit" : "it would run along an edge of the ink and leave a step"}.`; next = st; }
      else { const out = new Set([...f.step, ...f.overlap.map(([, j]) => j)]), gone = next.s.filter((_, i) => out.has(i)); next = { ...next, s: next.s.filter((_, i) => !out.has(i)) };
        refused = `Taken out with it: ${gone.map(KIT.NAMES.s).join(", ")}. It would have run along an edge of the ink.`; }
    }
    st = next; bench(); return true; };
  /* the twenty slanting slits, by the side they leave through and the way they lean: two on the side, then the corner.
     Slits of one group lie side by side and overlap, so a group holds one at most; a click moves it to the next place that is free. */
  const cycle = g => { const ids = SLANT[g], i = ids.findIndex(k => st.s.includes(k)), base = st.s.filter(k => !ids.includes(k)); refused = "";
    for (let j = i + 1; j < ids.length; j++) { const next = { ...st, s: [...base, ids[j]].sort((a, b) => a - b) }; if (!CHECK520.any(faults(next))) { st = next; return bench(); } }
    if (i < 0) refused = "Not added: every place on that side would overlap another slit, or run along an edge of the ink."; else st = { ...st, s: base };
    bench(); };
  $("#sq").addEventListener("click", e => toggle(e.target));
  $("#win").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.rw) { rules[+d.rw].want = !rules[+d.rw].want; return changed(); }
    if (d.rx) { rules.splice(+d.rx, 1); return changed(); }
    if (d.fact) { const f = GEN.facts(st).find(x => x.id === d.fact); if (f) rules.push({ id: f.id, want: true, text: f.text }); return changed(); }
    if (d.w) { st = copy(job.info.found[+d.w]); refused = ""; return bench(); }
    if (d.g) return cycle(+d.g);
    if (b.id === "clear") { rules = []; return changed(); }
    if (b.id === "gen") return generate(false); if (b.id === "genMore") return generate(true);
    refused = ""; if (d.start) { st = KIT.parse(d.start + "||||"); return bench(); }
    if (b.id === "use") { mine[$("#as").value] = copy(st); T = KIT.table({ ...BUILD, ...mine }); return draw(); }
    if (b.id === "back") { mine = {}; T = KIT.table(BUILD); return draw(); }
    toggle(b);
  });
  $("#from").addEventListener("change", () => loadLetter($("#from").value));

  /* ----- everything ----- */
  function sheet() {
    const guides = $("#guides").checked ? "grid" : false;
    $("#sheet").innerHTML = LETTERS.map(c => `<div class="cell${mine[c] ? " mine" : ""}" data-c="${c}">${svg(c, P, { guides, table: T })}<span>${c}${mine[c] ? " · yours" : SET[c].src === "picked" ? "" : " · not chosen yet"}</span><code>${esc(KIT.key(mine[c] || BUILD[c]))}</code></div>`).join("");
    const open = LETTERS.filter(c => SET[c].src !== "picked");
    $("#setNote").textContent = open.length ? `Not chosen yet: ${open.join(" ")}. Each stands as its first example, or as a generated build, until one is chosen.` : "";
  }
  function matrix() {
    const B = c => mine[c] || BUILD[c], short = s => s.replace(/^a /, "").replace("slanting slit", "slit 45°").replace(" on the ", " · ").replace(" from the ", " · ").replace(" to the ", " → ");
    const rows = [], group = (title, list) => { if (list.length) rows.push({ title }, ...list); };
    group("quarters", KIT.QN.map((n, i) => ({ name: n, cell: c => ["", "r", "s"][B(c).q[i]] })));
    const used = (f, n, names) => Array.from({ length: n }, (_, k) => k).filter(k => LETTERS.some(c => B(c)[f].includes(k))).map(k => ({ name: short(names(k)), cell: c => B(c)[f].includes(k) ? "s" : "" }));
    group("bars", [...used("b", 8, KIT.NAMES.b), ...used("x", 4, KIT.NAMES.x)]);
    group("dots", used("d", 9, KIT.NAMES.d)); const sl = used("s", 32, KIT.NAMES.s); group("slits", sl);
    group("slits open to", [["N", "top"], ["E", "right"], ["S", "bottom"], ["W", "left"]].map(([k, w]) => ({ name: "the " + w, num: c => B(c).s.filter(i => OPEN(i).includes(k)).length })));
    $("#matrix").innerHTML = `<div class="mr mh"><span></span>${LETTERS.map(c => `<b>${c}</b>`).join("")}<span></span></div>` + rows.map(r => r.title ? `<div class="mr mt"><span>${r.title}</span></div>` :
      `<div class="mr"><span>${r.name}</span>${LETTERS.map(c => r.num ? `<i class="n">${r.num(c) || ""}</i>` : `<i class="${r.cell(c)}"></i>`).join("")}<em>${r.num ? LETTERS.reduce((n, c) => n + r.num(c), 0) : LETTERS.filter(c => r.cell(c)).length}</em></div>`).join("");
    $("#matrixNote").textContent = `Round cell: a round quarter. Square cell: a square quarter, or a piece in use. ${sl.length} of the 32 slits are used by at least one letter. The last column counts a row.`;
  }
  /* 05: one square with every variable marked on it */
  function varfig() {
    const st = KIT.parse("1111|0||6|4"), m = 190, k = v => v * K, f = v => v.toFixed(3), g = P.g, off = 70, VB = [-m - 190, -m + 40, K + 2 * m + 380, K + 2 * m - 80], labels = [];   // the labels are HTML over the drawing, so they keep their size
    const dim = (x0, y0, x1, y1, label, tx, ty, anchor = "middle") => { const v = x0 === x1, tk = 14;
      return `<path d="M${x0} ${y0}L${x1} ${y1}M${v ? x0 - tk : x0} ${v ? y0 : y0 - tk}L${v ? x0 + tk : x0} ${v ? y0 : y0 + tk}M${v ? x1 - tk : x1} ${v ? y1 : y1 - tk}L${v ? x1 + tk : x1} ${v ? y1 : y1 + tk}"/>` + (labels.push(`<span class="${anchor}" style="left:${((tx - VB[0]) / VB[2] * 100).toFixed(2)}%;top:${((ty - 12 - VB[1]) / VB[3] * 100).toFixed(2)}%">${label}</span>`), ""); };
    const body = one(st).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    const fig = `<svg class="t520" viewBox="${VB.join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The variables, marked on one square">` + body +
      `<g class="guides"><rect width="${K}" height="${K}"/><path d="${gridD()}"/></g><g class="dims">` +
      dim(0, -off, k(g), -off, `<b>g</b> ${f(g)}`, k(g) / 2, -off - 26) +
      dim(-off, 0, -off, k(P.t), `<b>t</b> ${f(P.t)}`, -off - 22, k(P.t) / 2 + 12, "end") +
      dim(K + off, k(0.5 - P.w / 2), K + off, k(0.5 + P.w / 2), `<b>w</b> ${f(P.w)}`, K + off + 24, k(0.5) + 12, "start") +
      dim(k(1 - P.l), K + off, K, K + off, `<b>l</b> ${f(P.l)}`, k(1 - P.l / 2), K + off + 50) +
      dim(-off, k(1 - g - P.d), -off, k(1 - g + P.d), `<b>2d</b> ${f(2 * P.d)}`, -off - 22, k(1 - g) + 12, "end") +
      `<path class="ext" d="M${k(g)} ${-off}V0M${-off} ${k(P.t)}H0M${K} ${k(0.5 - P.w / 2)}H${K + off}M${K} ${k(0.5 + P.w / 2)}H${K + off}M${k(1 - P.l)} ${k(0.5)}V${K + off}M${-off} ${k(1 - g - P.d)}H${k(g)}M${-off} ${k(1 - g + P.d)}H${k(g)}"/></g></svg>`;
    $("#varfig").innerHTML = fig + labels.join("");
  }
  function draw() {
    $("#hero").innerHTML = svg("TYPE 520", P, { table: T });
    $("#overlay").innerHTML = overlay();
    NUMS.forEach(([k]) => { $(`[data-num="${k}"]`).textContent = fmt(k, DEFAULTS[k]); });
    Object.keys(RANGE).forEach(k => { const o = $(`[data-out="${k}"]`); if (o) o.textContent = fmt(k, P[k]); });
    stats(); grammar(); picker(); $("#proc").innerHTML = proc();
    sheet(); matrix(); varfig(); tester(); bench(); wall();
  }
  $("#sheet").addEventListener("click", e => { const c = e.target.closest(".cell"); if (!c) return; const ch = c.dataset.c; loadLetter(ch); $("#win").scrollIntoView({ block: "start", behavior: "smooth" }); });
  $("#vars").addEventListener("input", e => { const k = e.target.dataset.k; if (k) { P[k] = +e.target.value; draw(); } });
  $("#reset").addEventListener("click", () => { Object.assign(P, DEFAULTS); document.querySelectorAll("#vars input").forEach(i => { i.value = P[i.dataset.k]; }); draw(); });
  $("#guides").addEventListener("change", sheet);
  $("#text").addEventListener("input", tester);
  $("#size").addEventListener("input", tester);
  rules = rulesOf(SET.B ? "B" : LETTERS[0]); st = copy(BUILD[SET.B ? "B" : LETTERS[0]]); $("#from").value = $("#as").value = SET.B ? "B" : LETTERS[0];
  draw(); tell();
})();
