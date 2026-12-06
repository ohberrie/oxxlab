/* OXX : LAB — hand-written, work in progress. A system page.
   The two questions are Berrie's own words. The field-study text and the OXX OS diagram come from the PDF portfolio
   (the Korean paragraph is translated); the sentences around them are a draft to be replaced as the work takes shape.
   Block types are listed at the top of project.js. */
window.PAGE = {
  kind: "system",
  caption: "the relationships that stay when the design changes — and what one of them can make",
  meta: [
    ["Year", "2026"],
    ["Status", "Work in progress"],
    ["Material", "Ten commissioned stages, 2025.8 – 2026.11"],
  ],
  hero: { src: "assets/oxx/os.webp", w: 2400, h: 1698, fit: "contain" },

  sections: [
    { title: "The logic, in short", blocks: [
      { t: "chain", items: [
        ["Before", "SHAPER asked whether a human formal language can be made into a computable system."],
        ["Field", "Ten stages built under choreography, camera, rigging, budget and time made the question harder — and left a record."],
        ["Observation", "The design changed every time. Some relationships did not."],
        ["Question 1", "Which relationships did I keep proposing?"],
        ["Question 2", "Could one of them make something I had never drawn?"],
        ["Status", "Work in progress."],
      ] },
    ] },

    { title: "Field studies", blocks: [
      { t: "lead", text: "Ten commissioned stages became a year-long test ground for translating formal intuition into spatial systems." },
      { t: "p", html: "On a stage, making a good form is not the end of it. Choreography, camera, rigging, fabrication time, budget, the director’s judgment and the build on site all keep asking for the form to be chosen again and revised. Computational thinking worked at different scales there — from speculative form generation to fabrication logic and the organisation of a whole space." },
      { t: "p", html: "So the ten stages turned out to be a dataset from practice: a place to observe how I actually judge form. OXX takes the formal thinking and the decisions that repeat in that data, and makes them computable again." },
      { t: "quote", text: "Which strategy governs the whole space, which one transforms that structure, and how far does each one reach?" },
    ] },

    { title: "Looking back", blocks: [
      { t: "lead", text: "Which relationships did I keep proposing, even as the design changed?" },
      { t: "p", html: "From one project to the next the design is never the same. Under the changing forms, some relationships between the parts keep coming back — proposed again and again, mostly without my deciding to." },
      { t: "p", html: "The first step is to find them: set the work side by side and read past the forms, for what stayed. Each stage is read in the same six layers." },
      { t: "flow", cols: [
        { label: "Real context", nodes: [["What was asked", "artist, song, choreography, camera, budget, time"]] },
        { label: "Design space", nodes: [["What was possible", "the initial proposals"]] },
        { label: "Strategy", nodes: [["What was chosen", "the move that governs the space"]] },
        { label: "Formal operation", nodes: [["How it was made", "the operations applied to it"]] },
        { label: "Built outcome", nodes: [["What stood", "the stage as broadcast"]] },
        { label: "Extracted logic", nodes: [["What stays", "a rule that no longer needs this stage"]] },
      ] },
      { t: "table", head: ["", "Extracted logic", "Operations"], rows: [
        ["01", "Hierarchical crossing", "intersection · multiple scales · directional field"],
        ["02", "Enclosure field", "enclose · layered frames · immersion"],
        ["03", "Displaced planes", "fragment · displacement · surface field"],
        ["04", "Compression", "compress · gradient · tension"],
        ["05", "Fragmented volume", "fragment · assemble · irregular system"],
        ["06", "Layered light", "layer · transparency · depth"],
        ["07", "Radial propagation", "orbit · radial array · trajectory"],
        ["08", "Adaptive spine", "curvature · adaptive array · fabrication"],
        ["09", "Progressive convergence", "repetition · rotation · perspective"],
        ["10", "Oblique intersection", "oblique · intersection · minimal system"],
      ], note: "Working names, one per stage. Twelve operators recur across them: intersect, enclose, displace, compress, fragment, layer, orbit, array, converge, offset, rotate, scale." },
    ] },

    { title: "Looking forward", blocks: [
      { t: "lead", text: "And could I use one of them to make something I had never drawn?" },
      { t: "p", html: "A relationship that outlasts every change of design is closer to a rule than to a habit. The second step is to take one, write it down as an engine, and let it — alone or recombined with the others — produce a form that is not already in my hand." },
      { t: "fig", size: "wide", src: "assets/oxx/os.webp", w: 2400, h: 1698, cap: "OXX OS, working diagram — ten stages, one design intelligence. Top: each stage from initial proposal to built outcome. Middle: the formal logic extracted from it, and the operators they share. Bottom: a new design space, made by recombining them." },
    ] },
  ],
};
