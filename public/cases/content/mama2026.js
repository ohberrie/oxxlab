/* MAMA 2026 — a result page: production design, so it is photographs with a line each and no logic section.
   1  the opening VCR set, "K-POP DNA Lab" — Berrie's photographs from Drive › Projects › MAMA 2026_vcr opening panic
      (downloaded 2026-12-10, re-encoded, in assets/mama2026/). 10-shoot and 11-monitor are left out on purpose:
      the performer and crew in them can be recognised.
   The ZEROBASEONE VCR photographs that stood under it until 2026-12-17 belong to the 2025 MAMA Awards:
   they are a page of their own now (archive.data.js "mamazb1", content/mamazb1.js).
   Block types are listed at the top of project.js. */
(() => {
  const A = "assets/mama2026/";
  const a = (name, w, h, cap = "") => ({ src: A + name + ".jpg", w, h, cap });
  window.PAGE = {
    kind: "result",
    caption: "opening VCR set for the 2026 MAMA Awards",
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
        { t: "lead", text: "Production design for the opening VCR of the 2026 MAMA Awards: a set built in a studio, for one camera." },
        { t: "p", html: "No rule runs this set. It is a dressed room: a place the film’s story needs, built and filled by hand." },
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
    ],
  };
})();
