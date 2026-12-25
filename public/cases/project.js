/* Ohfromzero — project page.  project.html?id=<project id from data.js>
   Content comes from content/<id>.js (window.PAGE); without it the page is the top block only.
   The page is static on purpose: no scroll effects, no lightbox, nothing to operate —
   except a `live` block, where a rule that a project runs on can be tried (live/<src>.js).

   Since 2026-12-14 every project page stands on the SHAPER page's layout (shaper.css; what is particular to these
   pages is at the end of project.css, under ".proj"): the picture across the window, the name with one sentence
   beside it and the facts under it, then sections with a number and a title on the left edge of a 1200 px page,
   text in a 700 px column, pictures across the 1200, the gallery, and the way on.
   The Figma frames on "Final Project pages" were brought onto this layout first (tools/figma/to-shaper-layout.js).

   PAGE = { kind, top, caption, meta: [[k, v]], hero: {src, w, h, fit, pos}, links: [[label, url]],
            sections: [{ title, blocks: [...] }] }      (or a flat `blocks` list with {t:"sec"} markers)

   kind "result" (default) — the outcome is the point: short text, and every image on the same grid of plates.
        Loose `fig` blocks are gathered into plates automatically, so no image picks its own size.
   kind "system"           — the logic is the point: text in the column, diagrams uncropped, plus flow / io / scores / table.

   Only two widths exist for anything: the text column (700), and the page (1200).

   text blocks (column):  p · lead · quote · h {text} · chain {items: [[label, text]]} · io {items: [[label, text]]}
                          · table {head, rows, note} · scores {keys, a, b, la, lb} · code {text, cap} · links {items: [[label, url, "here" | "live"?]]}
                          · live {src, part, cap}                 a diagram drawn by live/<src>.js
   full width:            live {src, part, cap, wide: true}       the same, across the page (a simulation)
   media blocks (full):   plates {items, cols, ratio, fit, cap}   photos, equal cells, cropped to one shape
                          row {items, cap, half, mid, text}       drawings, equal height, never cropped; half: left half only; mid: 70 %, centred; text: as wide as the text column
                          any picture block also takes tight (sits right under the heading) and apart (a wide gap above it); capMid centres the caption
                          fig {size: wide}  ·  flow {cols, back}  ·  yt {id}  ·  gallery {items}
                          layout: "gallery" (and every stage page): photographs only, the text behind "Details" under them
                          film {src, poster, cap}                 a film file played on the page
                          anno {box, svg, cap, mid}               an original image with vector labels over it (inline SVG; box = its viewBox)
                          asks {title, items: [{q, note, svg}], cap}   one drawn diagram per question (SAENG research)
                          story {title, items: [{src, w, h, act, ch, text}], cap}   scenes to click through, the text follows (SAENG plot)
   in the column:         fig {size: col}   (system pages only) */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const id = new URLSearchParams(location.search).get("id") || PROJECTS[0].id;
  // a work that is not on the map is looked up in archive.data.js
  const LIST = typeof ARCHIVE !== "undefined" && ARCHIVE.some(p => p.id === id) ? ARCHIVE : PROJECTS;
  const idx = Math.max(0, LIST.findIndex(p => p.id === id));
  const p = LIST[idx];
  if (p.href) return location.replace(p.href);      // a work with a page of its own (CLUB520): go there
  const years = p.children ? "2025–26" : p.year;
  /* PREVIEW (2026-12-25, not live): other ways to lay out a stage page's photographs, chosen in the address with &g=
     a  one main shot, Details, then every photograph in a grid      a2  the same, the grid before Details
     b  one main shot, photographs beside the Details parts they show, then the grid
     In all three a photograph opens a full-screen view to swipe through. Without &g= the page is as it is live. */
  const G = (p.stage && { a: "a", a2: "a2", b: "b" }[new URLSearchParams(location.search).get("g")]) || "";
  const BESIDE = { e932: { "Design Conditions": [15, 16], "Design Exploration": [19, 20], "Decisions & Outcome": [8, 13] } };   // which photographs stand beside which part (b); a guess to be checked

  document.title = `${p.title} — Ohfromzero.`;
  $("#barTitle").textContent = p.title;

  if (p.slug || p.big) {                           // only projects with written content have a file
    const s = document.createElement("script");
    s.src = `content/${id}.js`;
    s.onload = () => render(window.PAGE || {});
    s.onerror = () => render({});
    document.head.appendChild(s);
  } else render({});

  const img = (o, big) => {
    const ar = o.w && o.h ? ` width="${o.w}" height="${o.h}"` : "";
    const pos = o.pos ? ` style="object-position:${o.pos}"` : "";
    return `<img src="${big ? o.src : (o.thumb || o.src)}" alt="${esc(o.alt || o.cap || "")}" loading="lazy" decoding="async"${ar}${pos}>`;
  };
  const figcap = o => o.cap ? `<figcaption>${esc(o.cap)}</figcaption>` : "";
  const figure = (o, cls) => `<figure class="${cls}">${img(o, true)}${figcap(o)}</figure>`;

  /* ----- plates: every photo in a row gets the same cell, so a page reads as one grid -----
     The cell shape is the row's typical proportion, snapped to a short list and limited by how many
     share the row. A photo that would lose too much to the crop is shown whole on a quiet ground. */
  const AR = o => (o.w && o.h ? o.w / o.h : 1.5);
  const SHAPES = [3 / 4, 1, 4 / 3, 3 / 2, 16 / 9, 2];
  const LIMIT = { 1: [1.5, 2], 2: [1, 16 / 9], 3: [3 / 4, 3 / 2], 4: [3 / 4, 3 / 2] };
  function plates(items, opt = {}) {
    const cols = opt.cols || Math.min(items.length, 3);
    const [lo, hi] = LIMIT[Math.min(cols, 4)];
    const sorted = items.map(AR).sort((a, b) => a - b), mid = sorted[Math.floor((sorted.length - 1) / 2)];
    const ratio = opt.ratio || SHAPES.filter(v => v >= lo - .01 && v <= hi + .01).reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
    return `<div class="plates" style="--cols:${cols};--ratio:${ratio.toFixed(4)}">${items.map(o => {
      const a = AR(o), kept = Math.min(a, ratio) / Math.max(a, ratio);          // what a crop would leave of the photo
      const fit = o.fit || opt.fit || (kept < 0.62 ? "contain" : "cover");
      return `<figure class="plate ${fit}"><div class="ph">${img(o, cols < 3)}</div>${figcap(o)}</figure>`;
    }).join("")}</div>${opt.cap ? `<div class="cap${opt.capMid ? " mid" : ""}">${esc(opt.cap)}</div>` : ""}`;
  }
  /* loose figures → rows of plates: upright photos three to a row, wide ones in pairs (an odd one leads, full width) */
  function gather(blocks) {
    const out = [];
    let run = [];
    const flush = () => {
      if (!run.length) return;
      const ars = run.map(AR).sort((a, b) => a - b), upright = ars[Math.floor((ars.length - 1) / 2)] < 1.15;
      let i = 0;
      const take = n => { out.push({ t: "plates", items: run.slice(i, i + n) }); i += n; };
      if (!upright && run.length % 2) take(1);
      while (i < run.length) { const left = run.length - i; take(upright ? (left === 4 ? 2 : Math.min(3, left)) : 2); }
      run = [];
    };
    blocks.forEach(b => {
      if (b.t === "fig" && !b.solo) run.push(b);
      else { flush(); out.push(b.t === "fig" ? { t: "plates", items: [b] } : b); }
    });
    flush();
    return out;
  }

  /* flat list with {t:"sec"} markers → sections */
  function toSections(page) {
    if (page.sections) return page.sections;
    const out = [];
    let cur = null;
    (page.blocks || []).forEach(b => {
      if (b.t === "sec") { cur = { title: b.title, blocks: [] }; out.push(cur); }
      else { if (!cur) { cur = { title: "", blocks: [] }; out.push(cur); } cur.blocks.push(b); }
    });
    // a heading with nothing under it was a one-line statement on the old page: show it as one
    return out.filter(sec => sec.blocks.length || sec.title)
      .map(sec => sec.blocks.length ? sec : { title: "", blocks: [{ t: "lead", text: sec.title }] });
  }

  function render(page) {
    const system = page.kind === "system";
    document.body.classList.add(system ? "k-system" : "k-result");
    if (page.top === "shaper") document.body.classList.add("top-shaper");      // the name and the facts on the SHAPER page's own columns

    /* ----- top: the picture across the window, then the name with one sentence beside it, then the facts ----- */
    const meta = (page.meta || (p.meta ? [["Info", p.meta]] : [])).slice();
    if (!meta.some(([k]) => k === "Year")) meta.push(["Year", years]);
    for (let i = meta.length; i--;) if (!meta[i][1] || meta[i][1] === "—") meta.splice(i, 1);   // a fact without a value is not shown (Flow has no year)
    const fact = k => (meta.find(m => m[0] === k) || [])[1];
    const eyebrow = fact("Role") || (fact("Type") || "").split(" — ")[0] || (p.wip ? "Work in progress" : "");   // the small line above the name
    const hero = page.hero || (p.thumb ? { src: T + p.thumb } : null);
    const caption = page.caption || p.caption;
    $("#hero").innerHTML = `
      ${hero ? `<figure class="sp-hero${hero.fit === "contain" ? " contain" : ""}"><img src="${hero.src}" alt="${esc(p.title)}"${hero.w ? ` width="${hero.w}" height="${hero.h}"` : ""}${hero.pos ? ` style="object-position:${hero.pos}"` : ""}></figure>`
             : `<div class="sp-hero soon">${p.wip ? "WORK IN PROGRESS" : "IMAGES TO COME"}</div>`}
      <div class="in">
        <header class="sp-title">
          <div>${eyebrow ? `<p class="sp-eyebrow">${esc(eyebrow)}</p>` : ""}<h1>${esc(page.title || p.title)}</h1>${page.subtitle ? `<p class="sp-sub">${esc(page.subtitle)}</p>` : ""}</div>
          ${caption ? `<p class="sp-lead">${esc(caption)}</p>` : ""}
        </header>
        <div class="sp-facts">${meta.map(([k, v]) => `<div><small>${esc(k)}</small>${esc(v)}</div>`).join("")}</div>
      </div>`;

    /* ----- sections ----- */
    let sections = toSections(page).slice();
    const shots = [];
    /* a stage page (archive.data.js: stage) or layout "gallery": the photographs only, to flip through, as on the old site.
       What was written about it waits under the gallery, under "Details": open on a stage page until it is folded (2026-12-25), closed elsewhere. A photo keeps its own caption,
       or takes the heading it stood under, as a note below it. */
    const photosOnly = p.stage || page.layout === "gallery";
    if (photosOnly) {
      document.body.classList.add("k-photos");
      const text = [], rest = [];
      sections.forEach(sec => {
        if (sec.title) text.push({ t: "h", text: sec.title });
        sec.blocks.forEach(b => {
          if (b.t === "fig") shots.push({ ...b, cap: b.cap || sec.title || "" });
          else if (b.t === "gallery" || b.t === "plates" || b.t === "row") shots.push(...b.items);
          else if (["p", "lead", "quote", "h"].includes(b.t)) text.push(b);
          else rest.push(b);
        });
      });
      /* a stage page is its photographs: they are flipped through where the picture across the top is, the main shot first (2026-12-18).
         One with no photographs yet keeps its single picture. */
      const heroShots = p.stage && shots.length && !G ? shots.splice(0) : null;
      if (heroShots) {
        const h = $("#hero .sp-hero"), g = document.createElement("figure");
        g.className = "sp-hero g-hero gallery"; g.id = "gallery";
        g.innerHTML = `<div class="g-stage"><img id="gImg" alt=""><button class="g-half g-l" data-step="-1" aria-label="Previous photo"></button><button class="g-half g-r" data-step="1" aria-label="Next photo"></button></div>
          <div class="g-bar"><button data-step="-1" aria-label="Previous photo">←</button><span id="gCount"></span><button data-step="1" aria-label="Next photo">→</button><span class="g-cap" id="gCap"></span></div>
          <div class="g-thumbs" id="gThumbs">${heroShots.map((o, i) => `<button data-i="${i}" aria-label="Photo ${i + 1}"></button>`).join("")}</div>`;
        if (h) h.replaceWith(g); else $("#hero").prepend(g);
        document.body.classList.add("hero-gallery");
        setTimeout(() => gallery(heroShots), 0);
      }
      const said = text.filter((b, i) => b.t !== "h" || (text[i + 1] && text[i + 1].t !== "h"));      // no heading over nothing
      if (G && shots.length) {
        const all = shots.splice(0), h = $("#hero .sp-hero"), g = document.createElement("figure"), o = all[0];
        g.className = "sp-hero pv-hero";                 // the main shot alone; it opens the view, and says how many there are
        g.innerHTML = `<button data-pv="0" aria-label="Open the photographs"><img src="${o.src}" alt="${esc(p.title)}"${o.w ? ` width="${o.w}" height="${o.h}"` : ""}></button><span class="pv-n">${all.length} photographs ↗</span>`;
        if (h) h.replaceWith(g); else $("#hero").prepend(g);
        document.body.classList.add("pv", "pv-" + G);
        const grid = { t: "grid", items: all }, det = said.length ? [{ t: "details", blocks: said, beside: G === "b" ? BESIDE[id] : null, items: all }] : [];
        sections = [{ title: "", blocks: G === "a2" ? [grid, ...det, ...rest] : [...det, grid, ...rest] }];
        setTimeout(() => viewer(all), 0);
      } else
      sections = [{ title: "", blocks: [...(shots.length ? [{ t: "gallery", items: shots }] : []), ...(said.length ? [{ t: "details", blocks: said }] : []), ...rest] }];
    } else {
      // what comes before the first titled section, and a section called Overview, are one part: "Overview", its statement first
      const open = [];
      while (sections.length && !sections[0].title) open.push(...sections.shift().blocks);
      if (sections.length && /^(project )?overview$/i.test(sections[0].title.trim())) open.push(...sections.shift().blocks);
      if (open.length) sections.unshift({ title: "Overview", open: true, blocks: [...open.filter(b => b.t === "lead"), ...open.filter(b => b.t !== "lead")] });
      if (p.children) {
        const grid = { title: "Stages", blocks: [{ t: "plates", cols: 4, ratio: 3 / 2, items: p.children.map(c => ({ src: T + c.thumb, w: 16, h: 10.4, cap: c.title })) }] };
        sections.splice(open.length ? 1 : 0, 0, grid);        // after the overview, if the page has one
      }
      // every loose collection of photos ends up in one flip-through gallery at the bottom
      sections = sections
        .map(sec => ({ ...sec, blocks: sec.blocks.filter(b => b.t !== "gallery" || (shots.push(...b.items), false)) }))
        .filter(sec => sec.blocks.length);
      if (shots.length) {                                // a page may put something above it: blocks of its own section called Gallery
        const last = sections[sections.length - 1];
        if (last && last.title === "Gallery") { last.label = "Photographs"; last.blocks.push({ t: "gallery", items: shots }); }
        else sections.push({ title: "Gallery", label: "Photographs", blocks: [{ t: "gallery", items: shots }] });
      }
    }
    if ((page.links || []).length) sections.push({ title: "Further reading", blocks: [{ t: "links", items: page.links }] });

    let n = 0;
    $("#body").innerHTML = sections.map(sec => {
      // the head stands on the left edge of the page: a number, then the title. The overview has no number.
      const head = !sec.title ? "" : sec.open ? `<div class="sp-head"><h2>${esc(sec.title)}</h2></div>`
        : `<div class="sp-head"><small>${pad(++n)}${sec.label ? ` · ${esc(sec.label)}` : ""}</small><h2>${esc(sec.title)}</h2></div>`;
      let html = head, run = "";
      const flush = () => { if (run) html += `<div class="col">${run}</div>`; run = ""; };      // a run of text sits in the 700 px column
      const band = (inner, b = {}) => { flush(); html += `<div class="pj-band${b.tight ? " tight" : ""}${b.apart ? " apart" : ""}">${inner}</div>`; };          // media across the page (1200)
      const blocks = system ? sec.blocks : gather(sec.blocks);
      blocks.forEach((b, i) => {
        if (b.t === "p") run += `<p>${b.html}</p>`;
        else if (b.t === "lead") run += `<p class="sp-statement">${esc(b.text)}</p>`;
        else if (b.t === "quote") run += `<p class="quote">${esc(b.text)}</p>`;
        else if (b.t === "h") run += `<h3>${esc(b.text)}</h3>`;
        else if (b.t === "code") run += `<figure class="code"><pre><code>${esc(b.text)}</code></pre>${figcap(b)}</figure>`;
        else if (b.t === "live") {
          const fig = `<figure class="live${b.wide ? "" : " fig"}"><div data-live="${esc(b.src)}:${esc(b.part)}"></div>${figcap(b)}</figure>`;
          if (b.wide) band(fig); else run += fig;
        }
        else if (b.t === "chain" || b.t === "list") run += `<div class="chain">${b.items.map(([k, v], i) => `<div><i>${pad(i + 1)}</i><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>`;
        else if (b.t === "io") run += `<div class="io">${b.items.map(([k, v]) => `<div><small>${esc(k)}</small><span>${v}</span></div>`).join("")}</div>`;
        else if (b.t === "table") run += `<figure class="tbl"><table>${b.head ? `<thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead>` : ""}<tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>${b.note ? `<figcaption>${esc(b.note)}</figcaption>` : ""}</figure>`;
        else if (b.t === "scores") run += scores(b);
        else if (b.t === "links") run += `<div class="links">${b.items.map(([t, u, here]) => here       // a third item marks a page of this site: same tab, →
          ? here === "live" ? `<a class="live-link" href="${u}"><span>${esc(t)}</span><span>Try it →</span></a>`      // "live": a page with controls, marked by the red button
          : `<a href="${u}"><span>${esc(t)}</span><span>→</span></a>`
          : `<a href="${u}" target="_blank" rel="noopener"><span>${esc(t)}</span><span>↗</span></a>`).join("")}</div>`;
        else if (b.t === "film") band(`<figure class="video"><video src="${b.src}" poster="${b.poster}" controls playsinline preload="none"></video>${figcap(b)}</figure>`);   // a film kept with the site, not on YouTube
        else if (b.t === "yt") {                          // two films in a row share it
          if (blocks[i - 1] && blocks[i - 1].t === "yt") return;
          const films = [b]; if (blocks[i + 1] && blocks[i + 1].t === "yt") films.push(blocks[i + 1]);
          band(`<div class="films" style="--cols:${films.length}">${films.map(f => `<figure class="video"><iframe src="https://www.youtube-nocookie.com/embed/${f.id}?rel=0" title="${esc(f.cap || p.title)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>${figcap(f)}</figure>`).join("")}</div>`);
        }
        else if (b.t === "fig") { if (b.size === "wide") band(figure(b, "wide")); else run += figure(b, "fig"); }
        else if (b.t === "plates") band(plates(b.items, b), b);
        else if (b.t === "row") band(`<div class="band-in${b.half ? " half" : ""}${b.mid ? " mid" : ""}${b.text ? " txt" : ""}${b.capMid ? " capmid" : ""}">${b.items.map(o => `<figure style="flex:${(o.w / o.h).toFixed(3)} 1 0">${img(o, b.items.length < 3)}${figcap(o)}</figure>`).join("")}</div>${b.cap ? `<div class="cap">${esc(b.cap)}</div>` : ""}`, b);
        else if (b.t === "anno") band(`<figure class="anno${b.mid ? " mid" : ""}"><svg viewBox="${b.box}" role="img" aria-label="${esc(b.cap || "")}">${b.svg}</svg>${figcap(b)}</figure>`);   // an original image with labels drawn over it
        else if (b.t === "flow") band(flow(b));
        else if (b.t === "asks") band(`<div class="asks">${b.title ? `<h3>${esc(b.title)}</h3>` : ""}${b.items.map((r, i) => `<div class="ask">
            <div class="ask-q"><small>${pad(i + 1)}</small><b>${esc(r.q)}</b>${r.note ? `<span>${esc(r.note)}</span>` : ""}</div>
            <div class="ask-d">${r.svg}</div></div>`).join("")}</div>${b.cap ? `<div class="cap">${esc(b.cap)}</div>` : ""}`);
        else if (b.t === "story") band(story(b));
        else if (b.t === "details" && b.beside) {       // (preview b) each part of the account in a row: its text, and the photographs that show it
          flush();
          const parts = []; b.blocks.forEach(d => { if (d.t === "h" || !parts.length) parts.push({ h: d.t === "h" ? d.text : "", ds: [] }); if (d.t !== "h") parts[parts.length - 1].ds.push(d); });
          html += `<details class="pj-details pv-rows" open><summary><span>Details</span><i aria-hidden="true"></i></summary><div class="pv-parts">${parts.map(pt => {
            const side = (b.beside[pt.h] || []).map(i => `<button data-pv="${i}" style="--ar:${AR(b.items[i]).toFixed(3)}" aria-label="Photo ${i + 1}">${img(b.items[i])}</button>`).join("");
            return `<div class="pv-part"><div class="col">${pt.h ? `<h3>${esc(pt.h)}</h3>` : ""}${pt.ds.map(d => `<p>${d.html || esc(d.text)}</p>`).join("")}</div>${side ? `<div class="pv-side">${side}</div>` : ""}</div>`;
          }).join("")}${page.oxx ? `<div class="pv-part"><div class="col"><p class="pj-oxx"><small>OXX reading</small>${esc(page.oxx)}</p></div></div>` : ""}</div></details>`;
        }
        else if (b.t === "grid") band(`<div class="pv-head"><b>Photographs</b><span>${b.items.length}</span></div>
          <div class="pv-grid">${b.items.map((o, i) => `<button data-pv="${i}" style="--ar:${AR(o).toFixed(3)}" aria-label="Photo ${i + 1} of ${b.items.length}">${img(o)}</button>`).join("")}<i></i></div>`);
        else if (b.t === "details") { flush(); html += `<details class="pj-details"${p.stage ? " open" : ""}><summary><span>Details</span><i aria-hidden="true"></i></summary><div class="col">${b.blocks.map(d =>
            d.t === "h" ? `<h3>${esc(d.text)}</h3>` : d.t === "lead" ? `<p class="sp-statement">${esc(d.text)}</p>` : d.t === "quote" ? `<p class="quote">${esc(d.text)}</p>` : `<p>${d.html}</p>`).join("")}${page.oxx ? `<p class="pj-oxx"><small>OXX reading</small>${esc(page.oxx)}</p>` : ""}</div></details>`; }
        else if (b.t === "gallery") band(`<div class="gallery" id="gallery">
            <div class="g-stage"><img id="gImg" alt=""><button class="g-half g-l" data-step="-1" aria-label="Previous photo"></button><button class="g-half g-r" data-step="1" aria-label="Next photo"></button></div>
            <div class="g-bar"><button data-step="-1" aria-label="Previous photo">←</button><span id="gCount"></span><button data-step="1" aria-label="Next photo">→</button><span class="g-cap" id="gCap"></span></div>
            <div class="g-thumbs" id="gThumbs">${b.items.map((o, i) => `<button data-i="${i}" aria-label="Photo ${i + 1}"><img src="${o.thumb || o.src}" alt="" loading="lazy" decoding="async"${o.w && o.h ? ` width="${o.w}" height="${o.h}"` : ""}></button>`).join("")}</div>
          </div>`);
      });
      flush();
      return `<section class="sp-sec${sec.open ? " open" : ""}${sec.title ? "" : " bare"}"><div class="in">${html}</div></section>`;
    }).join("");

    if (shots.length) gallery(shots);
    document.querySelectorAll("[data-story]").forEach(storyBox);

    /* live blocks: each source script is loaded once, then asked to fill its places */
    const lives = [...document.querySelectorAll("[data-live]")];
    [...new Set(lives.map(e => e.dataset.live.split(":")[0]))].forEach(src => {
      const s = document.createElement("script");
      s.src = `live/${src}.js`;
      s.onload = () => lives.forEach(e => { const [from, part] = e.dataset.live.split(":"); if (from === src && window.LIVE[src][part]) window.LIVE[src][part](e); });
      document.head.appendChild(s);
    });
  }

  /* A process, left to right: columns of steps with an arrow between them, and an optional line for what loops back. */
  function flow(b) {
    return `<div class="flow" style="--cols:${b.cols.length}">${b.cols.map((c, i) => `<div class="fl-col">
        <small>${pad(i + 1)} · ${esc(c.label)}</small>
        ${c.nodes.map(([k, v]) => `<div class="fl-node"><b>${esc(k)}</b>${v ? `<span>${v}</span>` : ""}</div>`).join("")}
      </div>`).join("")}</div>${b.back ? `<div class="fl-back"><i>↺</i>${esc(b.back)}</div>` : ""}${b.cap ? `<div class="cap">${esc(b.cap)}</div>` : ""}`;
  }

  /* Two sets of the five values on one 1–5 scale: where a site sits (ring) and where the answer goes (dot). */
  function scores(b) {
    const at = v => ((v - 1) / 4 * 100).toFixed(1);
    const rows = b.keys.map(([k, name], i) => {
      const a = b.a[i], z = b.b ? b.b[i] : null;
      const line = z == null ? "" : `<u style="left:${at(Math.min(a, z))}%;width:${(Math.abs(z - a) / 4 * 100).toFixed(1)}%"></u>`;
      return `<div class="sc-row"><b>${esc(k)}</b><span>${esc(name)}</span>
        <div class="sc-track">${line}<i class="o" style="left:${at(a)}%"></i>${z == null ? "" : `<i class="f" style="left:${at(z)}%"></i>`}</div>
        <em>${a.toFixed(1)}${z == null ? "" : ` → ${z.toFixed(1)}`}</em></div>`;
    }).join("");
    return `<figure class="scores">
      <div class="sc-key"><span><i class="o"></i>${esc(b.la)}</span>${b.lb ? `<span><i class="f"></i>${esc(b.lb)}</span>` : ""}<span class="sc-ends">1.0 — 5.0</span></div>
      ${rows}${b.note ? `<figcaption>${esc(b.note)}</figcaption>` : ""}</figure>`;
  }

  /* A story told in scenes: one picture at a time, its passage underneath. All pictures sit on top of each other and
     cross-fade; all passages share one grid cell, so the block keeps the height of the longest one and nothing jumps.
     Step by clicking the left / right half of the picture, the arrows, a tick, or ← → on the keyboard. */
  function story(b) {
    const n = b.items.length;
    return `<div class="story" data-story>${b.title ? `<h3>${esc(b.title)}</h3>` : ""}
      <div class="st-stage">${b.items.map((o, i) => `<img src="${o.src}" alt="${esc(o.ch)}" width="${o.w}" height="${o.h}"${i ? ` loading="lazy"` : ""} decoding="async">`).join("")}
        <button class="st-half st-l" data-step="-1" aria-label="Previous scene"></button><button class="st-half st-r" data-step="1" aria-label="Next scene"></button></div>
      <div class="st-bar"><div class="st-ticks">${b.items.map((o, i) => `<button data-i="${i}"${i && o.act !== b.items[i - 1].act ? ` class="act"` : ""} aria-label="Scene ${i + 1} of ${n}"></button>`).join("")}</div>
        <button data-step="-1" aria-label="Previous scene">←</button><span class="st-count"></span><button data-step="1" aria-label="Next scene">→</button></div>
      <div class="st-texts" aria-live="polite">${b.items.map(o => `<div class="st-text"><div><small>${esc(o.act)}</small><b>${esc(o.ch)}</b></div><p>${esc(o.text)}</p></div>`).join("")}</div>
    </div>${b.cap ? `<div class="cap">${esc(b.cap)}</div>` : ""}`;
  }
  function storyBox(box) {
    const imgs = [...box.querySelectorAll(".st-stage img")], texts = [...box.querySelectorAll(".st-text")], ticks = [...box.querySelectorAll(".st-ticks button")];
    const count = box.querySelector(".st-count"), n = imgs.length;
    let at = 0;
    const show = i => {
      at = (i + n) % n;
      imgs.forEach((e, k) => { e.classList.toggle("on", k === at); if (k === (at + 1) % n) e.loading = "eager"; });   // have the next one ready
      texts.forEach((e, k) => e.classList.toggle("on", k === at));
      ticks.forEach((e, k) => { e.classList.toggle("on", k === at); e.classList.toggle("done", k < at); });
      count.textContent = `${pad(at + 1)} / ${pad(n)}`;
    };
    box.addEventListener("click", e => {
      const step = e.target.closest("[data-step]"), tick = e.target.closest("[data-i]");
      if (step) show(at + +step.dataset.step); else if (tick) show(+tick.dataset.i);
    });
    addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const r = box.querySelector(".st-stage").getBoundingClientRect();
      if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.2) return;   // only while the picture is on screen
      e.preventDefault();
      show(at + (e.key === "ArrowRight" ? 1 : -1));
    });
    show(0);
  }

  /* (preview) The full-screen view: the photographs side by side on black, one to a screen. A swipe, the arrows or ← → turn them
     (the row scrolls and snaps, so the swipe follows the finger); Esc, × or a tap beside the photo closes it. Opened by anything with data-pv. */
  function viewer(items) {
    const v = document.createElement("div");
    v.className = "pv-view"; v.hidden = true;
    v.innerHTML = `<div class="pv-track">${items.map((o, i) => `<div class="pv-slide"><img data-src="${o.src}" alt="${esc(o.cap || "")}"${o.w ? ` width="${o.w}" height="${o.h}"` : ""}></div>`).join("")}</div>
      <div class="pv-top"><span class="pv-count"></span><button class="pv-x" aria-label="Close">×</button></div>
      <button class="pv-arrow pv-prev" data-go="-1" aria-label="Previous photo">←</button><button class="pv-arrow pv-next" data-go="1" aria-label="Next photo">→</button>`;
    document.body.appendChild(v);
    const track = v.querySelector(".pv-track"), slides = [...track.children], count = v.querySelector(".pv-count");
    let at = 0;
    const load = i => { const im = slides[(i + items.length) % items.length].firstChild; if (!im.src) im.src = im.dataset.src; };
    const mark = i => { at = i; count.textContent = `${pad(at + 1)} / ${pad(items.length)}`; load(at); load(at + 1); load(at - 1); };
    const go = (i, smooth) => { i = Math.max(0, Math.min(items.length - 1, i)); mark(i); track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? "smooth" : "auto" }); };
    const close = () => { v.hidden = true; document.documentElement.classList.remove("pv-open"); };
    track.addEventListener("scroll", () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== at) mark(i); }, { passive: true });
    v.addEventListener("click", e => {
      const step = e.target.closest("[data-go]");
      if (step) go(at + +step.dataset.go, true);
      else if (e.target.tagName !== "IMG") close();
    });
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-pv]"); if (!b) return;
      v.hidden = false; document.documentElement.classList.add("pv-open"); go(+b.dataset.pv, false);
    });
    addEventListener("keydown", e => {
      if (v.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1), true); }
    });
    addEventListener("resize", () => { if (!v.hidden) go(at, false); });
  }

  /* The gallery: one photo at a time, a row of small previews underneath.
     Step with the arrows, by clicking the left / right half of the photo, a preview, or ← → on the keyboard. */
  function gallery(items) {
    const box = $("#gallery"), im = $("#gImg"), count = $("#gCount"), cap = $("#gCap"), strip = $("#gThumbs");
    const thumbs = [...strip.children];
    let at = 0;
    const show = (i, smooth) => {
      at = (i + items.length) % items.length;
      const o = items[at];
      im.src = o.src; im.alt = o.cap || "";
      box.classList.toggle("tall", !!(o.w && o.h && o.w / o.h < 1.2));   // in the hero: a tall photo is shown whole, a wide one fills the frame
      count.textContent = `${pad(at + 1)} / ${pad(items.length)}`;
      cap.textContent = o.cap || "";
      thumbs.forEach((t, k) => t.classList.toggle("on", k === at));
      const t = thumbs[at];                              // keep the current preview in the middle of the row
      strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
      new Image().src = items[(at + 1) % items.length].src;      // have the next one ready
    };
    box.addEventListener("click", e => {
      const step = e.target.closest("[data-step]"), th = e.target.closest("[data-i]");
      if (step) show(at + +step.dataset.step, true);
      else if (th) show(+th.dataset.i, true);
    });
    let tx = null;                                       // a sideways swipe turns the photo
    box.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1), true); }, { passive: true });
    addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const r = box.getBoundingClientRect();
      if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.2) return;   // only while the gallery is on screen
      e.preventDefault();
      show(at + (e.key === "ArrowRight" ? 1 : -1), true);
    });
    show(0, false);
  }
})();
