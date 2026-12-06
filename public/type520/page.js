/* TYPE 520 working page: draws every section from TYPE520 (type520.js) and redraws when a variable moves. */
(() => {
  const { DEFAULTS, RANGE, layout, svg, inked, paths, K } = TYPE520;
  const $ = s => document.querySelector(s);
  const P = { ...DEFAULTS };

  /* the logo's own outline (가로형.svg), in its file units: the 5's square starts at (34.89, 33.21), U = 124.22 */
  const LOGO = { x: 34.89, y: 33.21, u: 124.22, paths: [
    "M162.72,66.33h-10.78c4.55,8.65,7.17,18.52,7.17,28.96,0,34.31-27.82,62.13-62.09,62.13s-62.13-27.82-62.13-62.13v-11.08l43.3,31.77,8.69-11.8-51.99-38.18v-32.79h127.82v33.13Z",
    "M297.42,124.24v33.17h-65.73c-14.46,0-27.74-4.93-38.33-13.25l30.66-30.67-10.36-10.36-30.7,30.7c-8.35-10.63-13.36-23.99-13.36-38.56,0-34.31,27.82-62.09,62.09-62.09s62.13,27.78,62.13,62.09c0,10.47-2.62,20.3-7.17,28.96h10.78Z",
    "M366.77,33.19c-34.31,0-62.13,27.78-62.13,62.09s27.82,62.13,62.13,62.13,62.09-27.82,62.09-62.13-27.82-62.09-62.09-62.09ZM345.49,81.95c-4.55,0-8.21-3.7-8.21-8.21s3.66-8.25,8.21-8.25,8.21,3.7,8.21,8.25-3.66,8.21-8.21,8.21Z",
  ], dot: [428.91, 148.52, 8.02] };

  const NUMS = [
    ["t", "bar thickness", "the flag of the 5 and the foot of the 2: 33.1 of 124.2"],
    ["o", "bar overshoot", "a bar runs 3.6 past the square at its free end"],
    ["w", "slit width", "14.65 in both the 5 and the 2"],
    ["d", "dot radius", "the hole of the 0 (8.21) and the full stop (8.02)"],
    ["g", "division", "both slits end at (g, 1 − g) of their square: the golden division, 0.382"],
    ["h", "hole position", "the hole of the 0 sits on the diagonal at (h, h)"],
    ["a", "slit angle of the 5", "36.3°; the slit of the 2 runs along the square’s diagonal, 45°"],
    ["gap", "letter gap", "10.5 and 10.8 between the squares"],
  ];
  const RULES = [
    ["One square, one disc", "Every glyph lives in the same square. Its mass is the disc that fits the square, made square where the letter has a stem or a corner.", "0OD"],
    ["A horizontal stroke is a bar", "t thick, flush with the top or the bottom, and o past the square at its free end.", "52E"],
    ["An open counter is one slit", "w wide, cut from the outline to a division point. Where the logo does it, the slit is diagonal: it is the path of the ball.", "52C"],
    ["A closed counter is a dot", "The size of the full stop. The 0 keeps its ball off-centre, on the diagonal.", "0OP"],
    ["Nothing else", "No thin strokes and no second weight. A letter is told from the next one by where it is square and where it is cut.", "BRK"],
  ];
  const fmt = (k, v) => k === "a" ? v.toFixed(1) + "°" : v.toFixed(3);

  /* ----- static parts ----- */
  $("#nums").innerHTML = NUMS.map(([k, name, note]) => `<tr><td>${k}</td><td data-num="${k}"></td><td><b>${name}</b> — ${note}</td></tr>`).join("");
  $("#vars").innerHTML = Object.entries(RANGE).map(([k, [min, max, step, label]]) =>
    `<div class="var"><code>${k}</code><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${P[k]}" aria-label="${label}"><output data-out="${k}"></output><small>${label}</small></div>`).join("");

  /* ----- drawn parts ----- */
  function overlay() {
    const L = layout("520.", P), pad = 0.16, vb = [-pad * K, -0.1 * K, (L.width + 2 * pad) * K, 1.2 * K], s = K / LOGO.u;
    return `<svg viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The logo outline over the rebuilt numerals">` +
      inked(L, vb) +
      `<g class="logo" transform="scale(${s}) translate(${-LOGO.x} ${-LOGO.y})">${LOGO.paths.map(d => `<path d="${d}"/>`).join("")}<circle cx="${LOGO.dot[0]}" cy="${LOGO.dot[1]}" r="${LOGO.dot[2]}"/></g></svg>`;
  }
  /* the build diagram: one glyph per row, taken through the same four steps. The number lists point into the glyph's
     body list in type520.js (5: disc, quarter, bar · 2: disc, bar · 0: disc · R: disc, half, bar); the cut step takes
     every cut the glyph has. Red is what the step adds or removes. */
  const STEPS = ["Disc", "Square", "Bar", "Cut", "Glyph"], OPS = ["+", "+", "−", "="];
  const BUILD = [
    ["5", "logo", [[0], [1], [2]], ["disc", "top-left quarter", "top bar", "slit to g"]],
    ["2", "logo", [[0], [], [1]], ["disc", "", "foot bar", "slit to g, at 45°"]],
    ["0", "logo", [[0], [], []], ["disc", "", "", "dot at (h, h)"]],
    ["R", "proposal", [[0], [1], [2]], ["disc", "left half", "foot bar", "dot and slit"]],
  ];
  let bid = 0;
  function build() {
    const m = 0.16, box = [-m * K, -m * K, (1 + 2 * m) * K, (1 + 2 * m) * K], at = `x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}"`;
    const frame = inner => `<svg class="t520" viewBox="${box.join(" ")}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect class="sq" x="0" y="0" width="${K}" height="${K}"/>${inner}</svg>`;
    const cell = (inner, note, cls = "") => `<div class="c ${cls}">${frame(inner)}<small>${note || "—"}</small></div>`;
    const head = STEPS.map((s, i) => `<div class="hd">${s}</div>` + (i < 4 ? `<div class="hd"></div>` : "")).join("");
    return head + BUILD.map(([ch, kind, steps, notes]) => {
      const L = layout(ch, P), id = "bd" + (++bid), out = []; let have = [];
      steps.forEach((idx, i) => {
        const add = idx.map(j => L.body[j]);
        out.push(add.length ? cell((i ? `<g class="new">${paths(add)}</g>` : "") + `<g class="ink">${paths(i ? have : add)}</g>`, notes[i])
                            : cell(`<g class="ink">${paths(have)}</g>`, "", "skip"));
        have = have.concat(add);
      });
      out.push(cell(`<clipPath id="${id}c">${paths(L.body)}</clipPath><g class="ink">${paths(L.body)}</g><g class="new" clip-path="url(#${id}c)">${paths(L.cut)}</g>`, notes[3]));
      out.push(cell(`<mask id="${id}m" maskUnits="userSpaceOnUse" ${at}><rect ${at} fill="#fff"/>${paths(L.cut)}</mask><g class="ink" mask="url(#${id}m)">${paths(L.body)}</g>`, `<b>${ch}</b> · ${kind}`, "res"));
      return out.map((c, i) => c + (i < 4 ? `<div class="op">${OPS[i]}</div>` : "")).join("");
    }).join("");
  }
  const SHEET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function tester() {
    const size = +$("#size").value, lines = $("#text").value.split("\n");
    const mx = -0.13 * size, sp = (0.42 + 2 * P.gap) * size;                 // undo each word's side padding; a space between words
    $("#sizeOut").textContent = size + " px";
    $("#tester").innerHTML = lines.map(line => `<div class="line" style="gap:${0.14 * size}px ${sp + 2 * -mx}px;margin:0 0 ${0.14 * size}px;padding:0 ${0.03 * size}px">` +
      line.split(/\s+/).filter(Boolean).map(word => svg(word, P).replace("<svg ",                 // a word never breaks: one too long for the line is scaled down to fit
        `<svg style="width:${(layout(word, P).width + 0.26) * size}px;max-width:calc(100% + ${-2 * mx}px);height:auto;margin:0 ${mx}px" `)).join("") + `</div>`).join("");
  }
  function draw() {
    $("#hero").innerHTML = svg("520.", P);
    $("#overlay").innerHTML = overlay();
    NUMS.forEach(([k]) => { $(`[data-num="${k}"]`).textContent = fmt(k, DEFAULTS[k]); });
    Object.keys(RANGE).forEach(k => { $(`[data-out="${k}"]`).textContent = fmt(k, P[k]); });
    $("#build").innerHTML = build();
    $("#rules").innerHTML = RULES.map(([name, text, eg]) => `<li><div><b>${name}</b>${text}</div><div class="eg">${svg(eg, P, { guides: true })}</div></li>`).join("");
    const guides = $("#guides").checked;
    $("#sheet").innerHTML = [...SHEET].map(ch => `<div class="cell${"520".includes(ch) ? " logo" : ""}">${svg(ch, P, { guides })}<span>${ch}${"520".includes(ch) ? " · logo" : ""}</span></div>`).join("");
    tester();
  }

  $("#vars").addEventListener("input", e => { const k = e.target.dataset.k; if (k) { P[k] = +e.target.value; draw(); } });
  $("#reset").addEventListener("click", () => { Object.assign(P, DEFAULTS); document.querySelectorAll("#vars input").forEach(i => { i.value = P[i.dataset.k]; }); draw(); });
  $("#guides").addEventListener("change", draw);
  $("#text").addEventListener("input", tester);
  $("#size").addEventListener("input", tester);
  draw();
})();
