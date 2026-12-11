/* Ohfromzero — the map */
(() => {
  const W = 2300, H = 1380, IH = 78;
  const CELL = 2000 / 120;                      // grid cell in artboard units
  const ROOT = { x: 183, y: 690 };
  const LIST = { year: 384, dot: 462, text: 474, top: 400, row: 29, subX: 488, subRow: 16, rail: 735 };
  const SPRING = { k: 150, c: 13 };          // stiffness / damping of the snap-back

  const $ = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const P = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const stage = $("#stage"), svg = $("#lines"), fitBox = $("#fit");

  const state = {
    view: "algo", group: null, peek: null, hover: null, child: null, open: true, compact: false,
    fit: 1, bx: 0, by: 0, pan: { x: 0, y: 0 }, zoom: 1, scale: 1,
  };
  const off = {};                            // id → {x, y, vx, vy}: how far a project is from home

  /* ---------- lines ---------- */
  const d = pts => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const nodeAt = pt => (PROJECTS.find(p => p.x === pt[0] && p.y === pt[1]) || {}).id;
  SEGMENTS.forEach(s => { s.a = nodeAt(s.pts[0]); s.b = nodeAt(s.pts[s.pts.length - 1]); });
  svg.innerHTML = SEGMENTS.map((s, i) => `<path class="seg${s.light ? " light" : ""}" data-i="${i}" d="${d(s.pts)}"/>`).join("") + `<path class="link" id="link"/>`;
  const segEls = [...svg.querySelectorAll(".seg")];
  const link = $("#link");

  /* a line whose end sits on a displaced project bends to follow it, staying orthogonal */
  function route(s) {
    const oa = s.a && off[s.a], ob = s.b && off[s.b], ot = s.tailY && off[s.tailY];
    if (!oa && !ob && !ot) return s.pts;
    const pts = s.pts.map(p => [p[0], p[1]]), n = pts.length;
    const horiz = (i, j) => s.pts[i][1] === s.pts[j][1];
    if (oa) { pts[0][0] += oa.x; pts[0][1] += oa.y; if (n > 2) { if (horiz(0, 1)) pts[1][1] += oa.y; else pts[1][0] += oa.x; } }
    if (ob) { pts[n - 1][0] += ob.x; pts[n - 1][1] += ob.y; if (n > 2) { if (horiz(n - 2, n - 1)) pts[n - 2][1] += ob.y; else pts[n - 2][0] += ob.x; } }
    if (ot) pts[n - 1][1] += ot.y;
    if (n === 2) {
      const [a, b] = pts;
      // the step sits where the middle of the line was at rest, so neighbouring lines never stack up
      if (horiz(0, 1)) { if (Math.abs(a[1] - b[1]) > .5) { const xm = (s.pts[0][0] + s.pts[1][0]) / 2; return [a, [xm, a[1]], [xm, b[1]], b]; } }
      else if (Math.abs(a[0] - b[0]) > .5) { const ym = (s.pts[0][1] + s.pts[1][1]) / 2; return [a, [a[0], ym], [b[0], ym], b]; }
    }
    return pts;
  }
  const drawSegs = () => SEGMENTS.forEach((s, i) => segEls[i].setAttribute("d", d(route(s))));

  /* ---------- root ---------- */
  const root = el("div", "mv root", `
    <svg class="gizmo" viewBox="-28 -28 56 56"><line id="gx" stroke="#e5352b"/><line id="gy" stroke="#3ecf4a"/><line id="gz" stroke="#2f55e8"/></svg>
    <span class="r-dot" id="rootDot"></span>
    <span class="r-name">${ABOUT.name}</span>
    <span class="r-sub">About / Details</span>`);
  root.addEventListener("click", () => openSheet("details"));
  stage.appendChild(root);

  /* ---------- branches / years ---------- */
  BRANCHES.forEach(b => {
    const e = el("div", "mv branch", (b.n ? `<small>${b.n}</small>` : "") + b.label);
    e.style.transform = `translate(${b.x}px, ${b.y - 20}px)`;
    e.style.setProperty("--d", ".5s");
    stage.appendChild(e);
  });
  const yearEls = {};
  [...new Set(PROJECTS.flatMap(p => [p.year, ...(p.children || []).map(c => c.year)]))].forEach(y => {
    yearEls[y] = el("div", "mv year", y);
    stage.appendChild(yearEls[y]);
  });

  /* ---------- projects ---------- */
  const parts = {};
  const openProject = id => { const p = PROJECTS.find(x => x.id === id); OFZ.go(p && p.href ? p.href : `project.html?id=${id}`); };
  let dragged = false;                       // swallow the click that ends a drag

  PROJECTS.forEach(p => {
    const delay = (0.35 + ((p.x - 400) / 1500) * 1.25).toFixed(2) + "s";
    const img = el("div", "mv img", `<div class="img-in">${p.thumb ? `<img src="${T + p.thumb}" alt="" draggable="false">` : ""}</div>`);
    const dot = el("div", "mv dot");
    const title = el("div", "mv title" + (p.children ? " has-strip" : ""), `${p.children ? `<button class="tri" aria-label="Toggle stages">▽</button>` : ""}${p.title}${p.wip ? `<span class="wip">WIP</span>` : ""}${p.caption ? `<span class="cap">${p.caption}</span>` : ""}`);
    [img, dot, title].forEach(e => { e.style.setProperty("--d", delay); stage.appendChild(e); });
    const o = { img, dot, title, subs: [], strip: null, tw: 0, th: 0 };

    [img, title].forEach(e => {
      e.addEventListener("mouseenter", () => setHover(p.id));
      e.addEventListener("mouseleave", () => setHover(null));
      e.addEventListener("pointerdown", ev => startDrag(ev, p));
      e.addEventListener("click", () => { if (dragged) { dragged = false; return; } openProject(p.id); });
    });

    if (p.children) {
      o.strip = el("div", "mv strip");
      o.strip.style.setProperty("--d", delay);
      p.children.forEach((c, i) => {
        const b = el("button", "", `<img src="${T + c.thumb}" alt="${c.title}" draggable="false">`);
        b.title = c.title;
        b.addEventListener("mouseenter", () => setHover(p.id, i));
        b.addEventListener("mouseleave", () => setHover(null));
        b.addEventListener("click", () => openProject(p.id));
        o.strip.appendChild(b);
        const s = el("div", "mv sub", c.title);
        s.addEventListener("mouseenter", () => setHover(p.id, i));
        s.addEventListener("mouseleave", () => setHover(null));
        s.addEventListener("click", () => openProject(p.id));
        stage.appendChild(s);
        o.subs.push(s);
      });
      stage.appendChild(o.strip);
      const tri = title.querySelector(".tri");
      tri.addEventListener("pointerdown", e => e.stopPropagation());
      tri.addEventListener("click", e => {
        e.stopPropagation();
        state.open = !state.open;
        layout(); paint();
      });
    }
    parts[p.id] = o;
  });

  /* ---------- layout ---------- */
  const tr = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; };
  const fx = x => 820 + (x - 860) * 0.95;           // image x in chronological view
  let rows = {}, subRows = [];

  function chronoRows() {
    let y = LIST.top, last = null;
    const r = {}, years = {}, subs = [];
    PROJECTS.forEach(p => {
      if (p.year !== last) { if (last !== null) y += 6; if (!(p.year in years)) years[p.year] = y; last = p.year; }
      r[p.id] = y; y += LIST.row;
      if (p.children) {
        if (state.open) {
          y -= 7;
          p.children.forEach((c, i) => {
            if (c.year !== last) { y += 10; if (!(c.year in years)) years[c.year] = y; last = c.year; }
            subs[i] = y; y += LIST.subRow;
          });
          y += 12;
        } else p.children.forEach((c, i) => { subs[i] = r[p.id]; });
      }
    });
    return { r, years, subs };
  }

  /* one project in the algorithm view, at home + its offset */
  function place(p) {
    const o = parts[p.id], f = off[p.id];
    const x = p.x + (f ? f.x : 0), y = p.y + (f ? f.y : 0);
    tr(o.img, x + 5, y - 9 - IH);
    tr(o.dot, x - 3.5, y - 3.5);
    tr(o.title, x - o.tw / 2, y + 9);
    if (o.strip) tr(o.strip, x - 79, y + 40);
  }

  function layout() {
    const c = chronoRows();
    rows = c.r; subRows = c.subs;
    const chrono = state.view === "chrono";
    tr(root, ROOT.x, chrono ? ROOT.y - 46 : ROOT.y);
    Object.entries(yearEls).forEach(([y, e]) => tr(e, LIST.year, (c.years[y] ?? LIST.top) - 11));

    PROJECTS.forEach(p => {
      const o = parts[p.id];
      o.tw = o.title.offsetWidth; o.th = o.title.offsetHeight;
      if (chrono) {
        tr(o.img, fx(p.x) + 5, p.y - 9 - IH);
        tr(o.dot, LIST.dot - 3.5, rows[p.id] - 3.5);
        tr(o.title, LIST.text, rows[p.id] - o.th / 2);
      } else place(p);
      if (o.strip) {
        o.strip.classList.toggle("closed", !state.open);
        o.title.querySelector(".tri").classList.toggle("closed", !state.open);
        o.subs.forEach((s, i) => {
          tr(s, LIST.subX, chrono ? subRows[i] - 9 : rows[p.id] - 9);
          s.classList.toggle("closed", !state.open);
        });
      }
    });
    drawSegs();
    drawLink();
  }

  /* ---------- state → classes ---------- */
  function paint() {
    const gid = state.peek || state.group;
    const g = gid && GROUPS.find(x => x.id === gid);
    const lit = id => !g || g.members.includes(id);
    stage.dataset.view = state.view;

    PROJECTS.forEach(p => {
      const o = parts[p.id], dim = !lit(p.id), hot = state.hover === p.id;
      [o.img, o.dot, o.title, o.strip, ...o.subs].forEach(e => { if (e) e.classList.toggle("dim", dim); });
      o.img.classList.toggle("hot", hot);
      o.title.classList.toggle("hot", hot && state.child == null);
      o.subs.forEach((s, i) => s.classList.toggle("hot", hot && state.child === i));
      if (p.children) {
        const im = o.img.querySelector("img");
        const want = T + (hot && state.child != null ? p.children[state.child].thumb : p.thumb);
        if (!im.src.endsWith(encodeURI(want))) im.src = want;
      }
    });

    SEGMENTS.forEach((s, i) => {
      segEls[i].classList.toggle("off", !!g && !s.for.some(lit));
      segEls[i].classList.toggle("trace", state.view === "algo" && !!state.hover && s.for.includes(state.hover));
    });

    document.querySelectorAll(".group").forEach(b => b.classList.toggle("on", b.dataset.g === gid));
    $("#groups").classList.toggle("has", !!gid);
    gnote.textContent = g && g.note ? g.note : "";
    gnote.classList.toggle("on", !!(g && g.note));
    document.querySelectorAll("#views [data-view]").forEach(b => b.classList.toggle("on", b.dataset.view === state.view));
    drawLink();
  }

  /* chronological view: title → image connector */
  function drawLink() {
    const id = state.hover;
    if (state.view !== "chrono" || !id || state.compact) { link.classList.remove("on"); return; }
    const p = P[id], o = parts[id];
    const isSub = state.child != null;
    const t = isSub ? o.subs[state.child] : o.title;
    const y = (isSub ? subRows[state.child] : rows[id]) + (isSub ? 9 : 13);
    const x0 = isSub ? LIST.subX : LIST.text, x1 = x0 + t.offsetWidth;
    const ix = fx(p.x) + 5, iy = p.y - 9 - IH / 2;
    link.setAttribute("d", `M${x0},${y} H${Math.max(LIST.rail, x1 + 24)} V${iy} H${ix}`);
    link.classList.add("on");
  }

  function setHover(id, child = null) {
    if (drag) return;                        // while something is held, it stays the hot one
    state.hover = id; state.child = id ? child : null;
    paint();
  }

  /* ---------- drag a project; the lines follow; let go and it springs home ---------- */
  let drag = null;
  const springs = new Set();
  let springT = 0, springRaf = 0;
  const free = (id, on) => { const o = parts[id]; [o.img, o.dot, o.title, o.strip].forEach(e => e && e.classList.toggle("free", on)); };
  const held = (id, on) => { const o = parts[id]; [o.img, o.title].forEach(e => e.classList.toggle("held", on)); };

  function startDrag(e, p) {
    if (state.view !== "algo" || state.compact || e.button) return;
    e.stopPropagation();                     // not a pan
    const f = off[p.id];
    drag = { p, sx: e.clientX, sy: e.clientY, ox: f ? f.x : 0, oy: f ? f.y : 0, moved: false };
    addEventListener("pointermove", onDrag);
    addEventListener("pointerup", endDrag, { once: true });
    addEventListener("pointercancel", endDrag, { once: true });
  }
  function onDrag(e) {
    if (!drag) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      springs.delete(drag.p.id);
      free(drag.p.id, true); held(drag.p.id, true);
      state.hover = drag.p.id; state.child = null; paint();
      fitBox.classList.add("panning");
    }
    off[drag.p.id] = { x: drag.ox + dx / state.scale, y: drag.oy + dy / state.scale, vx: 0, vy: 0 };
    place(drag.p); drawSegs();
  }
  function endDrag() {
    removeEventListener("pointermove", onDrag);
    if (!drag) return;
    const { p, moved } = drag;
    drag = null;
    fitBox.classList.remove("panning");
    if (!moved) return;
    dragged = true; setTimeout(() => { dragged = false; }, 60);
    held(p.id, false);
    springs.add(p.id);
    if (!springRaf) { springT = performance.now(); springRaf = requestAnimationFrame(springStep); }
  }
  function springStep(now) {
    const dt = Math.min(0.032, (now - springT) / 1000); springT = now;
    springs.forEach(id => {
      const o = off[id];
      if (!o) { springs.delete(id); return; }
      o.vx += (-SPRING.k * o.x - SPRING.c * o.vx) * dt; o.x += o.vx * dt;
      o.vy += (-SPRING.k * o.y - SPRING.c * o.vy) * dt; o.y += o.vy * dt;
      if (Math.abs(o.x) + Math.abs(o.y) < 0.2 && Math.abs(o.vx) + Math.abs(o.vy) < 3) {
        delete off[id]; springs.delete(id);
        place(P[id]);
        requestAnimationFrame(() => free(id, false));
      } else place(P[id]);
    });
    drawSegs();
    springRaf = springs.size ? requestAnimationFrame(springStep) : 0;
  }
  function dropAll() {                       // leaving the algorithm view: everything goes home at once
    springs.clear();
    Object.keys(off).forEach(id => { delete off[id]; free(id, false); held(id, false); });
  }

  /* ---------- pan / zoom the canvas ---------- */
  const resetBtn = el("button", "reset", "Reset view");
  document.body.appendChild(resetBtn);

  function applyView() {
    const s = state.fit * state.zoom;
    state.scale = s;
    const tx = state.bx + state.pan.x, ty = state.by + state.pan.y;
    stage.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
    const r = document.documentElement.style;
    r.setProperty("--cell", (CELL * s).toFixed(3) + "px");
    r.setProperty("--gx", tx.toFixed(2) + "px");
    r.setProperty("--gy", ty.toFixed(2) + "px");
    resetBtn.classList.toggle("show", !state.compact && (Math.abs(state.pan.x) + Math.abs(state.pan.y) > 2 || Math.abs(state.zoom - 1) > .01));
  }

  let pan = null;
  fitBox.addEventListener("pointerdown", e => {
    if (state.compact || e.button || e.target.closest(".img, .title, .strip, .sub, .root")) return;
    pan = { sx: e.clientX, sy: e.clientY, px: state.pan.x, py: state.pan.y };
    fitBox.classList.add("panning");
    try { fitBox.setPointerCapture(e.pointerId); } catch (err) {}
  });
  fitBox.addEventListener("pointermove", e => {
    if (!pan) return;
    state.pan.x = pan.px + e.clientX - pan.sx;
    state.pan.y = pan.py + e.clientY - pan.sy;
    applyView();
  });
  const endPan = () => { if (pan) { pan = null; fitBox.classList.remove("panning"); } };
  fitBox.addEventListener("pointerup", endPan);
  fitBox.addEventListener("pointercancel", endPan);

  fitBox.addEventListener("wheel", e => {
    if (state.compact || document.body.classList.contains("intro")) return;
    e.preventDefault();
    const s0 = state.fit * state.zoom;
    const z1 = Math.max(0.5, Math.min(3, state.zoom * Math.exp(-e.deltaY * 0.0015)));
    const s1 = state.fit * z1;
    const ux = (e.clientX - state.bx - state.pan.x) / s0, uy = (e.clientY - state.by - state.pan.y) / s0;
    state.pan.x = e.clientX - ux * s1 - state.bx;
    state.pan.y = e.clientY - uy * s1 - state.by;
    state.zoom = z1;
    applyView();
  }, { passive: false });

  function resetView() {
    const from = { x: state.pan.x, y: state.pan.y, z: state.zoom }, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 520), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      state.pan.x = from.x * (1 - e); state.pan.y = from.y * (1 - e); state.zoom = from.z + (1 - from.z) * e;
      applyView();
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  resetBtn.addEventListener("click", resetView);
  fitBox.addEventListener("dblclick", e => { if (!e.target.closest(".img, .title, .strip, .sub, .root")) resetView(); });

  /* ---------- group logos ---------- */
  const GLYPH = {
    F: "M1,24 V6 H11 M1,15 H9", S: "M11,6 H1 V15 H11 V24 H1", C: "M11,6 H1 V24 H11",
    M: "M1,24 V6 H11 V24 M6,6 V24", V: "M1,6 V24 H11 V6", K: "M1,6 V24 M11,6 L1,15 L11,24",
  };
  function tile(g) {
    if (g.logo) return `<i class="g-logo"></i>`;        // real mark: loaded and inlined below so it takes the theme colour
    const w = 46 + Math.max(...g.lines.map(l => l.length)) * 3.1;
    return `<svg viewBox="0 0 ${w.toFixed(0)} 30"><rect width="100%" height="100%" fill="var(--ink)"/>
      <g fill="none" stroke="var(--paper)" stroke-width="2.3" stroke-linecap="square" stroke-linejoin="miter">
        <path d="${GLYPH[g.mono[0]]}" transform="translate(6,0)"/><path d="${GLYPH[g.mono[1]]}" transform="translate(23,0)"/>
      </g>
      <text x="42" y="${g.lines.length > 1 ? 20 : 25}" fill="var(--paper)" font-size="5.2" font-weight="700" font-family="Hanken Grotesk, sans-serif">${g.lines.map((l, i) => `<tspan x="42" dy="${i ? 5.6 : 0}">${l}</tspan>`).join("")}</text></svg>`;
  }
  const groupsBox = $("#groups");
  const gnote = el("p", "gnote");            // one line on why these works, for this group
  document.body.appendChild(gnote);
  GROUPS.forEach(g => {
    const b = el("button", "group", tile(g) + (g.logo ? "" : `<span>${g.name}</span>`));
    b.setAttribute("aria-label", g.name);
    if (g.logo) fetch(g.logo).then(r => r.text()).then(t => {
      const holder = b.querySelector(".g-logo");
      holder.innerHTML = t;
      const svg = holder.querySelector("svg");
      const box = svg.getBBox();                          // trim the empty margin so the three marks align
      svg.setAttribute("viewBox", `${box.x} ${box.y} ${box.width} ${box.height}`);
    });
    b.dataset.g = g.id;
    b.addEventListener("click", () => { state.group = state.group === g.id ? null : g.id; state.peek = null; paint(); });
    b.addEventListener("mouseenter", () => { if (!state.group) { state.peek = g.id; paint(); } });
    b.addEventListener("mouseleave", () => { state.peek = null; paint(); });
    groupsBox.appendChild(b);
  });

  /* ---------- menu squares ---------- */
  MENU.forEach(m => {
    const b = el("button", "", `<span>${m.label}</span>`);
    b.setAttribute("aria-label", m.label);
    b.addEventListener("click", () => {
      if (m.href) window.open(m.href, "_blank", "noopener");
      else openSheet(m.page || "contact");
    });
    $("#menu").appendChild(b);
  });

  /* ---------- views ---------- */
  document.querySelectorAll("#views [data-view]").forEach(b => b.addEventListener("click", () => setView(b.dataset.view)));
  function setView(v) {
    if (state.compact) v = "chrono";
    state.view = v; state.hover = null;
    dropAll();
    layout(); paint();
  }

  /* ---------- fit artboard to window ---------- */
  function fit() {
    const vw = innerWidth, vh = innerHeight;
    const compact = vw < 820;
    if (compact !== state.compact) { state.compact = compact; if (compact) { state.view = "chrono"; dropAll(); } }
    if (compact) {
      state.fit = vw / 640; state.zoom = 1; state.pan = { x: 0, y: 0 };
      state.bx = -140 * state.fit; state.by = -(LIST.top - 176) * state.fit;
      fitBox.style.height = 1100 * state.fit + "px";
    } else {
      state.fit = Math.min(vw / W, vh / H);
      state.bx = (vw - W * state.fit) / 2; state.by = (vh - H * state.fit) / 2;
      fitBox.style.height = "";
    }
    applyView();
    layout(); paint();
  }
  addEventListener("resize", fit);

  /* ---------- gizmo follows the cursor ---------- */
  const gx = $("#gx"), gy = $("#gy"), gz = $("#gz");
  let tgt = { a: -0.35, b: 0.42 }, cur = { a: -0.35, b: 0.42 };
  addEventListener("pointermove", e => {
    tgt.a = -0.35 + (e.clientX / innerWidth - 0.5) * 1.5;
    tgt.b = 0.42 + (e.clientY / innerHeight - 0.5) * 0.7;
  });
  function proj(x, y, z, a, b) {
    const x1 = x * Math.cos(a) - y * Math.sin(a), y1 = x * Math.sin(a) + y * Math.cos(a);
    return [y1, -z * Math.cos(b) + x1 * Math.sin(b)];
  }
  function tick() {
    cur.a += (tgt.a - cur.a) * 0.07; cur.b += (tgt.b - cur.b) * 0.07;
    const L = 24;
    [[gx, 1, 0, 0], [gy, 0, 1, 0], [gz, 0, 0, 1]].forEach(([e, x, y, z]) => {
      const [sx, sy] = proj(x, y, z, cur.a, cur.b);
      e.setAttribute("x1", 0); e.setAttribute("y1", 0);
      e.setAttribute("x2", (sx * L).toFixed(2)); e.setAttribute("y2", (sy * L).toFixed(2));
    });
    requestAnimationFrame(tick);
  }
  tick();

  /* ---------- sheet: About / CV / Statement / Contact ---------- */
  const sheet = $("#sheet"), sheetBody = $("#sheetBody");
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
  function openSheet(id) {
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
    sheetBody.innerHTML = (pages[id] || pages.details)();
    sheet.classList.add("on"); sheet.setAttribute("aria-hidden", "false"); sheet.scrollTop = 0;
    state.hover = null; paint();
  }
  sheetBody.addEventListener("click", e => {                       // "CV ↓" / "Contact ↓" under the introduction
    const j = e.target.closest("[data-jump]");
    if (j) sheet.scrollTo({ top: document.getElementById(j.dataset.jump).offsetTop - 70, behavior: "smooth" });
  });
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
  function closeSheet() { sheet.classList.remove("on"); sheet.setAttribute("aria-hidden", "true"); }
  $("#sheetBack").addEventListener("click", closeSheet);
  addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });

  /* ---------- intro: the full stop of "Ohfromzero." becomes the origin ---------- */
  const splash = $("#splash"), zero = $("#zero"), rootDot = $("#rootDot");
  let entered = false;
  function reveal() {
    document.body.classList.remove("intro");
    splash.classList.add("gone");
    stage.classList.add("reveal");
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove("pre")));
    setTimeout(() => stage.classList.remove("reveal"), 3200);
  }
  function enter() {
    if (entered) return; entered = true;
    const a = zero.getBoundingClientRect(), b = rootDot.getBoundingClientRect();
    const t = el("div", "traveler");
    Object.assign(t.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
    document.body.appendChild(t);
    splash.classList.add("leaving");
    const k = b.width / a.width;
    const anim = t.animate(
      [{ transform: "translate(0,0) scale(1)" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${k})` }],
      { duration: 1150, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" });
    anim.onfinish = () => { reveal(); setTimeout(() => t.remove(), 60); };
  }

  /* ---------- go ---------- */
  const start = () => {
    fit();
    if (location.hash === "#map") { entered = true; reveal(); return; }
    splash.addEventListener("click", enter);
    addEventListener("keydown", enter, { once: true });
    addEventListener("wheel", enter, { once: true, passive: true });
    setTimeout(enter, 2600);
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
})();
