/* Art Basel — Taxonomy of Togetherness. Hand-written 2026-12-19 from the team's workshop documents
   ("Taxonomy of togetherness", "Goal: Reimagining the Artfair", "Writing part", the final taxonomy PDF).
   The earlier text on this page was SHAPER's abstract, put here by mistake on the old site.
   Images are the old site export, unchanged. Block types are listed at the top of project.js. */
(() => {
  const SITE = "site/assets/img/artbasel/";
  const a = (name, w, h, cap = "") => ({ src: `${SITE}${name}.webp`, thumb: `${SITE}${name}-s.webp`, w, h, cap });
  const card = (name, booth, code) => a(name, 1654, 2339, `${booth} — ${code}`);

  window.PAGE = {
    kind: "system",
    title: "Art Basel",
    subtitle: "Taxonomy of Togetherness",
    caption: "A field study of Art Basel 2023: how the furniture of a gallery booth, and the small objects on it, draw the line between people who buy art and people who look at it.",
    meta: [
      ["Type", "Academic (AAVS)"],
      ["Workshop", "Materiality of Art Fairs"],
      ["Year", "June 2023"],
      ["Location", "Basel, Switzerland"],
      ["Team", "Group of three"],
      ["Method", "Observation · Photo documentation · Mapping · Taxonomy"]
    ],
    hero: { src: `${SITE}001_8005f63007b42.webp`, thumb: `${SITE}001_8005f63007b42-s.webp`, w: 1200, h: 1600 },
    sections: [
      {
        title: "Overview",
        blocks: [
          { t: "lead", text: "At an art fair a chair is not simply a place to sit. It is an invitation, and most visitors know it is not addressed to them." },
          { t: "p", html: "When the materiality of an art fair is analysed, the works shown by the galleries are only fragments of a larger network of physical and social relations. Other objects, which at first seem irrelevant, turn out to be decisive for understanding the dichotomy of the fair: the elite and the masses, the exclusivity of multi-million deals and the plain enjoyment of art." },
          { t: "p", html: "This project uses Art Basel 2023 as its site. The goal was to decode the layers of interaction between objects, architecture and people, and to set them out as a taxonomy of togetherness." }
        ]
      },
      {
        title: "Question",
        blocks: [
          { t: "p", html: "The workshop asked us to reimagine the art fair through its materiality. We started from a simple position: the agency of a material thing does not lie in the thing itself but in the system it is placed in. A chair, a table, an iPad or a bottle of water means something different inside a booth where art is priced and sold." },
          { t: "p", html: "Our first days of observation covered people, space and objects together: who could be told apart from whom, how visitors circulated, what the red stickers on sold works did. Furniture kept returning as the place where the fair’s boundaries were implied, so we made it the starting point and gathered more data around it." },
          { t: "quote", text: "The simultaneous presence of benches and chairs makes the social hierarchy visible." }
        ]
      },
      {
        title: "Field research",
        blocks: [
          { t: "p", html: "The method was observation, photo documentation, video and mapping. Booth by booth, we photographed the furniture a gallery had brought, how it was arranged, who was using it, and what had been left on and around it: iPads and notebooks, bottles, catalogues, business cards, bags and pens." },
          { t: "p", html: "Two further parameters were recorded for each booth: where the furniture stood in relation to the main circulation and the layout of the fair, and the standing of the gallery, since that was directly related to how its objects were displayed and what they were made of." },
          { t: "row", items: [a("005_186a6f628e597", 1622, 838, "The shared field archive: booth furniture photographed across the fair and filed by booth number.")] }
        ]
      },
      {
        title: "Map",
        blocks: [
          { t: "p", html: "The observations were drawn back onto the fair’s floor plan. Each piece of furniture becomes a point, coloured by how accessible it is to a visitor who is not there to buy, on a scale from 0 to 10." },
          { t: "p", html: "Read as a whole, the map shows the fair as a field of small closed territories inside a space that is nominally open to everyone." },
          { t: "row", items: [
            a("006_fa3db9d035b7b", 1190, 1394, "The original floor plan of the fair, text removed."),
            a("007_44dd0aa659026", 1785, 2091, "Taxonomy of Togetherness: accessibility of the furniture across the same plan.")
          ] },
          { t: "row", half: true, items: [a("008_9eb3e08522ef2", 1392, 1410, "Legend. Accessibility, 0 to 10.")] }
        ]
      },
      {
        title: "Taxonomy",
        blocks: [
          { t: "p", html: "Thirteen booths were then drawn as portraits. The furniture is in black line, and everything people had put on it or beside it is in red. Under each drawing the objects are lined up again as silhouettes along a single axis, their object agency." },
          { t: "p", html: "Each portrait carries a code that scores how strongly the setting creates a border, on four measures." },
          { t: "chain", items: [
            ["Material (H / S)", "What the furniture is made of: hard (H) or soft (S), then scored. A stone block and an upholstered lounge chair draw different borders."],
            ["Occupancy volume (A)", "How much of the booth the furniture takes up."],
            ["Duration of use (D)", "How long people stay seated there."],
            ["Togetherness (T)", "How much the setting brings people together, or keeps them apart."]
          ] },
          { t: "row", half: true, items: [card("019_bf4c69b79f729", "A-8", "S3A8D9T1")] },
          { t: "p", html: "Booth A-8 is an example of how a prestigious gallery reads. Leather lounge chairs around a low marble table suggest luxury, and the small number of objects on it, an iPad and a phone, indicates little use. The furniture takes up a large volume and is occupied for long periods, while its togetherness is among the lowest of the set." },
          { t: "plates", cols: 4, ratio: 1654 / 2339, fit: "contain", items: [
            card("009_9ec7d4bdae1a0", "N-15", "H8A7D2T5"),
            card("010_07d6abd42afc1", "M-17", "H6A5D2T7"),
            card("011_8448eec57cfa0", "M-3", "H5A2D2T5"),
            card("012_ead3b190ce4be", "F-14", "H5A3D3T7"),
            card("013_94b9530dcc7f0", "F-5", "S2A5D7T1"),
            card("014_66d529824af03", "L-11", "S1A7D8T3"),
            card("015_08eff69c558fa", "N-8", "S2A7D2T8"),
            card("016_c19e030764991", "N-2", "S2A3D3T9"),
            card("017_5e67e2e87a349", "F-19", "S3A5D4T2"),
            card("018_743a12667461e", "G-4", "S2A8D7T5"),
            card("020_0300e78f6b58f", "L-1", "H7A3D3T8"),
            card("021_2003f06fcd609", "P-15", "H6A7D2T7")
          ], cap: "The other twelve portraits. Booth number and code under each." }
        ]
      },
      {
        title: "Findings",
        blocks: [
          { t: "p", html: "The system of objects in each booth creates its own kind of boundary. It separates the general public from buyers, artists and gallerists. We argue that this imaginary boundary is set by the number, type and position of the chairs and by the comfort and material of the furniture. The small objects, pens, bottles and bags, gain an agency of their own and sharpen the line further." },
          { t: "p", html: "The mechanism becomes most visible when a gallerist’s chair is compared with a public bench. A chair is designed for people to sit on. In a booth it becomes a site of negotiation and an exclusive invitation to sit down and discuss the value of art and the means of buying it. The general public tends to avoid these chairs, and even avoids walking near them. After long hours of touring, visitors gather on the public benches. When those are full they sit in the overcrowded courtyard lounge or, as a last resort, on the floor." },
          { t: "io", items: [
            ["Chair and table users", "Buyers and exhibitors. Sitting is the main activity, and it is entirely about the art."],
            ["Bench users", "The public. Sitting is a break from the art. Most of the visit is spent walking."]
          ] },
          { t: "p", html: "The two also differ in kind. A bench belongs to the architecture and sits at its edges. Chairs and tables make a border by themselves. Certain objects elicit certain actions, and that is how they become border mechanisms." },
          { t: "p", html: "Our conclusion was that the togetherness of objects shapes the spatial dynamics of the fair. At Art Basel the power of capital becomes visible in the spatial experience itself: the ability to afford art, and the status that comes with it, divides the users of one space and decides what each of them may do in it." }
        ]
      },
      {
        title: "Where it stopped",
        blocks: [
          { t: "p", html: "The workshop ended with the map and the taxonomy. A design proposal was discussed but not developed. Its intention was to reconstruct the ways people interact, negotiate and stay together at a fair, so that the hierarchy is felt less by the public, who are the majority of the crowd, by redefining art fair furniture and where it is placed." },
          { t: "p", html: "The questions we left open were the starting points for that proposal. What if every chair were a bench? What if all the work were hung at seated eye level, so that everyone had to sit down to see it? What if there were no exhibitors at all, only the artwork?" }
        ]
      },
      {
        title: "Gallery",
        blocks: [
          { t: "gallery", items: [
            a("003_7a8b7e2fb69d4", 1600, 1200, "Final review: the portraits pinned in a row."),
            a("001_8005f63007b42", 1200, 1600, "Final review."),
            a("002_3913d018d49e3", 1200, 1600, "Final review."),
            a("004_b3b97d6bbd433", 1200, 1600, "Final review."),
            a("022_81fca41193684", 1200, 1600, "Final review."),
            a("023_bf881da53532e", 1600, 1200, "Final review: reading the portraits.")
          ] }
        ]
      }
    ],
    links: []
  };
})();
