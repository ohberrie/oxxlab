/* MAMA Opening VCR — the page of its own (mama.html). The page is static; this file does four things:
   1. ("← Back" in the bar and the foot is back.js, as on every project page.)
   2. the rule in 04: the lines of pseudo code, and the Python of the line that is chosen;
   3. the live figures: live/lattice.js is loaded once and fills every [data-live] place
      (the module family, the simulator, the search weights, two modules' members, the depth study);
   4. the gallery at the end of "On air": one photo at a time, previews underneath (same behaviour as project.js). */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const SITE = "site/assets/img/2025mamaopening/";      // photographs from the old site export
  const LIST = "001_25b376bd307a7,1280,2274 002_8a7d26a4a286f,1920,2560 003_6b71be51b440b,1920,2560 004_e09ff0945cddc,1920,2161 006_ef79bf14acbf2,1920,2109 007_7cc7aeb71a3a8,1920,1667 008_b1de84ff7bbbc,1920,1346 009_2374d54d75882,1920,1799 010_7c0f4838981a3,1919,726 011_18a59c43b7fbd,831,537 012_0894868fbc8e0,980,646 013_7a5c5ca5b45bf,1058,624 014_6732c19687dca,1317,732 015_3853687f0bb16,699,621 016_580d41d6eacb7,1369,681 017_db8f55dc040dd,862,736 018_ce55b97278094,730,736 019_c01781d52d777,1293,703 020_c98eaefd02979,1116,654 021_c0e5f1059563c,1062,598 022_ee2d83475b8ba,1001,751 023_65b3525cef0ac,1920,2560 024_8498836c232a7,1920,2560 025_15e694d8cebfb,538,717 026_ebffd160cdaa3,1920,2560 027_fcb1fb8412bf1,538,717 028_e376b07079f2c,1920,2560 029_f6a11f70864ed,684,513 030_0985eeb61b0dc,386,513 031_b6179572f089c,538,717 032_1ca72ee66c7c2,538,717 033_2decd34f59ac0,1920,2560 034_9e819235ed21d,1920,2560 035_6e85a671b8075,1920,3413 036_58b5885dd4042,1920,1440 037_22f4aaf25ee02,1920,1440 038_7f18f34c630ee,1920,2560 039_ea01b3f026922,1920,1440 040_966195e9b6e4c,1920,2560 041_927b7b36d1a35,1920,1440 042_ef99653c6ab1a,1920,2560 043_4228f7e17957e,1920,2560 044_9e4065bbb56c6,1920,2560 045_d11382ad77bfd,1920,2560 046_33fc6efe56d47,1920,1440 047_20087f3d5b77c,1920,1440 048_6ac8060dc832b,1920,1440 049_c0b7c502bd689,1920,1080 050_a5920ba0d6acd,1920,1081 051_57b8c12aa3752,1920,1440 052_c61abb55badaf,1920,2560 053_2116c6ba32067,1920,3410 054_319947e95db46,1920,1440 055_e4009f7c300a1,1920,1440 056_53fab236e5663,1920,1440 057_5a54e4ca411ce,1920,1440 058_9ad17d0aa4302,1920,2560 059_dd73c58b8ea60,1920,2560 060_3b9b899d4e0d3,1920,1440 061_6c8cd74da862e,1920,1440 062_dc5bd1470e404,1920,1440 063_86114f441ffac,1920,2560 064_87b57435aa048,1920,1081 065_94acf698da323,1920,2560 066_923ed9fda422d,1920,2560 067_d2e72b4bde1ea,1920,1081 068_118feec61147e,1920,1440";
  const F = {};
  LIST.split(" ").forEach(e => { const [f, w, h] = e.split(","); F[+f.slice(0, 3)] = { src: SITE + f + ".webp", thumb: SITE + f + "-s.webp", w: +w, h: +h, cap: "" }; });

  /* ----- the Python of the rule, one entry a step, in the order it runs (until 12-28 these were the boxes of a flowchart;
     RULE below now names the steps each line of pseudo code shows) -----
     kind, phase, text: left from the flowchart, not shown.
     code: excerpt from module_lattice_v6.py (comments translated from Korean, "…" where lines are left out, nothing else
     changed).  live: a figure of live/lattice.js shown with the code. */
  const FLOW = [
    { id: "in", kind: "term", phase: "01 · Input", title: "A closed curve, a few numbers", text: "The silhouette drawn by hand; cell size, the largest module, a depth per family.",
      code: `Inputs:
    frame          : Curve   (closed planar curve)
    unit_size      : float   (size of one grid cell, default 150)
    x, y           : int     (cells of the largest module, CENTER)
    seed           : int
    adjacency      : int     (0 = nothing forbidden, 1 = same type, 2 = same family)
    gradient_power : float   (0 = off; larger sorts large modules inwards, small ones to the edge)
    depths         : float x 5   ([CENTER, A, B, C, D])
    pipe_unit      : float   (timber section, e.g. 30)` },
    { id: "family", kind: "proc", title: "Derive the module family", text: "A comes from the CENTER; B to D never change. Sorted largest first.",
      code: `def generate_module_sizes(max_x, max_y):
    modules = []
    max_dim = max(max_x, max_y)

    if max_dim > 5:
        a_size = (max_dim + 3) // 2
        if 3 < a_size < max_dim:
            modules.append(('A', a_size, a_size))

    modules.append(('B', 3, 3))
    modules.append(('Bh', 4, 2))
    modules.append(('Bv', 2, 4))
    modules.append(('C', 2, 2))
    modules.append(('Ch', 2, 1))
    modules.append(('Cv', 1, 2))
    modules.append(('D', 1, 1))

    modules.sort(key=lambda m: (-m[1] * m[2], -min(m[1], m[2])))
    return modules` },
    { id: "grid", kind: "proc", phase: "02 · Grid", title: "Lay a grid over the curve", text: "One cell is unit_size square. Every cell of the curve's bounding box is asked the next question.",
      code: `    bbox = frame.GetBoundingBox(True)
    i0 = int(math.floor(bbox.Min.X / unit)) - 1
    i1 = int(math.ceil(bbox.Max.X / unit)) + 1
    j0 = int(math.floor(bbox.Min.Y / unit)) - 1
    j1 = int(math.ceil(bbox.Max.Y / unit)) + 1

    for i in range(i0, i1):
        for j in range(j0, j1):
            if is_cell_inside(frame, i, j, unit):
                …` },
    { id: "inside", kind: "ask", title: "Is the cell wholly inside?", no: "left out",
      code: `def is_cell_inside(crv, i, j, unit, tol=0.001):
    corners = [
        rg.Point3d(i * unit, j * unit, 0),
        rg.Point3d((i + 1) * unit, j * unit, 0),
        rg.Point3d((i + 1) * unit, (j + 1) * unit, 0),
        rg.Point3d(i * unit, (j + 1) * unit, 0)
    ]
    for c in corners:                      # all four corners inside the curve
        if crv.Contains(c, rg.Plane.WorldXY, tol) != rg.PointContainment.Inside:
            return False
    plane = rg.Plane(rg.Point3d(i * unit, j * unit, 0), rg.Vector3d.ZAxis)
    cell_crv = rg.Rectangle3d(plane, unit, unit).ToNurbsCurve()
    ix = rg.Intersect.Intersection.CurveCurve(crv, cell_crv, tol, tol)
    return not (ix and ix.Count > 0)       # and the curve does not cross the cell` },
    { id: "dist", kind: "proc", title: "Measure its distance to the edge", text: "Once for every cell that counts. This field tells the rule what is deep inside and what is at the edge.",
      code: `                active.add((i, j))
                center_pt = rg.Point3d((i + 0.5) * unit, (j + 0.5) * unit, 0)
                dist_field[(i, j)] = dist_to_boundary(frame, center_pt)
    …
    max_dist = max(dist_field.values()) if dist_field else 1.0` },
    { id: "center", kind: "proc", phase: "03 · Fill", title: "Place the CENTER", text: "The largest module, somewhere in the deepest fifth of the shape.",
      code: `    # ----- CENTER -----
    sorted_cells = sorted(active, key=lambda c: dist_field.get(c, 0), reverse=True)
    num_candidates = max(5, len(sorted_cells) // 5)
    top_candidates = sorted_cells[:num_candidates]
    rng.shuffle(top_candidates)

    for c in top_candidates:
        oi, oj = c[0] - cx // 2, c[1] - cy // 2
        if is_placeable((oi, oj), cx, cy, active, occupied,
                        'CENTER', cell_to_type, adj_mode):
            center_origin = (oi, oj)
            commit(center_origin, cx, cy, 'CENTER')
            break` },
    { id: "a", kind: "proc", title: "Place A", text: "The second largest: far from the CENTER, and never touching it.",
      code: `    # ----- module A -----
    if a_module and center_origin:
        a_name, a_w, a_h = a_module
        valid_placements = []
        for c in sorted(active):
            for org in sorted(candidate_origins(c, a_w, a_h)):
                if is_placeable_separated(org, a_w, a_h, active, occupied,
                                          a_name, cell_to_type, adj_mode,
                                          ['CENTER']):
                    d = distance_between_modules(org, a_w, a_h,
                                                 center_origin, cx, cy)
                    valid_placements.append((d, org))
        if valid_placements:
            valid_placements.sort(key=lambda v: (-v[0], v[1]))
            top_n = min(5, len(valid_placements))
            selected = rng.choice(valid_placements[:top_n])
            commit(selected[1], a_w, a_h, a_name)` },
    { id: "size", kind: "proc", title: "Take the next size down", text: "B and its halves, C and its halves, D last.",
      code: `    # ----- B to D: greedy, until nothing fits -----
    for mtype, w, h in other_modules:
        fam = family_of(mtype)
        dead = set()` },
    { id: "order", kind: "proc", title: "Order the empty cells", text: "Random, but weighted by distance: B looks deep inside first, D at the edge, C in between.", live: "bias",
      cap: "Search weight of each family against n, the distance from the curve.",
      code: `        while True:
            empty_cells = [c for c in active
                           if c not in occupied and c not in dead]
            …
            ordered = biased_cell_order(empty_cells, fam, gp,
                                        dist_field, max_dist, rng)

def biased_cell_order(cells, fam, gp, dist_field, max_dist, rng):
    …
    def weight(c):
        n = dist_field.get(c, 0) / max_dist
        if fam == 'B':
            base = n
        elif fam == 'D':
            base = 1.0 - n
        else:
            base = 4.0 * n * (1.0 - n)
        return max(base, 0.001) ** gp

    keyed = [(rng.random() ** (1.0 / weight(c)), c) for c in cells]
    keyed.sort(key=lambda t: -t[0])
    return [c for _, c in keyed]` },
    { id: "fits", kind: "ask", title: "Does it fit at any cell?",
      code: `            found = False
            for c in ordered:
                origins = candidate_origins(c, w, h)
                rng.shuffle(origins)
                placed_here = False
                for org in origins:
                    if is_placeable(org, w, h, active, occupied,
                                    mtype, cell_to_type, adj_mode):
                        …
                if placed_here:
                    break
                dead.add(c)

def is_placeable(origin, w, h, active, occupied, module_type,
                 cell_to_type, adj_mode):
    covered = cells_covered(origin[0], origin[1], w, h)
    for c in covered:                      # every cell inside the curve, and free
        if c not in active or c in occupied:
            return False
    if has_banned_neighbor(covered, module_type, cell_to_type, adj_mode):
        return False                       # adjacency: the same type or family may not touch
    return True` },
    { id: "commit", kind: "proc", title: "Place the module", text: "Its cells are taken; then the same size looks again.",
      code: `                        commit(org, w, h, mtype)
                        placed_here = True
                        found = True
                        break

    def commit(org, w, h, mtype):
        covered = cells_covered(org[0], org[1], w, h)
        occupied.update(covered)
        for cc in covered:
            cell_to_type[cc] = mtype
        placements.append((org, w, h, mtype,
                           make_rect(org[0], org[1], w, h, unit)))` },
    { id: "left", kind: "ask", title: "Is a smaller size left?",
      code: `            if not found:
                break                      # no more of this size fit: on to the next in other_modules` },
    { id: "depth", kind: "proc", phase: "04 · Depth", title: "Give each family its depth", text: "The larger the module, the deeper its box: the flat fill becomes a relief.",
      code: `def solidify(result, depths_map, unit):
    boxes = []
    depth_assigned = []
    for org, w, h, mtype, rect in result['placements']:
        d = max(depths_map[family_of(mtype)], 1.0)
        plane = rg.Plane(rg.Point3d(org[0] * unit, org[1] * unit, 0),
                         rg.Vector3d.ZAxis)
        boxes.append(rg.Box(plane,
                            rg.Interval(0, w * unit),
                            rg.Interval(0, h * unit),
                            rg.Interval(-d / 2.0, d / 2.0)))
        depth_assigned.append(d)
    return boxes, depth_assigned` },
    { id: "frame", kind: "proc", phase: "05 · Frame", title: "Turn each box into timber", text: "A square frame on the front and the back face, four posts through the corners: 12 members in one section.", live: "member",
      cap: "Two neighbours: B (3 × 3 cells, depth 300) and C (2 × 2 cells, depth 200). Eight frame members and four posts each.",
      code: `def build_module_structure(rect, depth, pipe_unit):
    ext = 1.0 * pipe_unit           # sides run out to the module's edge
    protrude = 1.0 * pipe_unit      # how far a post stands proud of the frame
    half_frame = depth / 2.0        # height of the frame's centre line
    half_post = half_frame + pipe_unit / 2.0 + protrude   # half a post's length
    …
    # ----- front and back frame -----
    for k in range(4):
        …
        base_from = p0 - u * ext
        base_to = p1 + u * ext
        for s in (1.0, -1.0):
            mv = n * (s * half_frame)
            ln = rg.Line(base_from + mv, base_to + mv)
            …
    # ----- depth posts (standing proud of the frame) -----
    for p in corners:
        d_line = rg.Line(p - n * half_post, p + n * half_post)
        …` },
    { id: "out", kind: "term", title: "The set, as timber members", text: "Frames and posts, a branch per module, ready to be cut.",
      code: `Outputs:
    boxes        : DataTree[Box]    massing, a branch per family
    depth_boxes  : DataTree[Box]    a branch per depth, shallow to deep
    frame_pipes  : DataTree[Box]    front and back frame members, a branch per module
    depth_pipes  : DataTree[Box]    depth posts, a branch per module
    …` },
  ];
  /* ----- the rule as pseudo code: one entry a line. n: its number ("" = an input, not counted) · d: indent · t: the line (html) ·
     note: soft text after it · sub: rows under it · mark: what this line decides · code: the steps of FLOW whose code it shows ----- */
  const RULE = [
    { n: "", d: 0, t: "<i>outline</i>  a closed curve, drawn by hand", code: ["in"] },
    { n: "", d: 0, t: "<i>sizes</i>    CENTER 6×4 · A 4×4 · B 3×3 · C 2×2 · D 1×1", note: "in cells of 150 mm; B and C also come as halves", code: ["family"] },
    { n: "", d: 0, t: "<i>depth</i>    CENTER 600 · A 450 · B 300 · C 200 · D 100", note: "mm, set by the designer", code: ["in"], gap: true },
    { n: 1, d: 0, t: "cells ← the grid cells wholly inside the outline", code: ["grid", "inside"] },
    { n: 2, d: 0, t: "<b>for each</b> cell: n ← its distance from the outline", note: "0 at the edge, 1 deepest inside", code: ["dist"], gap: true },
    { n: 3, d: 0, t: "place CENTER once, deep inside", code: ["center"] },
    { n: 4, d: 0, t: "place A once, far from CENTER", code: ["a"], gap: true },
    { n: 5, d: 0, t: "<b>for each</b> size in B, C, D, largest first", code: ["size", "left"] },
    { n: 6, d: 1, t: "order the empty cells at random, biased by n", mark: "Scale: the hierarchy is decided here",
      sub: [["B", "towards the inside", "n"], ["C", "towards the middle", "4n(1 − n)"], ["D", "towards the edge", "1 − n"]], code: ["order"] },
    { n: 7, d: 1, t: "<b>for each</b> cell, in that order", code: ["fits"] },
    { n: 8, d: 2, t: "<b>if</b> the size fits and touches none of its own kind: place it", code: ["commit"], gap: true },
    { n: 9, d: 0, t: "<b>for each</b> placed module", code: ["depth"] },
    { n: 10, d: 1, t: "extrude by depth[size]", mark: "Depth: given here", code: ["depth"] },
    { n: 11, d: 1, t: "build as timber: two frames, four posts", code: ["frame", "out"] },
  ];

  /* 004 and 006 of the old export are the broadcast frames and the shoot photographs stacked in pairs: the same
     pictures as the ones shown above the gallery, so they are left out. 003 is shown on the page and not repeated. */
  const GALLERY = [F[1], F[2], ...Array.from({ length: 62 }, (_, i) => F[i + 7])];
  $("#shot3").src = F[3].src;

  /* ----- the rule: the lines in a column; the line that is chosen shows the Python it stands for, beside it on a wide
     page and straight under it on a narrow one ----- */
  (() => {
    const box = $("#mmRule"); if (!box) return;
    const step = id => FLOW.find(s => s.id === id);
    box.innerHTML = `<div class="rl-lines" role="list">${RULE.map((l, i) => `<button class="rl-line${l.gap ? " gap" : ""}${l.mark ? " key" : ""}" role="listitem" data-i="${i}" style="--d:${l.d}" aria-controls="rl-${i}" aria-expanded="false">
        <span class="rl-n">${l.n}</span><span class="rl-t">${l.mark ? `<small>${esc(l.mark)}</small>` : ""}<span>${l.t}</span>${l.note ? `<em>${esc(l.note)}</em>` : ""}${l.sub ? `<span class="rl-sub">${l.sub.map(r => `<span>${r[0]}</span><span>${r[1]}</span><span>${r[2]}</span>`).join("")}</span>` : ""}</span>
      </button>`).join("")}</div>
      <div class="rl-side">${RULE.map((l, i) => `<div class="rl-code" id="rl-${i}" hidden>${l.code.map(id => { const s = step(id); return `
        <div class="fc-code-head"><small>${l.n ? "Line " + l.n : "Input"}</small><b>${esc(s.title)}</b></div>
        <figure class="code"><pre><code>${esc(s.code)}</code></pre></figure>${s.live ? `<figure class="live fig"><div data-live="lattice:${s.live}"></div><figcaption>${esc(s.cap)}</figcaption></figure>` : ""}`; }).join("")}
      </div>`).join("")}</div>`;
    const lines = box.querySelector(".rl-lines"), side = box.querySelector(".rl-side");
    const line = i => lines.querySelector(`[data-i="${i}"]`), panel = i => box.querySelector(`#rl-${i}`);
    const narrow = matchMedia("(max-width: 900px)");
    let on = RULE.findIndex(l => l.n === 6);
    const place = () => { const p = panel(on); if (narrow.matches) line(on).after(p); else if (p.parentNode !== side) side.append(p); };
    const choose = i => {
      panel(on).hidden = true; line(on).classList.remove("on"); line(on).setAttribute("aria-expanded", "false");
      on = i;
      panel(on).hidden = false; line(on).classList.add("on"); line(on).setAttribute("aria-expanded", "true");
      place();
    };
    box.addEventListener("click", e => { const n = e.target.closest(".rl-line"); if (n) choose(+n.dataset.i); });
    narrow.addEventListener("change", place);
    choose(on);
  })();

  /* ----- live figures: the script is loaded once, then asked to fill its places ----- */
  const lives = [...document.querySelectorAll("[data-live]")];
  if (lives.length) {
    const s = document.createElement("script");
    s.src = "live/lattice.js";
    s.onload = () => lives.forEach(e => { const part = e.dataset.live.split(":")[1]; if (window.LIVE.lattice[part]) window.LIVE.lattice[part](e); });
    document.head.appendChild(s);
  }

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
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "")) return;   // a slider of the simulator has the keys
      const r = box.getBoundingClientRect();
      if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.2) return;         // only while the gallery is on screen
      e.preventDefault();
      show(at + (e.key === "ArrowRight" ? 1 : -1), true);
    });
    show(0, false);
  })();
})();
