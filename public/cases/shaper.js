/* SHAPER — the page of its own (shaper.html). The page is static; this file only does three things:
   1. the two rows that scroll sideways (the logic map, the analysis images) can be dragged with the mouse,
      and the analysis row has arrows, a count and a caption for the image at its left edge;
   2. the gallery at the end: one photo at a time, previews underneath (same behaviour as project.js);
   "← Back" in the bar and the foot is back.js, as on every project page. */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const M = "assets/shaper/";                       // media kept with the mockup
  const SITE = "site/assets/img/shaper/";        // images from the old site export
  const FILES = {
    3: ["003_a926f82eacac2", 1920, 804], 5: ["005_06334469e3ffb", 1036, 724], 6: ["006_bf18f4eb07982", 1919, 1079],
    7: ["007_3bf2acfec724f", 1919, 1079], 9: ["009_1aaa9f916453b", 1919, 1080], 10: ["010_b93487e20606b", 1920, 996],
    11: ["011_f996c6bc4b1e1", 1919, 1080], 12: ["012_d79c64f09e593", 1920, 1080], 13: ["013_776ac519d89b5", 1086, 1080],
    14: ["014_b161f94540684", 1919, 1080], 15: ["015_5cc26f8134b88", 1919, 1035], 16: ["016_4b509f37d4490", 1571, 2095],
    17: ["017_3b2d9377e1096", 1920, 1709], 18: ["018_a02e015a44095", 1920, 1307], 19: ["019_037a3e751a8f1", 1920, 2560],
    20: ["020_3cc578ac4c517", 1920, 1440], 21: ["021_b8e789d22102b", 1920, 1380], 22: ["022_4f99da80a0cd0", 1920, 1440],
    23: ["023_13c4af1f23f3d", 1920, 2560], 24: ["024_b744708de6b65", 1920, 1565], 25: ["025_e8e12ae3e5a76", 1284, 637],
    26: ["026_caa661143c21d", 1920, 931], 27: ["027_e8999723efce8", 1920, 931], 28: ["028_0750fd0c89298", 1919, 1080],
    29: ["029_881ce48a5970a", 1919, 1080], 30: ["030_ba0dd4eb8b1c9", 1919, 1080], 31: ["031_a36f7a8e5a311", 1919, 1080],
    32: ["032_78c1ea06690d3", 1919, 1080], 33: ["033_caa40078dee4c", 1919, 1080], 35: ["035_6295ee93ac8ce", 1919, 1080],
    36: ["036_a6d2d5004e168", 1919, 1080], 37: ["037_26cf2932db4e7", 1920, 1619], 38: ["038_16fab8934da32", 1920, 2485],
    39: ["039_ccc0aad27c72c", 1920, 2483], 40: ["040_ff37736e59722", 1920, 1440], 41: ["041_562a18411cc9d", 1559, 877],
    42: ["042_307af87bc628c", 1919, 1088], 43: ["043_0669340c18d2c", 570, 261], 44: ["044_bb4ac82ebfecc", 1280, 720],
    46: ["046_a6f5376d6dba8", 1919, 1214], 47: ["047_d19b02cd99d78", 1919, 1198], 48: ["048_68600b4b799ec", 1920, 1453], 49: ["049_5699855eaf506", 1346, 1795], 50: ["050_c8c148227b20a", 1795, 1347],
    51: ["051_e8f7aab9a2359", 1920, 1728],
  };
  const s = (n, cap = "") => ({ src: SITE + FILES[n][0] + ".webp", thumb: SITE + FILES[n][0] + "-s.webp", w: FILES[n][1], h: FILES[n][2], cap });

  /* Step 1 — the analysis images, in the order of the Figma frame. Captions are first-pass: Berrie is checking them. */
  const ANALYSIS = [
    s(9, "500+ references I am drawn to"),
    s(10, "The working board: sorting and labelling the references"),
    s(11, "Asking what makes a reference visually striking"),
    s(12, "Defining each style by the five values"),
    s(17, "First scales, by hand"),
    s(24, "Scales tried on a drawing"),
    s(20, "Notebook: working the scales out"),
    s(21, "Notebook: what each end of a scale looks like"),
    s(22, "Notebook: forms against scales"),
    s(19, "Notebook: a first structure of the system"),
    s(18, "Sketch: families of form as a tree"),
    s(23, "Working sheets"),
  ];

  /* the gallery at the end: the graduation show first, then photos that are not part of the argument */
  const m = (f, w, h, cap = "") => ({ src: M + f, thumb: M + f, w, h, cap });
  const GALLERY = [
    m("pf_show.webp", 1416, 960, "The show: pegboard of 3D prints, screen and site model."), s(46, "A card for each pavilion."),
    m("pf_models.webp", 1785, 2085, "3D prints on the pegboard."), m("pf_model.webp", 1785, 2334, "Pavilions on the site model."), s(49, "Prints after spraying."),
    s(3), s(5), s(6), s(7), s(13), s(14), s(15), s(16), s(25), s(26), s(27), s(28), s(29), s(30), s(31), s(32), s(33), s(35), s(36), s(37), s(38), s(39),
    s(40), s(41), s(42), s(43), s(44), s(47, "The six pavilions on the site model."), s(48), s(50), s(51),
    m("m1_memo.webp", 941, 667, "A memo from ten years earlier: designing AI for people."),
  ];


  /* ----- a row that scrolls can also be dragged with the mouse (touch and trackpad scroll it already) ----- */
  function draggable(el) {
    let down = false, x0 = 0, y0 = 0, s0 = 0, t0 = 0;
    el.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button) return;
      down = true; x0 = e.clientX; y0 = e.clientY; s0 = el.scrollLeft; t0 = el.scrollTop;
      el.setPointerCapture(e.pointerId); el.classList.add("dragging");
    });
    el.addEventListener("pointermove", e => { if (down) { el.scrollLeft = s0 - (e.clientX - x0); el.scrollTop = t0 - (e.clientY - y0); } });
    const up = () => { down = false; el.classList.remove("dragging"); };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("dragstart", e => e.preventDefault());
  }
  /* ----- the logic map is read in its window: drag to move it, Ctrl (or ⌘) + scroll, a pinch, a double click,
     the buttons or the + and − keys to zoom. The image is an SVG, so it is given a new size instead of being scaled:
     it stays sharp. Zoom 1 = the map as high as the window (the starting view, on its middle); "Fit" = the whole map in the window.
     A plain wheel is left alone, so the page still scrolls past the window. ----- */
  (() => {
    const box = $("#map"), img = box.querySelector("img"), ctl = $("#mapZoom");
    const NW = 24747, NH = 7862.3, R = NW / NH;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const zMin = () => Math.min(1, box.clientWidth / (box.clientHeight * R));
    const zMax = () => Math.max(4, NH * 1.25 / box.clientHeight);        // a little past the drawing's own size
    let z = 1;
    function zoomTo(nz, cx = box.clientWidth / 2, cy = box.clientHeight / 2) {   // (cx, cy): the point of the window that stays put
      nz = clamp(nz, zMin(), zMax());
      const r = img.getBoundingClientRect(), b = box.getBoundingClientRect();
      const px = (b.left + cx - r.left) / r.width, py = (b.top + cy - r.top) / r.height;
      z = nz;
      const h = box.clientHeight * z, w = h * R;
      img.style.height = h + "px"; img.style.width = w + "px";
      box.scrollLeft = px * w - cx; box.scrollTop = py * h - cy;
      box.classList.toggle("zoomed", z > 1.001);
      ctl.querySelector('[data-z="out"]').disabled = z <= zMin() + 1e-3;
      ctl.querySelector('[data-z="in"]').disabled = z >= zMax() - 1e-3;
      ctl.querySelector('[data-z="fit"]').disabled = zMin() > .999 ? z <= 1.001 : z <= zMin() + 1e-3;
    }
    const at = e => { const b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const home = () => { zoomTo(1); box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = 0; };   // the starting view: as high as the window, on the middle of the map (as the frame shows it)
    box.classList.add("zoomable"); ctl.hidden = false; home();

    box.addEventListener("wheel", e => {
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.clientHeight : 1, dx = e.deltaX * unit, dy = e.deltaY * unit;
      if (e.ctrlKey || e.metaKey) {                                        // Ctrl + wheel; a trackpad pinch arrives the same way
        e.preventDefault();
        zoomTo(z * Math.exp(-dy * (Math.abs(dy) < 50 ? .01 : .002)), ...at(e));
      } else if (e.shiftKey || Math.abs(dx) > Math.abs(dy)) {              // sideways (trackpad, or Shift + wheel): move along the map
        const d = e.shiftKey && !dx ? dy : dx, s0 = box.scrollLeft;
        box.scrollLeft += d;
        if (box.scrollLeft !== s0) e.preventDefault();
      }
    }, { passive: false });

    // one pointer moves the map, two (touch) zoom it
    const pts = new Map(); let last = null, pinch = null;
    const mid = () => { const [a, b] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; };
    box.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" && e.button) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { box.setPointerCapture(e.pointerId); } catch (_) {}
      if (pts.size === 1) { last = { x: e.clientX, y: e.clientY }; box.classList.add("dragging"); }
      else if (pts.size === 2) { pinch = { d: mid().d, z }; last = null; }
    });
    box.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch) {
        const m = mid(), b = box.getBoundingClientRect();
        zoomTo(pinch.z * m.d / pinch.d, m.x - b.left, m.y - b.top);
      } else if (pts.size === 1 && last) {
        box.scrollLeft -= e.clientX - last.x; box.scrollTop -= e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY };
      }
    });
    const up = e => {
      pts.delete(e.pointerId); pinch = null;
      last = pts.size === 1 ? { ...[...pts.values()][0] } : null;
      if (!pts.size) box.classList.remove("dragging");
    };
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);
    box.addEventListener("dragstart", e => e.preventDefault());
    box.addEventListener("dblclick", e => zoomTo(z * (e.shiftKey ? .5 : 2), ...at(e)));

    ctl.addEventListener("click", e => {
      const k = e.target.closest("button")?.dataset.z;
      if (k === "in") zoomTo(z * 1.6); else if (k === "out") zoomTo(z / 1.6);
      else if (k === "fit") { if (zMin() > .999) home(); else zoomTo(zMin()); }
    });
    box.addEventListener("keydown", e => {
      const step = 120, k = e.key;
      if (k === "+" || k === "=") zoomTo(z * 1.6);
      else if (k === "-" || k === "_") zoomTo(z / 1.6);
      else if (k === "0") home();
      else if (k === "ArrowLeft") box.scrollLeft -= step;
      else if (k === "ArrowRight") box.scrollLeft += step;
      else if (k === "ArrowUp" && box.scrollHeight > box.clientHeight + 1) box.scrollTop -= step;
      else if (k === "ArrowDown" && box.scrollHeight > box.clientHeight + 1) box.scrollTop += step;
      else return;
      e.preventDefault();
    });
    addEventListener("resize", () => zoomTo(z));
  })();

  /* ----- the analysis strip ----- */
  (() => {
    const strip = $("#strip"), bar = $("#stripBar"), count = bar.querySelector(".n"), cap = bar.querySelector(".cap");
    // the previews (960 wide) are enough for a row 360 high; the first three load at once, the rest as they come near
    strip.innerHTML = ANALYSIS.map((o, i) => `<img src="${o.thumb}" width="${o.w}" height="${o.h}" alt="${esc(o.cap)}"${i > 2 ? ' loading="lazy"' : ""} decoding="async" draggable="false">`).join("");
    const items = [...strip.children], n = items.length;
    let at = -1;
    const tail = () => strip.style.setProperty("--tail", Math.max(0, strip.clientWidth - items[n - 1].offsetWidth) + "px");
    const read = () => {                             // the image nearest the left edge is the one "in view"
      let best = 0;
      items.forEach((im, i) => { if (Math.abs(im.offsetLeft - strip.scrollLeft) < Math.abs(items[best].offsetLeft - strip.scrollLeft)) best = i; });
      if (best === at) return;
      at = best;
      count.textContent = `${at + 1} / ${n}`;
      cap.textContent = ANALYSIS[at].cap;
    };
    const go = i => strip.scrollTo({ left: items[Math.max(0, Math.min(n - 1, i))].offsetLeft, behavior: "smooth" });
    let tick = 0;
    strip.addEventListener("scroll", () => { cancelAnimationFrame(tick); tick = requestAnimationFrame(read); });
    bar.addEventListener("click", e => { const b = e.target.closest("[data-step]"); if (b) go(at + +b.dataset.step); });
    strip.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1));
    });
    addEventListener("resize", () => { tail(); read(); });
    draggable(strip);
    tail(); read();
  })();

  /* ----- the gallery: step with the arrows, the left / right half of the photo, a preview, or ← → on the keyboard ----- */
  (() => {
    const box = $("#gallery"), im = $("#gImg"), count = $("#gCount"), cap = $("#gCap"), thumbsBox = $("#gThumbs"), items = GALLERY;
    thumbsBox.innerHTML = items.map((o, i) => `<button data-i="${i}" aria-label="Photo ${i + 1}"><img src="${o.thumb}" alt="" loading="lazy" decoding="async" width="${o.w}" height="${o.h}"></button>`).join("");
    const thumbs = [...thumbsBox.children];
    let at = 0;
    const show = (i, smooth) => {
      at = (i + items.length) % items.length;
      const o = items[at];
      im.src = o.src; im.alt = o.cap || "";
      count.textContent = `${pad(at + 1)} / ${pad(items.length)}`;
      cap.textContent = o.cap || "";
      thumbs.forEach((t, k) => t.classList.toggle("on", k === at));
      const t = thumbs[at];                          // keep the current preview in the middle of the row
      thumbsBox.scrollTo({ left: t.offsetLeft - (thumbsBox.clientWidth - t.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
      new Image().src = items[(at + 1) % items.length].src;
    };
    box.addEventListener("click", e => {
      const step = e.target.closest("[data-step]"), th = e.target.closest("[data-i]");
      if (step) show(at + +step.dataset.step, true);
      else if (th) show(+th.dataset.i, true);
    });
    addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (document.activeElement && document.activeElement.id === "strip") return;   // the strip has the keys while it is focused
      const r = box.getBoundingClientRect();
      if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.2) return;         // only while the gallery is on screen
      e.preventDefault();
      show(at + (e.key === "ArrowRight" ? 1 : -1), true);
    });
    show(0, false);
  })();
})();
