/* I-LAND2 — hand-written since 2026-12-15, from Berrie's five portfolio frames on the Figma page "Final Project pages"
   (622 cover and overview, 403 N/α lounge, 623 the making of the Metaball, 649 the Metaball in Grasshopper, 626 2nd floor),
   in that order. Texts are edited from those frames; the old site's paragraphs that said the same thing were dropped.
   Pictures: the old site export (site/assets/img/43/) where the frame uses the same picture, otherwise assets/iland2/,
   exported from the frames. The field study (live/metaball.js) is the Grasshopper file other/METABALL EXPLORATION_mrtn.gh;
   it is not the built form, and the page says so.
   Block types are listed at the top of project.js. */
(() => {
  const A = "assets/iland2/";
  const SITE = "site/assets/img/43/";
  const LIST = "001_6c29282b314a8,1280,720 002_780fd4ac5516f,1080,1440 003_54f0eb945a4aa,1080,1440 004_f010735b768d4,1919,1082 005_c8eaa4b164247,1920,1855 006_a3d4b0df1ce67,1920,1080 007_84ae43e669d09,862,972 008_674c393f0ed6f,1007,1017 009_d9aa532024698,1920,2560 010_9d45bb729a792,1744,916 011_bb5a24101b7e6,1920,1561 012_761e035de18b1,1080,1440 013_2d5a130c253c5,1080,1440 014_d5aab520658e5,1080,1440 015_344fe2d9f8d1f,1080,1440 016_d7aaad5854a48,1920,2560 017_f84e77fa7e426,1877,2520 018_5442e91f54e22,1920,984 019_50204b3beb91d,1920,1080 020_9d1881735f1b4,1920,2560 021_30ca75417faf0,1920,1055 022_ceb14ae685e58,1920,2560 023_570256aaeb28e,1080,1440 024_e46ded8794912,535,513 025_6d1f1aef185f8,1920,1081 026_e70c25bfeb0bf,1919,1080 027_cbbafad163256,1920,2560 028_c740494adcbbb,1080,1440 029_e4c3386286237,1920,1440 030_7d004b8e57a67,1920,1440 031_35cefb4e15bbc,1920,2560 032_45eb375677447,1080,1440 033_9925db1fefe97,1080,1440 034_d7f07e9ba9b1b,1080,1440 035_a33d581a3e44b,1080,1440 036_1d180ed49c943,1080,1440 037_e99cf71eb5d93,1080,1440 038_2faa88ea3c9e3,1080,1440 039_112d016fdd4b0,1080,1440";
  const F = {};
  LIST.split(" ").forEach(e => { const [f, w, h] = e.split(","); F[+f.slice(0, 3)] = { src: SITE + f + ".webp", thumb: SITE + f + "-s.webp", w: +w, h: +h }; });
  const s = (n, cap = "") => ({ ...F[n], cap });
  const a = (name, w, h, cap = "") => ({ src: A + name + ".webp", w, h, cap });
  const USED = [1, 4, 5, 6, 8, 10, 11, 17, 18, 19, 21, 23, 25, 26, 29, 30, 36];      // shown in a section; the rest go to the gallery

  const CODE = `// METABALL EXPLORATION — the Grasshopper definition, written out (it holds no script)
points  = [P0 … P4]                            // set by hand
charges = [36.79, 42.25, 77.30, 58.62, 100]    // Gene Pool, 0–100
t       = 0.56                                 // threshold

for k in 0 … 52:                               // Linear Array: 53 planes, 1 apart
    plane   = XYPlane(z = k)
    blob    = MetaBall(points, charges, plane, t)          // isocurves
    tube    = Section(Pipe(Line(P0, P4), r = 4), plane)    // round caps
    outline = RegionUnion(blob, tube)
    outline = SmoothPolyline(outline, strength = 0.95, times = 43)
    outline = Rebuild(outline, degree = 3, count = 55)
    plate   = Extrude(Surface(outline), 0.6 · Z)`;

  window.PAGE = {
    caption: "The set of a survival show, rebuilt for its second season: from rigid and cold to cozy, safe and puffy.",
    meta: [
      ["Type", "Professional / Built"],
      ["Role", "Concept, 3D modeling, DFM, rendering"],
      ["Year", "2023 (October 2023 – February 2024)"],
      ["Team", "4 people"],
      ["Tools", "SketchUp, Rhino 7, Grasshopper, Enscape, AutoCAD, Photoshop, Illustrator"],
      ["Location", "Seoul, South Korea"],
    ],
    hero: s(1),
    sections: [
      { title: "Overview", blocks: [
        { t: "p", html: "Our goal was to renovate the set of the K-pop survival program I-LAND. The first season was built on a massive scale — a set of around 10,000 m², a budget of 20 billion KRW (about $16.7 million), three years of construction for a single season. With BLACKPINK's producer taking part, the second season set out to form a girl group, so the architecture and interior of the building had to convey a completely different atmosphere: from rigid and cold to cozy, safe and puffy." },
        { t: "p", html: "Season 1 told a survival game in a dystopian, brutally competitive manner. This season was to make viewers feel comfortable, familiar and compassionate, with a sense of unity and growth." },
        { t: "row", items: [a("exterior", 876, 349, "The existing exterior. The whole set of season 1 was renovated, with a new audition set for female trainees."), s(5, "1st floor.")] },
      ] },

      { title: "N/α — the lounge", blocks: [
        { t: "p", html: "The season's name, N/α: the unpredictable diversity <em>N</em>, the infinite possibilities <em>α</em>. The lounge offers a welcoming, cushioned environment — furry, bubble-shaped interiors and furniture — where teenage girls can safely explore their potential, express themselves with confidence and take on new challenges." },
        { t: "plates", items: [s(18, "Full view of the lounge.")] },
        { t: "plates", items: [s(6, "Broadcast shot."), s(19), s(21)] },
      ] },

      { title: "The making of the Metaball", blocks: [
        { t: "p", html: "I was responsible for designing the Metaball: the symbolic core of the whole program, where trainees first emerge and introduce themselves. Its shape went through numerous revisions as the shape of the logo changed." },
        { t: "plates", items: [s(4)] },
        { t: "p", html: "Its wrinkled section is meant to read as emerging from the layers of an eggshell. How to structure and materialize it — a steel frame or steel plates, a single or a double layer — was a large part of the real production challenge. I discussed the feasibility of each version with the steel structure manufacturer and kept adjusting the design in Grasshopper." },
        { t: "plates", items: [s(8, "Wood panels with hologram sheets on 4 × 4 iron frames; the structure computationally calculated."), s(17), a("making_b", 1418, 1600)] },
        { t: "p", html: "The Metaball stands on a turntable, so a gap had to be left for the circular plate to turn freely. The wall around it is urethane foam on the existing structure, covered with furry fabric." },
        { t: "row", items: [a("turntable_model", 919, 758, "The Metaball on its turntable."), s(11, "The turntable from above.")] },
        { t: "plates", items: [s(23, "Urethane foam on the existing structure."), s(36, "Covered with furry fabric."), a("built", 1594, 938, "On set, before the shoot.")] },
        { t: "p", html: "The finished set stood in clear contrast to season 1's rigid atmosphere: the Metaball's soft, organic form against the linear architecture of the existing building." },
      ] },

      { title: "The Metaball in Grasshopper", blocks: [
        { t: "p", html: "In Grasshopper the shell is a stack of horizontal bands, one above the other. The bands are wooden boards of three kinds: white boards 400 wide, green boards 200 wide, and irregular pieces, shown in blue." },
        { t: "row", items: [a("gh_bands", 991, 652, "Bands of boards: white 400 wide, green 200, blue irregular."), a("gh_top", 619, 615, "From above.")] },
        { t: "row", items: [a("gh_spheres", 939, 388, "Studies of the shell as a grid."), a("gh_section", 754, 758, "In its wall.")] },
        { t: "row", items: [a("gh_elevation", 888, 610, "Elevation with the main dimensions."), s(10)] },
        { t: "row", items: [a("gh_grid", 1256, 632), a("gh_walls", 1175, 573, "The curved walls around the turntable.")] },

        /* The field study: other/METABALL EXPLORATION_mrtn.gh, native components only. Values copied as saved; the falloff of
           the MetaBall component is not in the file and is taken as charge / distance² (live/metaball.js). */
        { t: "h", text: "A field study: METABALL EXPLORATION" },
        { t: "p", html: "Another definition from the same work asks the question in its plainest form. Five points each carry a charge; around each point a field falls off with distance, and where the sum of the five reaches a threshold lies the outline. Points close enough together merge into one body. The field is never built as a surface: it is read in 53 horizontal planes, one unit apart, and each outline becomes a plate 0.6 thick. The built Metaball is a single egg rather than five merged bodies, but it is read the same way — in horizontal layers." },
        { t: "flow", cols: [
          { label: "Input", nodes: [["Five points", "placed by hand"], ["Five charges", "0–100, kept in a Gene Pool, the input Galapagos can search"]] },
          { label: "Field", nodes: [["Σ charge / distance²", "the outline lies where the sum equals 0.56"]] },
          { label: "Sections", nodes: [["53 planes", "horizontal, one unit apart: z = 0 … 52"]] },
          { label: "Join", nodes: [["A tube, point 0 → 4", "radius 4, cut by the same plane and united with the outline"]] },
          { label: "Plate", nodes: [["Smooth, rebuild, extrude", "43 passes, 55 control points, 0.6 thick"]] },
        ] },
        { t: "p", html: "In each plane the outline is where the field equals the threshold. Point 0 stands apart from the others, so a tube between point 0 and point 4 is cut by the same plane and united with it; the union is smoothed 43 times and redrawn as one curve of 55 control points." },
        { t: "live", src: "metaball", part: "slice", cap: "The section at z = 25. Fainter lines: the field at half and at twice the threshold. A hollow point lies far above or below this plane." },
        { t: "live", src: "metaball", part: "elevation", cap: "Seen from the front: the plates from z = 6 to 44, with gaps of 0.4 between them; the five points and the axis of the tube." },
        { t: "code", text: CODE, cap: "The components in the order they run, with the values saved in the file." },
        { t: "h", text: "Try it" },
        { t: "p", html: "The sliders are the definition's own inputs. A charge decides which parts merge; the threshold tightens or loosens every outline at once; the tube is what holds point 0 to the rest. Build up shows the stack one plate at a time." },
        { t: "live", src: "metaball", part: "play", wide: true, cap: "Drag to orbit · Ctrl + scroll or − + to zoom. The definition runs here in the browser. The field is taken as charge / distance²; Grasshopper's MetaBall component may weigh distance a little differently, so the outlines are close to, not the same as, the ones in Rhino." },
      ] },

      { title: "2nd floor", blocks: [
        { t: "p", html: "The second floor is where the trainees actually live: the lounge, the rooms and a communal dining area. Renders, and photographs taken before the shoot." },
        { t: "row", items: [a("plan_2f", 965, 981, "2nd floor."), a("rooms_axo", 1311, 957, "Rooms, where trainees stay for months.")] },
        { t: "plates", items: [s(29), s(30)] },
        { t: "plates", items: [s(25, "Final render: lounge.")] },
        { t: "plates", items: [a("cafeteria", 1407, 805, "Cafeteria."), s(26, "Lounge.")] },
      ] },

      { title: "Gallery", blocks: [
        { t: "gallery", items: Object.keys(F).map(Number).filter(n => !USED.includes(n)).map(n => s(n)) },
      ] },
    ],
    links: [],
  };
})();
