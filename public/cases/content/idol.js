/* 아이돌스테이블 (Idol's Table, Mnet Plus) — hand-written. A result page, in two parts, as Berrie described the work:
     1  the rule written for the MAMA opening set, turned from filling a figure to wrapping a room
     2  the table at the centre: the Korean dining table as modules that are assembled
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
    caption: "a rule that wraps the room, and a table that comes apart",
    meta: [
      ["Type", "Professional — built"],
      ["Programme", "Idol’s Table (Mnet Plus)"],
      ["Role", "Set designer"],
      ["With", "Knownowbetter studio & CJ ENM"],
      ["Year", "2026 (Sep – Nov)"],
    ],
    hero: a("03-logo-wall-top", ...L),

    sections: [
      { title: "", blocks: [
        { t: "lead", text: "A studio set carried by two things: a rule that wraps the room, and a table that comes apart." },
        { t: "p", html: "Both came from earlier work. The rule is the module lattice written for the MAMA opening set the year before. The table starts from the traditional Korean dining table, the low table a meal is carried in on." },
      ] },

      { title: "A rule that wraps the room", blocks: [
        { t: "p", html: "For MAMA the rule filled the inside of a drawn curve with one family of box modules, the largest first: a figure, seen from the front. Here the same rule is given a different thing to fill. Instead of one silhouette it runs along the walls, so the modules become bands of open boxes that go around the people at the table." },
        { t: "chain", items: [
          ["MAMA, 2025", "one closed curve → modules packed inside it → a relief the camera faces"],
          ["Idol’s Table, 2026", "the walls of the room → modules laid along them → a band the camera sits inside"],
        ] },
        { t: "plates", items: [
          a("03-logo-wall-top", ...L, "Boxes of one family, in bands along the wall."),
          a("09b-set-finished-crop", 478, 874, "The finished wall behind the table."),
          a("01-modules-shelf", ...S, "The band continues on the next wall."),
        ] },
        { t: "links", items: [["MAMA 2025 Hong Kong — how the rule works", "project.html?id=mama", "here"]] },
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

      { title: "On site", blocks: [
        { t: "plates", cols: 4, items: [
          a("14-modules-studio-1", ...S, "The modules arriving in the studio."),
          a("13-drawings", ...S, "Drawings and the model, on a module."),
          a("20-lattice-led-panel", ...S, "A light panel being tested."),
          a("15-set-back", ...S, "The set from behind."),
        ] },
        { t: "plates", items: [
          a("08-rig-back", ...L, "The back of the set under the studio rig."),
          a("10-props", ...L, "Set dressing."),
        ] },
      ] },
    ],
  };
})();
