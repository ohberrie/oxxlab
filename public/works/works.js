/* Works — the plain portfolio at /works/.
   Nothing about a work is written here: titles, years and captions come from ../cases/data.js and ../cases/archive.data.js,
   pictures and text from ../cases/content/<id>.js.  Edit a work there and both doors change.
   What IS decided here, for this door only: which works show and in what order (ORDER), and which do not (SKIP). */
const CASES = "../cases/";
/* newest first; the same order as the home of /cases/ on 2026-12-30.  A work that is not named here follows, by year. */
const ORDER = ["mama2026", "idol", "soda", "e949", "e944", "e938", "e932", "e929", "e926", "e923", "e920", "e917", "e912",
               "mama", "mamazb1", "ald1", "e909", "e904", "denoise", "club520", "shaper", "jungdong", "saeng", "wave",
               "iland2", "workingstones", "aa", "coquimbo", "broadgate", "artbasel", "herbology", "hub", "youtube", "postcovid", "flow"];
/* not a picture work: the umbrella entry for the weekly stages (each stage is here itself), OXX Lab, and EXchange (no photograph yet) */
const SKIP = { stage: 1, lab: 1, hwanseung: 1 };

const ALL = [...PROJECTS, ...(typeof ARCHIVE === "undefined" ? [] : ARCHIVE)].filter(p => !SKIP[p.id]);
const rank = id => (ORDER.indexOf(id) + 1) || 999;
const WORKS = ALL.map((p, i) => [p, i]).sort((a, b) => rank(a[0].id) - rank(b[0].id) || b[0].year - a[0].year || a[1] - b[1]).map(a => a[0]);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const research = p => CASES + (p.href || "project.html?id=" + p.id);

/* ---------- index ---------- */
/* proposal, ?view=strip: the whole list as one line of small pictures.  Pointing at one (on a phone: the one nearest the middle) makes it large. */
function drawStrip(el) {
  document.body.classList.add("strip");
  const n = i => String(i + 1).padStart(2, "0");
  el.outerHTML = `<ul class="s-strip" id="strip">${WORKS.map((p, i) => `<li id="${p.id}"><a href="work.html?id=${p.id}">
    <span class="lab"><i>(${n(i)})</i>${esc(p.title)}<span>${esc(p.caption || "")}, ${p.year}</span></span>
    <img src="${CASES}assets/thumbs/${esc(p.thumb)}" alt="${esc(p.title)}"></a></li>`).join("")}</ul>
    <footer class="s-foot"><span>Works (${WORKS.length})</span><span>${Math.min(...WORKS.map(p => p.year))} – ${Math.max(...WORKS.map(p => p.year))}</span></footer>`;
  const strip = document.getElementById("strip"), items = [...strip.children];
  const pick = li => items.forEach(x => x.classList.toggle("on", x === li));
  const touch = matchMedia("(hover:none)").matches;
  if (touch) {
    const mid = () => { const c = innerWidth / 2; let best = null, d = 1e9; items.forEach(li => { const r = li.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - c); if (k < d) { d = k; best = li; } }); pick(best); };
    let t; strip.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(mid, 90); }, { passive: true });
    pick(items[0]);
  } else {
    items.forEach(li => li.addEventListener("mouseenter", () => pick(li)));
    strip.addEventListener("mouseleave", () => pick(null));
    strip.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { strip.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }
}

/* proposals 12-30, ?view=groups | matrix | wall: the index by year and kind (Berrie's sketch: "2026 production", "2025 commercial", "2026 stage").
   KIND is decided here for Works only, and is a DRAFT: which work is which kind is for Berrie to set. */
const KIND = { mama2026: "production", idol: "production", mama: "production", mamazb1: "production", iland2: "production",
  denoise: "commercial", club520: "commercial", jungdong: "commercial", herbology: "commercial",
  shaper: "research", saeng: "research",
  workingstones: "workshop", aa: "workshop", coquimbo: "workshop", broadgate: "workshop", artbasel: "workshop", wave: "workshop",
  hub: "academic", youtube: "academic", postcovid: "academic", flow: "academic" };
const KINDS = ["stage", "production", "commercial", "research", "workshop", "academic"];
const kind = p => KIND[p.id] || "stage";
let lanesReady = null;
/* The works Berrie puts first (her order for the research home's Images view, 2026-12-30), used by the plain and lead views; CORE is the one her practice turns on. */
const CORE = "shaper", FRONT = ["club520", "shaper", "mama", "denoise", "workingstones", "saeng"];
function drawKinds(el, view0) {
  const core = view0 === "core", view = core ? "groups" : view0;
  document.body.classList.add("mono", "v-" + view);
  const num = Object.fromEntries(WORKS.map((p, i) => [p.id, String(i + 1).padStart(2, "0")]));
  const th = (p, cap) => `<a class="x-th" href="work.html?id=${p.id}" data-t="(${num[p.id]}) ${esc(p.title)}, ${p.year} ${kind(p)}"><img src="${CASES}assets/thumbs/${esc(p.thumb)}" alt="${esc(p.title)}" loading="lazy"><span class="n">${cap ? esc(cap(p)) : "(" + num[p.id] + ") " + esc(p.title)}</span></a>`;
  const years = [...new Set(WORKS.map(p => p.year))];
  const foot = `<footer class="x-foot"><span id="read">Works (${WORKS.length})</span><span>${years[years.length - 1]} – ${years[0]}</span></footer>`;
  let html = "";
  if (view === "groups") {
    const groups = []; WORKS.filter(p => !core || p.id !== CORE).forEach(p => { const k = p.year + "|" + kind(p); let g = groups.find(x => x.k === k); if (!g) groups.push(g = { k, year: p.year, kind: kind(p), items: [] }); g.items.push(p); });
    // a long group is cut into rows of four, which then stand over one another; only the first carries the label
    const rows = groups.flatMap((g, gi) => { const out = []; for (let i = 0; i < g.items.length; i += 4) out.push({ ...g, gi, items: g.items.slice(i, i + 4), first: !i }); return out; });
    /* Lines about Berrie, set in the emptier stretches.  Every one is taken word for word from the About page (cases/about.html); placeholders until she writes her own. */
    // The first stands under her name: the About headline joined with the sentence on what she works on, from objects to performance spaces; it leads to About (Berrie, 2026-12-30).
    const NOTES = ["Designer exploring systems and forms. I design objects, installations, and performance spaces.", "Making reveals principles. Principles open new possibilities for making.", "My practice moves between creating forms and understanding the principles behind them.", "I am interested not only in what can be made, but in discovering new ways to make it.", "Designer & researcher · Seoul, South Korea"];
    // one size for a whole group, however many rows it is cut into; and every picture here is cut to 3:2, so a row reads as one band (Berrie, 2026-12-30)
    const SIZE = [1, 1.24, .82, 1, 1.24, .82, 1.1, .82, 1.24, 1, .82, 1.1];
    const every = Math.max(2, Math.round(rows.length / NOTES.length));
    const parts = []; let ni = 0;
    rows.forEach((g, i) => {
      if (i % every === 1 && ni < NOTES.length) { parts.push(ni ? `<a class="g note" href="${CASES}about.html"><small>(${"abcdef"[ni]})</small><p>${esc(NOTES[ni])}</p></a>`
        : `<a class="g note who" href="${CASES}about.html"><small>(a)</small><b>Berrie Oh</b><p>${esc(NOTES[0])}</p><i>About →</i></a>`); ni++; }
      parts.push(`<section class="g" style="--k:${SIZE[g.gi % SIZE.length]}"><div class="x-lab"${g.first ? "" : ' style="visibility:hidden"'}><small>${g.year}</small><b>${g.kind}</b></div><div class="row">${g.items.map(p => th(p)).join("")}</div></section>`);
    });
    // proposal "core": the thesis stands alone and large before everything else; the rest follows as before
    if (core) { const p = WORKS.find(x => x.id === CORE);
      parts.unshift(`<a class="g core" href="work.html?id=${p.id}"><span class="cp"><img src="${CASES}assets/shaper/fg_hero.webp" alt="${esc(p.title)}"></span><span class="ct"><small>${p.year} thesis</small><b>${esc(p.title)}</b><p>${esc(p.caption || "")}</p><span class="cs"><img src="${CASES}assets/shaper/shaper_forms.webp" alt=""></span><i>Open →</i></span></a>`); }
    html = `<main class="ga" id="ga"><div class="ga-in" id="gain">${parts.join("")}</div></main>`;
  } else if (view === "matrix") {
    html = `<main class="gb"><span class="yh"></span>${years.map(y => `<span class="yh">${y}<i>(${WORKS.filter(p => p.year === y).length})</i></span>`).join("")}
      ${KINDS.map(k => `<span class="ch">${k}<i>(${WORKS.filter(p => kind(p) === k).length})</i></span>` + years.map(y => { const c = WORKS.filter(p => p.year === y && kind(p) === k); return `<div class="cell${c.length ? "" : " none"}">${c.map(p => th(p)).join("")}</div>`; }).join("")).join("")}</main>`;
  } else {
    html = `<main class="gc">${years.map((y, i) => { const c = WORKS.filter(p => p.year === y); return (i ? '<span class="brk"></span>' : "") + `<div class="yr"><b>${y}</b><span>(${c.length}) works</span></div>` + c.map(p => th(p, q => kind(q))).join(""); }).join("")}</main>`;
  }
  el.outerHTML = html + foot;
  const ga = document.getElementById("ga");
  if (ga) {
    ga.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { ga.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
    /* Placing: three lanes, taken in an uneven turn, each row a little off its lane.  A row starts before the one ahead of it has ended (they are on different lanes,
       so they overlap along the screen), and never runs into the row before it on its own lane.  Time still reads left to right, roughly. */
    const inn = document.getElementById("gain"), gs = [...inn.children];
    const LANE = [0, 2, 1, 2, 0, 1, 0, 2, 1];
    const place = () => {
      const H = ga.clientHeight, mid = [.21, .5, .79].map(k => k * H), end = [0, 0, 0];
      let x = innerWidth * .123, max = 0, n = 0, last = -1;
      gs.forEach(g => {
        if (g.classList.contains("core")) { g.style.left = x + "px"; g.style.top = Math.round(H * .08) + "px"; g.style.height = Math.round(H * .78) + "px"; x += g.offsetWidth + 150; end[0] = end[1] = end[2] = x - 70; max = x; return; }
        const note = g.classList.contains("note"), w = g.offsetWidth, h = g.offsetHeight;
        // a row takes its lane in an uneven turn; a line of text goes to whichever lane has been empty longest
        const lane = note ? [0, 1, 2].filter(l => l !== last).sort((p, q) => end[p] - end[q])[0] : LANE[n++ % LANE.length];
        const left = note ? Math.max(end[lane] + 90, x - 420) : Math.max(x, end[lane] + 70);
        g.style.left = left + "px"; g.style.top = Math.max(8, Math.min(H - h - 8, mid[lane] - h / 2 + (note ? 0 : ((n * 37) % 29) - 14))) + "px"; g.dataset.lane = lane;
        end[lane] = left + w; max = Math.max(max, left + w); last = lane;
        if (!note) x = left + Math.max(230, w * .46);
      });
      inn.style.width = max + innerWidth * .3 + "px";
    };
    lanesReady = Promise.all([...inn.querySelectorAll("img")].map(i => { i.loading = "eager"; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }); })).then(place);
    addEventListener("resize", place);
    /* Pointing at a work: it grows, and its other photographs follow one another in it (stills from its gallery, not film). */
    const cache = {};
    const photos = id => cache[id] || (cache[id] = fetch(CASES + "content/" + id + ".js").then(r => r.text()).then(t => { const w = {}; new Function("window", t)(w); return photosOf(w.PAGE || {}).slice(0, 7).map(s => CASES + (s.thumb || s.src)); }).catch(() => []));
    inn.querySelectorAll(".x-th").forEach(a => {
      const id = new URL(a.href).searchParams.get("id"); let timer, over;
      a.addEventListener("mouseenter", async () => {
        const list = await photos(id); if (!a.matches(":hover") || list.length < 2) return;
        if (!over) { over = new Image(); over.className = "ov"; a.appendChild(over); }
        let n = 0; const step = () => { n = (n + 1) % list.length; const im = new Image(); im.onload = () => { over.src = im.src; over.classList.add("on"); }; im.src = list[n]; };
        step(); timer = setInterval(step, 850);
      });
      a.addEventListener("mouseleave", () => { clearInterval(timer); if (over) over.classList.remove("on"); });
    });
  }
  const read = document.getElementById("read"), rest = read.textContent;
  document.querySelectorAll(".x-th").forEach(a => { a.addEventListener("mouseenter", () => read.textContent = a.dataset.t); a.addEventListener("mouseleave", () => read.textContent = rest); });
}

function drawIndex(el) {
  const view = new URLSearchParams(location.search).get("view"), narrow0 = matchMedia("(max-width:700px)").matches;
  if (!narrow0 && ["groups", "matrix", "wall", "core"].includes(view)) return drawKinds(el, view);
  if (view === "plain" || view === "lead") return drawSimple(el, view);
  if (!narrow0 && view === "strip") return drawStrip(el);
  if (view !== "step") return drawOld(el);
  const card = p => `<li id="${p.id}"><a href="work.html?id=${p.id}">
    <span class="ph">${p.thumb ? `<img src="${CASES}assets/thumbs/${esc(p.thumb)}" alt="" loading="lazy">` : ""}</span>
    <span class="t"><b>${esc(p.title)}</b><span>${p.year}</span></span>
    <span class="c">${esc(p.caption || "")}</span></a></li>`;
  // two columns, filled in turn: newest top left, the next top right (lower), and so on.  On phones the columns are one list, so there the order is kept by flattening.
  const narrow = matchMedia("(max-width:700px)").matches;
  const cols = narrow ? [WORKS] : [WORKS.filter((_, i) => i % 2 === 0), WORKS.filter((_, i) => i % 2 === 1)];
  el.innerHTML = cols.map(c => `<ul class="w-col">${c.map(card).join("")}</ul>`).join("");
}

/* ---------- one work ---------- */
function drawWork() {
  const id = new URLSearchParams(location.search).get("id"), p = WORKS.find(w => w.id === id);
  if (!p) { location.replace("./"); return; }
  document.title = p.title + " — Berrie Oh";
  const s = document.createElement("script");
  s.src = CASES + "content/" + id + ".js";
  s.onload = s.onerror = () => build(p, window.PAGE || {});
  document.head.appendChild(s);
}

/* the photographs of a work: the opening picture, then the gallery; where a page has no gallery, its loose pictures */
function photosOf(page) {
  if (page.works) return page.works;   // a page may list its own slideshow for Works (content/club520.js)
  const blocks = page.sections ? page.sections.flatMap(sec => [{ t: "sec", title: sec.title }, ...(sec.blocks || [])]) : (page.blocks || []);
  const flat = !page.sections, hasGallery = blocks.some(b => b.t === "gallery" && b.items.length > 1);
  const shots = page.hero && page.hero.src ? [page.hero] : [];
  blocks.forEach(b => {
    if (b.t === "gallery") shots.push(...b.items);
    else if (b.t === "fig" && (flat || !hasGallery)) shots.push(b);
    else if (b.t === "plates" && !hasGallery) shots.push(...b.items);
  });
  const seen = {};
  return shots.filter(x => x && x.src && !seen[x.src] && (seen[x.src] = 1));
}

function build(p, page) {
  const meta = Object.assign(Object.fromEntries(page.meta || []), page.worksMeta);   // worksMeta: tags and place a page gives to Works only
  const blocks = page.sections ? page.sections.flatMap(sec => [{ t: "sec", title: sec.title }, ...(sec.blocks || [])]) : (page.blocks || []);
  const flat = !page.sections;

  const shots = photosOf(page);

  /* the words: everything written on a photo page; for a study (kind "system") only its opening, the rest is on its own page */
  const study = page.kind === "system" || !!p.href;
  const said = [];
  let stop = false;
  blocks.forEach(b => {
    if (stop) return;
    if (b.t === "sec") { if (study && said.some(x => x.t !== "h")) stop = true; else if (b.title && !/^(overview|gallery)$/i.test(b.title)) said.push({ t: "h", text: b.title }); }
    else if (["p", "lead", "quote"].includes(b.t)) said.push(b);
  });
  const text = said.filter((b, i) => b.t !== "h" || (said[i + 1] && said[i + 1].t !== "h"));
  const words = b => b.html != null ? b.html : esc(b.text);

  const year = String(meta.Year || p.year).replace(/\s*\(.*\)/, "");
  const tags = (meta.Tags || "").split(" · ").filter(Boolean);
  const facts = (page.meta || []).filter(([k]) => k !== "Tags");
  const chev = d => `<svg viewBox="0 0 26 44" fill="none" stroke="currentColor" stroke-width="1.6"><path d="${d}"/></svg>`;
  const arrow = flip => `<svg viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="1.2"${flip ? ' style="transform:scaleX(-1)"' : ""}><circle cx="23" cy="23" r="22"/><path d="M13 23h20M26 16l7 7-7 7"/></svg>`;

  document.getElementById("work").innerHTML = `
    <aside class="w-info">
      <a class="w-back" href="./#${p.id}" aria-label="All works">${chev("M22 2 4 22l18 20")}</a>
      <h1>${(t => { const i = t.indexOf(" — "); return i < 0 ? esc(t) : esc(t.slice(0, i)) + " <span>" + esc(t.slice(i + 3)) + "</span>"; })(page.title || p.title)}</h1>
      ${meta.Type ? `<div class="type">${esc(meta.Type)}</div>` : ""}
      <div class="where">${esc(year)}${meta.Location ? " " + esc(meta.Location) : ""}</div>
      ${tags.length ? `<ul class="w-tags">${tags.map(t => `<li>#${esc(t)}</li>`).join("")}</ul>` : ""}
      <button class="w-details" id="open"><i></i>Details</button>
    </aside>
    <section class="w-stage">
      <div class="w-shot" id="shot"></div>
      ${shots.length > 1 ? `<button class="w-arrow prev" id="prev" aria-label="Previous">${arrow(1)}</button><button class="w-arrow next" id="next" aria-label="Next">${arrow(0)}</button>` : ""}
      <div class="w-dots" id="dots">${shots.length > 1 ? shots.map((_, i) => `<button aria-label="Photo ${i + 1}"></button>`).join("") : ""}</div>
    </section>
    <div class="w-veil" id="veil"></div>
    <article class="w-sheet" id="sheet" aria-hidden="true">
      <button class="w-close" id="close" aria-label="Close">X</button>
      <h2>${esc(page.subtitle || page.title || p.title)}</h2>
      ${page.caption || p.caption ? `<p class="lead">${esc(page.caption || p.caption)}</p>` : ""}
      ${text.map(b => b.t === "h" ? `<h3>${esc(b.text)}</h3>` : `<p${b.t === "lead" ? ' class="lead"' : ""}>${words(b)}</p>`).join("")}
      <dl class="w-facts">${facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <a class="w-more" href="${research(p)}">${study ? "Read the full study" : "See it on the research map"} ↗</a>
    </article>`;

  /* slideshow: two stacked <img>, cross-faded; the next photo is fetched ahead */
  const shot = document.getElementById("shot"), dots = [...document.querySelectorAll("#dots button")];
  const a = new Image(), b = new Image(); shot.append(a, b);
  let n = 0, top = a;
  const src = i => CASES + shots[i].src;
  function show(i) {
    if (!shots.length) return;
    n = (i + shots.length) % shots.length;
    const next = top === a ? b : a;
    next.onload = () => { top.classList.remove("on"); next.classList.add("on"); top = next; };
    next.src = src(n); next.alt = shots[n].cap || "";
    dots.forEach((d, k) => d.classList.toggle("on", k === n));
    if (shots.length > 1) new Image().src = src((n + 1) % shots.length);
  }
  a.src = shots.length ? src(0) : ""; a.classList.add("on"); if (dots[0]) dots[0].classList.add("on");
  if (shots.length > 1) new Image().src = src(1);
  const on = (id, f) => { const el = document.getElementById(id); if (el) el.addEventListener("click", f); };
  on("prev", () => show(n - 1)); on("next", () => show(n + 1));
  dots.forEach((d, k) => d.addEventListener("click", () => show(k)));
  const open = v => { document.body.classList.toggle("open", v); document.getElementById("sheet").setAttribute("aria-hidden", String(!v)); };
  on("open", () => open(true)); on("close", () => open(false)); on("veil", () => open(false));
  addEventListener("keydown", e => {
    if (e.key === "Escape") open(false);
    else if (document.body.classList.contains("open")) return;
    else if (e.key === "ArrowRight") show(n + 1);
    else if (e.key === "ArrowLeft") show(n - 1);
  });
  let x0 = null;
  shot.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  shot.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(n + (dx < 0 ? 1 : -1)); x0 = null; });
}

/* Two quiet proposals (Berrie, 2026-12-30: "maybe simply, like my old site").
   plain: one even grid, a picture, the name and the year, nothing else.  lead: the same grid, but the thesis opens the page alone and large.
   Order in both: the works she puts first, then the rest as in ORDER. */
function drawSimple(el, view) {
  document.body.classList.add("simple", "v-" + view);
  const list = [...FRONT.map(id => WORKS.find(p => p.id === id)).filter(Boolean), ...WORKS.filter(p => !FRONT.includes(p.id))];
  const card = p => `<li id="${p.id}"><a href="work.html?id=${p.id}"><span class="ph">${p.thumb ? `<img src="${CASES}assets/thumbs/${esc(p.thumb)}" alt="" loading="lazy">` : ""}</span><span class="t"><b>${esc(p.title)}</b><span>${p.year}</span></span></a></li>`;
  const c = WORKS.find(p => p.id === CORE);
  const lead = view === "lead" && c ? `<a class="q-lead" href="work.html?id=${c.id}"><span class="ph"><img src="${CASES}assets/shaper/fg_hero.webp" alt="${esc(c.title)}"></span><span class="qt"><b>${esc(c.title)}</b><span>${c.year}</span><em>${esc(c.caption || "")}</em></span></a>` : "";
  el.className = "q"; el.innerHTML = lead + `<ul class="q-grid">${list.filter(p => !lead || p.id !== CORE).map(card).join("")}</ul>`;
}

/* The index as Berrie's old site had it (her screen recording, 2026-12-30: "this order and this feel, simply"):
   two columns filled in turn, every picture in its own proportion, under it the name and two small grey lines.
   OLD is the order read off the recording, left then right, row by row.  Not on the old site, placed by me: TYPE 520 (after DENOISE),
   ALL(H)OURS (after KickFlip), MAMA 2026 Osaka and Idol's Table (where the old "MAMA 2026 ALD1 VCR set" stood; that work has no page now). */
const OLD = ["e949", "e932", "e938", "e926", "mama", "shaper", "denoise", "club520", "e917", "e929", "e944", "e912", "soda", "e923", "e920", "e904", "e909", "ald1",
  "saeng", "mamazb1", "workingstones", "mama2026", "idol", "aa", "wave", "jungdong", "iland2", "herbology", "artbasel", "broadgate", "youtube", "coquimbo", "postcovid", "hub", "flow"];
/* Captions as on the old site (Berrie, 2026-12-30: "follow this format"): name, grey #tags, grey date and place.
   CAP[id] = [name, tags, date and place].  Read off her recording of the old list; names follow today's site where they differ
   (official artist spelling, MAMA 2025, episode numbers 926 / 929), years follow the work pages.  Works the old site did not have
   (TYPE 520, Idol's Table, MAMA 2026 Osaka) have no tags: none were ever written. */
const ST = n => [`MCountdown E.${n} stage`, "K-pop stage set design", "Sculptural Installation"], KR = "Seoul, South Korea";
const CAP = {
  e949: ["Collapsed Club - MEOVV", ST(949), "2026.10 " + KR], e932: ["Triangular Metronome - IZNA", ST(932), "2026.06 " + KR],
  e938: ["Rectangular Room - YEONJUN", ST(938), "2026.07 " + KR], e926: ["Circular Clock - PARK JIHOON", ST(926), "2026.05 " + KR],
  mama: ["MAMA 2025 Hong Kong", ["Computational", "Commercial set design", "Production design"], "2025 " + KR],
  shaper: ["SHAPER : Algorithmic Intuition", ["AI_computational", "Architecture", "Experimental"], "2024 " + KR],
  denoise: ["DENOISE - AIAA", ["AI_computational", "Sculptural Installation"], "2025 " + KR],
  club520: ["TYPE 520", ["Brand identity", "Computational typography", "Commercial"], "2025.06 South Korea"],
  e917: ["Blackhole - IVE", ST(917), "2026.03 " + KR], e929: ["Snake - TAEYONG", ST(929), "2026.05 " + KR],
  e944: ["E.944 Main Stage", ["MCountdown E.944 Main stage", "K-pop stage set design", "Sculptural Installation"], "2026.09 " + KR],
  e912: ["Freak Alarm - ALD1", ST(912), "2026 " + KR], soda: ["Soda - TWS", ST(944), "2026.09 " + KR],
  e923: ["Lovely Court - KickFlip", ST(923), "2026.04 " + KR], e920: ["DEAD MAN WALKING - ALL(H)OURS", ST(920), "2026 " + KR],
  e904: ["N THE FRONT - MONSTA X", ST(904), "2025 " + KR], e909: ["WE GO UP - BABYMONSTER", ST(909), "2025 " + KR],
  ald1: ["M2 ALD1 Showcase Stage", ["K-pop stage set design", "Sculptural Installation"], "2025 " + KR],
  saeng: ["SAENG", ["AI", "Physical_Computing", "Experimental", "Interactive Product Design"], "2024 " + KR],
  mamazb1: ["MAMA 2025 ZEROBASEONE VCR Set", ["Production design", "Film set design"], "2025 " + KR],
  workingstones: ["Working Stones", ["Stone masonry", "Workshop", "Academic-Built"], "2023 Dorset, United Kingdom"],
  mama2026: ["MAMA 2026 Osaka", [], "2026"], idol: ["Idol’s Table", [], "2026"],
  aa: ["THE CIRCLE : Maeda Hooke Park", ["Wood crafts", "Workshop", "Academic-Built"], "2023 Hooke, United Kingdom"],
  wave: ["The Wave", ["AI", "Fiction", "Experimental"], "2024 " + KR],
  jungdong: ["Jungdong High School Entrance", ["Sculptural Architecture", "Symbolic", "Professional-Built"], "2025 " + KR],
  iland2: ["I-LAND2 Set Design", ["Broadcast Showroom", "Interior", "Professional-Built"], "2024 " + KR],
  herbology: ["Elemental Herbology", ["Commercial Interior", "Showroom"], "2022 " + KR],
  artbasel: ["ART BASEL : Materiality of Art Fairs", ["Urban study", "Research", "Workshop"], "2023 Basel, Switzerland"],
  broadgate: ["Broadgate Circle : London", ["Urban study", "Study Mockup"], "2023 London, United Kingdom"],
  youtube: ["YOUTUBE : Find Yourself", ["Exhibition", "Showroom", "Interior"], "2022 " + KR],
  coquimbo: ["Coquimbo, Ironbelt", ["Architecture", "Urban study", "Cultural Space"], "2023 London, United Kingdom"],
  postcovid: ["Post-COVID Lifestyle Showroom", ["Interior", "Showroom"], "2021 " + KR],
  hub: ["The HUB", ["VR", "Interior", "UX/UI"], "2022 " + KR], flow: ["Flow", ["Community space", "Public realm", "Interior"], "2022 " + KR]
};
/* What a work shows while the pointer is on it: the moving picture that opens its page, where it has one; otherwise its gallery, one photo after another. */
const MOVE = { shaper: "assets/shaper/shaper_site.webp", denoise: "assets/denoise/v3_hero.gif", club520: "assets/club520/sequence.webp" };
const OWN = { club520: "club520-black.webp" };   // Works only: TYPE 520 as the white logo on black
function drawOld(el) {
  document.body.classList.add("simple", "v-old");
  const list = [...OLD.map(id => WORKS.find(p => p.id === id)).filter(Boolean), ...WORKS.filter(p => !OLD.includes(p.id))];
  const card = p => { const c = CAP[p.id] || [p.title, [], String(p.year)], th = OWN[p.id] || p.thumb;
    return `<li id="${p.id}"><a href="work.html?id=${p.id}" data-id="${p.id}"><span class="ph">${th ? `<img src="${CASES}assets/thumbs/${esc(th)}" alt="" loading="lazy">` : ""}</span><b>${esc(c[0])}</b>${c[1].length ? `<span class="tg">${c[1].map(t => `<i>#${esc(t)}</i>`).join("")}</span>` : ""}<span>${esc(c[2])}</span></a></li>`; };
  const narrow = matchMedia("(max-width:700px)").matches;
  const cols = narrow ? [list] : [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2 === 1)];
  el.className = "o"; el.innerHTML = cols.map(c => `<ul>${c.map(card).join("")}</ul>`).join("");
  if (!matchMedia("(hover:hover)").matches) return;
  const cache = {}, photos = id => cache[id] || (cache[id] = fetch(CASES + "content/" + id + ".js").then(r => r.text()).then(t => { const w = {}; new Function("window", t)(w); return photosOf(w.PAGE || {}).slice(0, 7).map(s => CASES + (s.thumb || s.src)); }).catch(() => []));
  el.querySelectorAll("a[data-id]").forEach(a => { const ph = a.querySelector(".ph"), id = a.dataset.id; let timer = 0, wait = 0, ov = null; const HOLD = 650;
    a.addEventListener("mouseenter", async () => {
      if (!ov) { ov = document.createElement("img"); ov.className = "ov"; ov.alt = ""; ph.appendChild(ov); }
      // the thumbnail stays a moment (HOLD) before anything else shows; what follows is fetched meanwhile
      const hold = new Promise(r => { wait = setTimeout(r, HOLD); });
      if (MOVE[id]) { const im = new Image(); im.src = CASES + MOVE[id]; await hold; if (!a.matches(":hover")) return; ov.src = im.src; ov.onload = () => a.matches(":hover") && ov.classList.add("on"); if (ov.complete) ov.classList.add("on"); return; }
      const [ps] = await Promise.all([photos(id), hold]); if (!a.matches(":hover") || ps.length < 2) return;
      let i = 0; const step = () => { i = (i + 1) % ps.length; const im = new Image(); im.onload = () => { if (a.matches(":hover")) { ov.src = ps[i]; ov.classList.add("on"); } }; im.src = ps[i]; };
      step(); timer = setInterval(step, 900);
    });
    a.addEventListener("mouseleave", () => { clearInterval(timer); clearTimeout(wait); if (ov) ov.classList.remove("on"); });
  });
}
