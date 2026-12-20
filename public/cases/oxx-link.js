/* The small module at the foot of a stage page that ties it to OXX (Berrie's guide, 2026-12-17, section 3):
   which formal relationship this stage is read as, a way into the OXX page, and the other stages studied there.
   One file for every stage page: project.html (by ?id=) and mama.html. It writes its block just above the page's footer;
   the line drawing is one of oxx.js's (load oxx.js after this file). Pages that are not in STAGES get nothing. */
(() => {
  const STAGES = [
    { key: "e929", href: "project.html?id=e929", name: "TAEYONG", rel: "Nesting / Scale", d: "taeyong" },
    { key: "e932", href: "project.html?id=e932", name: "izna", rel: "Progressive rotation", d: "izna" },
    { key: "e938", href: "project.html?id=e938", name: "YEONJUN", rel: "Axis variation / Fold", d: "yeonjun" },
    { key: "e926", href: "project.html?id=e926", name: "PARK JIHOON", rel: "Omission / Closure", d: "jihoon" },
    { key: "e917", href: "project.html?id=e917", name: "IVE — Blackhole", rel: "Radial convergence", d: "blackhole" },
    // the other stage pages (Berrie, 2026-12-18): the same block, no drawing yet. ALD1 Showcase has no card in OXX.
    { key: "e904", href: "project.html?id=e904", name: "MONSTA X" },
    { key: "e909", href: "project.html?id=e909", name: "BABYMONSTER" },
    { key: "ald1", href: "project.html?id=ald1", name: "ALD1 Showcase", nocard: true },
    { key: "e912", href: "project.html?id=e912", name: "ALD1 — Freak Alarm" },
    { key: "e920", href: "project.html?id=e920", name: "ALL(H)OURS" },
    { key: "e923", href: "project.html?id=e923", name: "KickFlip" },
    { key: "e949", href: "project.html?id=e949", name: "MEOVV" },
  ];
  const key = /mama\.html$/.test(location.pathname) ? "mama" : new URLSearchParams(location.search).get("id");
  const me = STAGES.find(s => s.key === key);
  const foot = document.getElementById("foot");
  if (!me || !foot) return;

  const css = `
.oxl { display: grid; grid-template-columns: 200px minmax(0, 1fr) minmax(0, 300px); gap: 0 48px; align-items: start; margin-top: 112px; padding: 28px 0 8px; border-top: 1px solid var(--ink); }
.oxl .dg { padding: 14% 12%; background: color-mix(in srgb, var(--ink) 5%, transparent); }
.oxl .dg svg { display: block; width: 100%; height: auto; fill: none; stroke: var(--ink); stroke-width: 1.2; }
.oxl small { display: block; font: 600 12px/18px var(--ft, inherit); letter-spacing: .08em; text-transform: uppercase; color: var(--soft); }
.oxl h3 { font: 800 28px/34px var(--ft, inherit); margin: 8px 0 18px; }
.oxl.nodg { grid-template-columns: minmax(0, 1fr) minmax(0, 300px); }
.oxl a { color: inherit; }
.oxl .wip { margin: -6px 0 18px; font-size: 15px; line-height: 22px; color: var(--soft); }
.oxl .go { font: 600 15px/22px var(--ft, inherit); text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
.oxl ul { list-style: none; margin: 8px 0 0; padding: 0; }
.oxl li { border-top: 1px solid var(--rule, color-mix(in srgb, var(--ink) 18%, transparent)); }
.oxl li a { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; font-size: 14px; line-height: 20px; text-decoration: none; }
.oxl li a span { color: var(--soft); }
.oxl li a:hover b { text-decoration: underline; text-underline-offset: 3px; }
.oxl + .foot { margin-top: 72px; }
@media (max-width: 900px) { .oxl { grid-template-columns: 120px minmax(0, 1fr); gap: 0 24px; } .oxl.nodg { grid-template-columns: minmax(0, 1fr); } .oxl > div:last-child { grid-column: 1 / -1; margin-top: 28px; } .oxl h3 { font-size: 22px; line-height: 28px; } }`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  const el = document.createElement("aside");
  el.className = me.d ? "oxl" : "oxl nodg";
  el.setAttribute("aria-label", "Formal study in OXX Lab");
  el.innerHTML =
    (me.d ? `<div class="dg"><svg data-d="${me.d}"></svg></div>` : "") +
    `<div><small>Formal study / OXX Lab</small><h3>Work in progress</h3>` +          // the reading is not settled yet (Berrie, 2026-12-18): no relationship is named here
    `<p class="wip">The formal study of this stage is being prepared in OXX Lab.</p>` +
    `<a class="go" href="oxx.html${me.nocard ? "" : `?stage=${me.key}`}#archive">Open OXX Lab ↗</a></div>` +
    `<div><small>Other stages in the study</small><ul>` +
    STAGES.filter(s => s !== me).map(s => `<li><a href="${s.href}"><b>${s.name}</b><span>Coming soon</span></a></li>`).join("") +
    `</ul></div>`;
  foot.parentNode.insertBefore(el, foot);
})();
