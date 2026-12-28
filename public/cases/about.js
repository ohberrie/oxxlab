/* about.js — the sheet behind "Berrie Oh": About / Details, CV, Statement, Contact.
   One sheet for the list (list.html) and the map (index.html); it was part of app.js.
   Text: data.js (ABOUT, DRIVE, RESEARCH).  Styles: about.css.
     SHEET.open("details" | "cv" | "statement" | "contact")
     SHEET.close()
     SHEET.back  = "← All works"      the words on the way back
     SHEET.leave = () => …            what the way back (and Esc) does; without it the sheet just closes */
window.SHEET = (() => {
  const api = { back: "← Back", leave: null, open, close, isOpen: () => !!sheet && sheet.classList.contains("on"),
                cv: () => cvHtml(), research: () => researchHtml(), contact: () => contactHtml() };   // the same blocks, set into the About page (about.html)
  let sheet, sheetBody, backBtn;
  function mount() {
    if (sheet) return;
    sheet = document.createElement("section"); sheet.className = "sheet"; sheet.id = "sheet"; sheet.setAttribute("aria-hidden", "true");
    sheet.innerHTML = `<button class="sheet-back" id="sheetBack"></button><div class="sheet-body" id="sheetBody"></div>`;
    document.body.appendChild(sheet);
    sheetBody = sheet.querySelector("#sheetBody"); backBtn = sheet.querySelector("#sheetBack");
    backBtn.addEventListener("click", ask);
    sheetBody.addEventListener("click", e => {                       // "CV ↓" / "Contact ↓" under the introduction
      const j = e.target.closest("[data-jump]");
      if (j) sheet.scrollTo({ top: document.getElementById(j.dataset.jump).offsetTop - 70, behavior: "smooth" });
    });
    sheet.getBoundingClientRect();                                   // so the first opening fades in too
  }
  const ask = () => (api.leave || close)();
  addEventListener("keydown", e => { if (e.key === "Escape" && api.isOpen()) ask(); });

  function cvHtml() {
    const row = r => `<div class="cv-row"><span class="cv-when">${r.when || ""}</span>
      <div class="cv-what"><b>${r.what}</b>${r.role ? `<em>${r.role}</em>` : ""}${r.note ? `<p>${r.note}</p>` : ""}${
        (r.links || []).map(([t, id]) => `<a href="project.html?id=${id}">${t} →</a>`).join("")}</div>
      <span class="cv-where">${r.where || ""}</span></div>`;
    const kv = (title, rows) => `<section class="cv-sec"><h3>${title}</h3><div class="cv-rows">${
      rows.map(([k, v]) => `<div class="cv-row cv-kv"><b>${k}</b><span>${v}</span></div>`).join("")}</div></section>`;
    return `<div class="cv" id="cvBlock">${
      ABOUT.cv.map(sec => `<section class="cv-sec"><h3>${sec.title}</h3><div class="cv-rows">${sec.items.map(row).join("")}</div></section>`).join("")}${
      kv("Skills", ABOUT.skills)}${contactHtml()}</div>`;
  }
  /* Research direction: objective, three layers, interests and methods — in the CV's section grid.
     Each layer gets a small line drawing: squares turning and shrinking (a relationship),
     rings around a point (what the eye receives), a field of options with one chosen (judgment). */
  function researchHtml() {
    const f = n => n.toFixed(1);
    const squares = Array.from({ length: 9 }, (_, i) => { const s = 44 * 0.85 ** i; return `<rect x="${f(-s)}" y="${f(-s)}" width="${f(2 * s)}" height="${f(2 * s)}" transform="rotate(${i * 9})"/>`; }).join("");
    const rings = Array.from({ length: 9 }, (_, i) => `<circle r="${44 - i * 5}"/>`).join("") + `<circle class="on" r="2"/>`;
    const pts = Array.from({ length: 64 }, (_, i) => { const r = 5.5 * Math.sqrt(i + 1), a = (i + 1) * 2.39996; return [r * Math.cos(a), r * Math.sin(a)]; });
    const pick = pts[9];
    const field = pts.map(([x, y]) => `<circle class="on" cx="${f(x)}" cy="${f(y)}" r=".9"/>`).join("") +
      `<circle cx="${f(pick[0])}" cy="${f(pick[1])}" r="15"/><circle class="on" cx="${f(pick[0])}" cy="${f(pick[1])}" r="2.6"/>`;
    const icons = [squares, rings, field];
    const sec = (title, body) => `<section class="cv-sec"><h3>${title}</h3>${body}</section>`;
    const kv = rows => `<div class="cv-rows">${rows.map(([k, v]) => `<div class="cv-row cv-kv"><b>${k}</b><span>${v.map(t => t.replace(/ /g, "&nbsp;")).join(" · ")}</span></div>`).join("")}</div>`;
    return `<div class="cv rs" id="researchBlock">${
      sec("Research objective", `<p class="rs-lead">${RESEARCH.objective}</p>`)}${
      sec("Three layers", `<div class="rs-layers">${RESEARCH.layers.map((l, i) => `<article class="rs-layer">
        <svg viewBox="-46 -46 92 92" aria-hidden="true">${icons[i]}</svg>
        <small>0${i + 1} / ${l.kicker}</small><b>${l.title}</b><p>${l.q}</p><span>${l.words}</span></article>`).join("")}</div>`)}${
      sec("Interests & methods", kv([["Interests", RESEARCH.interests], ["Methods", RESEARCH.methods]]))}</div>`;
  }
  function contactHtml() {
    const rows = [["Email", `<a href="mailto:${ABOUT.contact}">${ABOUT.contact}</a>`]];
    if (ABOUT.linkedin) rows.push(["LinkedIn", `<a href="${ABOUT.linkedin}" target="_blank" rel="noopener">${ABOUT.linkedin.replace(/^https?:\/\/(www\.)?/, "")}</a>`]);
    rows.push(["Based in", ABOUT.place], ["Languages", ABOUT.languages]);
    return `<section class="cv-sec" id="contactBlock"><h3>Contact</h3><div class="cv-rows">${
      rows.map(([k, v]) => `<div class="cv-row cv-kv"><b>${k}</b><span>${v}</span></div>`).join("")}</div></section>`;
  }
  /* Three circles of radius R whose centres sit on a triangle around the origin dot.
     They are drawn on the dot and move out to their places when the sheet opens. */
  function venn() {
    const R = 170, S = 160, h = S * Math.sqrt(3) / 2, box = { x: -256, y: -222, w: 512, h: 490 };
    const at = [[-S / 2, -h / 3, "#e5352b"], [S / 2, -h / 3, "#2f55e8"], [0, h * 2 / 3, "#3ecf4a"]];   // centre x, y, gizmo colour
    const lab = [[-160, -110], [160, -110], [0, 180]];                                                 // label points, inside each circle's own part
    const pos = ([x, y]) => `left:${((x - box.x) / box.w * 100).toFixed(2)}%;top:${((y - box.y) / box.h * 100).toFixed(2)}%`;
    return `<figure class="venn" aria-label="${DRIVE.circles.map(c => c.label).join(", ")}: where they meet, ${DRIVE.core.label.join(" ")}">
      <svg viewBox="${box.x} ${box.y} ${box.w} ${box.h}" aria-hidden="true">${at.map(([x, y, c]) =>
        `<circle r="${R}" style="color:${c};--dx:${x.toFixed(1)}px;--dy:${y.toFixed(1)}px"/>`).join("")}</svg>
      ${DRIVE.circles.map((c, i) => `<div class="v-l" style="${pos(lab[i])}"><b>${c.label}</b><span>${c.sub}</span></div>`).join("")}
      <div class="v-l v-core" style="${pos([0, 0])}"><i></i><small>${DRIVE.core.kicker}</small><b>${DRIVE.core.label.join("<br>")}</b></div>
    </figure>`;
  }
  function open(id) {
    mount();
    const head = (kicker, title) => `<div class="s-year">${kicker}</div><h2 class="s-title">${title}</h2>`;
    const pages = {
      // Berrie Oh on the map (and the first menu square): who, the three circles, then the whole CV
      details: () => `<div class="s-wide">
          <div class="s-about s-drive">
            <div class="d-head">${head("About / Details", ABOUT.name)}
              <p class="d-line">${ABOUT.line}</p><p class="d-lead">${DRIVE.lead}</p>
              <p>${DRIVE.text[0]}</p><p>${DRIVE.text.slice(1).join(" ")} ${ABOUT.summary}</p>
              <p class="d-jump"><button data-jump="researchBlock">Research ↓</button><button data-jump="cvBlock">CV ↓</button><button data-jump="contactBlock">Contact ↓</button></p></div>
            ${venn()}
          </div>
          ${researchHtml()}
          ${cvHtml()}
        </div>`,
      // menu squares: one thing each
      cv: () => `<div class="s-wide"><div class="s-about">${head(ABOUT.fullName, "CV")}</div>${cvHtml()}</div>`,
      statement: () => `<div class="s-about">${head(ABOUT.name, "Statement")}<p>${ABOUT.line}</p><p>${ABOUT.summary}</p></div>`,
      contact: () => `<div class="s-wide"><div class="s-about">${head(ABOUT.fullName, "Contact")}</div><div class="cv">${contactHtml()}</div></div>`,
    };
    backBtn.textContent = api.back;
    sheetBody.innerHTML = (pages[id] || pages.details)();
    sheet.classList.add("on"); sheet.setAttribute("aria-hidden", "false"); sheet.scrollTop = 0;
  }
  function close() { if (!sheet) return; sheet.classList.remove("on"); sheet.setAttribute("aria-hidden", "true"); }
  return api;
})();
