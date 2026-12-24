/* zoom.js — on a phone, a drawing with small lettering opens at reading size (2026-12-21).

   Under 700 px a drawing made for the 1200 page is shown whole, which keeps its composition but leaves its
   lettering too small to read. The drawings named below get a round "+" in their corner: a tap on it, or on the
   drawing, opens the drawing where it stands at a size its text can be read at, scrolled sideways; a second tap
   puts it back. Nothing changes on a wider screen, and photographs are left alone.

   To add a drawing: put the end of its address in FILES, or a selector for an inline <svg> in INLINE.
   The styles are in theme.css (".zm"). */
(() => {
  const FILES = [
    // AIAA : DENOISE
    "denoise/v3_ghcanvas.webp", "denoise/v3_flow.svg", "denoise/v3_plans.svg", "denoise/v3_parts.webp",
    "denoise/sets_a.webp", "denoise/sets_b.webp", "denoise/joints.webp",
    // SHAPER
    "shaper/fg_structure.webp", "shaper/pf_algo_tree.webp", "shaper/fg_gh_marked.webp", "shaper/fg_ma_score.webp",
    "shaper/fg_board.webp", "shaper/fg_sites.webp", "shaper/fg_sheets.webp", "shaper/pf_s3_comfy.webp", "shaper/fg_next.webp",
    // MAMA 2025
    "mama/sketches.webp", "mama/making_dwg.webp",
    // OXX
    "oxx/overview_sketch.webp",
    // SAENG
    "saeng/strip.webp", "saeng/aesthetics.webp", "saeng/tech.webp", "saeng/story.webp",
    // Working Stones
    "workingstones/shelters.webp", "workingstones/p_sketch.webp",
    "workingstones/sec_a.webp", "workingstones/sec_b.webp", "workingstones/sec_c.webp",
    // Art Basel
    "005_186a6f628e597.webp", "006_fa3db9d035b7b.webp", "007_44dd0aa659026.webp", "019_bf4c69b79f729.webp",
  ];
  const INLINE = "svg.ox-mx, svg.ox-hyp";
  const phone = matchMedia("(max-width: 700px)");

  const wanted = el => {
    if (el.matches(INLINE)) return true;
    if (el.tagName !== "IMG") return false;
    const src = (el.getAttribute("src") || "").split("?")[0];
    return FILES.some(f => src.endsWith(f));
  };

  function arm(el) {
    if (el.closest(".zm, a, button, .gallery, .g-stage")) return;
    const box = document.createElement("span"), pan = document.createElement("span"), btn = document.createElement("button");
    box.className = "zm"; pan.className = "zm-pan"; btn.className = "zm-btn"; btn.type = "button";
    el.replaceWith(box); pan.append(el); box.append(pan, btn);

    const set = on => {
      if (on) {
        // wide enough for the lettering, and tall enough for a long strip; never beyond the picture's own pixels
        const w = pan.clientWidth, h = el.getBoundingClientRect().height || 1;
        const own = el.naturalWidth || (el.viewBox && el.viewBox.baseVal.width * 1.6) || w * 3;
        const want = Math.max(w * 2.6, w * 300 / h);
        box.style.setProperty("--w", w + "px");   // the box keeps the width it had, whatever its column would allow
        box.style.setProperty("--zw", Math.round(Math.max(w * 1.6, Math.min(want, own, w * 9))) + "px");
      }
      box.classList.toggle("on", on);
      btn.setAttribute("aria-label", on ? "Show the whole drawing" : "Enlarge the drawing");
      btn.setAttribute("aria-pressed", on);
      if (!on) pan.scrollTo(0, 0);
    };
    set(false);
    box.addEventListener("click", () => set(!box.classList.contains("on")));
    phone.addEventListener("change", () => set(false));
  }

  const scan = () => { if (phone.matches) document.querySelectorAll("img, " + INLINE).forEach(el => { if (wanted(el)) arm(el); }); };
  let due = 0;
  const soon = () => { cancelAnimationFrame(due); due = requestAnimationFrame(scan); };
  const start = () => { scan(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); };   // project.js builds its page after load
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
  phone.addEventListener("change", scan);
})();
