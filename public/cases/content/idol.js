/* Idol's Table (Mnet Plus) — hand-written. A result page.
   Berrie, 2026-12-20: her work here was the round table at the centre, made as modules. For the first visual proposal of the
   whole space she tried the form strategy of the MAMA opening set; that proposal was NOT selected. Do not describe the room
   as made by the MAMA rule.
   Photographs: Berrie's own, from Drive › Projects › IDOL'sTABLE (downloaded 2026-12-10, re-encoded, in assets/idol/).
   They are site photographs taken while the set was being built; several are small (360 × 480).
   Left out on purpose, because people in them can be recognised: 11, 16, 17, the left half of 09 and the right edge of 19
   (09b and 19b are the crops).
   The captions say only what the photographs show. Block types are listed at the top of project.js. */
(() => {
  const A = "assets/idol/";
  const a = (name, w, h, cap = "") => ({ src: A + name + ".jpg", w, h, cap });
  const S = [360, 480], L = [768, 1024];

  window.PAGE = {
    kind: "result",
    caption: "a round table at the centre of a studio set, built as modules",
    meta: [
      ["Type", "Professional — built"],
      ["Programme", "Idol’s Table (Mnet Plus)"],
      ["Role", "Set designer"],
      ["With", "Knownowbetter studio & CJ ENM"],
      ["Year", "2026 (Sep – Nov)"],
    ],
    // Berrie, 2026-12-30: she replaced the top picture in the Figma frame with a still of the programme (the cast at the round table, her crop and colour); exported from that node, 1440 × 760.
    // The same picture is the thumbnail everywhere (assets/thumbs/idol-s2.webp) and the picture in the home's Images view.  Before: 03-logo-wall-top-hero.jpg (her crop of 12-25).
    hero: a("00-broadcast-table-hero", 1440, 760),

    sections: [
      { title: "", blocks: [
        { t: "lead", text: "A studio set for Idol’s Table. My part was its centre: one round table, designed as modules that are assembled for each recording." },
        { t: "p", html: "The table starts from the traditional Korean dining table, the low table a meal is carried in on." },
      ] },

      { title: "A table that comes apart", blocks: [
        { t: "p", html: "The centre of the set is one table. It is designed as modules rather than as one piece of furniture: a lit core in the middle, frame modules that stand around it, and a top laid on in segments. Four monitors sit inside the ring. Because it is modular it could be rebuilt for every recording." },
        { t: "chain", items: [
          ["Core", "an octagonal light box, the centre of the plan"],
          ["Ring", "timber frame modules, each standing on its own, set around the core"],
          ["Monitors", "four screens, carried inside the ring"],
          ["Top", "white segments, laid on last and meeting at marked seams"],
        ] },
        { t: "plates", cols: 4, items: [
          a("02-plan-on-laptop", ...L, "The plan on site: the table at the centre of the set."),
          a("18-modules-studio-2", ...S, "A frame module, standing alone."),
          a("19b-modules-around-centre-crop", 282, 376, "The modules set around the core."),
          a("05-lattice-centre", ...L, "The core, lit."),
        ] },
        { t: "plates", cols: 4, items: [
          a("04-table-frame", ...L, "The ring closed, a monitor inside it."),
          a("12-top-on", ...S, "The top laid on in segments."),
          a("07-cloud-joint-2", ...L, "A seam between two segments, marked with a cloud."),
          a("06-cloud-joint-1", ...L, "The same motif at the edge of the top."),
        ] },
      ] },

      { title: "A proposal for the room (not selected)", blocks: [
        { t: "p", html: "When the look of the whole space was first proposed, I tried the form strategy of the MAMA opening set on it, to give the room a feeling that is Korean and global at once. That proposal was not selected." },
        { t: "links", items: [["MAMA 2025 Hong Kong — the form strategy", "project.html?id=mama", "here"]] },
      ] },

      { title: "On site", blocks: [
        { t: "plates", cols: 4, items: [
          a("14-modules-studio-1", ...S, "The modules arriving in the studio."),
          a("13-drawings", ...S, "Drawings and the model, on a module."),
          a("20-lattice-led-panel", ...S, "A light panel being tested."),
          a("15-set-back", ...S, "The set from behind."),
        ] },
        { t: "plates", items: [
          a("03-logo-wall-top", ...L, "The set wall and the programme’s name, above the table."),
          a("09b-set-finished-crop", 478, 874, "The finished set behind the table."),
          a("01-modules-shelf", ...S, "Shelving on the next wall."),
        ] },
        { t: "plates", items: [
          a("08-rig-back", ...L, "The back of the set under the studio rig."),
          a("10-props", ...L, "Set dressing."),
        ] },
      ] },
    ],
  };
})();
