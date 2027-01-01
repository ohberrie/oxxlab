/* PREVIEW ONLY (2027-01-01): other drawings of the Work / Research switch, chosen by ?tg=a|b|c|d|e in the address.
   Without ?tg nothing changes. Remove this file and its three script tags once Berrie has picked one. */
(function () {
  var tg = null;
  try { tg = new URLSearchParams(location.search).get("tg"); if (tg) sessionStorage.setItem("ofz.tg", tg); else tg = sessionStorage.getItem("ofz.tg"); } catch (e) {}
  if (!tg || !/^([a-e]|c[1-4]|n[1-3])$/.test(tg)) { try { sessionStorage.removeItem("ofz.tg"); } catch (e) {} return; }
  /* n1..n3 (third round): no About in the bar; the switch alone, top right, in the label type (= c2).
     "Berrie Oh" on the Marks board already opens About; the three differ in how the Images view gets its own way there. */
  var noAbout = tg.charAt(0) === "n" ? tg.charAt(1) : null; if (noAbout) tg = "c2";
  document.documentElement.setAttribute("data-tg", tg.charAt(0));
  /* c1..c4: the switch of c, set apart from About in four ways (2027-01-01, second round) */
  if (tg.length > 1) { document.documentElement.setAttribute("data-tgl", tg.charAt(1));
    if (tg === "c2" && !/IBM\+Plex/.test(document.documentElement.innerHTML)) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&display=swap"; document.head.appendChild(l); } }
  var K = "html[data-tg] nav .mode.mode.mode", I = "var(--ink, #0a0a0a)", S = "var(--soft, #8c8c8c)";
  var css =
    /* shared by a, b, d: words only, the moving part is placed from the chosen word's own box (--x, --w) */
    K + "{display:inline-flex;align-items:center;padding:0;background:none;border-radius:0;font-size:13px;line-height:17px}" +
    K + " a{padding:0 !important;color:" + S + " !important;transition:color .24s}" +
    K + " a.tgon{color:" + I + " !important}" +
    K + " a:hover{color:" + I + " !important}" +
    K + "::before{transition:transform .28s cubic-bezier(.3,.7,.2,1), width .28s cubic-bezier(.3,.7,.2,1)}" +
    /* a: a line slides under the chosen word */
    'html[data-tg="a"] nav .mode.mode.mode{gap:18px}' +
    'html[data-tg="a"] nav .mode.mode.mode::before{top:auto;bottom:-5px;left:0;height:1.5px;width:var(--w,0px);border-radius:0;background:' + I + ';transform:translateX(var(--x,0px))}' +
    /* b: a hairline frame slides around the chosen word */
    'html[data-tg="b"] nav .mode.mode.mode{gap:0}' +
    'html[data-tg="b"] nav .mode.mode.mode a{padding:5px 10px 6px !important}' +
    'html[data-tg="b"] nav .mode.mode.mode::before{top:0;bottom:0;left:0;width:var(--w,0px);border:1px solid ' + I + ';border-radius:2px;background:none;box-sizing:border-box;transform:translateX(var(--x,0px))}' +
    /* c: a small switch between the two words */
    'html[data-tg="c"] nav .mode.mode.mode{gap:9px}' +
    'html[data-tg="c"] nav .mode.mode.mode a:first-child{order:0} html[data-tg="c"] nav .mode.mode.mode a:last-child{order:2}' +
    'html[data-tg="c"] nav .mode.mode.mode::before{order:1;position:relative;top:auto;bottom:auto;left:auto;width:26px;height:13px;box-sizing:border-box;border:1px solid ' + I + ';border-radius:2px;background:linear-gradient(' + I + ',' + I + ') no-repeat 2px center / 9px 7px;transform:none;transition:background-position .28s cubic-bezier(.3,.7,.2,1)}' +
    'html[data-tg="c"] nav .mode.mode.mode[data-at="research"]::before{background-position:calc(100% - 2px) center}' +
    /* d: a dot stands before the chosen word */
    'html[data-tg="d"] nav .mode.mode.mode{gap:24px;padding-left:12px}' +
    'html[data-tg="d"] nav .mode.mode.mode::before{top:50%;bottom:auto;left:0;width:6px;height:6px;margin-top:-3px;border-radius:50%;background:' + I + ';transform:translateX(calc(var(--x,12px) - 12px))}' +
    /* e: today's two cells, drawn in line instead of filled */
    'html[data-tg="e"] nav .mode.mode.mode{display:inline-grid;padding:0;font-size:12px;line-height:1;border:1px solid color-mix(in srgb, ' + I + ' 28%, transparent);border-radius:2px}' +
    'html[data-tg="e"] nav .mode.mode.mode a{padding:6px 12px 7px !important}' +
    'html[data-tg="e"] nav .mode.mode.mode::before{top:-1px;bottom:-1px;left:-1px;width:calc(50% + 1px);border:1px solid ' + I + ';border-radius:2px;background:none;box-sizing:border-box}' +
    'html[data-tg="e"] nav .mode.mode.mode[data-at="research"]::before{transform:translateX(calc(100% - 1px))}';
  var L = 'html[data-tgl="N"] nav .mode.mode.mode';
  css +=
    /* c1: a hairline stands between About and the switch */
    L.replace("N", "1") + "{margin-left:-4px;padding-left:18px;border-left:1px solid color-mix(in srgb, " + I + " 30%, transparent)}" +
    /* c2: the switch speaks in the small capital labels of the page (View, By research group); About stays a word */
    L.replace("N", "2") + '{font:500 10px/17px "IBM Plex Mono", Consolas, ui-monospace, monospace;letter-spacing:.08em;text-transform:uppercase;gap:8px}' +
    L.replace("N", "2") + "::before{width:22px;height:11px;background-size:7px 5px}" +
    /* c3: the switch leaves the menu and stands by the wordmark; About is alone on the right */
    "@media (min-width:821px){" + L.replace("N", "3") + "{position:fixed;left:140px;top:24px;z-index:40}" +
    /* c4: the switch stands in the middle of the bar */
    L.replace("N", "4") + "{position:fixed;left:50%;top:24px;margin-left:-64px;z-index:40}}";
  if (noAbout) {
    css += 'html[data-tg] nav > a[href$="about.html"]{display:none !important}' +
      ".tgroot{left:96px;top:505px;cursor:pointer}" +
      ".tgabout{left:640px;top:118px;font-size:13px;font-weight:700;color:" + I + ";text-decoration:none;white-space:nowrap}.tgabout:hover{text-decoration:underline;text-underline-offset:4px}" +
      ".roll-list li.tgcard{margin-bottom:12vh}.tgcard a{display:block;padding:18px 0 20px;border-top:1px solid " + I + ";border-bottom:1px solid color-mix(in srgb, " + I + " 18%, transparent);color:" + I + "}" +
      ".tgcard b{display:block;font-size:15px;font-weight:700;letter-spacing:-.01em}.tgcard span{display:block;margin-top:6px;font-size:13px;line-height:1.4;color:" + S + ";max-width:34em}" +
      '.tgcard i{display:block;margin-top:14px;font:500 10px/1 "IBM Plex Mono", Consolas, monospace;font-style:normal;letter-spacing:.08em;text-transform:uppercase}.tgcard a:hover b{text-decoration:underline;text-underline-offset:4px}' +
      "@media (max-width:820px){.tgroot,.tgabout,.tglab{display:none}}";
    addEventListener("DOMContentLoaded", function () {
      var rb = document.querySelector(".roll-bar .rb"), list = document.getElementById("roll-list"); if (!rb || !list) return;
      var say = (document.getElementById("one") || {}).textContent || "I explore how computational rules shape the objects and spaces we experience.";
      if (noAbout === "1") { var r = document.createElement("div"); r.className = "root tgroot"; r.innerHTML = '<span class="r-name">Berrie Oh</span><span class="r-dot"></span><span class="r-say"></span>';
        r.lastChild.textContent = say; r.addEventListener("click", function () { location.href = "about.html"; }); rb.appendChild(r); }
      if (noAbout === "2") { var l = document.createElement("div"); l.className = "label tglab"; l.style.cssText = "left:640px;top:84px"; l.textContent = "About";
        var a = document.createElement("a"); a.className = "tgabout"; a.href = "about.html"; a.textContent = "Berrie Oh"; rb.append(l, a); }
      if (noAbout === "3") { var card = function () { if (list.querySelector(".tgcard")) return; var li = document.createElement("li"); li.className = "tgcard";
          li.innerHTML = '<a href="about.html"><b>Berrie Oh</b><span></span><i>About \u2192</i></a>'; li.querySelector("span").textContent = say; list.insertBefore(li, list.firstChild); };
        card(); new MutationObserver(card).observe(list, { childList: true }); }
    });
  }
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  function place(m) {
    var at = m.dataset.at, a = at === "work" ? m.firstElementChild : m.lastElementChild;
    [m.firstElementChild, m.lastElementChild].forEach(function (x) { x.classList.toggle("tgon", x === a); });
    m.style.setProperty("--x", a.offsetLeft + "px"); m.style.setProperty("--w", a.offsetWidth + "px");
  }
  function start() {
    document.querySelectorAll(".mode").forEach(function (m) {
      place(m); new MutationObserver(function () { place(m); }).observe(m, { attributes: true, attributeFilter: ["data-at"] });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { document.querySelectorAll(".mode").forEach(place); });
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", function () { setTimeout(start, 0); }); else setTimeout(start, 0);
  addEventListener("load", function () { document.querySelectorAll(".mode").forEach(place); });
})();
