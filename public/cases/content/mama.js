/* MAMA Opening VCR — hand-written. A result page: the set is the point, so it is images in order with a line or two each:
   on air → reference and sketch → the rule → making → the set.
   Text is edited from the PDF portfolio; figures in assets/mama/ are cut from it, the photographs come from the old site
   export. air_wide, set_main, set_tv and render_main were added later from images Berrie supplied (two broadcast
   frames, two photographs of the shoot, the full-size render; originals in assets/mama/_source/); they replace the
   small render2 / render3 on the page.
   Block types are listed at the top of project.js. */
(() => {
  const A = "assets/mama/";
  const SITE = "site/assets/img/2025mamaopening/";
  const LIST = "001_25b376bd307a7,1280,2274 002_8a7d26a4a286f,1920,2560 003_6b71be51b440b,1920,2560 004_e09ff0945cddc,1920,2161 006_ef79bf14acbf2,1920,2109 007_7cc7aeb71a3a8,1920,1667 008_b1de84ff7bbbc,1920,1346 009_2374d54d75882,1920,1799 010_7c0f4838981a3,1919,726 011_18a59c43b7fbd,831,537 012_0894868fbc8e0,980,646 013_7a5c5ca5b45bf,1058,624 014_6732c19687dca,1317,732 015_3853687f0bb16,699,621 016_580d41d6eacb7,1369,681 017_db8f55dc040dd,862,736 018_ce55b97278094,730,736 019_c01781d52d777,1293,703 020_c98eaefd02979,1116,654 021_c0e5f1059563c,1062,598 022_ee2d83475b8ba,1001,751 023_65b3525cef0ac,1920,2560 024_8498836c232a7,1920,2560 025_15e694d8cebfb,538,717 026_ebffd160cdaa3,1920,2560 027_fcb1fb8412bf1,538,717 028_e376b07079f2c,1920,2560 029_f6a11f70864ed,684,513 030_0985eeb61b0dc,386,513 031_b6179572f089c,538,717 032_1ca72ee66c7c2,538,717 033_2decd34f59ac0,1920,2560 034_9e819235ed21d,1920,2560 035_6e85a671b8075,1920,3413 036_58b5885dd4042,1920,1440 037_22f4aaf25ee02,1920,1440 038_7f18f34c630ee,1920,2560 039_ea01b3f026922,1920,1440 040_966195e9b6e4c,1920,2560 041_927b7b36d1a35,1920,1440 042_ef99653c6ab1a,1920,2560 043_4228f7e17957e,1920,2560 044_9e4065bbb56c6,1920,2560 045_d11382ad77bfd,1920,2560 046_33fc6efe56d47,1920,1440 047_20087f3d5b77c,1920,1440 048_6ac8060dc832b,1920,1440 049_c0b7c502bd689,1920,1080 050_a5920ba0d6acd,1920,1081 051_57b8c12aa3752,1920,1440 052_c61abb55badaf,1920,2560 053_2116c6ba32067,1920,3410 054_319947e95db46,1920,1440 055_e4009f7c300a1,1920,1440 056_53fab236e5663,1920,1440 057_5a54e4ca411ce,1920,1440 058_9ad17d0aa4302,1920,2560 059_dd73c58b8ea60,1920,2560 060_3b9b899d4e0d3,1920,1440 061_6c8cd74da862e,1920,1440 062_dc5bd1470e404,1920,1440 063_86114f441ffac,1920,2560 064_87b57435aa048,1920,1081 065_94acf698da323,1920,2560 066_923ed9fda422d,1920,2560 067_d2e72b4bde1ea,1920,1081 068_118feec61147e,1920,1440";
  const F = {};
  LIST.split(" ").forEach(e => { const [f, w, h] = e.split(","); F[+f.slice(0, 3)] = { src: SITE + f + ".webp", thumb: SITE + f + "-s.webp", w: +w, h: +h }; });
  const s = (n, cap = "") => ({ ...F[n], cap });
  const a = (name, w, h, cap = "") => ({ src: A + name + ".webp", w, h, cap });

  /* ----- excerpts from module_lattice_v6.py (comments translated from Korean and re-aligned, nothing else changed) ----- */
  const MODULES = `def generate_module_sizes(max_x, max_y):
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
    return modules`;
  const GREEDY = `    # ----- B to D: greedy, until nothing fits -----
    for mtype, w, h in other_modules:
        fam = family_of(mtype)
        dead = set()

        while True:
            empty_cells = [c for c in active
                           if c not in occupied and c not in dead]
            if not empty_cells:
                break

            ordered = biased_cell_order(empty_cells, fam, gp,
                                        dist_field, max_dist, rng)
            found = False
            for c in ordered:
                origins = candidate_origins(c, w, h)
                rng.shuffle(origins)
                placed_here = False
                for org in origins:
                    if is_placeable(org, w, h, active, occupied,
                                    mtype, cell_to_type, adj_mode):
                        commit(org, w, h, mtype)
                        placed_here = True
                        found = True
                        break
                if placed_here:
                    break
                dead.add(c)

            if not found:
                break`;
  const BIAS = `def biased_cell_order(cells, fam, gp, dist_field, max_dist, rng):
    cells = list(cells)
    if gp <= 0:
        rng.shuffle(cells)
        return cells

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
    return [c for _, c in keyed]`;
  const MEMBERS = `    ext = 1.0 * pipe_unit           # sides run out to the module's edge
    protrude = 1.0 * pipe_unit      # how far a post stands proud of the frame
    half_frame = depth / 2.0        # height of the frame's centre line
    half_post = half_frame + pipe_unit / 2.0 + protrude   # half a post's length`;

  window.PAGE = {
    kind: "result",
    caption: "opening VCR set for the MAMA Awards",
    meta: [
      ["Type", "Professional — built"],
      ["Client", "CJ ENM / Mnet"],
      ["Role", "Main designer, team of two"],
      ["Year", "2025 (winter)"],
      ["Location", "Seoul, South Korea"],
      ["Tools", "Rhino 8 · Grasshopper · Python"],
    ],
    hero: a("onset", 2037, 1149),

    sections: [
      { title: "", blocks: [
        { t: "lead", text: "Six pre-recorded VCR sets for the 2025 MAMA Awards, the opening stage among them: Korean traditional form rebuilt as a modular structure, on a broadcast schedule." },
        { t: "p", html: "How can a large broadcast set balance cultural identity, speed and visual impact inside an extreme production timeline? Rather than quoting tradition as decoration, the set reconstructs its proportional systems, spatial layering and structural rhythm in a language made for the camera." },
      ] },

      { title: "On air", blocks: [
        { t: "yt", id: "gYLnMofT0Fw" },
        { t: "plates", items: [a("air_wide", 2072, 1166, "As broadcast: the whole set."), a("broadcast", 2037, 1125, "As broadcast: close.")], ratio: 16 / 9 },
      ] },

      { title: "Reference and sketch", blocks: [
        { t: "p", html: "Mood board: where tradition meets the new cool." },
        { t: "row", items: [a("mood", 1593, 936)] },
        { t: "row", items: [a("sketches", 1680, 1101, "First sketches."), a("sketch_final", 1062, 468, "The chosen direction.")] },
      ] },

      { title: "The rule", blocks: [
        { t: "p", html: "The modules had to stay consistent while spelling out a target form. I wrote a rule that fills the inside of a drawn curve with one fixed family of modules — the largest first, then each size down until nothing more fits. One rule, many variations, fast enough for the schedule." },
        { t: "row", items: [
          a("fill2d", 1170, 702, "2D form test: the logic reacting to sketches."),
          a("depth", 822, 570, "Modules coloured by depth."),
          a("frames", 1062, 576, "Neighbouring modules of one depth, made as one frame."),
        ] },
        { t: "row", items: [a("render", 1881, 759, "Final structure, rendered.")] },
      ] },

      /* The logic behind the set. Source: the Grasshopper Python component module_lattice_v6.py (v6.1), which is the
         Module Lattice work in OXX OS. The code blocks are taken from it (comments translated); the diagrams and the
         simulation are drawn by live/lattice.js, a port of the same rule. */
      { title: "Module lattice — how the rule works", blocks: [
        { t: "p", html: "The rule is kept in OXX OS as Module Lattice. This is its logic in the order it runs: as a diagram, as the code itself, and at the end as something to try." },
        { t: "flow", cols: [
          { label: "Input", nodes: [["Closed curve", "the silhouette, drawn by hand"], ["A few numbers", "cell size, the largest module, a depth per family"]] },
          { label: "Grid", nodes: [["Cells", "a cell counts only if it lies wholly inside the curve"], ["Distance field", "how far each cell is from the edge"]] },
          { label: "Fill", nodes: [["CENTER, then A", "the largest module in the deepest part; the second as far from it as it fits"], ["B → D, greedy", "each size until no more fit, then the next size down"]] },
          { label: "Depth", nodes: [["One depth per family", "the larger the module, the deeper its box: the flat fill becomes a relief"]] },
          { label: "Frame", nodes: [["12 members a module", "two square frames and four posts, all in one timber section"]] },
        ] },

        { t: "h", text: "1 · One family of modules" },
        { t: "p", html: "Everything is counted in cells of one grid. The designer sets only the largest module, the CENTER, as <em>x</em> × <em>y</em> cells. A second large one, A, is derived from it, and the rest of the family never changes. The halves exist lying and standing (h, v), so the fill can follow a curve in both directions." },
        { t: "live", src: "lattice", part: "modules", cap: "The family for x = 6, y = 4, to scale, in the order it is placed." },
        { t: "code", text: MODULES },

        { t: "h", text: "2 · Cells and distance" },
        { t: "p", html: "A grid is laid over the curve. A cell counts only if all four corners are inside and the curve does not cross it, so no module can stick out of the silhouette. The distance from each cell to the curve is measured once; that field is how the rule knows what is deep inside and what is at the edge." },

        { t: "h", text: "3 · Largest first, then greedy" },
        { t: "p", html: "The CENTER goes into the deepest fifth of the shape. A goes as far from it as it fits and may not touch it. Then each remaining size is placed until no more of it fits, before the next size down begins: B and its halves, C and its halves, and D last, in the gaps that are left." },
        { t: "code", text: GREEDY },

        { t: "h", text: "4 · Where each size looks first" },
        { t: "p", html: "Within one size the search is random, but weighted by the distance field: large modules look deep inside first, the smallest at the edge, the middle sizes in between. <em>gradient_power</em> sets how strict that is. <em>adjacency</em> decides what may touch — nothing forbidden, the same type forbidden, or the whole family — which keeps two equal modules from reading as one." },
        { t: "live", src: "lattice", part: "bias", cap: "Search weight of each family against n, the distance from the curve." },
        { t: "code", text: BIAS },

        { t: "h", text: "5 · Depth and members" },
        { t: "p", html: "Each family gets one depth, so the flat fill becomes a relief. Every box is then reduced to a single timber section: a square frame on its front and its back face, and four posts through the corners that stand one section proud of the frame." },
        { t: "live", src: "lattice", part: "member", cap: "Two neighbours: B (3 × 3 cells, depth 300) and C (2 × 2 cells, depth 200). Eight frame members and four posts each." },
        { t: "code", text: MEMBERS, cap: "From module_lattice_v6.py, the Grasshopper Python component. Comments translated." },

        { t: "h", text: "Try it" },
        { t: "p", html: "Draw any closed shape and the rule fills it. The variables are the component's own inputs; Cells, Modules, Depth and Frame are the steps above." },
        { t: "live", src: "lattice", part: "play", wide: true, cap: "Drag to orbit · Shift-drag or right-drag to pan · Ctrl + scroll, pinch, or − + to zoom. The rule (v6.1) runs here in the browser; a seed gives a different layout than it does in Rhino." },
      ] },

      { title: "Making", blocks: [
        { t: "p", html: "Neighbouring modules of the same depth were built as a single piece so that every frame could be laser-cut, then exploded into parts for the workshop. The joint worked out here was used again on later sets." },
        { t: "row", items: [a("making_dwg", 2400, 398, "Exploded view, frames and the joint.")] },
        { t: "plates", items: [a("shop2", 1911, 1434), a("shop1", 1149, 645)], ratio: 4 / 3 },
        { t: "plates", cols: 4, items: [a("shop5", 570, 756), a("shop6", 567, 756), a("shop7", 570, 756), a("shop8", 570, 756)] },
        { t: "p", html: "Textures and details were developed to hold up under broadcast lighting, and graphic assets were made for the props and goods built into the set." },
      ] },

      { title: "The set", blocks: [
        { t: "plates", items: [a("render_main", 2400, 1350, "Render of the opening set.")] },
        { t: "plates", items: [a("set_main", 2048, 1151, "The same set, built, on the day of the shoot."), a("set_tv", 2048, 1095, "A second set, made from the same pieces.")], ratio: 16 / 9 },
        { t: "plates", items: [a("set_detail", 864, 1155), a("monitor", 1785, 1995, "On the monitor during the shoot."), s(3)] },
      ] },

      /* 004 and 006 of the old export are the broadcast frames and the shoot photographs stacked in pairs:
         the same pictures as air_wide / broadcast and set_main / set_tv above, so they are not shown again. */
      { title: "Gallery", blocks: [
        { t: "gallery", items: [s(1), s(2), ...Array.from({ length: 62 }, (_, i) => s(i + 7))] },
      ] },
    ],
  };
})();
