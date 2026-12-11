/* MAMA 2026 — a result page: production design, so it is photographs with a line each and no logic section.
   1  the opening VCR set, "K-POP DNA Lab" — Berrie's photographs from Drive › Projects › MAMA 2026_vcr opening panic
      (downloaded 2026-12-10, re-encoded, in assets/mama2026/). 10-shoot and 11-monitor are left out on purpose:
      the performer and crew in them can be recognised.
   2  the ZEROBASEONE VCR set — the blocks build_pages.py generated from site/projects/mamazb1, kept as they were.
   Block types are listed at the top of project.js. */
(() => {
  const A = "assets/mama2026/";
  const a = (name, w, h, cap = "") => ({ src: A + name + ".jpg", w, h, cap });
  const ZB1 = [
 {
  "t": "fig",
  "src": "site/assets/img/mamazb1/002_b03de895b5a60.webp",
  "thumb": "site/assets/img/mamazb1/002_b03de895b5a60-s.webp",
  "w": 1920,
  "h": 1440,
  "cap": "",
  "size": "wide"
 },
 {
  "t": "fig",
  "src": "site/assets/img/mamazb1/003_6c663aa42281f.webp",
  "thumb": "site/assets/img/mamazb1/003_6c663aa42281f-s.webp",
  "w": 1920,
  "h": 2560,
  "cap": "",
  "size": "small"
 },
 {
  "t": "yt",
  "id": "xVJ6PLX96pA",
  "poster": "site/assets/img/mamazb1/004_7cc904f41389a.webp",
  "cap": ""
 },
 {
  "t": "fig",
  "src": "site/assets/img/mamazb1/005_6e7ead14e3653.webp",
  "thumb": "site/assets/img/mamazb1/005_6e7ead14e3653-s.webp",
  "w": 1920,
  "h": 2560,
  "cap": "",
  "size": "small"
 },
 {
  "t": "fig",
  "src": "site/assets/img/mamazb1/006_3b7c4ec1758a6.webp",
  "thumb": "site/assets/img/mamazb1/006_3b7c4ec1758a6-s.webp",
  "w": 1920,
  "h": 2560,
  "cap": "",
  "size": "small"
 },
 {
  "t": "gallery",
  "items": [
   {
    "src": "site/assets/img/mamazb1/007_da9ba75ed0003.webp",
    "thumb": "site/assets/img/mamazb1/007_da9ba75ed0003-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/008_5be8c7c196747.webp",
    "thumb": "site/assets/img/mamazb1/008_5be8c7c196747-s.webp",
    "w": 1919,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/009_d8e8e37b33135.webp",
    "thumb": "site/assets/img/mamazb1/009_d8e8e37b33135-s.webp",
    "w": 1920,
    "h": 2560,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/010_1e71fa6b90672.webp",
    "thumb": "site/assets/img/mamazb1/010_1e71fa6b90672-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/011_8d730a451cc86.webp",
    "thumb": "site/assets/img/mamazb1/011_8d730a451cc86-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/012_016bf5a1716ab.webp",
    "thumb": "site/assets/img/mamazb1/012_016bf5a1716ab-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/013_cc8d8b275975d.webp",
    "thumb": "site/assets/img/mamazb1/013_cc8d8b275975d-s.webp",
    "w": 1920,
    "h": 2560,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/014_a91da162da49c.webp",
    "thumb": "site/assets/img/mamazb1/014_a91da162da49c-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/015_14d5d5c75daa7.webp",
    "thumb": "site/assets/img/mamazb1/015_14d5d5c75daa7-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/016_f26b06ed0504a.webp",
    "thumb": "site/assets/img/mamazb1/016_f26b06ed0504a-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/017_86b4fe2e07d6d.webp",
    "thumb": "site/assets/img/mamazb1/017_86b4fe2e07d6d-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/018_f78912211ab94.webp",
    "thumb": "site/assets/img/mamazb1/018_f78912211ab94-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/019_fffbecb34db7b.webp",
    "thumb": "site/assets/img/mamazb1/019_fffbecb34db7b-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/020_fe72802a9071d.webp",
    "thumb": "site/assets/img/mamazb1/020_fe72802a9071d-s.webp",
    "w": 1920,
    "h": 1440,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/021_bddedca764ae5.webp",
    "thumb": "site/assets/img/mamazb1/021_bddedca764ae5-s.webp",
    "w": 1920,
    "h": 2560,
    "cap": ""
   },
   {
    "src": "site/assets/img/mamazb1/022_b9a71fdcdf892.webp",
    "thumb": "site/assets/img/mamazb1/022_b9a71fdcdf892-s.webp",
    "w": 1920,
    "h": 2560,
    "cap": ""
   }
  ]
 }
];

  window.PAGE = {
    kind: "result",
    caption: "VCR sets for the 2026 MAMA Awards",
    meta: [
      ["Type", "Professional — built"],
      ["Client", "CJ ENM / Mnet"],
      ["Role", "VCR set design"],
      ["Year", "2026"],
      ["Location", "Seoul, South Korea"],
    ],
    hero: a("01-front", 1108, 708),

    sections: [
      { title: "", blocks: [
        { t: "lead", text: "Production design for the VCRs of the 2026 MAMA Awards: sets built in a studio, for one camera." },
        { t: "p", html: "No rule runs these sets. They are dressed rooms: a place the film’s story needs, built and filled by hand." },
      ] },

      { title: "Opening VCR — K-POP DNA Lab", blocks: [
        { t: "p", html: "The opening film takes place in a laboratory. On a white stage: one lit table, steel shelves, glassware filled with one blue, and records filed like specimens." },
        { t: "plates", items: [a("03-studio-wide", 1182, 664, "The whole set on the white stage."), a("01-front", 1108, 708, "The camera’s view.")], ratio: 16 / 9 },
        { t: "plates", items: [
          a("05-shelf", 768, 1024, "Shelves: glass, one blue, records as specimens."),
          a("06-table-left", 768, 1024, "The table, left."),
          a("07-table-right", 768, 1024, "The table, right."),
        ] },
        { t: "plates", items: [
          a("04-table-board", 1024, 768, "The table and the board of diagrams."),
          a("02-table-robot", 1024, 768, "Dressed for the shoot."),
        ] },
        { t: "plates", items: [a("08-table-close", 768, 1024, "On the table."), a("09-glass-close", 768, 1024, "Glassware against the shelves.")] },
      ] },

      { title: "ZEROBASEONE VCR", blocks: ZB1 },
    ],
  };
})();
