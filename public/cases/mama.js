/* MAMA Opening VCR — the page of its own (mama.html). The page is static; this file does four things:
   1. "Next" in the bar and the foot, from data.js, as on every project page;
   2. the code excerpts inside "View algorithm details" (kept here so the page's markup stays readable);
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

  /* 004 and 006 of the old export are the broadcast frames and the shoot photographs stacked in pairs: the same
     pictures as the ones shown above the gallery, so they are left out. 003 is shown on the page and not repeated. */
  const GALLERY = [F[1], F[2], ...Array.from({ length: 62 }, (_, i) => F[i + 7])];
  $("#shot3").src = F[3].src;

  /* ----- next project, as on project.html ----- */
  if (typeof PROJECTS !== "undefined") {
    const i = Math.max(0, PROJECTS.findIndex(p => p.id === "mama"));
    const next = PROJECTS[(i + 1) % PROJECTS.length], href = next.href || `project.html?id=${next.id}`;
    const bn = $("#barNext"); bn.textContent = `Next: ${next.title} →`; bn.href = href;
    $("#foot").innerHTML = `<a class="to-map" href="./">← All works</a>
      <a class="next" href="${href}"><small>Next</small><b>${esc(next.title)}</b></a>`;
  }

  /* ----- the code excerpts ----- */
  [["#codeModules", MODULES], ["#codeGreedy", GREEDY], ["#codeBias", BIAS], ["#codeMembers", MEMBERS]].forEach(([id, text]) => { $(id).textContent = text; });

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
