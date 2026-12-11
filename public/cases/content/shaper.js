/* SHAPER — hand-written. A system page: it follows the reasoning and the order of operations, not the deliverables:
   what I noticed → what I asked → what failed first → the logic → each step (in / does / out) → one site from
   start to finish → six sites → what it showed.
   Text is edited from the old site page, the two Medium articles ("Can AI ACTUALLY Design?" 1 & 2) and the PDF
   portfolio; the pf_* figures are cut from that portfolio. Block types are listed at the top of project.js. */
(() => {
  const M = "assets/shaper/";                       // media pulled from Medium, and pf_* from the PDF portfolio
  const SITE = "site/assets/img/shaper/";        // images from the old site export
  const FILES = {
    3: ["003_a926f82eacac2", 1920, 804], 7: ["007_3bf2acfec724f", 1919, 1079], 9: ["009_1aaa9f916453b", 1919, 1080],
    10: ["010_b93487e20606b", 1920, 996], 14: ["014_b161f94540684", 1919, 1080], 15: ["015_5cc26f8134b88", 1919, 1035],
    16: ["016_4b509f37d4490", 1571, 2095], 17: ["017_3b2d9377e1096", 1920, 1709], 24: ["024_b744708de6b65", 1920, 1565],
    25: ["025_e8e12ae3e5a76", 1284, 637], 26: ["026_caa661143c21d", 1920, 931], 29: ["029_881ce48a5970a", 1919, 1080],
    33: ["033_caa40078dee4c", 1919, 1080], 34: ["034_01cbe11f52785", 1919, 1080], 35: ["035_6295ee93ac8ce", 1919, 1080],
    36: ["036_a6d2d5004e168", 1919, 1080], 37: ["037_26cf2932db4e7", 1920, 1619], 38: ["038_16fab8934da32", 1920, 2485],
    39: ["039_ccc0aad27c72c", 1920, 2483], 40: ["040_ff37736e59722", 1920, 1440], 42: ["042_307af87bc628c", 1919, 1088],
    45: ["045_288d7ffd6b643", 1920, 1340], 46: ["046_a6f5376d6dba8", 1919, 1214],
    // only in the gallery at the bottom
    1: ["001_d98a37e9188d0", 1280, 2584], 6: ["006_bf18f4eb07982", 1919, 1079], 11: ["011_f996c6bc4b1e1", 1919, 1080],
    12: ["012_d79c64f09e593", 1920, 1080], 13: ["013_776ac519d89b5", 1086, 1080], 18: ["018_a02e015a44095", 1920, 1307],
    19: ["019_037a3e751a8f1", 1920, 2560], 20: ["020_3cc578ac4c517", 1920, 1440], 21: ["021_b8e789d22102b", 1920, 1380],
    22: ["022_4f99da80a0cd0", 1920, 1440], 23: ["023_13c4af1f23f3d", 1920, 2560], 27: ["027_e8999723efce8", 1920, 931],
    28: ["028_0750fd0c89298", 1919, 1080], 30: ["030_ba0dd4eb8b1c9", 1919, 1080], 31: ["031_a36f7a8e5a311", 1919, 1080],
    32: ["032_78c1ea06690d3", 1919, 1080], 41: ["041_562a18411cc9d", 1559, 877], 47: ["047_d19b02cd99d78", 1919, 1198],
    48: ["048_68600b4b799ec", 1920, 1453], 49: ["049_5699855eaf506", 1346, 1795], 50: ["050_c8c148227b20a", 1795, 1347],
    51: ["051_e8f7aab9a2359", 1920, 1728],
  };
  const s = (n, cap = "") => ({ src: SITE + FILES[n][0] + ".webp", thumb: SITE + FILES[n][0] + "-s.webp", w: FILES[n][1], h: FILES[n][2], cap });
  const m = (name, w, h, cap = "") => ({ src: M + name, thumb: M + name, w, h, cap });
  const fig = (o, size = "col") => ({ t: "fig", size, ...o });
  const KEYS = [["F", "Flexibility"], ["M", "Massiveness"], ["D", "Density"], ["V", "Variation"], ["Ma", "Materiality"]];

  window.PAGE = {
    kind: "system",
    caption: "an experiment in reverse-engineering my own creative intuition",
    meta: [
      ["Type", "Thesis project"],
      ["Year", "2024 (March 2024 – January 2025)"],
      ["Location", "Seoul, South Korea"],
      ["Tools", "Grasshopper · Python · GPT-4o · Rhino 8 · ComfyUI"],
    ],
    hero: m("shaper_site.webp", 1280, 720),

    sections: [
      { title: "The logic, in short", blocks: [
        { t: "chain", items: [
          ["Observation", "At the end of 2023 language models learned to see. A designer is an eye, a brain and a mouth — the model now had two of the three."],
          ["Question", "Can AI go beyond generating images, and help design and judge physical form?"],
          ["Hypothesis", "If my intuition can be broken into small enough decisions, a model can reproduce them."],
          ["Method", "Turn how I judge into five numbers. Turn how I make form into one parametric algorithm. Let GPT read a site and connect the two — and say why."],
          ["Test", "Six micro-sites on my own campus, one pavilion each."],
          ["Result", "Forms that stay inside my language and answer their site, each arriving with a reason for looking the way it does."],
        ] },
      ] },

      { title: "Where it started", blocks: [
        { t: "p", html: "Before, language models only had a mouth to talk. With GPT Vision they had eyes. Broken down, a designer is not much more than that: an eye for aesthetics, a brain that decides, and a mouth that persuades." },
        fig(m("m1_eyes_brain_mouth.webp", 1269, 267)),
        { t: "p", html: "References, portfolios and thought processes are also data. If a model could be fed my past work, my preferences and my choices, it could begin to recognise not only <em>what</em> I make but <em>why</em>." },
        { t: "p", html: "I knew why I wanted this. In a studio at the AA in 2023 we were given a whole city as a blank slate; every decision had to be self-driven and justifiable. I kind of knew what I wanted and had no clear starting point, and I could not back my form up with anything. I wanted striking form by a more logical route — an argument strong enough to keep my own recipe intact under critique." },
        fig(m("m1_start.webp", 1400, 801, "What I was missing: a second brain that knows the goal and my style, and still sees from the outside.")),
        { t: "quote", text: "And in a way, isn’t design all about persuasion?" },
      ] },

      { title: "Question", blocks: [
        { t: "lead", text: "Can AI go beyond generating images, and help design and judge physical form?" },
        { t: "p", html: "Well-known architects have design languages that are unmistakably theirs. If a language that personal can be recognised in references, it can be written down — broken into decisions small enough for a model to reproduce in 3D. SHAPER encodes one such language: mine. Another designer would have another algorithm." },
        { t: "p", html: "I chose the pavilion as the test object on purpose. A building is constrained by its programme; a pavilion is the smallest architectural unit in which form is the whole question." },
      ] },

      { title: "What didn’t work first", blocks: [
        { t: "p", html: "My first plan was computational design as I had learned it: generate many alternatives and optimise the pavilion against its site — openness, circulation, sun and shade, views. It worked, and it missed the point. Optimisation only covers what is already measurable, and the part of the decision I cared about was the part that isn’t." },
        { t: "p", html: "Then I assumed I could hand a model a pile of references and let it train itself. Not at all. I also tried thinking pixel-wise, breaking images into point, line and plane. Both skipped the same step: nobody had yet said what, exactly, I am looking at when I judge a form." },
        { t: "p", html: "So the problem turned around. Before a model could learn my taste, I had to define it." },
      ] },

      { title: "The system", blocks: [
        { t: "p", html: "Any design process splits into two acts: a visual judgment, and the form-making that answers it. That gave the project two things to build and one thing to connect them — and an order in which the parts run." },
        { t: "flow", cols: [
          { label: "Input", nodes: [
            ["Site photos", "a sequence taken while walking through the place: its visual condition"],
            ["Design goal", "a prompt: <em>“visual impact”</em>, <em>“merging”</em>, <em>“openness”</em>"],
          ] },
          { label: "Read and set the goal", nodes: [
            ["Evaluate the site", "the language model scores what it sees as five values — F, M, D, V, Ma"],
            ["Goal design code", "the five values the form should have, given the site and the goal"],
          ] },
          { label: "Generate", nodes: [
            ["Micro parameters", "each value is unpacked into the number sliders of one Grasshopper definition"],
            ["Morphology", "the definition returns a 3D form"],
          ] },
          { label: "Output", nodes: [
            ["A form on its site", "a model, then rendered views"],
            ["Reasons", "why each parameter was chosen, in words"],
          ] },
        ], back: "Feedback loop — the result is read again against the goal, and the values are adjusted. The loop imitates how a designer looks, decides, makes, and looks again." },
        { t: "chain", items: [
          ["Judgment", "Step 1. Define how I judge, as numbers a language model can read."],
          ["Language", "Step 2. Define how I make form, as parameters those numbers can drive."],
          ["Connection", "Step 3. Let GPT look at a site, choose the values, and give its reasons."],
        ] },
      ] },

      { title: "Step 1 — Judgment, as numbers", blocks: [
        { t: "io", items: [
          ["In", "500+ references and my own photographs from around Europe; books on design principles"],
          ["Does", "finds what the references share, and gives each shared quality a scale"],
          ["Out", "five macro parameters, each scored from 1.0 to 5.0"],
        ] },
        { t: "p", html: "I collected more than 500 references I am drawn to. GPT was given design-principle books as PDFs and, on the basis of those theories, described my taste and what makes these designs attractive — there is psychology and science behind what reads as aesthetic. Its summary: <em>clean and minimal, with high contrast, point colours, organicism</em>. Five criteria came out." },
        { t: "chain", items: [
          ["Flexibility", "freedom or regularity of the structure — strict geometry against organic flow"],
          ["Massiveness", "visual weight; how prominently the form stands in its surroundings"],
          ["Density", "how filled or how empty the space reads"],
          ["Variation", "how much modules and patterns differ — repetitive or constantly changing"],
          ["Materiality", "the sensory impact of the surface: texture, weight, tactility"],
        ] },
        { t: "p", html: "The numbers are the point. A model cannot share my eye, but it can share a scale: a higher score means a stronger, more dominant trait. Each macro parameter gathers many micro variables underneath it, which is what lets a formal quality become a computational input — and once every reference had five scores, sorting them showed which formal moves produce a high or a low value. That sorting is the bridge to the next step." },
        fig(s(34, "Each criterion, its scale, and what the two ends of the scale look like."), "wide"),
        { t: "row", items: [
          m("pf_refs.webp", 771, 660, "The references."),
          s(9, "References that represent my taste as a designer."),
          s(10, "Analysing them and defining parameters."),
        ] },
        { t: "row", items: [s(17), s(24), s(16)], cap: "The scales were worked out by hand before they became numbers." },
      ] },

      { title: "Step 2 — Language, as parameters", blocks: [
        { t: "io", items: [
          ["In", "the sorted references: which formal moves give a high or a low score"],
          ["Does", "rebuilds those moves as one generative definition in Grasshopper and Python"],
          ["Out", "a continuous space of forms, each one a set of slider values"],
        ] },
        { t: "p", html: "The algorithm begins with a single point and grows through curves, surfaces and solids, with transformation, subdivision and random values along the way. A shared <em>base shape</em> is set first; a <em>style selection</em> then opens the variables that belong to one family of form." },
        { t: "p", html: "One definition rather than a library of shapes: every form the system can produce is a position in the same space, so moving a value moves the form continuously — from static and orderly to organic and deconstructed." },
        fig(m("pf_algo_tree.webp", 2400, 1230, "Point → curve → surface → solid and variation. Each branch is a family: single or multiple, geometric or organic, planar, divided, curved, modular."), "wide"),
        { t: "row", items: [
          m("pf_algo_gh.webp", 1596, 570, "The definition in Grasshopper."),
          m("pf_algo_params.webp", 1341, 588, "Base shape, style selection, and the variables each style opens."),
        ] },
        fig(m("shaper_forms.webp", 1280, 720), "wide"),
        { t: "p", html: "To check that the five values really steer this space, I laid the forms out against them. The actual form-finding happens between the first four parameters; the fifth, Materiality, accentuates or lessens a morphological aspect that is already there." },
        fig(m("pf_board.webp", 2400, 1667, "Morphological evaluation board for one site. Top rows: Massiveness dominant, with strong simplicity. Downwards: Density rising through repetition and aggregation. Bottom rows: Flexibility and Variation at their highest — irregular, free-form structures."), "wide"),
      ] },

      { title: "Step 3 — GPT chooses, and says why", blocks: [
        { t: "io", items: [
          ["In", "site photos, the design goal, and the definitions from steps 1 and 2 as a prompt"],
          ["Does", "scores the site, sets the goal values, and picks a number for every slider"],
          ["Out", "parameter values, a 3D form, and a written reason for each choice"],
        ] },
        { t: "p", html: "GPT sits inside the Grasshopper definition. It receives the images of the site and a text prompt, returns the five values together with its reasoning, and those values drive the parameters directly." },
        { t: "p", html: "The second input, the <em>design goal</em>, says what the form should achieve. Asked for the most striking form with maximum contrast, the model uses what the site lacks: where the surroundings read straight, massive and static, it proposes something curved, thin and dynamic." },
        fig(m("pf_gh_gpt.webp", 1170, 780, "GPT in the definition: the prompt (left), the returned values and reasons, and the sliders they set (right).")),
        fig(s(36, "Reading “straight, massive, openness, static” on site; answering with “curvy, thin, complexity, dynamic”."), "wide"),
        { t: "row", items: [
          s(29, "The raw text prompt, entered in Grasshopper through the GPT API."),
          s(33, "Common variables, and the variables for each style."),
        ] },
        { t: "yt", id: "bVWNCuT_kTw", cap: "The first working version: many variations, still coinciding in one style." },
      ] },

      { title: "One site, start to finish", blocks: [
        { t: "p", html: "Site 3 is a planted roof terrace between two slabs of building. This is the whole run, in order." },
        { t: "chain", items: [
          ["Input", "Sequential photos of the site."],
          ["Reading", "“Site 3 has a straight, open, irregular, static visual language.”"],
          ["Goal", "“The most eye-catching.”"],
          ["Decision", "“… needs an organic, semi-complex, regular, dynamic shape.”"],
          ["Form", "The values set the sliders; the definition returns a 3D model."],
          ["Render", "Viewports go to ComfyUI with a render prompt; Materiality decides the surface."],
        ] },
        { t: "scores", keys: KEYS, a: [2.5, 4.0, 2.5, 1.8, 2.5], b: [3.5, 2.0, 3.5, 4.2, 3.5],
          la: "the site, as read", lb: "the form, as asked for",
          note: "The answer moves away from the site where the goal asks for contrast: less mass, far more variation." },
        { t: "row", items: [
          m("pf_s3_input.webp", 846, 561, "Input: the site."),
          m("pf_s3_base.webp", 1050, 702, "The form returned by the definition, and the viewports captured from it."),
        ] },
        fig(m("pf_s3_comfy.webp", 2016, 579, "The ComfyUI graph: regional IP-Adapter, ControlNet and regional prompting, then upscaled with Magnific AI."), "wide"),
        fig(m("pf_s3_render.webp", 2400, 1509, "Output. From here the human’s role is choosing and developing."), "wide"),
      ] },

      { title: "Test — six sites", blocks: [
        { t: "p", html: "The test site was my own campus: six micro-sites along the secondary paths that cross the main circulation, chosen because they could catch the curiosity of people passing by. The algorithm introduces a minimal architectural unit as a flexible base; for each site the system reads the place, scores it, and proposes a pavilion inside my formal language." },
        fig(m("pf_sites.webp", 2400, 1959, "Pavilions on six micro-sites, each with the photo sequence it was read from and its five values."), "wide"),
        { t: "table", head: ["Site", "F", "M", "D", "V", "Ma"], rows: [
          ["1", "3.5", "2.8", "3.5", "2.0", "2.0"],
          ["2", "1.8", "4.5", "4.0", "3.0", "4.2"],
          ["3", "2.5", "4.0", "2.5", "1.8", "2.5"],
          ["4", "1.2", "4.0", "2.0", "2.8", "2.8"],
          ["5", "2.0", "2.5", "3.2", "2.8", "3.8"],
          ["6", "4.7", "1.8", "2.8", "4.2", "1.8"],
        ], note: "The six sites as the model scored them." },
        fig(s(15, "Reimagining the dull spatial experience of our campus with a new design methodology."), "wide"),
        { t: "row", items: [s(37), s(38), s(39)], cap: "One sheet per pavilion: the site, its five values, the generated form." },
        { t: "yt", id: "ULlukKkh3K0", cap: "Overall introduction to SHAPER." },
      ] },

      { title: "What it showed", blocks: [
        { t: "p", html: "The system proposed genuinely interesting forms inside my language, and it produced the five values from site images with reasonable consistency." },
        { t: "p", html: "More important, it gave reasons. A formal decision that arrives with an argument lets a designer keep their own style and still answer to context. The final call and the detailing stay with the designer; what changes is that the starting point is no longer arbitrary." },
      ] },

      { title: "Next question", blocks: [
        { t: "p", html: "A year of research left a system that could reach beyond architecture, and a list of what it cannot do yet: outputs that are stable from run to run, values that follow the designer’s intent more closely, real material behaviour, a path straight through to rendering." },
        { t: "p", html: "What I am really after is an AI that gives nuanced feedback because it understands how one particular designer thinks." },
      ] },

      { title: "Exhibition", blocks: [
        { t: "p", html: "Graduation show: 3D prints of the form space on a pegboard, and the six pavilions on a site model of foam board, acrylic plates and metal rods." },
        { t: "plates", cols: 2, ratio: 4 / 3, items: [m("pf_show.webp", 1416, 960), s(45), s(46), m("pf_models.webp", 1785, 2085)] },
        { t: "plates", items: [m("pf_model.webp", 1785, 2334), s(49), s(1)] },
      ] },

      // photos that are not part of the argument above: models, notebooks, working files
      { title: "Gallery", blocks: [
        { t: "gallery", items: [
          s(47), s(50), s(51), s(41), s(40), s(42), s(13), s(35), s(7), s(3), s(26), s(25), s(14),
          s(18), s(19), s(20), s(21), s(22), s(23), s(48),
          m("m1_memo.webp", 941, 667, "A memo from ten years earlier: designing AI for people."), m("m2_next_b.webp", 1400, 1188),
          s(6), s(11), s(12), s(27), s(28), s(30), s(31), s(32),
        ] },
      ] },
    ],

    links: [
      ["Can AI ACTUALLY Design? (1) The Future of Architecture & Creative Intelligence", "https://medium.com/@oh.berrie/can-ai-actually-design-the-future-of-architecture-creative-intelligence-eadc3b40fc55"],
      ["Can AI ACTUALLY Design? (2) From Vision to Execution", "https://medium.com/@oh.berrie/can-ai-actually-design-2-from-vision-to-execution-5a9dde4a7a93"],
    ],
  };
})();
