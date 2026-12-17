/* AIAA : DENOISE — hand-written. A system page that ends in a built thing:
   the commission → reading the site with SHAPER → the pixel rule → modules → sets → building → built.
   Text is edited from the old site page and the PDF portfolio; figures in assets/denoise/ are cut from that portfolio,
   the photographs come from the old site export. Block types are listed at the top of project.js. */
(() => {
  const A = "assets/denoise/";
  const SITE = "site/assets/img/aiaa_denoise/";
  const LIST = "001_55c77b533d008,1280,861 002_18d8f47cd4433,1920,2560 003_720e284a89e06,1920,2560 004_2ec3ac815c78f,1920,1440 005_970079df80c2e,1920,1440 006_a6840075eb881,1920,1291 007_9c69320ab8f51,1920,1440 008_fa0dc5e70d652,1920,1440 009_6b97c9f06e7f6,1920,1440 010_79e0c4e8ec2c2,1920,2560 011_725027a46701a,1920,2560 012_a345dc6c3ee34,1920,2560 013_08aa029402733,1920,2560 014_cf213e11dffa9,1920,2560 015_5b03f027d9f4f,1920,2560 016_b367ac5e4b5a5,1920,1440 017_a9f1dac6137b3,1920,1440 018_b4215f8d77288,1920,2560 019_6bca4af0dab16,1920,2686 020_50b46b7f343d7,1920,2711 021_d0edf3b6ce48f,1920,2560 022_1287e706d279d,1919,1107 023_6b6685f00d3f7,1920,2560 024_bc99bed64c3c4,1920,1440 025_9f80e8fadcd9e,1920,1440 026_d19b7992e99f7,1920,2560 027_e61b31db449af,1920,1440 028_b09179370ca44,1920,1440 029_34c35fe540ff0,1920,1440 030_15a1824dc17cc,1920,2560 031_7bbfbc17c3580,1920,2560 032_007443b207b0d,1920,2560 033_16139a4f0c4e4,1920,2560 034_b0dfaf4227dff,1920,2560 035_a759c84343316,1920,2560 036_f9259d9b4a70e,1920,2560 037_c3645b2ed9263,1920,2560 038_dbc6f64182e0f,1919,894 039_eec31f286d35d,1920,2560 040_bf4fe5c4b9dc5,1080,1440 041_2a00eb8d1e3b1,1920,2560";
  const F = {};
  LIST.split(" ").forEach(e => { const [f, w, h] = e.split(","); F[+f.slice(0, 3)] = { src: SITE + f + ".webp", thumb: SITE + f + "-s.webp", w: +w, h: +h }; });
  const s = (n, cap = "") => ({ ...F[n], cap });
  const a = (name, w, h, cap = "") => ({ src: A + name + ".webp", w, h, cap });
  const fig = (o, size = "col") => ({ t: "fig", size, ...o });
  const KEYS = [["F", "Flexibility"], ["M", "Mass"], ["D", "Density"], ["V", "Variation"], ["Ma", "Materiality"]];

  window.PAGE = {
    kind: "system",
    caption: "a diffusion model’s denoising, built as a pixel pavilion",
    meta: [
      ["Type", "Professional — built"],
      ["Client", "UBBK — AI Artist Awards"],
      ["Role", "Main designer / artist"],
      ["Year", "2025 (July – August)"],
      ["Location", "Seoul, South Korea"],
      ["Tools", "Rhino 8 · Grasshopper · Python · GPT-4o"],
    ],
    hero: s(1),

    sections: [
      { title: "The logic, in short", blocks: [
        { t: "chain", items: [
          ["Commission", "One structure for the AI Artist Awards: the exhibition hall, and the backdrop for the events and the ceremony."],
          ["Reading", "SHAPER’s five values, applied to a real site for the first time: what does this art fair look like, and what would stand out in it?"],
          ["Rule", "Voxelise a volume into 1 m and 2 m cubes, and decide how each one is filled — AI images appear by denoising, pixel by pixel."],
          ["Constraint", "A small budget, no structural engineer, parts that could not be sourced in Korea."],
          ["Built", "Galvanized steel pipe cube frames in ten sets and two bridges, assembled on site and carrying the screens."],
        ] },
      ] },

      { title: "The commission", blocks: [
        { t: "p", html: "Denoise is a large installation built on a pixelated system for the AI Artist Awards exhibition. The commission came out of my graduation project: it asked for the main exhibition structure, and the stage sculptures behind the events and the award ceremony, to be tied to AI-driven design." },
        { t: "p", html: "AI art emerges through <em>denoising</em> during rendering. The structure was to make that formation visible — stacked, pixel-like modules that let visitors stand on the boundary between the digital and the physical." },
      ] },

      { title: "Step 1 — Reading the site with SHAPER", blocks: [
        { t: "io", items: [
          ["In", "images of the hall as it is and as it would be during the fair; the evaluation framework from SHAPER"],
          ["Does", "GPT-4o scores the visual environment on the five values, and proposes what would attract attention in it"],
          ["Out", "a direction for the form, with reasons"],
        ] },
        { t: "p", html: "The prompt: <em>“Based on the formal evaluation framework developed in my thesis SHAPER, analyse the visual environment of the exhibition space and propose which type of structural form would most effectively capture visitors’ attention.”</em>" },
        { t: "scores", keys: KEYS, a: [2.2, 2.4, 2.5, 2.1, 2.3], la: "the exhibition hall, as read" },
        { t: "table", head: ["", "Reason given"], rows: [
          ["F", "Mostly straight lines and box-shaped booths; almost no curves or free forms."],
          ["M", "Most booths are light structures; a few sculptures, cars and LED walls add weight."],
          ["D", "Narrow circulation and high density; little room between elements, visual pressure."],
          ["V", "Colour and content vary, but the structures are repetitive, regular boxes."],
          ["Ma", "Plywood, plastic and neon — semi-finished materials; some light and reflection, little that is metallic."],
        ], note: "Translated from the Korean output." },
        { t: "p", html: "Its conclusion: the fair is an environment of visual excess, colour and cultural codes. A restrained, metallic object with an algorithmic order would produce strong contrast and hold attention — a machine-like structure of reason and order, built by AI. That set the direction, and from then on real constraints — stability, installation, fabrication — defined the language." },
        { t: "row", items: [
          a("gpt", 1050, 891, "GPT inside Grasshopper: the returned values and the reasons."),
          a("gh", 1602, 375, "The definition, developed from a simple aggregation logic."),
        ] },
      ] },

      { title: "Step 2 — The rule: pixels", blocks: [
        { t: "io", items: [
          ["In", "a volume on the exhibition floor"],
          ["Does", "voxelises it into 1 m and 2 m cubes and chooses how each voxel is filled — empty, framed, planar, tilted"],
          ["Out", "a formal system and its visual rhythm"],
        ] },
        { t: "p", html: "The core of the algorithm was to voxelise a given volume into cube modules and experiment with how each voxel could be filled. Some modules were defined as planar arrangements, others were tilted at 45 degrees. This was the first time my formal research, combined with AI design principles, met a real setting." },
        { t: "row", items: [
          a("voxel", 1335, 810, "The voxel script in Grasshopper’s Python editor, and what it places."),
          a("tilt", 1470, 591, "The first design, tilted at 45° (left), and the orthogonal version that was built (right)."),
        ] },
        fig(a("prints", 1125, 705, "3D-printed alternatives of the logic.")),
        { t: "p", html: "The tilted cubes did not pass the plausibility check: the joints were not available in Korea and there was no specialist to assess the structure. The exhibition structure became orthogonal; the tilted language survived in the stage, realised with an LED truss as its supporting frame." },
      ] },

      { title: "Step 3 — Modular pixels", blocks: [
        { t: "p", html: "With little budget, the system had to be modular and made of existing material from the very beginning. Three frames, with 3 mm aluminium plate where a face is closed." },
        fig(a("modules", 2400, 618, "A — 1 × 1 m.   B — 2 × 1.5 m.   C — 2 × 2 m."), "wide"),
        { t: "row", items: [
          a("axon", 1935, 1515, "The whole structure, with the screens it carries."),
          a("plan", 690, 1050, "Plan, and the numbering of every module."),
        ] },
      ] },

      { title: "Step 4 — Sets, and building", blocks: [
        { t: "io", items: [
          ["In", "the numbered modules"],
          ["Does", "groups neighbouring modules into ten sets and two bridges that can be pre-assembled"],
          ["Out", "an assembly order for the site"],
        ] },
        { t: "row", items: [
          a("sets_a", 1206, 702, "Ten sets and two bridges."),
          a("sets_b", 1206, 735, "Parts per set."),
          a("joints", 1170, 720, "How the sets meet, and the joint."),
        ] },
        { t: "p", html: "The structure uses 40 × 40 mm galvanized steel square pipe, 1.8 mm thick, as its basic module, fixed with L- and bracket joints and screws. The budget pushed the final build towards lighter material, which meant continuous adjustment and reinforcement on site. Without a structural engineer I had to secure the stability myself while keeping the design — and after countless revisions it stood safely, with its language intact." },
        { t: "plates", items: [a("build1", 570, 750), a("build2", 573, 750), a("build3", 567, 750)] },
      ] },

      { title: "Built", blocks: [
        { t: "plates", items: [a("site", 1590, 1065)] },
        { t: "plates", items: [s(4), s(5)] },
        { t: "plates", items: [a("cover", 1785, 2085), s(2), s(3)] },
      ] },

      { title: "Gallery", blocks: [
        { t: "gallery", items: [s(6), ...Array.from({ length: 35 }, (_, i) => s(i + 7))] },
      ] },
    ],

    links: [["AI Artist Awards", "https://aiaa.urbanbreak.com/vote"]],
  };
})();
