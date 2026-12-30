/* CLUB520 — hand-written. A result page: the mark first, then how it is constructed, what was tried before it,
   and the system around it.
   Source material is kept in assets/club520/_source/: club520_guidelines.pdf (Brand Identity Guidelines, 27 June 2025)
   and the study images in drive-download-…/. Figures in assets/club520/ are cut from the guideline pages; the studies are the
   designer's own drawings from that folder (the reference screenshots next to them are other people's work and are
   not used). The two court photographs are Berrie's, kept in _source/court/. Text is edited from the guidelines, translated from Korean. The phone number and e-mail on the
   business card are painted out. Block types are listed at the top of project.js. */
(() => {
  const A = "assets/club520/";
  const a = (name, w, h, cap = "") => ({ src: A + name + ".webp", w, h, cap });

  window.PAGE = {
    kind: "result",
    caption: "an identity for a pickleball club, drawn from the bounce of the ball",
    meta: [
      ["Type", "Professional — brand identity"],
      ["Client", "Club 520, Inc."],
      ["Year", "2025 (June)"],
      ["Delivered", "Logo system · guidelines · business card · signage"],
      ["Typeface", "Noto Sans KR"],
    ],
    hero: a("signage", 2400, 1905),

    /* Works page only (works/work.html): the slideshow in the order the work was made. The main shot, the studies, the mark and its
       system, the mark in use, then TYPE 520: the alphabet read back out of the mark. t520_* are captures of ../type520/?still=1. */
    works: [
      a("signage", 2400, 1905, "Sign, sample shot from the guidelines."),
      a("studies_1", 1589, 760, "Study: stacked numerals with the ball’s trajectory."),
      a("studies_2", 1558, 760, "Study: three discs."),
      a("candidates", 734, 163, "Two candidates from the proposal: plain geometry, and three paddles."),
      a("rounded", 947, 324, "The chosen one, first with rounded ends."),
      a("squared", 932, 321, "Final: every end cut square."),
      a("concept", 1887, 796, "The path of the ball, and the squares, each divided at the golden ratio."),
      a("grid", 2016, 867, "The same lines as a construction grid."),
      a("lockups", 1763, 1492, "01 horizontal · 02 vertical · 03 square."),
      a("margin", 1485, 672, "Clear space."),
      a("colours", 1539, 386, "Any colour; only contrast is regulated."),
      a("cards", 2034, 1468, "Business card, 85 × 55 mm, front and back."),
      a("cover", 2400, 1352, "Cover of the brand identity guidelines."),
      a("court_wide", 1600, 2133, "Barrier nets between the courts."),
      a("court_close", 721, 960, "The mark on a net sleeve."),
      a("t520_measure", 2400, 1211, "TYPE 520: the logo measured. A division, a bar, a slit and a dot."),
      a("t520_reconstruct", 2400, 1212, "The numerals drawn again from those numbers alone, under the outline of the logo file."),
      a("t520_elements", 2400, 1152, "Four elements: quarter, bar, dot, slit."),
      a("t520_simulator", 2400, 2350, "The rules of one letter, and every build they allow."),
      a("t520_set", 2400, 1565, "The complete set, 62 characters."),
      a("t520_alphabet", 2400, 1133, "The mark and its alphabet."),
      a("t520_slogan", 2016, 742, "The club’s slogan set in TYPE 520."),
    ],

    sections: [
      { title: "", blocks: [
        { t: "lead", text: "A mark for Club 520, a pickleball community: three numerals, and the path of one ball through them." },
        { t: "p", html: "Club 520 wants pickleball to grow past a sports club into a culture of its own: fun before skill, belonging before ranking. Its slogan is <em>One Dink, One Joy</em>. The mark had to carry that by shape alone, so that it would still be itself in any colour, on a paddle, a card or a sign." },
        { t: "links", items: [["TYPE 520: the rules of the three numerals, drawn out as an alphabet", "../type520/", "live"]] },
      ] },

      { title: "The mark", blocks: [
        { t: "p", html: "It began with the ping-pong rhythm of a rally. Each numeral is built inside its own square. One line runs through all three: down through the 5, up through the 2, down again past the 0, where it lands as the full stop. The cuts in the 5 and the 2 are that line; nothing else is added." },
        { t: "row", items: [
          a("concept", 1887, 796, "The path of the ball, and the squares. Each square is divided at the golden ratio, 1 : 1.618."),
          a("grid", 2016, 867, "The same lines as a construction grid."),
        ] },
      ] },

      { title: "Studies", blocks: [
        { t: "p", html: "Earlier versions drew the game more literally: a trajectory curling into each numeral, the ball with its holes as the zero, the numerals as three paddles, three plain discs." },
        { t: "row", items: [
          a("studies_1", 1589, 760, "Stacked numerals with the ball’s trajectory."),
          a("studies_2", 1558, 760, "Three discs."),
        ] },
        { t: "row", items: [a("candidates", 734, 163, "Two candidates from the proposal: plain geometry, and three paddles.")] },
        { t: "row", items: [
          a("rounded", 947, 324, "The chosen one, first with rounded ends."),
          a("squared", 932, 321, "Final: every end cut square."),
        ] },
      ] },

      { title: "System", blocks: [
        { t: "p", html: "Three lockups. The horizontal one is the default; the vertical and the square are for formats that ask for them. A fixed clear space keeps the mark apart from whatever is next to it, and it is not used narrower than 1.5 cm, a size settled by test prints." },
        { t: "row", items: [
          a("lockups", 1763, 1492, "01 horizontal · 02 vertical · 03 square."),
          a("margin", 1485, 672, "Clear space."),
        ] },
        { t: "p", html: "No colour is fixed. Because the shape is the identity, the logo may take any colour; only contrast is regulated. On a ground up to 30 % black the logo is black, beyond that it is white, and a light-coloured logo gets a dark ground." },
        { t: "row", items: [a("colours", 1539, 386)] },
      ] },

      { title: "Applications", blocks: [
        { t: "p", html: "The back of the business card is the ball’s holes as a pattern, with the slogan set around one of them." },
        { t: "row", items: [a("cards", 2034, 1468, "Business card, 85 × 55 mm, front and back. Contact details removed here.")] },
        { t: "plates", items: [a("cover", 2400, 1352, "Cover of the brand identity guidelines.")] },
        { t: "p", html: "The sign at the top of this page is a sample shot from the same guidelines." },
      ] },

      { title: "On court", blocks: [
        { t: "p", html: "The mark in use, on the barrier nets between the courts: white on black, as the contrast rule asks." },
        { t: "plates", cols: 2, ratio: 3 / 4, items: [
          a("court_wide", 1600, 2133, "Barrier nets between the courts."),
          a("court_close", 721, 960, "The mark on a net sleeve."),
        ] },
      ] },
    ],
  };
})();
