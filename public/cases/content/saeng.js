/* SAENG(생) — hand-written. A result page: the instruments and the ritual first, then how the world behind them was made.
   Text is edited from the old site page and the PDF portfolio; figures in assets/saeng/ are cut from that portfolio,
   the other photographs come from the old site export. Block types are listed at the top of project.js. */
(() => {
  const A = "assets/saeng/";
  const SITE = "site/assets/img/saeng/";
  const LIST = "001_926e2a93c74ae,1280,1005 002_aecd3b4cd07c8,1920,1078 003_ee2649ddba412,1920,1239 005_e26630a3d0733,1424,884 006_e44d2fd2a9837,1920,1032 007_fa6eca1b03b73,1751,1043 008_fc53538dde42f,1919,1080 009_c23563c5896d3,1919,1080 010_0fae75c8fee25,1919,1080 011_0e84a4d1bd3d5,1919,1080 012_4e74f24e9a879,1919,1080 013_65614a88ae67f,1919,1080 014_e7e18ebc96eff,1449,842 015_b370ba7c11218,1919,1080 016_7c0a9da717199,1919,1080 017_cee57682eeaee,1919,1080 018_02d34b53a4e75,1919,1080 019_74a80a37f5d18,1919,1080 020_4bc768725c2fc,1920,854 021_51296507c3890,1280,720 022_61024043f2648,1920,1080 023_ad1b9cb5408eb,1920,1080 024_1963526b2026f,1920,1081 025_b9a1bda6dc930,1920,1080 026_40131a932586a,1919,1080 027_e04ab04dbc8e7,1920,1080 028_50e7ee7174bf9,1920,1080 029_70e0b2d814083,1920,1080 030_1f603d6393d66,1920,1081 031_87b8260209aad,1919,854 032_f6f61ee7e3a64,1920,854 033_97030a3ffa226,1920,855 034_87ff12ce10f0c,1919,854 035_a36a67bb90500,1920,854 036_351f68b8f5905,1919,854 037_2aba264e0d8db,1920,854 038_a10c6ad93dd78,1920,1227 039_f7e421bd6519e,1440,1080 040_df3581f09c967,1440,1080 041_2db53e53ad70c,1843,1001 042_d8e819ba54236,1440,1080 043_325924d1ccec5,1920,3413 044_85fe0ced2431c,915,1220 045_f9f24d6c7310b,1920,3413 046_1251996ca4ffb,720,1095 047_8a60afff5fa11,1920,943 048_2c451001fc23c,1080,1440 049_36b931588bd9d,1061,794 050_6a43bb03e60fc,1057,794 051_daf085f0c1587,1263,947 052_550528a60db89,800,500 053_e209675b09aea,1440,1080 054_8d080c39f7bb7,1565,1174 055_93baf4e124a41,1920,1797 056_d73072e3b230c,1565,1030 057_2b638e4a8b98a,1920,2340 058_b69c15487f11e,1709,1875 059_6b4e72ddab473,1440,1080 060_0d667f9d7bbe6,1440,1080 061_a46eb6aff2b91,1372,1599 062_ab11dfb64aed7,962,1431 063_fed9bf45165ef,1238,2203 064_4d4d16057699c,1689,1007 065_0c463159258cf,840,840 066_a84b017f08dd2,1878,1597 067_98e5069f2d2eb,1751,2335";
  const F = {};
  LIST.split(" ").forEach(e => { const [f, w, h] = e.split(","); F[+f.slice(0, 3)] = { src: SITE + f + ".webp", thumb: SITE + f + "-s.webp", w: +w, h: +h }; });
  const s = (n, cap = "") => ({ ...F[n], cap });
  const a = (name, w, h, cap = "") => ({ src: A + name + ".webp", w, h, cap });

  window.PAGE = {
    kind: "result",
    caption: "generative-AI objects for a speculative future of interaction",
    meta: [
      ["Type", "Academic — Class Design 401, team of three"],
      ["Year", "2024 (March – June)"],
      ["Shown", "BKID, and DDP with the Seoul Design Foundation"],
      ["Location", "Seoul, South Korea"],
      ["Tools", "Midjourney · Stable Diffusion · Luma AI · GPT-4o · Claude 3.5 · Arduino"],
    ],
    hero: s(1),

    sections: [
      { title: "", blocks: [
        { t: "lead", text: "A future in which humanity answers ecological collapse by making new species — and needs a ritual for the life it has made." },
        { t: "p", html: "Saeng is one of seven worlds in <em>Whispers of Tomorrow</em>, a studio that builds fiction on scientific ground and asks how human behaviour and interfaces would change inside it. In ours, science and religion have fused: creating life was once a god’s work. We designed the instruments and the gestures of a ritual that commemorates and purifies human-made life." },
      ] },

      { title: "The ritual", blocks: [
        { t: "plates", items: [a("ritual", 2163, 1545)] },
        { t: "plates", items: [a("film2", 684, 498), a("film3", 684, 441), a("cover", 1785, 2100)], ratio: 4 / 3 },
        { t: "row", items: [a("strip", 2400, 225, "The sequence of gestures, one instrument at a time.")] },
        { t: "p", html: "Every interface is geometric, borrows from East Asian ritual, and is shaped for the hand. For a sound both traditional and futuristic we sampled analogue sources and re-sampled them electronically; the frequency is tuned to the vibration of water at 24 Hz, with inaudible 12 Hz and 24,000 Hz added so that the air is felt rather than heard." },
        { t: "yt", id: "lLoiOt468us" },
      ] },

      { title: "How it was made", blocks: [
        { t: "chain", items: [
          ["Research", "From the decline of the honeybee to a society that makes its own biodiversity."],
          ["Fiction", "A science-fiction novel, written with GPT-4 and Claude 3.5."],
          ["Images", "The plot visualised with Midjourney, Stable Diffusion and Luma AI."],
          ["Interface", "The core social interaction of that world, designed as a ritual."],
          ["Prototype", "Arduino prototypes, and a film."],
          ["Exhibition", "BKID, then DDP."],
        ] },
        { t: "row", items: [a("research", 2400, 1555, "Research board (in Korean). Global boiling takes the keystone species; biotechnology moves from importing species, to modifying them, to designing new ones. The first plot crossed honeybees with termites.")] },
        { t: "row", items: [a("plot", 2400, 2176, "Stills for the plot — beginning, middle, end.")] },
        { t: "row", items: [a("aesthetics", 1686, 684, "Re-renaissance aesthetics: a rational religion made by scientists carries the metaphor of regular geometry, the pursuit of perfection.")] },
      ] },

      { title: "Prototype", blocks: [
        { t: "plates", items: [a("render", 1647, 993, "Render.")] },
        { t: "plates", cols: 4, ratio: 1, items: [a("make8", 831, 699), a("make3", 534, 408), a("make4", 417, 408), a("make1", 435, 450), a("make6", 720, 567), a("make2", 588, 525), a("make5", 591, 645), a("film1", 684, 492)] },
        { t: "row", items: [a("story", 1266, 240, "Storyboard for the film.")] },
      ] },

      { title: "Gallery", blocks: [
        { t: "gallery", items: [s(2), s(3), ...Array.from({ length: 63 }, (_, i) => s(i + 5))] },
      ] },
    ],

    links: [["Whispers of Tomorrow — the seven worlds", "https://inin2024.cargo.site/"]],
  };
})();
