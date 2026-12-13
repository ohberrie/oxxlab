/* AIAA : DENOISE — the page of its own (denoise.html). The page is static; this file does three things:
   1. the gallery at the end: one photo at a time, previews underneath (same behaviour as project.js and shaper.js);
   2. the frame that holds the script (live/pixel-logic/?embed) is kept as tall as what is in it;
   3. "Next" in the bar and the foot, from data.js, as on every project page. */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const SITE = "site/assets/img/aiaa_denoise/";        // photos from the old site export
  const LIST = "006_a6840075eb881,1920,1291 007_9c69320ab8f51,1920,1440 008_fa0dc5e70d652,1920,1440 009_6b97c9f06e7f6,1920,1440 010_79e0c4e8ec2c2,1920,2560 011_725027a46701a,1920,2560 012_a345dc6c3ee34,1920,2560 013_08aa029402733,1920,2560 014_cf213e11dffa9,1920,2560 015_5b03f027d9f4f,1920,2560 016_b367ac5e4b5a5,1920,1440 017_a9f1dac6137b3,1920,1440 018_b4215f8d77288,1920,2560 019_6bca4af0dab16,1920,2686 020_50b46b7f343d7,1920,2711 021_d0edf3b6ce48f,1920,2560 022_1287e706d279d,1919,1107 023_6b6685f00d3f7,1920,2560 024_bc99bed64c3c4,1920,1440 025_9f80e8fadcd9e,1920,1440 026_d19b7992e99f7,1920,2560 027_e61b31db449af,1920,1440 028_b09179370ca44,1920,1440 029_34c35fe540ff0,1920,1440 030_15a1824dc17cc,1920,2560 031_7bbfbc17c3580,1920,2560 032_007443b207b0d,1920,2560 033_16139a4f0c4e4,1920,2560 034_b0dfaf4227dff,1920,2560 035_a759c84343316,1920,2560 036_f9259d9b4a70e,1920,2560 037_c3645b2ed9263,1920,2560 038_dbc6f64182e0f,1919,894 039_eec31f286d35d,1920,2560 040_bf4fe5c4b9dc5,1080,1440 041_2a00eb8d1e3b1,1920,2560";
  const GALLERY = LIST.split(" ").map(e => { const [f, w, h] = e.split(","); return { src: SITE + f + ".webp", thumb: SITE + f + "-s.webp", w: +w, h: +h, cap: "" }; });

  /* ----- next project, as on project.html ----- */
  if (typeof PROJECTS !== "undefined") {
    const i = Math.max(0, PROJECTS.findIndex(p => p.id === "denoise"));
    const next = PROJECTS[(i + 1) % PROJECTS.length], href = next.href || `project.html?id=${next.id}`;
    const bn = $("#barNext"); bn.textContent = `Next: ${next.title} →`; bn.href = href;
    $("#foot").innerHTML = `<a class="to-map" href="./">← All works</a>
      <a class="next" href="${href}"><small>Next</small><b>${esc(next.title)}</b></a>`;
  }

  /* ----- the script in its window: the frame follows the height of the page inside it ----- */
  (() => {
    const f = $("#plFrame");
    const fit = () => {
      try {
        const d = f.contentDocument;
        if (d && d.body && d.body.scrollHeight > 200) f.style.height = d.body.scrollHeight + "px";
      } catch (e) { /* another origin: the height in denoise.css stays */ }
    };
    f.addEventListener("load", () => {
      fit();
      try { new ResizeObserver(fit).observe(f.contentDocument.body); } catch (e) { /* as above */ }
    });
    addEventListener("resize", fit);
  })();

  /* ----- the gallery: step with the arrows, the left / right half of the photo, a preview, or ← → on the keyboard ----- */
  (() => {
    const box = $("#gallery"), im = $("#gImg"), count = $("#gCount"), cap = $("#gCap"), thumbsBox = $("#gThumbs"), items = GALLERY;
    thumbsBox.innerHTML = items.map((o, i) => `<button data-i="${i}" aria-label="Photo ${i + 1}"><img src="${o.thumb}" alt="" loading="lazy" decoding="async" width="${o.w}" height="${o.h}"></button>`).join("");
    const thumbs = [...thumbsBox.children];
    let at = 0;
    const show = (i, smooth) => {
      at = (i + items.length) % items.length;
      const o = items[at];
      im.src = o.src; im.alt = o.cap || "";
      count.textContent = `${pad(at + 1)} / ${pad(items.length)}`;
      cap.textContent = o.cap || "";
      thumbs.forEach((t, k) => t.classList.toggle("on", k === at));
      const t = thumbs[at];                          // keep the current preview in the middle of the row
      thumbsBox.scrollTo({ left: t.offsetLeft - (thumbsBox.clientWidth - t.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
      new Image().src = items[(at + 1) % items.length].src;
    };
    box.addEventListener("click", e => {
      const step = e.target.closest("[data-step]"), th = e.target.closest("[data-i]");
      if (step) show(at + +step.dataset.step, true);
      else if (th) show(+th.dataset.i, true);
    });
    addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const r = box.getBoundingClientRect();
      if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.2) return;         // only while the gallery is on screen
      e.preventDefault();
      show(at + (e.key === "ArrowRight" ? 1 : -1), true);
    });
    show(0, false);
  })();
})();
