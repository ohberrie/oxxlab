/* "← Back" on every project page (the bar and the foot): it goes back to the list of works as the reader left it.
   The list (index.html) keeps the reader it is showing in its own address (?for=future | critical | viral) and in
   sessionStorage, so coming back shows the same run, with the same group chosen.
   - came here from the list: one step back in the history, the way the browser's Back does it;
   - opened directly, or from somewhere else: the link itself, which carries the last group chosen in this tab. */
(() => {
  const links = [...document.querySelectorAll("a[data-back]")];
  if (!links.length) return;
  let who = null;
  try { who = sessionStorage.getItem("ofz.reader"); } catch (e) { /* storage closed: the link goes to all works */ }
  if (!/^(future|critical|viral)$/.test(who || "")) who = null;
  let fromList = false;
  try {
    const r = new URL(document.referrer);
    fromList = r.origin === location.origin && /\/cases\/(index\.html)?$/.test(r.pathname);
  } catch (e) { /* no referrer */ }
  links.forEach(a => {
    if (who) a.href = a.getAttribute("href").replace(/\?.*$/, "") + "?for=" + who;
    a.addEventListener("click", e => {
      if (!fromList || history.length < 2 || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      history.back();
    });
  });
})();
