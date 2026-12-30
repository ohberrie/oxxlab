/* ------------------------------------------------------------------
   Ohfromzero — map data.  Everything on the page is driven from here.
   Coordinates are in a 2300 × 1380 artboard (the design frames, widened).
   x / y = the anchor dot of a project (image sits up-right of it,
   title is centred underneath).
------------------------------------------------------------------- */

const T = "assets/thumbs/";

/* Order here = order of the Chronological view. */
const PROJECTS = [
  { id: "aa", title: "The Circle", year: 2023, x: 860, y: 300,
    thumb: "21_THE_CIRCLE_Maeda_Hookepark-s.webp", slug: "maedahooke",
    caption: "building at 1:1 in timber, Hooke Park",
    meta: "AA School workshop — Hooke Park, Dorset" },

  { id: "workingstones", title: "Working stones", year: 2023, x: 1220, y: 300,
    thumb: "19_Working_Stones-s.webp", slug: "workingstones",
    caption: "a bus shelter carved from Purbeck stone",
    meta: "AA Visiting School — Swanage, UK" },

  /* SHAPER has a page of its own too (shaper.html, built from Berrie's Figma frame); content/shaper.js is the older page. */
  { id: "shaper", title: "SHAPER", year: 2024, x: 860, y: 560,
    thumb: "06_SHAPER_Algorithmic_Intuition-s.webp", slug: "shaper", href: "shaper.html",
    caption: "an experiment in reverse-engineering my own creative intuition",
    meta: "Thesis — AI design agent, site-specific morphology" },

  { id: "saeng", title: "SAENG", year: 2024, x: 860, y: 1260,
    thumb: "18__SAENG-s.webp", slug: "saeng",
    caption: "generative-AI objects for a speculative future of interaction",
    meta: "Academic — product, fiction, interface" },

  /* href = a page of its own, opened instead of project.html.
     CLUB520 is one work on one page (type520/): the typeface grown from the mark, with its simulator first, then the identity. */
  { id: "club520", title: "TYPE 520", year: 2025, x: 1580, y: 1030,
    thumb: "club520-s.webp", href: "../type520/",
    caption: "an identity for a pickleball club, and the typeface grown from its three numerals",
    meta: "Club 520 — brand identity, typeface, generator" },

  /* AIAA : DENOISE has a page of its own too (denoise.html, built from the Figma frame); content/denoise.js is the older page. */
  { id: "denoise", title: "AIAA : DENOISE", year: 2025, x: 1220, y: 560,
    thumb: "07_Denoise_-_AIAA-s.webp", slug: "aiaa_denoise", href: "denoise.html",
    caption: "a diffusion model's denoising, built as a pixel pavilion",
    meta: "AI Artist Awards pavilion — Seoul" },

  { id: "mama", title: "MAMA 2025 Hong Kong", year: 2025, x: 860, y: 820,
    thumb: "05_MAMA_2026_Opening_VCR_set-s.webp", slug: "2025mamaopening", href: "mama.html",   /* a page of its own since 2026-12-14; content/mama.js is the older page */
    caption: "opening VCR set for the 2025 MAMA Awards, Hong Kong",
    meta: "CJ ENM — VCR set design" },

  { id: "stage", title: "M Countdown stages", year: 2025, x: 1220, y: 820,
    thumb: "02_Triangular_Metronome_-_IZNA-s.webp", slug: "mcd932",
    caption: "weekly stages, each grown from a single formal rule",
    meta: "CJ ENM / Mnet — stage design, 2025–26",
    children: [
      { title: "MONSTA X — N THE FRONT", year: 2025, thumb: "14_MCountdown_E_904_stage-s.webp" },
      { title: "BABYMONSTER — WE GO UP", year: 2025, thumb: "15_MCountdown_E_909_stage-s.webp" },
      { title: "ALD1 — Freak Alarm", year: 2026, thumb: "11_MCountdown_E_912_stage-s.webp" },
      { title: "IVE — BLACKHOLE", year: 2026, thumb: "08_Blackhole_-_IVE-s.webp" },
      { title: "KickFlip — Eye-Poppin’", year: 2026, thumb: "13_Lovely_Court-_KickFlip-s.webp" },
      { title: "PARK JIHOON — Bodyelse", year: 2026, thumb: "04_Circular_Clock_-_Park_Ji_hoon-s.webp" },
      { title: "TAEYONG — WYLD", year: 2026, thumb: "09_Snake_-_NCT_Taeyong-s.webp" },
      { title: "IZNA — Metronome", year: 2026, thumb: "02_Triangular_Metronome_-_IZNA-s.webp" },
      { title: "YEONJUN — Ice Cream", year: 2026, thumb: "03_Rectangular_room_-Yeonjoon-s.webp" },
      { title: "Main Stage", year: 2026, thumb: "10_E_944_Main_stage-s.webp" },
      { title: "MEOVV — GO HARD", year: 2026, thumb: "01_Collapsed_Club_-_MEOVV-s.webp" },
      { title: "TWS — Soda Soda", year: 2026, thumb: "12_Soda_-TWS-s.webp" },
    ] },

  { id: "lab", title: "OXX Lab", year: 2026, x: 1580, y: 560, wip: true, slug: "lab",
    caption: "the relationships that stay when the design changes",
    meta: "Work in progress" },

  { id: "idol", title: "Idol’s Table", year: 2026, x: 1220, y: 1030,
    thumb: "idol-s2.webp", slug: "idol",
    caption: "a round table at the centre of a studio set, built as modules",
    meta: "Mnet Plus — set design" },

  { id: "hwanseung", title: "EXchange", year: 2026, x: 860, y: 1030,
    caption: "a sculpture room and twelve X-rooms, built around the programme’s concept",
    meta: "TVING — set design" },

  { id: "mama2026", title: "MAMA 2026 Osaka", year: 2026, x: 1580, y: 820,
    thumb: "mama2026_opening-s.webp", slug: "mama2026",   /* slug only says "has a content file"; the ZEROBASEONE VCR (old slug mamazb1) is its own page in archive.data.js */
    caption: "opening VCR set for the 2026 MAMA Awards, Osaka", meta: "CJ ENM — VCR set design" },
];

/* The trunk is a chain of questions, read top to bottom: each row is what the
   previous answer made me ask next.  n = step number, label = the question.
   (The earlier Computation / Interaction / Making layout is kept in
   _layouts/three-branches.data.js — copy it over this file to go back.) */
const BRANCHES = [
  { n: "01", label: "What does the hand already know?", x: 440, y: 286 },
  { n: "02", label: "Can that intuition be written as rules?", x: 440, y: 546 },
  { n: "03", label: "Does a rule hold at full scale, every week?", x: 440, y: 806 },
  { n: "04", label: "How will people live with it?", x: 440, y: 1246 },
];

/* Lines. pts = orthogonal polyline, for = which projects this piece leads to
   (used to trace the path on hover and to fade it with a group filter).
   One line crosses rows on purpose: the stage feeds back up into the LAB. */
const HAND = ["aa", "workingstones"];
const RULE = ["shaper", "denoise", "lab"];
const SCALE = ["mama", "stage", "mama2026", "lab"];
const SETS = ["hwanseung", "idol", "club520"];
const LIVE = ["saeng"];

const SEGMENTS = [
  { pts: [[305, 690], [430, 690]], for: [...HAND, ...RULE, ...SCALE, ...SETS, ...LIVE] },
  { pts: [[430, 690], [430, 560]], for: [...HAND, ...RULE] },
  { pts: [[430, 560], [430, 300]], for: HAND },
  { pts: [[430, 690], [430, 820]], for: [...SCALE, ...SETS, ...LIVE] },
  { pts: [[430, 820], [430, 1260]], for: LIVE },

  // 01 — the hand
  { pts: [[430, 300], [860, 300]], for: HAND },
  { pts: [[860, 300], [1220, 300]], for: ["workingstones"] },

  // 02 — rules
  { pts: [[430, 560], [860, 560]], for: RULE },
  { pts: [[860, 560], [1220, 560]], for: ["denoise", "lab"] },
  { pts: [[1220, 560], [1400, 560]], for: ["lab"] },
  { pts: [[1400, 560], [1580, 560]], for: ["lab"] },

  // 03 — scale
  { pts: [[430, 820], [640, 820]], for: [...SCALE, ...SETS] },
  { pts: [[640, 820], [860, 820]], for: SCALE },
  { pts: [[860, 820], [1220, 820]], for: ["stage", "mama2026", "lab"] },
  { pts: [[1220, 820], [1400, 820]], for: ["mama2026", "lab"] },
  { pts: [[1400, 820], [1580, 820]], for: ["mama2026"] },
  { pts: [[1400, 820], [1400, 560]], for: ["lab"] },                       // stage → back into the LAB
  { pts: [[640, 820], [640, 1030], [860, 1030]], for: SETS, light: true },
  { pts: [[860, 1030], [1220, 1030]], for: ["idol", "club520"], light: true },
  { pts: [[1220, 1030], [1580, 1030]], for: ["club520"], light: true },

  // 04 — living with it
  { pts: [[430, 1260], [860, 1260]], for: LIVE },
];

/* Media Lab groups → which projects stay lit, and one line on why (shown under the logos).
   logo = the group's own mark, taken from its page on media.mit.edu (mono/lines only draw a stand-in tile when logo is missing). */
const GROUPS = [
  { id: "future", name: "Future sketches", logo: "assets/logos/future-sketches.svg", note: "A vocabulary of rules to sketch with — works where the form is written, not drawn.", mono: "FS", lines: ["future", "sketches"],
    members: ["shaper", "denoise", "club520", "mama", "saeng", "stage", "lab"] },
  { id: "critical", name: "Critical matter", logo: "assets/logos/critical-matter.svg", note: "Where the rule leaves the screen and meets bodies and memory — ritual objects, a pavilion, carved stone, and sets and stages at full size.", mono: "CM", lines: ["critical", "matter"],
    members: ["shaper", "saeng", "denoise", "workingstones", "mama", "club520", "stage"] },
  { id: "viral", name: "Viral communications", logo: "assets/logos/viral-communications.svg", note: "Taste as a map others can walk — an agent that says why it chooses, an algorithm made visible, and the relationships these stages keep reaching for.", mono: "VC", lines: ["viral", "communications"],
    members: ["shaper", "denoise", "club520", "mama", "stage"] },
];

/* The five squares, top right — the menu.
   page = which sheet opens; href = an outside link instead (opens in a new tab). */
const MENU = [
  { label: "About", page: "details" },
  { label: "CV", page: "cv" },
  { label: "Statement", page: "statement" },
  { label: "Contact", page: "contact" },
  { label: "Instagram", href: "" },   // ← put your Instagram URL here; until then it opens Contact
];

/* The sheet behind "Berrie Oh" (the name and the dot on the map):
   three desires drawn as three circles, and what sits where they meet.
   Each circle takes one axis colour of the little XYZ gizmo next to the name. */
const DRIVE = {
  circles: [
    { label: "Attraction", sub: "a longing for beauty" },
    { label: "Understanding", sub: "a search for the principle" },
    { label: "Making", sub: "the urge to make it real" },
  ],
  core: { kicker: "Core drive", label: ["Creative", "agency"] },
  lead: "Creative agency: not only the ability to produce creative work, but to discover what I want to make, to understand why I choose it, and to build it the way I intended.",
  text: [
    "Three desires run through everything on the map. I am drawn to beauty, I want to understand the principle behind it, and I need to make it real.",
    "Computation is the medium I found for that freedom.",      // ABOUT.summary follows this on the page
  ],
};

/* The research direction, shown on the same sheet between the circles and the CV:
   one objective, three layers (each a question with its vocabulary), then interests and methods.
   The questions are translated from Berrie's Korean notes. */
const RESEARCH = {
  objective: "Investigating the relationships between formal composition, perceptual experience, and human aesthetic judgment through computational systems, with the aim of expanding human creative possibilities.",
  layers: [
    { kicker: "Representation", title: "Formal relationships",
      q: "How can formal strategies, and the ways they transform, be written as computable relationships?",
      words: "Repetition, scale, proportion, axis, composition, transformation" },
    { kicker: "Perception", title: "Aesthetic & perceptual experience",
      q: "How does a change in those relationships change the visual effect and the aesthetic experience a person has?",
      words: "Depth, rhythm, density, tension, coherence, attraction" },
    { kicker: "Creative exploration", title: "Aesthetic judgment",
      q: "How can creators be helped to explore the space of possibilities by their own taste and intention, and to choose better?",
      words: "Preference, intention, evaluation, exploration, selection" },
  ],
  interests: ["Computational aesthetics", "Aesthetic judgment", "Creative systems", "Computational craft"],
  methods: ["Formal analysis", "Generative systems", "Possibility space exploration", "Perceptual evaluation", "Interactive tool building", "Physical experimentation"],
};

/* Who is behind the map.  Text and CV come from the CV document (A4 – EN v4).
   The phone number is left out on purpose; add `linkedin` when the URL is known.
   cv rows:  when · what (bold) · role · where · note (one line) · links [[label, project id]] */
const ABOUT = {
  name: "Berrie Oh",
  fullName: "Berrie (Seoyoon) Oh",
  line: "Designer and researcher working across spatial design, computation, and physical making, with K-pop stage and broadcast set design (Mnet / CJ ENM) as a production testbed.",
  summary: "My practice investigates how aesthetic and formal judgment can be translated into explicit systems, and whether computation can extend, rather than only replicate, a designer’s formal language.",
  place: "Seoul, KR",
  languages: "Korean (native), English (fluent)",
  contact: "oh.berrie@gmail.com",
  linkedin: "",

  cv: [
    { title: "Education", items: [
      { when: "2019 – 2026", what: "BFA, Industrial Design (Spatial Design)", where: "Hongik University, Seoul",
        note: "Additional studies: business management, wood furniture design, metal crafts, architecture, product design." },
      { when: "Spring 2023", what: "AA School of Architecture", role: "Exchange", where: "London, UK",
        note: "Urban studies, architectural research." },
    ] },

    { title: "Research & computational work", items: [
      { when: "Jun 2025 – present", what: "AI-based Design Evaluation System", role: "Research Assistant (National R&D)", where: "Hongik Univ. & KAIST",
        note: "A national R&D project (multi-institutional, led by KAIST) developing an AI model that interprets and evaluates design work. With the architecture team, defining criteria that decompose spatial works into image-detectable elements linked to expert critiques; built the data pipeline and collected about 1,000 of the team’s 3,000 records." },
      { when: "2024", what: "SHAPER — AI and a Designer’s Formal Language", role: "Thesis · Outstanding Work (dept. jury)", where: "Hongik Univ. Industrial Design",
        note: "An LLM-guided design assistant built around a designer’s explicit formal criteria: GPT-4o as the judgment layer, Grasshopper executing the geometry.",
        links: [["Project", "shaper"]] },
      { when: "Jul – Aug 2025", what: "‘Denoise’ — AIAA (AI Artist Awards) Main Pavilion", role: "Artist & Lead Designer", where: "Muze A/C & UBBK Artfair",
        note: "The full-scale main pavilion (12 × 10 × 5 m) of the inaugural UBBK AI Artist Awards at Urban Break, COEX, Seoul: stage and exhibition environment in one, built from 40 × 40 mm galvanized square pipe.",
        links: [["Project", "denoise"]] },
      { when: "Mar – Dec 2025", what: "ADD+ Architectural Digital Design Group", role: "Selected Member", where: "Hongik Univ. Dept. of Architecture",
        note: "A peer research group exploring computational approaches to design and architecture problems; a flocking study of pedestrian flow on Hongdae’s Red Road, using Urban Network Analysis and Unity." },
    ] },

    { title: "Professional practice", items: [
      { when: "Aug 2025 – Oct 2026", what: "Mnet M Countdown — K-pop Stage Design", role: "Junior Art Director", where: "Knownowbetter studio & CJ ENM",
        note: "13 stages in 14 months for Mnet’s weekly K-pop music programme: the main stage set, pre-recording stages, and comeback stages for Monsta X, NCT, IVE, MEOVV and Babymonster.",
        links: [["Project", "stage"]] },
      { when: "2025, 2026", what: "MAMA Awards 2025 & 2026 — Opening VCR Set Design", role: "Junior Art Director", where: "Knownowbetter studio & CJ ENM",
        note: "MAMA 2025 Hong Kong: six VCR sets, among them the main opening set, built from a module-packing rule, and the ZEROBASEONE set. MAMA 2026 Osaka: the ‘K-POP DNA Lab’ opening VCR set.",
        links: [["2025", "mama"], ["2026", "mama2026"]] },
      { when: "Oct 2023 – Feb 2024", what: "Mnet I-LAND2 — Broadcast Set Design", role: "Junior Designer", where: "Knownowbetter studio & CJ ENM",
        note: "Redesign of the main lobby, producer room and living spaces; led design-for-manufacture of a 6 × 6 m spherical turntable structure." },
      { when: "Sep – Nov 2026", what: "EXchange (TVING)", role: "Set Designer", where: "Knownowbetter studio & CJ ENM",
        note: "Season 5 (filmed, not yet aired). The Sculpture Room and 12 X-Rooms, where former couples revisit their memories before meeting again; each X-Room gives spatial form to one participant’s remembered story." },
      { when: "Sep – Nov 2026", what: "Idol’s Table (Mnet Plus)", role: "Set Designer", where: "Knownowbetter studio & CJ ENM",
        note: "The centerpiece: a modular table based on the traditional Korean dining table, with four integrated monitors, assembled and struck for each recording." },
      { when: "Jul – Aug 2024", what: "Jungdong High School Entrance Design", role: "Designer", where: "Freelance, Seoul",
        note: "The school’s main entrance, built in 2025, designed in keeping with its existing architecture." },
    ] },

    { title: "Programmes & workshops", items: [
      { when: "Mar – Oct 2025", what: "Gyeonggi Youth Gap Year 2025", role: "Selected Participant", where: "Gyeonggi-do, KR",
        note: "A KRW 5 million government grant for a self-initiated project, an early pilot of what became OXX: an interactive website driven by generative algorithms, and about 12 generated forms cast in metal." },
      { when: "Aug 2025", what: "AA DRL Computational Design Preview", role: "Participant", where: "AA DRL & Beyond Chapter",
        note: "A one-week intensive on computational 3D pattern-making in C# and Unity, using LLMs to write and modify the C# scripts." },
      { when: "Jun – Aug 2023", what: "AA Visiting School Workshops", role: "Participant", where: "AA School, UK & CH",
        note: "Working Stones, Dorset · Materiality of Art Fairs, Art Basel · Hempcrete Shed, London. Also The Circle, Maeda Hooke Park, Dorset: a separate design-build workshop run by the AA School.",
        links: [["Working Stones", "workingstones"], ["Maeda Hooke Park", "aa"]] },
    ] },

    { title: "Exhibitions & leadership", items: [
      { when: "Jun – Oct 2024", what: "7 Whispers of Tomorrow", role: "Exhibitor", where: "BKID design studio & Seoul DDP",
        note: "Interactive Arduino prototypes reinterpreting a traditional ritual: handling the ritual instruments triggers light and a low woofer hum. Shown at BKID Studio, then in a group show at DDP." },
      { when: "Apr 2024 – Jan 2025", what: "Graduation Exhibition Committee", role: "Branding Team Leader", where: "Hongik Univ. Industrial Design",
        note: "Exhibition concept and visual identity for the Industrial Design degree show; 2,000+ visitors in five days." },
    ] },

    { title: "Teaching & community", items: [
      { when: "Jul – Aug 2024", what: "Hongik Design High School — Summer Mentoring Course", role: "Tutor", where: "Seoul, KR",
        note: "Mentored four second-year students in formal principles of layout and typography, each through a self-directed project." },
      { when: "Sep 2023 – Sep 2024", what: "LST English Conversation Community", role: "Group Leader", where: "Seoul, KR",
        note: "Adult conversation groups conducted entirely in English; 120+ participants." },
      { when: "Nov 2021 – Nov 2022", what: "Woori Art Academy", role: "Freelance Instructor", where: "Seoul, KR",
        note: "Hand drawing, rendering and painting for 40+ students preparing for art school." },
      { when: "Oct 2019, Oct 2022", what: "OpenHouse Seoul", role: "Field Staff", where: "Seoul, KR",
        note: "On-site operations and visitor engagement at public openings of architectural works." },
    ] },
  ],

  skills: [
    ["Computational design", "Grasshopper, Rhino, Python, C# (Unity)"],
    ["AI workflows", "LLM / VLM APIs (GPT-4o), ComfyUI"],
    ["Physical computing & making", "Arduino, laser cutting, metal casting, woodworking, stone masonry"],
    ["Visualization", "Adobe Creative Suite"],
  ],
};
