# OXX / Formal strategy test ground

Vite + React. The O/X landing starts white, with a White / Black switch (kept under the same key as the portfolio's). Primary navigation is Engine / Cases; MAKE is a supplementary utility.

## Run locally

```sh
npm install
npm run dev -- --host 127.0.0.1
```

Open the Local URL printed by Vite (it chooses the next port if 5173 is occupied).

- `/engine/layering?preset=09` — izna schematic study
- `/engine/enclosure?preset=10` — Yeonjun schematic study
- `/cases/` — the portfolio map (static files in `public/cases` and `public/type520`). It is written by `tools/publish_cases.py` in the ohfromzero project and is not edited here; "Cases" in the header and on the landing opens it
- `/field` — cases 03–12, grid and atlas (still there, no longer linked from the header)
- `/field/09`, `/field/10` — Intent → Formal Choice → Realization / Built → Extraction
- `/tools` — supplementary MAKE samples

## Engine model

Depth A / Sequential Layering, Depth B / Perspective Convergence, Line, Division, and Cube Space / Enclosure are emerging strategy candidates. The base establishes geometry; supporting strategies apply in displayed order. Move-left controls reorder supporting strategies. Domain expansion and folding resolve the final geometry. Base switches bypass individual operations. The canvas supports front orthographic and orbitable perspective views, including keyboard arrows.

Samples are new schematic interpretations, not recovered stage geometry. Brief suggestions use local keyword rules, with no AI service. JSON export records parameters, bypasses and supporting order. MAKE SVG/JS downloads remain schematic and are not fabrication-ready.

## Evidence and mapping

The supplied ordered list maps 03–10 to: ALD1 — Freak Alarm; IVE — BLACKHOLE; Enclosure / Exhibition (ALL(H)OURS stage reference); KickFlip — Basketball / Love stage; Time Loop / Clock (Park Jihoon stage reference); Bone / Snake (Taeyong stage reference); izna — Metronome; Layered / Fold (Yeonjun stage reference). Working descriptors and provisional artist references are explicitly distinguished from confirmed official credits. 11–12 await identity/analysis, and 01–02 remain held. Formal strategy readings are provisional where source records are incomplete. MODYSSEY and MEOVV remain unnumbered vocabulary references.

Original photos, drawings, dates and credits have not been supplied. Empty built-record slots are explicit. Historical alternatives and fabricated performance metrics are not shown as project evidence. Seven-step research notes remain behind disclosure inside the four-scene case presentation.

## Validation

```sh
npm run typecheck
node tests/geometry.mjs
npm run build
```

Geometry checks cover five generators, finite projection, parameter changes, bypasses, domain, fold and order-dependent composition. Desktop/mobile browser checks cover landing navigation, samples, composition disclosure/add/reorder, local suggestions and case pages.

Work remains on `prototype/formal-strategy-engine-v03`; main is not changed. A draft PR is the review artifact. No production deployment is performed by this workflow.
