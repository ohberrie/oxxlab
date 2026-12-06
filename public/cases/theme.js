/* Theme (White / Black) — loaded in <head> so there is no flash. */
(() => {
  const KEY = "ofz-theme";
  let t = "light";
  try { t = localStorage.getItem(KEY) || "light"; } catch (e) {}
  document.documentElement.dataset.theme = t;

  window.OFZ = {
    theme: () => document.documentElement.dataset.theme,
    setTheme(v) {
      document.documentElement.dataset.theme = v;
      try { localStorage.setItem(KEY, v); } catch (e) {}
      document.querySelectorAll(".theme button").forEach(b => b.classList.toggle("on", b.dataset.t === v));
    },
    /* fade the page out, then go */
    go(url) {
      document.body.classList.add("leaving");
      setTimeout(() => { location.href = url; }, 240);
    },
  };

  addEventListener("DOMContentLoaded", () => {
    const box = document.createElement("div");
    box.className = "theme";
    box.innerHTML = `<button data-t="light">White</button><span>/</span><button data-t="dark">Black</button>`;
    document.body.appendChild(box);
    box.querySelectorAll("button").forEach(b => {
      b.classList.toggle("on", b.dataset.t === OFZ.theme());
      b.addEventListener("click", () => OFZ.setTheme(b.dataset.t));
    });
  });
  // coming back with the browser's back button: undo the fade-out
  addEventListener("pageshow", () => document.body.classList.remove("leaving"));
})();
