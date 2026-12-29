/* MAMA Opening VCR — the page of its own (mama.html). The page is static; this file does four things:
   1. ("← Back" in the bar and the foot is back.js, as on every project page.)
   2. the rule in 04 as a flowchart: the steps, the wires, and the code of the step that is chosen;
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
     changed). Steps with v7: true are the 12-29 revision (module_lattice_v7_changes.py in the project files): A's place,
     the weight n, small modules, pieces, the frame per piece, the drawing. Their Python gives the same pieces and frames
     as live/lattice.js, but has not yet been run in Rhino.  live: a figure of live/lattice.js shown with the code. */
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
    { id: "a", kind: "proc", v7: true, title: "Place A", text: "The second largest takes the second centre: the deepest place the CENTER has left, at least its own width away.",
      code: `def place_a(valid_origins, a_w, a_h, center_origin, cx, cy,
            dist_field, unit, rng):
    # valid_origins: where A fits and does not touch the CENTER
    far = [o for o in valid_origins
           if gap_between(o, a_w, a_h, center_origin, cx, cy) >= a_w]
    pool = far or [o for o in valid_origins
                   if gap_between(o, a_w, a_h, center_origin, cx, cy) >= 1]
    if not pool:
        return None
    scored = [(floor_depth(o, a_w, a_h, dist_field), o) for o in pool]
    top = max(s for s, _ in scored)
    best = sorted(o for s, o in scored if s >= top - unit / 2.0)
    return rng.choice(best)

def floor_depth(org, w, h, dist_field):
    # the shallowest cell under a module: how deep the whole module lies
    return min(dist_field.get(c, 0)
               for c in cells_covered(org[0], org[1], w, h))` },
    { id: "size", kind: "proc", title: "Take the next size down", text: "B and its halves, C and its halves, D last.",
      code: `    # ----- B to D: greedy, until nothing fits -----
    for mtype, w, h in other_modules:
        fam = family_of(mtype)
        dead = set()` },
    { id: "order", kind: "proc", title: "Order the empty cells", text: "Random, but weighted by distance: B looks deep inside first, D at the edge, C in between.", live: "bias",
      v7: true, cap: "Search weight of each family against n, the distance from the curve.",
      code: `        while True:
            empty_cells = [c for c in active
                           if c not in occupied and c not in dead]
            …
            ordered = biased_cell_order(empty_cells, fam, gp,
                                        dist_field, unit, rng)

def biased_cell_order(cells, fam, gp, dist_field, unit, rng):
    …
    def weight(c):
        # 0 at the curve, 1 from six cells inwards
        n = min(1.0, dist_field.get(c, 0) / (6 * unit))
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
    { id: "rest", kind: "proc", v7: true, title: "Fill what adjacency left empty", text: "A cell stays empty only where every size was forbidden to touch its neighbour. Those are filled last with that rule switched off, so the fill has no holes.",
      code: `def fill_leftover(active, occupied, other_modules, commit):
    # adjacency is not asked here: only "inside the curve, and free"
    for mtype, w, h in other_modules:          # largest first
        for c in sorted(active):
            if c in occupied:
                continue
            for org in sorted(candidate_origins(c, w, h)):
                covered = cells_covered(org[0], org[1], w, h)
                if all(cc in active and cc not in occupied
                       for cc in covered):
                    commit(org, w, h, mtype)
                    break` },
    { id: "depth", kind: "proc", phase: "04 · Depth", title: "Give each family its depth", text: "The larger the module, the deeper its box, the same distance to the front and to the back.",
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
    { id: "small", kind: "proc", v7: true, title: "Let a closed-in small module follow its neighbour", text: "A single cell with a module on every side takes the depth of the neighbour it shares most edge with. One with a side open to the curve stays shallow.",
      code: `    # a small module that is closed in on every side
    # takes a larger neighbour's depth
    for k, (org, w, h, mtype, rect) in enumerate(placements):
        if area[k] > absorb:
            continue
        if sum(share[k].values()) < 2 * (w + h):
            continue        # a side is open: as shallow as its family
        best, length = None, 0
        for b in sorted(share[k]):
            if area[b] <= absorb:
                continue
            l = share[k][b]
            # longest shared edge; of equals, the shallower
            if l > length or (l == length and own[b] < own[best]):
                best, length = b, l
        if best is not None:
            depth_of[k] = own[best]` },
    { id: "group", kind: "proc", phase: "05 · Pieces", v7: true, title: "Join modules of one depth", text: "Modules that touch along an edge and have the same depth become one piece: one thing to cut and to carry.",
      code: `    # touching modules of one depth are one piece
    root = list(range(len(placements)))
    def find(a):
        while root[a] != a:
            root[a] = root[root[a]]
            a = root[a]
        return a
    for k in range(len(placements)):
        for b in share[k]:
            if depth_of[k] == depth_of[b]:
                root[find(k)] = find(b)
    index, pieces = {}, []
    for k in range(len(placements)):
        r = find(k)
        if r not in index:
            index[r] = len(pieces)
            pieces.append({'depth': depth_of[k], 'mods': []})
        pieces[index[r]]['mods'].append(k)
    return depth_of, pieces` },
    { id: "frame", kind: "proc", v7: true, title: "Frame each piece in timber", text: "A frame on the front and the back. Every module edge is one member, a shared edge is cut once, and a post stands wherever members meet.", live: "member",
      cap: "B (3 × 3 cells) and Bh (4 × 2) have the same depth, 300, and are one piece: the edge they share is one member, not two. C (2 × 2, depth 200) is shallower and keeps a frame of its own.",
      code: `def piece_frame(placements, piece, unit, pipe_unit):
    …
    def seg(p, q):          # the cells on the two sides of a unit of edge
        lo, hi = owner.get(p), owner.get(q)
        if lo is None and hi is None: return 0
        if lo is None: return 1     # outline, inside on the high side
        if hi is None: return -1    # outline, inside on the low side
        return 2 if lo != hi else 0 # shared by two modules: one member
    …
    runs = []
    for i in range(a, c1 + 1):      # members along Y, line by line
        start, was = b, 0
        for j in range(b, e + 1):
            s = v_seg(i, j) if j < e else 0
            if s != was:
                if was:             # the outline is inset by one section
                    runs.append((0, i * unit + (0 if was == 2 else was * inset),
                                 start * unit + dy(i, start) - pipe_unit,
                                 j * unit + dy(i, j) + pipe_unit))
                start, was = j, s
    …                               # the same along X
    posts = [(i * unit + dx(i, j), j * unit + dy(i, j))
             for i in range(a, c1 + 1) for j in range(b, e + 1)
             if (v_seg(i, j - 1) or v_seg(i, j))
             and (h_seg(i - 1, j) or h_seg(i, j))]
    return runs, posts` },
    { id: "draw", kind: "proc", phase: "06 · Drawing", v7: true, title: "Lay the pieces flat, by depth", text: "Each frame is flat already. One row per depth, deepest first, every piece labelled and cut twice; posts are counted by length.",
      code: `def cut_drawing(placements, pieces, unit, pipe_unit,
                origin_x=0.0, origin_y=-2000.0, gap=150.0):
    …
    order = sorted(range(len(pieces)),
                   key=lambda n: (-pieces[n]['depth'], n))
    for n in order:
        pc = pieces[n]
        runs, posts = piece_frame(placements, pc, unit, pipe_unit)
        rects = []
        for axis, at, start, end in runs:
            if axis == 0: rects.append((at - half, start, at + half, end))
            else:         rects.append((start, at - half, end, at + half))
        …
        if pc['depth'] != row_depth:        # a new row for a new depth
            …
        union = rg.Curve.CreateBooleanUnion(crvs, 0.01)
        curves.extend(union if union else crvs)
        labels.append(("D%d-%02d  x2" % (int(pc['depth']), count),
                       rg.Point3d(x, y + gap / 3.0, 0)))
        …

def cut_list(placements, pieces, unit, pipe_unit):
    …
        row['pieces'] += 1
        row['frames_to_cut'] += 2           # front and back
        row['posts'] += len(posts)          # length = depth + 3 sections` },
    { id: "out", kind: "term", title: "The set, ready to cut", text: "Frames to cut by piece, posts by length, and the model they came from.",
      code: `Outputs:
    boxes        : DataTree[Box]    massing, a branch per family
    depth_boxes  : DataTree[Box]    a branch per depth, shallow to deep
    frame_pipes  : DataTree[Box]    front and back frame members, a branch per piece
    depth_pipes  : DataTree[Box]    depth posts, a branch per piece
    cut_curves   : DataTree[Curve]  the flat frames, a branch per depth
    cut_list     : per depth: pieces, frames to cut, posts and their length
    …` },
  ];
  /* from, to, label, route.  route: "" straight down · "back1" / "back2" up the left side (inner / outer lane) ·
     "by" down the right side, past the step in between */
  const WIRES = [
    ["in", "family"], ["family", "grid"], ["grid", "inside"], ["inside", "dist", "yes"], ["dist", "center"], ["center", "a"], ["a", "size"],
    ["size", "order"], ["order", "fits"], ["fits", "commit", "yes"], ["commit", "order", "", "back1"], ["fits", "left", "no", "by"],
    ["left", "size", "yes", "back2"], ["left", "rest", "no"], ["rest", "depth"], ["depth", "small"], ["small", "group"], ["group", "frame"], ["frame", "draw"], ["draw", "out"],
  ];

  /* 004 and 006 of the old export are the broadcast frames and the shoot photographs stacked in pairs: the same
     pictures as the ones shown above the gallery, so they are left out. 003 is shown on the page and not repeated. */
  const GALLERY = [F[1], F[2], ...Array.from({ length: 62 }, (_, i) => F[i + 7])];
  $("#shot3").src = F[3].src;

  /* ----- the flowchart: the steps in a column, the wires over them; a step that is chosen shows its code beside it ----- */
  (() => {
    const box = $("#mmFc"); if (!box) return;
    const label = s => { let i = FLOW.indexOf(s); while (!FLOW[i].phase) i--; return FLOW[i].phase; };   // a step belongs to the phase opened above it
    box.innerHTML = `<svg class="fc-wires" aria-hidden="true"></svg>
      <div class="fc-flow">${FLOW.map(s => `<button class="fc-node ${s.kind}" data-n="${s.id}" aria-controls="fc-${s.id}">${s.phase ? `<small>${esc(s.phase)}</small>` : ""}<b>${esc(s.title)}</b>${s.text ? `<span>${esc(s.text)}</span>` : ""}</button>`).join("")}</div>
      <div class="fc-side">${FLOW.map(s => `<div class="fc-code" id="fc-${s.id}" hidden>
        <div class="fc-code-head"><small>${esc(label(s))}</small><b>${esc(s.title)}</b></div>
        <figure class="code"><pre><code>${esc(s.code)}</code></pre></figure>${s.live ? `<figure class="live fig"><div data-live="lattice:${s.live}"></div><figcaption>${esc(s.cap)}</figcaption></figure>` : ""}
      </div>`).join("")}</div>`;
    const svg = box.firstChild, flowBox = box.querySelector(".fc-flow"), side = box.querySelector(".fc-side");
    const node = id => box.querySelector(`[data-n="${id}"]`), panel = id => box.querySelector(`#fc-${id}`);
    const narrow = matchMedia("(max-width: 900px)");
    let on = "order";
    const draw = () => {
      const o = box.getBoundingClientRect(); if (!o.width) return;
      const R = {};
      FLOW.forEach(s => { const r = node(s.id).getBoundingClientRect(); R[s.id] = { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top, ask: s.kind === "ask", no: s.no, on: s.id === on }; });
      const f = n => n.toFixed(1), line = pts => `<path class="w" d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join("L")}"/>`;
      const head = (x, y, dir) => { const a = 4.5, b = 8; return `<path class="h" d="M${f(x)} ${f(y)}L${dir === "d" ? `${f(x - a)} ${f(y - b)}L${f(x + a)} ${f(y - b)}` : `${f(x - b)} ${f(y - a)}L${f(x - b)} ${f(y + a)}`}Z"/>`; };
      const text = (x, y, t, anchor = "start") => `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}">${t}</text>`;
      let g = "";
      FLOW.forEach(s => {                                  // the diamonds, and the way out of a "no" that ends there
        const r = R[s.id]; if (!r.ask) return;
        g += `<path class="ask${r.on ? " on" : ""}" d="M${f(r.x)} ${f(r.t)}L${f(r.r)} ${f(r.y)}L${f(r.x)} ${f(r.b)}L${f(r.l)} ${f(r.y)}Z"/>`;
        if (r.no) g += line([[r.l, r.y], [r.l - 26, r.y]]) + `<path class="w" d="M${f(r.l - 26)} ${f(r.y - 5)}V${f(r.y + 5)}"/>` + text(r.l - 2, r.y - 8, "no", "end") + text(r.l - 2, r.y + 17, r.no, "end");
      });
      WIRES.forEach(([a, b, label, route]) => {
        const p = R[a], q = R[b];
        if (!route) { g += line([[p.x, p.b], [q.x, q.t]]) + head(q.x, q.t, "d") + (label ? text(p.x + 9, p.b + 15, label) : ""); return; }
        if (route === "by") {
          const x = p.r + 24, y = q.t - 16;
          g += line([[p.r, p.y], [x, p.y], [x, y], [q.x, y], [q.x, q.t]]) + head(q.x, q.t, "d") + text(p.r + 5, p.y - 8, label);
          return;
        }
        const x = Math.min(p.l, q.l) - (route === "back2" ? 44 : 22);
        g += line([[p.l, p.y], [x, p.y], [x, q.y], [q.l, q.y]]) + head(q.l, q.y, "r") + (label ? text(p.l - 2, p.y - 8, label, "end") : "");
      });
      svg.setAttribute("viewBox", `0 0 ${f(o.width)} ${f(o.height)}`);
      svg.innerHTML = g;
    };
    /* the code of the chosen step: beside the step on a wide page (never running past the end of the chart),
       straight under the step on a narrow one */
    const place = () => {
      const p = panel(on), n = node(on);
      if (narrow.matches) { if (p.previousElementSibling !== n) n.after(p); p.style.top = ""; box.style.minHeight = ""; draw(); return; }
      if (p.parentNode !== side) side.append(p);
      box.style.minHeight = p.offsetHeight + "px";
      p.style.top = Math.max(0, Math.min(n.offsetTop, flowBox.offsetHeight - p.offsetHeight)) + "px";
      draw();
    };
    const choose = id => {
      panel(on).hidden = true; node(on).classList.remove("on"); node(on).setAttribute("aria-expanded", "false");
      on = id;
      panel(on).hidden = false; node(on).classList.add("on"); node(on).setAttribute("aria-expanded", "true");
      place();
    };
    box.addEventListener("click", e => { const n = e.target.closest(".fc-node"); if (n) choose(n.dataset.n); });
    new ResizeObserver(place).observe(flowBox);            // also when the details open
    FLOW.forEach(s => s.live && new ResizeObserver(() => s.id === on && place()).observe(panel(s.id)));   // a live figure gets its height late
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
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
