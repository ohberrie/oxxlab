/* Truss Flow — the interactive preview kept in OXX OS (ohberrie/oxx_os, truss-flow-sim.js), copied here for the stage page.
   Only the words on the controls and in the status line were put into English; the drawing code is unchanged.
   It draws generated example shapes, not the parts of a real set. Mounted by ../../tool.js through window.SIMS. */
(function () {
  "use strict";
  var INK = "#1a1a1c", MAG = "#e0269a", GRID = "#dad9d3", FAINT = "#b4b4b0";

  window.SIMS = window.SIMS || {};
  window.SIMS["truss-flow"] = function (canvas, opts) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    var W = 0, H = 0;

    var count = 7, snap = 100, supT = 0.5, sideThresh = 1600;
    var rowSpan = 4200, planBow = 600, leanAng = 0.5, minLen = 500, lenSpan = 2400;
    var profPts = [0.42, 0.66, 0.95, 0.66, 0.42], seed = null;
    var showDims = false, auto = true;
    var yaw = 0.6, pitch = 0.58, scale3 = 1, cx3 = 0, cy3 = 0, sceneC = [0, 0, 0];
    var raf = null, last = 0, statusCb = function () {};
    var dragging = false, lastX = 0, lastY = 0;

    function size() {
      var r = canvas.getBoundingClientRect();
      var w = r.width || 540, h = Math.round(w * 0.6);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.height = h + "px"; W = w; H = h; fit();
    }

    /* ── vec3 ── */
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
    function reseedShape() {
      seed = {
        bow: Math.random() * 2 - 1,
        fan: 0.3 + Math.random() * 1.0,
        twist: (Math.random() * 2 - 1) * 0.9
      };
    }
    function sampleProfile(t) {
      var m = profPts.length;
      if (m < 2) return profPts[0] || 0.5;
      var f = Math.max(0, Math.min(1, t)) * (m - 1);
      var i = Math.max(0, Math.min(m - 2, Math.floor(f))), fr = f - i;
      return profPts[i] * (1 - fr) + profPts[i + 1] * fr;
    }
    function build() {
      var mods = [], total = 0, g = 0, s = seed;
      for (var i = 0; i < count; i++) {
        var t = count === 1 ? 0.5 : i / (count - 1);
        var x = (t - 0.5) * rowSpan;
        var y = planBow * s.bow * Math.sin(t * Math.PI);
        var foot = [x, y, 0];
        var fan = (t - 0.5) * 2 * s.fan + s.twist * Math.sin(t * Math.PI);
        var leanH = unit([fan, 0.35, 0]);
        var dir = unit(add(mul([0, 0, 1], Math.cos(leanAng)), mul(leanH, Math.sin(leanAng))));
        var raw = minLen + lenSpan * sampleProfile(t);
        var L = Math.max(snap, Math.round(raw / snap) * snap);
        var tip = add(foot, mul(dir, L));
        var anchor = add(foot, mul(dir, L * supT));
        var basePt = [anchor[0], anchor[1], 0];
        var side = unit(cross([0, 0, 1], leanH));
        var gusset = null;
        if (L > sideThresh) {


          var gb = 240, gh = Math.min(520, anchor[2] * 0.8);
          gusset = [add(basePt, mul(side, gb)), sub(basePt, mul(side, gb)), add(basePt, [0, 0, gh])];
          g++;
        }
        mods.push({ foot: foot, tip: tip, anchor: anchor, basePt: basePt, side: side, L: L, gusset: gusset });
        total += L;
      }
      return { mods: mods, total: total, g: g };
    }

    function fit() {
      var R = build(), pts = [], i;
      for (i = 0; i < R.mods.length; i++) { pts.push(R.mods[i].foot, R.mods[i].tip); }
      var c = [0, 0, 0];
      for (i = 0; i < pts.length; i++) c = add(c, pts[i]);
      sceneC = mul(c, 1 / Math.max(1, pts.length));
      var maxr = 1;
      for (i = 0; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - sceneC[0], pts[i][1] - sceneC[1], (pts[i][2] - sceneC[2]) * 1.1); if (d > maxr) maxr = d; }
      scale3 = Math.min(W, H) * 0.40 / maxr;
      cx3 = W * 0.5; cy3 = H * 0.62;
    }

    function proj(p) {
      var px = p[0] - sceneC[0], py = p[1] - sceneC[1], pz = p[2] - sceneC[2];
      var cyw = Math.cos(yaw), syw = Math.sin(yaw);
      var x1 = px * cyw - py * syw, y1 = px * syw + py * cyw, z1 = pz;
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      var z2 = y1 * sp + z1 * cp;
      return { x: cx3 + x1 * scale3, y: cy3 - z2 * scale3, d: y1 * cp - z1 * sp };
    }
    function mv(p) { ctx.moveTo(p.x, p.y); }
    function ln(p) { ctx.lineTo(p.x, p.y); }

    function drawGround() {
      var G = rowSpan * 0.62, st = rowSpan / 8;
      ctx.strokeStyle = GRID; ctx.lineWidth = 1; ctx.globalAlpha = 0.7;
      for (var gx = -G; gx <= G + 1; gx += st) { ctx.beginPath(); mv(proj([gx, -G, 0])); ln(proj([gx, G, 0])); ctx.stroke(); }
      for (var gy = -G; gy <= G + 1; gy += st) { ctx.beginPath(); mv(proj([-G, gy, 0])); ln(proj([G, gy, 0])); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
      ctx.lineJoin = "round"; ctx.lineCap = "round";

      drawGround();
      var R = build();


      ctx.setLineDash([5, 4]); ctx.strokeStyle = FAINT; ctx.lineWidth = 1;
      ctx.beginPath(); for (var i = 0; i < R.mods.length; i++) { var f = proj(R.mods[i].foot); i ? ln(f) : mv(f); } ctx.stroke();
      ctx.beginPath(); for (i = 0; i < R.mods.length; i++) { var tp = proj(R.mods[i].tip); i ? ln(tp) : mv(tp); } ctx.stroke();
      ctx.setLineDash([]);

      var order = R.mods.map(function (m) { return { m: m, d: proj(m.foot).d }; }).sort(function (a, b) { return b.d - a.d; });
      for (i = 0; i < order.length; i++) {
        var m = order[i].m;
        var foot = proj(m.foot), tip = proj(m.tip), anchor = proj(m.anchor), basePt = proj(m.basePt);


        var fext = proj(add(m.basePt, mul(sub(m.basePt, m.foot), 0.12)));
        ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.lineCap = "butt";
        ctx.beginPath(); mv(foot); ln(fext); ctx.stroke();
        ctx.beginPath(); mv(anchor); ln(basePt); ctx.stroke();

        if (m.gusset) {
          var g1 = proj(m.gusset[0]), g2 = proj(m.gusset[1]), g3 = proj(m.gusset[2]);
          ctx.beginPath(); mv(g1); ln(g2); ln(g3); ctx.closePath();
          ctx.fillStyle = "#8f8f92"; ctx.fill(); ctx.strokeStyle = "#5f5f63"; ctx.lineWidth = 1; ctx.stroke();
        }

        var hw = 45, s = m.side;
        var f1 = proj(add(m.foot, mul(s, hw))), f2 = proj(sub(m.foot, mul(s, hw)));
        var t1 = proj(add(m.tip, mul(s, hw))), t2 = proj(sub(m.tip, mul(s, hw)));
        ctx.beginPath(); mv(f1); ln(t1); ln(t2); ln(f2); ctx.closePath();
        ctx.fillStyle = "#f6f6f4"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
        ctx.strokeStyle = MAG; ctx.lineWidth = 3; ctx.lineCap = "round";
        ctx.beginPath(); mv(f1); ln(t1); ctx.stroke();
        ctx.lineCap = "butt";

        if (showDims) {
          ctx.fillStyle = m.gusset ? MAG : FAINT; ctx.font = "500 9px 'JetBrains Mono', monospace";
          ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(m.L + "", tip.x, tip.y - 4);
        }
      }
      status(R);
    }

    function status(R) {
      R = R || build();
      statusCb(R.mods.length + " bars · snapped to " + snap + " mm · gussets on " + R.g + "/" + R.mods.length + " (over " + sideThresh + " mm) · " + R.total + " mm in all · drag to turn");
    }

    function tick(ts) {
      raf = requestAnimationFrame(tick);
      var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
      if (auto && !dragging) yaw += dt * 0.3;
      draw();
    }
    function run() { if (raf) cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick); }

    function localXY(e) { var r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function onDown(e) { var p = localXY(e); dragging = true; lastX = p[0]; lastY = p[1]; auto = false; e.preventDefault(); }
    function onMove(e) {
      if (!dragging) return; var p = localXY(e);
      yaw += (p[0] - lastX) * 0.01; pitch += (p[1] - lastY) * 0.01;
      if (pitch < 0.1) pitch = 0.1; if (pitch > 1.45) pitch = 1.45;
      lastX = p[0]; lastY = p[1];
    }
    function onUp() { dragging = false; }

    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);

    reseedShape(); size(); run(); status();

    return {
      controls: [
        { type: "graph", key: "prof", label: "Height curve", value: profPts.slice() },
        { type: "range", key: "count", label: "Bars", min: 3, max: 14, step: 1, value: count },
        { type: "range", key: "supT", label: "Support position", min: 0, max: 1, step: 0.05, value: supT, fmt: function (v) { return Math.round(v * 100) + "%"; } },
        { type: "range", key: "thresh", label: "Gusset from", min: 800, max: 2600, step: 100, value: sideThresh, fmt: function (v) { return v + " mm"; } },
        { type: "toggle", key: "auto", label: "Auto-rotate", value: auto ? 1 : 0 },
        { type: "toggle", key: "dims", label: "Lengths", value: showDims ? 1 : 0 },
        { type: "button", key: "reseed", label: "↻ New layout" }
      ],
      set: function (key, v) {
        if (key === "prof") { if (v && v.length) { profPts = v; fit(); } }
        else if (key === "count") { count = v | 0; fit(); }
        else if (key === "supT") supT = +v;
        else if (key === "thresh") sideThresh = +v;
        else if (key === "auto") auto = !!v;
        else if (key === "dims") showDims = !!v;
        status();
      },
      act: function (key) { if (key === "reseed") { reseedShape(); fit(); } },
      onStatus: function (fn) { statusCb = fn || function () {}; status(); },
      destroy: function () {
        if (raf) cancelAnimationFrame(raf); raf = null;
        canvas.removeEventListener("mousedown", onDown);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      }
    };
  };
})();
