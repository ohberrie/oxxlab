/* The tool section of a stage page: the tool Berrie wrote for the set, shown the way the MAMA 2025 page shows Module Lattice.
   A window with the tool's own interactive preview from OXX OS, then, folded, its steps in the order they run with the
   code of the chosen step beside it.

   project.js calls TOOL.mount(box, page.tool) when a page's content file carries `tool`:
     { name, sim, file, intro: [html], caption, steps: [{ title, text, code }], note }
   sim is a key of window.SIMS (live/oxxos/<sim>-sim.js). The contract is OXX OS's own:
     SIMS[id](canvas) -> { controls, set(key, value), act(key), onStatus(fn), destroy() }                              */
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");

  function mount(box, t) {
    box.innerHTML = `
      <div class="col">
        <div class="sp-step"><h3>${esc(t.name)}</h3></div>
        ${t.intro.map(p => `<p>${p}</p>`).join("")}
      </div>
      <figure class="live tl-win">
        <div class="win"><div class="win-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(t.name)} — OXX OS</span></div>
          <div class="tl-sim"><div class="tl-stage"><canvas aria-label="${esc(t.name)}, interactive preview"></canvas></div><p class="tl-status" aria-live="off"></p><div class="tl-ctl"></div></div>
        </div>
        <figcaption>${esc(t.caption)}</figcaption>
      </figure>
      <details class="tl-more">
        <summary><b>View algorithm details</b><i></i><span>The rule in the order it runs, with the code of each step beside it. From ${esc(t.file)}.</span></summary>
        <div class="tl-fc">
          <div class="tl-flow">${t.steps.map((s, i) => `<button class="tl-node" data-n="${i}" aria-controls="tl-${i}"><small>${pad(i + 1)}</small><b>${esc(s.title)}</b><span>${esc(s.text)}</span></button>`).join("")}</div>
          <div class="tl-side">${t.steps.map((s, i) => `<div class="tl-code" id="tl-${i}" hidden>
            <div class="tl-code-head"><small>${pad(i + 1)}</small><b>${esc(s.title)}</b></div>
            <figure class="code"><pre><code>${esc(s.code)}</code></pre></figure></div>`).join("")}</div>
        </div>
        <p class="cap">${esc(t.note)}</p>
      </details>`;

    /* ----- the preview: OXX OS's own drawing, its controls rebuilt in this site's manner ----- */
    const stage = box.querySelector(".tl-stage"), ctl = box.querySelector(".tl-ctl"), status = box.querySelector(".tl-status");
    const kept = {};                                        // what was set, so a new size starts from the same values
    let sim = null;
    function start() {
      if (sim) sim.destroy();
      stage.innerHTML = `<canvas aria-label="${esc(t.name)}, interactive preview"></canvas>`;
      const canvas = stage.firstChild;
      sim = window.SIMS[t.sim](canvas, {});
      const cs = sim.controls.filter(c => c.type !== "graph");      // the curve editor of OXX OS is left out here
      cs.forEach(c => { if (c.key in kept) { c.value = kept[c.key]; sim.set(c.key, c.value); } });
      const show = c => (c.fmt ? c.fmt(+c.value) : c.value);
      ctl.innerHTML =
        cs.filter(c => c.type === "range").map(c => `<label class="tl-row"><span>${esc(c.label)}</span><input type="range" data-k="${c.key}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"><output>${esc(show(c))}</output></label>`).join("") +
        `<div class="tl-acts">` +
        cs.filter(c => c.type === "segmented").map(c => `<span class="lat-seg" role="group">${c.options.map((o, i) => `${i ? "<i>/</i>" : ""}<button data-k="${c.key}" data-v="${o.value}"${o.value === c.value ? ` class="on"` : ""}>${esc(o.label)}</button>`).join("")}</span>`).join("") +
        cs.filter(c => c.type === "toggle").map(c => `<button data-k="${c.key}" data-toggle aria-pressed="${!!c.value}">${esc(c.label)}</button>`).join("") +
        cs.filter(c => c.type === "button").map(c => `<button data-act="${c.key}">${esc(c.label)}</button>`).join("") + `</div>`;
      sim.onStatus(s => { status.textContent = s; });
      /* a finger turns the drawing as the mouse does (OXX OS listens to the mouse only) */
      const as = (type, e) => { const p = e.touches[0] || e.changedTouches[0]; (type === "mousedown" ? canvas : window).dispatchEvent(new MouseEvent(type, { clientX: p.clientX, clientY: p.clientY, bubbles: true })); };
      let sx = 0, sy = 0, turning = false;
      canvas.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; turning = false; as("mousedown", e); }, { passive: true });
      canvas.addEventListener("touchmove", e => {
        const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
        if (!turning && Math.abs(dy) > Math.abs(dx) + 4) return;        // an upright stroke scrolls the page
        turning = true; e.preventDefault(); as("mousemove", e);
      }, { passive: false });
      canvas.addEventListener("touchend", e => as("mouseup", e));
    }
    ctl.addEventListener("input", e => {
      const k = e.target.dataset.k; if (!k) return;
      const c = sim.controls.find(c => c.key === k), v = +e.target.value;
      kept[k] = v; sim.set(k, v); e.target.nextElementSibling.textContent = c.fmt ? c.fmt(v) : v;
    });
    ctl.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.act) sim.act(b.dataset.act);
      else if (b.hasAttribute("data-toggle")) { const v = b.getAttribute("aria-pressed") === "true" ? 0 : 1; b.setAttribute("aria-pressed", !!v); kept[b.dataset.k] = v; sim.set(b.dataset.k, v); }
      else if (b.dataset.v) { b.parentNode.querySelectorAll("button").forEach(o => o.classList.toggle("on", o === b)); kept[b.dataset.k] = b.dataset.v; sim.set(b.dataset.k, b.dataset.v); }
    });
    const s = document.createElement("script");
    s.src = `live/oxxos/${t.sim}-sim.js`;
    s.onload = () => {
      start();
      let w = stage.clientWidth, wait = 0;                   // the drawing is sized once, when it starts: start it again at a new width
      new ResizeObserver(() => { if (stage.clientWidth === w) return; w = stage.clientWidth; clearTimeout(wait); wait = setTimeout(start, 200); }).observe(stage);
    };
    document.head.appendChild(s);

    /* ----- the steps: the code of the chosen step beside it on a wide page, under it on a narrow one ----- */
    const flow = box.querySelector(".tl-flow"), side = box.querySelector(".tl-side");
    const node = i => flow.querySelector(`[data-n="${i}"]`), panel = i => box.querySelector(`#tl-${i}`);
    const narrow = matchMedia("(max-width: 900px)");
    let on = 0;
    function place() {
      t.steps.forEach((_, i) => {
        const p = panel(i), n = node(i);
        p.hidden = i !== on; n.classList.toggle("on", i === on); n.setAttribute("aria-expanded", i === on);
        if (narrow.matches) { if (p.previousElementSibling !== n) n.after(p); p.style.top = ""; }
        else if (p.parentNode !== side) side.appendChild(p);
      });
      if (!narrow.matches) { const p = panel(on); p.style.top = Math.max(0, Math.min(node(on).offsetTop, flow.offsetHeight - p.offsetHeight)) + "px"; side.style.minHeight = p.offsetHeight + "px"; }
    }
    flow.addEventListener("click", e => { const n = e.target.closest(".tl-node"); if (n) { on = +n.dataset.n; place(); } });
    new ResizeObserver(place).observe(flow);                 // also when the details open
    narrow.addEventListener("change", place);
    place();
  }

  window.TOOL = { mount };
})();
