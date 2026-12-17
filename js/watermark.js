/* A 15-second animation that loops faintly behind each project, skill and certification page.
   Scenes are drawn, not filmed, so they cost no download. Drawing area: x from -1 to 1, y from -0.75 to 0.75. */
(function () {
  "use strict";
  var C = window.Core, K = C.colors, TAU = Math.PI * 2, LOOP = 15, c, t = 0, A = 1, H = {}, S = {};

  /* ---------- drawing helpers ---------- */
  function P(a, b) { return C.smooth((t - a) / (b - a)); }                 // 0 to 1 between two moments
  function ink(k, a) { c.globalAlpha = A * Math.max(0, Math.min(1, a === undefined ? 1 : a)); c.strokeStyle = c.fillStyle = K[k] || k; }
  function line(x1, y1, x2, y2, k, a, w, u) { u = u === undefined ? 1 : u; if (u <= 0) return; ink(k, a); c.lineWidth = w || 0.008; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u); c.stroke(); }
  function path(pts, k, a, w, u) { var n = pts.length - 1, e = (u === undefined ? 1 : u) * n, i; if (e <= 0) return; ink(k, a); c.lineWidth = w || 0.01; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (i = 1; i <= Math.ceil(e) && i <= n; i++) { var f = Math.min(1, e - i + 1); c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); } c.stroke(); }
  function curve(f, n) { return Array.from({ length: n + 1 }, function (_, i) { return f(i / n); }); }
  function dot(x, y, r, k, a) { if (r <= 0) return; ink(k, a); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function ring(x, y, r, k, a, w, u) { if (r <= 0) return; ink(k, a); c.lineWidth = w || 0.01; c.beginPath(); c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * (u === undefined ? 1 : u)); c.stroke(); }
  function box(x, y, w, h, k, a, fill) { if (w <= 0 || h <= 0) return; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, Math.min(0.03, w / 4, h / 4)); if (fill) { ink(k, (a === undefined ? 1 : a) * fill); c.fill(); } ink(k, a); c.lineWidth = 0.009; c.stroke(); }
  function txt(s, x, y, size, k, a, align, face) { ink(k, a); c.font = "600 " + size * 100 + "px " + (face || H.face); c.textAlign = align || "center"; c.textBaseline = "middle"; c.save(); c.translate(x, y); c.scale(0.01, 0.01); c.fillText(s, 0, 0); c.restore(); }
  function type(s, x, y, size, k, a, b) { var u = C.clamp((t - a) / (b - a), 0, 1); txt(s.slice(0, Math.ceil(u * s.length)) + (u > 0 && u < 1 ? "_" : ""), x, y, size, k, 1, "left"); }
  function node(s, x, y, w, on, k) { box(x, y, w, 0.17, k || "ink", 0.55 + 0.45 * on, on * 0.3); txt(s, x, y, 0.062, "ink", 0.7 + 0.3 * on); }
  function run(x1, y1, x2, y2, u, k) { if (u > 0 && u < 1) { dot(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 0.04, k || "amber", 0.25); dot(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 0.02, k || "amber"); } }
  function beat(i, n, hold) { var u = (t % (n * hold)) / hold - i; return u >= 0 && u < 1 ? Math.sin(u * Math.PI) : 0; } // lights item i of n in turn
  function bend(x1, y1, x2, y2, h, k, a, w, u) { path(curve(function (v) { return [x1 + (x2 - x1) * v, y1 + (y2 - y1) * v - Math.sin(v * Math.PI) * h]; }, 22), k, a, w, u); }
  function pts(seed, n, f) { var r = C.rng(seed); return Array.from({ length: n }, function (_, i) { return f(r, i); }); }

  /* homes on a chart of size against price, grouped by a real K-Means run */
  var homes = pts(12, 132, function (r, i) { var g = [[-0.62, -0.28, 0.35], [0, 0.02, 0.95], [0.63, 0.34, 0.25]][i % 3], x = C.gauss(r) * 0.115; return [g[0] + x, g[1] + x * g[2] + C.gauss(r) * 0.05, i % 3]; });
  var means = [[[-0.35, 0.5], [0.1, -0.5], [0.3, 0.55]]], own = [];
  for (var s = 0; s < 8; s++) {
    own[s] = homes.map(function (h) { var d = means[s].map(function (m) { return Math.hypot(h[0] - m[0], h[1] - m[1]); }); return d.indexOf(Math.min.apply(0, d)); });
    means[s + 1] = means[s].map(function (m, j) { var q = homes.filter(function (_, i) { return own[s][i] === j; }); return q.length ? [0, 1].map(function (a) { return q.reduce(function (v, h) { return v + h[a]; }, 0) / q.length; }) : m; });
  }
  function fit(list, ridge) { var n = list.length, mx = 0, my = 0, a = 0, b = 0; list.forEach(function (h) { mx += h[0] / n; my += h[1] / n; }); list.forEach(function (h) { a += (h[0] - mx) * (h[1] - my); b += (h[0] - mx) * (h[0] - mx); }); a /= b + (ridge || 0); return { m: a, x: mx, y: my, at: function (x) { return my + a * (x - mx); } }; }
  var HUE = ["amber", "coral", "sage"];
  function kmeans(at, from, to, size) { // centres glide from step to step
    var u = C.clamp((at - from) / (to - from), 0, 0.999) * 7, i = Math.floor(u), f = C.smooth((u - i) * 1.6 - 0.2);
    homes.forEach(function (h, j) { dot(h[0], -h[1], size || 0.016, at < from ? "ink" : HUE[own[i][j]], 0.85); });
    if (at >= from) means[i].forEach(function (m, j) { var x = m[0] + (means[i + 1][j][0] - m[0]) * f, y = -(m[1] + (means[i + 1][j][1] - m[1]) * f); ring(x, y, 0.05, HUE[j], 1, 0.014); dot(x, y, 0.018, "ink"); });
  }
  function axes() { line(-1, 0.68, 1, 0.68, "ink", 0.6); line(-1, 0.68, -1, -0.68, "ink", 0.6); }
  function shape(type, sx, sy, show) { C.shape(type, 2000, 11).forEach(function (p) { var a = show(p); if (a > 0) { ink(["ink", "coral", "amber"][p[2]], a * 0.8); c.fillRect(p[0] * sx, -p[1] * sy, 0.011, 0.011); } }); }

  /* ---------- projects ---------- */
  S.route = function () {
    var pin = [[-0.8, 0.4], [-0.42, -0.2], [0.04, 0.16], [0.42, -0.42], [0.82, -0.02]], times = ["09:00", "11:30", "14:00", "16:30", "19:00"];
    pin.forEach(function (p, i) {
      var on = P(1 + i * 2, 2 + i * 2); if (i) bend(pin[i - 1][0], pin[i - 1][1], p[0], p[1], 0.12, "amber", 0.9, 0.014, P(i * 2, 1.3 + i * 2));
      ring(p[0], p[1], 0.07 * on, "coral", 1, 0.016); dot(p[0], p[1], 0.03 * on, "coral"); ring(p[0], p[1], 0.07 + 0.12 * on, "coral", (1 - on) * on * 3); txt(times[i], p[0], p[1] + 0.15, 0.075, "ink", on);
    });
  };
  S.clusters = function () {
    axes(); kmeans(t, 1, 8); [0, 1, 2].forEach(function (j) { var q = homes.filter(function (_, i) { return own[7][i] === j; }), l = fit(q), x = l.x; line(x - 0.27, -l.at(x - 0.27), x + 0.27, -l.at(x + 0.27), "ink", 1, 0.016, P(8.6 + j * 0.8, 9.6 + j * 0.8)); });
  };
  S.attention = function () { var u = t * 0.8; shape("attention", 1, 1, function (p) { var row = 4 - Math.round(p[1] / 0.165); return C.smooth(u - row) * (0.65 + 0.6 * Math.max(0, 1 - Math.abs(u - row - 0.5))); }); };
  S.alpaca = function () { var y = -0.8 + 1.6 * P(1, 7); shape("alpaca", 0.9, 0.9, function (p) { return p[2] === 1 ? P(8, 9) : -p[1] * 0.9 < y ? 1 : 0.18; }); if (t < 7.2) line(-0.8, y, 0.8, y, "amber", 0.9, 0.012); };

  /* ---------- languages ---------- */
  S["python"] = function () {
    ["import pandas as pd", "data = pd.read_csv(file)", "model.fit(X, y)", "model.predict(new_X)"].forEach(function (l, i) { type(l, -0.9, -0.5 + i * 0.2, 0.1, i === 3 ? "amber" : "ink", 0.8 + i * 2, 2.4 + i * 2); });
    [0, 1].forEach(function (k) { path(curve(function (v) { return [-0.9 + 1.8 * v, 0.5 + Math.sin(v * 9 - t * 1.6 + k * Math.PI) * 0.11]; }, 60), k ? "amber" : "sage", 0.9, 0.035); });
  };
  S["sql"] = function () {
    type("SELECT name FROM data WHERE score > 80", -0.95, -0.6, 0.085, "amber", 0.6, 4);
    var v = [62, 91, 45, 87, 70, 95]; v.forEach(function (n, i) { var y = -0.36 + i * 0.18, seen = P(4.4 + i * 0.8, 5 + i * 0.8), hit = n > 80, x = hit ? 0.75 * P(9.6, 11) : 0; box(-0.5 + x, y, 0.8, 0.13, hit && seen > 0.5 ? "sage" : "ink", hit ? 1 : 1 - seen * 0.75, hit ? seen * 0.35 : 0); txt("row " + (i + 1), -0.72 + x, y, 0.065, "ink", hit ? 1 : 1 - seen * 0.7); txt(n, -0.22 + x, y, 0.065, "ink", hit ? 1 : 1 - seen * 0.7); });
  };
  S["javascript"] = function () { // the event loop
    ring(0, 0.05, 0.42, "ink", 0.5, 0.014); var a = t * 1.3; dot(Math.cos(a) * 0.42, 0.05 + Math.sin(a) * 0.42, 0.04, "amber"); txt("event loop", 0, 0.05, 0.085, "ink");
    ["click", "fetch", "timer", "key"].forEach(function (s, i) { var v = (t / 15 + i / 4) % 1, x = v < 0.4 ? -1.1 + v * 1.4 : v < 0.6 ? -0.54 : 0.54 + (v - 0.6) * 1.4; box(x, 0.05, 0.26, 0.15, v < 0.6 ? "ink" : "sage", v < 0.42 || v > 0.6 ? 1 : 0, v > 0.6 ? 0.35 : 0); txt(s, x, 0.05, 0.065, "ink", v < 0.42 || v > 0.6 ? 1 : 0); });
  };
  S["typescript"] = function () {
    [["id: number", "42", 1], ["name: string", "7", 0], ["name: string", '"Asha"', 1]].forEach(function (r, i) { var a = 0.6 + i * 4.4, y = -0.42 + i * 0.42, m = P(a, a + 1.6), ok = P(a + 1.7, a + 2.1), x = 0.75 - 0.6 * m + (r[2] ? 0 : Math.sin(ok * 18) * 0.03 * (1 - ok)); box(-0.45, y, 0.85, 0.24, "ink", 0.8); txt(r[0], -0.45, y, 0.1, "ink"); box(x + 0.2, y, 0.36, 0.24, ok > 0.1 ? (r[2] ? "sage" : "coral") : "ink", m * 2, ok * 0.4); txt(r[1], x + 0.2, y, 0.1, "ink", m * 2); txt(r[2] ? "ok" : "wrong type", 0.78, y, 0.07, r[2] ? "sage" : "coral", ok); });
  };

  /* ---------- agents and retrieval ---------- */
  S["ai-agents"] = function () {
    var q = [["Think", 0, -0.5], ["Act", 0.55, 0.3], ["Observe", -0.55, 0.3]], per = 4.6, u = (t % per) / per * 3, i = Math.floor(u), f = C.smooth((u - i) * 1.5);
    q.forEach(function (n, j) { var m = q[(j + 1) % 3]; line(n[1], n[2], m[1], m[2], "ink", 0.45, 0.012); });
    run(q[i][1], q[i][2], q[(i + 1) % 3][1], q[(i + 1) % 3][2], f); q.forEach(function (n, j) { c.save(); ink("bg", 1); c.fillRect(n[1] - 0.2, n[2] - 0.085, 0.4, 0.17); c.restore(); node(n[0], n[1], n[2], 0.42, j === i ? 1 : 0, "amber"); });
    ["search", "map", "clock"].forEach(function (s, j) { var y = 0.02 + j * 0.28, on = i === 1 && Math.floor(t / per) % 3 === j ? 1 : 0; line(0.76, 0.3, 0.88, y, "sage", 0.3 + on * 0.7); txt(s, 0.9, y, 0.065, on ? "sage" : "ink", 0.6 + on * 0.4, "left"); });
  };
  S["langchain"] = function () { ["prompt", "model", "parser", "answer"].forEach(function (s, i) { var x = -0.72 + i * 0.48, on = P(1 + i * 2.6, 2 + i * 2.6), w = 0.6, y = Math.sin(t * 1.2 + i) * 0.025; ink(on > 0.5 ? "amber" : "ink", 0.4 + on * 0.6); c.lineWidth = 0.03; c.beginPath(); c.roundRect(x - w / 2, y - (i % 2 ? 0.1 : 0.16), w, i % 2 ? 0.2 : 0.32, 0.1); c.stroke(); txt(s, x, 0.32, 0.085, "ink", 0.5 + on * 0.5); }); };
  S["rag"] = function () {
    txt("question", -0.8, -0.58, 0.075, "ink"); ring(-0.8, -0.38, 0.06, "amber", 1, 0.016); run(-0.75, -0.36, -0.42, -0.15, P(0.8, 2.2));
    for (var i = 0; i < 20; i++) { var x = -0.4 + (i % 5) * 0.14, y = -0.2 + Math.floor(i / 5) * 0.2, k = [7, 11, 18].indexOf(i), f = k < 0 ? 0 : P(4 + k, 5.6 + k); box(x + (0.72 - x) * f, y + (-0.42 + k * 0.16 - y) * f, 0.09 + 0.3 * f, 0.13, k < 0 ? "ink" : "sage", k < 0 ? 0.45 : 1, k < 0 ? 0 : 0.35 * P(2.4, 3.4)); }
    box(0.72, -0.26, 0.5, 0.56, "ink", 0.8); txt("sources", 0.72, -0.62, 0.07, "ink"); type("answer, with its sources", 0.22, 0.28, 0.065, "amber", 8.4, 11);
  };
  var vec = pts(5, 90, function (r) { return [C.gauss(r) * 0.42, C.gauss(r) * 0.3]; }), spot = [0.22, -0.08], near = vec.map(function (v, i) { return [Math.hypot(v[0] - spot[0], v[1] - spot[1]), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 5);
  S["faiss"] = function () { vec.forEach(function (v) { dot(v[0] * 1.4, v[1] * 1.4, 0.014, "ink", 0.7); }); var x = spot[0] * 1.4, y = spot[1] * 1.4, u = P(2.4, 5.5), R = near[4][0] * 1.4; dot(x, y, 0.03 * P(1, 1.6), "amber"); ring(x, y, R * 1.06 * u, "amber", 0.9, 0.012); near.forEach(function (n, i) { var v = vec[n[1]], f = P(5.8 + i * 0.6, 6.6 + i * 0.6); line(x, y, v[0] * 1.4, v[1] * 1.4, "sage", 1, 0.01, f); ring(v[0] * 1.4, v[1] * 1.4, 0.035 * f, "sage", 1, 0.012); }); txt("5 nearest vectors", 0, 0.68, 0.08, "ink", P(9, 10)); };
  S["mcp-server"] = function () { node("AI model", -0.75, 0, 0.42, beat(0, 4, 1.8), "amber"); box(0, 0, 0.4, 0.5, "ink", 0.9, 0.1); txt("MCP", 0, -0.06, 0.12, "ink"); txt("server", 0, 0.08, 0.07, "ink"); line(-0.54, 0, -0.2, 0, "ink", 0.6); run(-0.54, 0, -0.2, 0, (t % 3.6) / 1.2); ["files", "database", "web"].forEach(function (s, i) { var y = -0.45 + i * 0.45, on = Math.floor(t / 3.6) % 3 === i; line(0.2, (i - 1) * 0.12, 0.52, y, "ink", 0.5); node(s, 0.74, y, 0.42, on && t % 3.6 > 2 ? 1 : 0, "sage"); if (on) run(0.2, (i - 1) * 0.12, 0.52, y, (t % 3.6 - 1.1) / 1.1, "sage"); }); };

  /* ---------- deep learning ---------- */
  function words(list, y, on) { list.forEach(function (w, i) { var x = (i - (list.length - 1) / 2) * (1.8 / list.length); box(x, y, 1.55 / list.length, 0.17, "ink", 0.7, on === i ? 0.3 : 0); txt(w, x, y, 0.08, "ink"); }); }
  S["transformers"] = function () { var w = ["the", "cat", "sat", "on", "it"], f = Math.floor(t / 3) % 5, u = C.smooth((t % 3) / 1.2), r = C.rng(f + 2); words(w, 0.42, f); w.forEach(function (_, i) { if (i === f) return; var s = f === 4 && i === 1 ? 1 : 0.2 + r() * 0.6; bend((f - 2) * 0.36, 0.32, (i - 2) * 0.36, 0.32, 0.22 * Math.abs(i - f) + 0.1, s > 0.6 ? "amber" : "ink", s, 0.008 + s * 0.02, u); }); txt("attention", 0, 0.66, 0.08, "ink", 0.8); };
  S["encoder-decoder"] = function () { var h = [5, 4, 3, 1, 3, 4, 5], X = function (i) { return (i - 3) * 0.3; }, at = (t % 5) / 5 * 8 - 0.5; for (var i = 0; i < 7; i++) for (var j = 0; j < h[i]; j++) { var y = (j - (h[i] - 1) / 2) * 0.22, on = Math.max(0, 1 - Math.abs(at - i)); if (i < 6) for (var k = 0; k < h[i + 1]; k++) line(X(i), y, X(i + 1), (k - (h[i + 1] - 1) / 2) * 0.22, "ink", 0.16 + on * 0.3, 0.005); dot(X(i), y, i === 3 ? 0.06 : 0.032, on > 0.2 ? "amber" : "ink", 0.6 + on * 0.4); } txt("encoder", -0.65, 0.66, 0.08, "ink"); txt("context", 0, 0.2, 0.07, "ink"); txt("decoder", 0.65, 0.66, 0.08, "ink"); };
  S["bert"] = function () { var f = P(7, 8); ["the", "", "learns", "from", "data"].forEach(function (w, i) { var x = (i - 2) * 0.38; box(x, 0.1, 0.34, 0.2, i === 1 ? "amber" : "ink", 0.8, i === 1 ? 0.25 : 0); txt(i === 1 ? (f > 0.5 ? "model" : "[MASK]") : w, x, 0.1, 0.075, "ink"); if (i !== 1) bend(x, -0.01, -0.38, -0.01, 0.16 + Math.abs(i - 1) * 0.1, i < 1 ? "sage" : "coral", 0.9, 0.012, P(1 + i, 2.6 + i)); }); txt("reads both directions", 0, 0.5, 0.08, "ink", 0.8); };
  S["vit"] = function () { for (var i = 0; i < 16; i++) { var a = i % 4, b = Math.floor(i / 4), f = P(2 + i * 0.35, 3.6 + i * 0.35), x0 = -0.75 + a * 0.2, y0 = -0.32 + b * 0.2, x = x0 + (-0.9 + i * 0.12 - x0) * f, y = y0 + (0.6 - y0) * f, hot = (a - 1.5) * (a - 1.5) + (b - 1.5) * (b - 1.5) < 2.6, z = 0.18 - 0.08 * f; box(x, y, z, z, hot ? "amber" : "ink", 0.8, hot ? 0.5 : 0.12); } txt("image patches", 0.5, -0.25, 0.085, "ink", P(1, 2)); txt("read like words", 0.5, -0.1, 0.085, "ink", P(8, 9)); };
  S["cnn"] = function () { var k = Math.floor(t * 2.2) % 16, a = k % 4, b = Math.floor(k / 4), r = C.rng(9); for (var i = 0; i < 36; i++) { var v = r(), d = Math.abs(i % 6 - Math.floor(i / 6)) < 2; box(-0.85 + (i % 6) * 0.15, -0.38 + Math.floor(i / 6) * 0.15, 0.13, 0.13, d ? "amber" : "ink", 0.5, d ? 0.5 + v * 0.3 : v * 0.15); } box(-0.7 + a * 0.15, -0.23 + b * 0.15, 0.46, 0.46, "coral", 1); for (i = 0; i < 16; i++) { var x = 0.4 + (i % 4) * 0.15, y = -0.23 + Math.floor(i / 4) * 0.15, near = Math.abs(i % 4 - Math.floor(i / 4)) < 2; box(x, y, 0.13, 0.13, "sage", 0.5, i <= k ? (near ? 0.75 : 0.15) : 0); if (i === k) { line(-0.47 + a * 0.15, -0.46 + b * 0.15, x, y, "coral", 0.5); line(-0.47 + a * 0.15, b * 0.15, x, y, "coral", 0.5); } } txt("image", -0.48, 0.62, 0.08, "ink"); txt("feature map", 0.62, 0.62, 0.08, "ink"); };
  S["rnn"] = function () { var w = ["data", "tells", "a", "story"], at = (t % 5) / 5 * 5 - 0.5; w.forEach(function (s, i) { var x = (i - 1.5) * 0.5, on = Math.max(0, 1 - Math.abs(at - i)); if (i) { line(x - 0.36, 0, x - 0.14, 0, "ink", 0.6); run(x - 0.4, 0, x - 0.12, 0, (at - i + 1) * 1.2); } box(x, 0, 0.26, 0.26, on > 0.2 ? "amber" : "ink", 0.8, on * 0.5); line(x, 0.36, x, 0.15, "ink", 0.5); line(x, -0.15, x, -0.36, "ink", 0.5, 0.008, at > i ? 1 : 0); txt(s, x, 0.45, 0.085, "ink"); ring(x, -0.43, 0.05, "sage", at > i ? 1 : 0.2); }); };
  S["lstm"] = function () { line(-1, -0.35, 1, -0.35, "ink", 0.7, 0.02); txt("memory", -0.88, -0.48, 0.075, "ink", 1, "left"); for (var i = 0; i < 6; i++) { var x = ((t * 0.16 + i / 6) % 1) * 2 - 1; dot(x, -0.35, x > -0.42 && i % 3 === 0 ? 0.012 : 0.03, x > 0.1 ? "sage" : "amber", x > -0.42 && i % 3 === 0 ? 0.3 : 1); } ["forget", "add", "output"].forEach(function (s, i) { var x = -0.5 + i * 0.5, on = beat(i, 3, 1.7), g = 0.11 * on; line(x, 0.36, x, -0.35, "ink", 0.4); ink(["coral", "amber", "sage"][i], 1); c.lineWidth = 0.025; c.beginPath(); c.moveTo(x - 0.14 - g * 0.4, 0.02); c.lineTo(x - 0.02 - g, 0.02); c.moveTo(x + 0.02 + g, 0.02); c.lineTo(x + 0.14 + g * 0.4, 0.02); c.stroke(); txt(s, x, 0.46, 0.085, "ink"); }); };
  S["resnet"] = function () { var at = (t % 5) / 5; for (var i = 0; i < 4; i++) { var x = -0.72 + i * 0.48; box(x, 0.12, 0.26, 0.3, "ink", 0.8, 0.1 + 0.3 * Math.max(0, 1 - Math.abs(at * 4.4 - i - 0.4))); txt("layers", x, 0.12, 0.06, "ink"); if (i < 3) line(x + 0.14, 0.12, x + 0.34, 0.12, "ink", 0.6); bend(x - 0.2, 0.12, x + 0.2, 0.12, 0.42, "amber", 0.9, 0.013); var u = at * 4.4 - i; if (u > 0 && u < 1) { var v = u; dot(x - 0.2 + 0.4 * v, 0.12 - Math.sin(v * Math.PI) * 0.42, 0.028, "amber"); run(x - 0.2, 0.12, x + 0.2, 0.12, u, "coral"); } } txt("shortcuts keep the signal alive", 0, 0.56, 0.08, "ink", 0.85); };
  S["mobilenetv2"] = function () { ["coral", "amber", "sage"].forEach(function (k, i) { var y = -0.38 + i * 0.38, u = P(1 + i * 1.2, 2.6 + i * 1.2), m = P(6, 8); for (var j = 2; j >= 0; j--) box(-0.75 + j * 0.03, y - j * 0.03, 0.26, 0.26, k, 0.8, 0.12); line(-0.56, y, -0.3, y, "ink", 0.6, 0.01, u); box(-0.14, y, 0.18 * u, 0.18 * u, k, 1, 0.5); line(-0.02, y, 0.36, 0, k, 0.9, 0.012, m); }); var f = P(8, 9); dot(0.4, 0, 0.05 * P(6.5, 8), "ink"); box(0.74, 0, 0.3 * f, 0.5 * f, "ink", 1, 0.3); txt("one small filter each, then mix", 0, 0.68, 0.078, "ink", 0.85); };

  /* ---------- machine learning ---------- */
  S["clustering"] = function () { var u = P(2, 6); homes.forEach(function (h, i) { var r = C.rng(i + 3), x0 = r() * 1.8 - 0.9, y0 = r() * 1.2 - 0.6; dot(x0 + (h[0] - x0) * u, y0 + (-h[1] * 1.1 - y0) * u, 0.016, u > 0.6 ? HUE[h[2]] : "ink", 0.85); }); [[-0.62, 0.31], [0, -0.02], [0.63, -0.37]].forEach(function (g, i) { ring(g[0], g[1], 0.29, HUE[i], 0.9, 0.012, P(7 + i * 0.7, 8.4 + i * 0.7)); }); };
  var cloud = pts(21, 46, function (r) { var x = r() * 1.7 - 0.85; return [x, 0.5 * x + C.gauss(r) * 0.13]; }), best = fit(cloud);
  S["regression"] = function () { axes(); var u = P(1.5, 8), w = 1 - u, m = best.m + w * (-1.1 + Math.sin(t * 2) * 0.25), b = best.y + w * 0.25; cloud.forEach(function (q) { var y = b + m * (q[0] - best.x); line(q[0], -q[1], q[0], -C.clamp(y, -0.65, 0.65), "coral", 0.5, 0.006); dot(q[0], -q[1], 0.018, "ink", 0.85); }); line(-0.9, -C.clamp(b + m * (-0.9 - best.x), -0.65, 0.65), 0.9, -C.clamp(b + m * (0.9 - best.x), -0.65, 0.65), "amber", 1, 0.02); };
  S["k-means"] = function () { axes(); kmeans(t, 1.2, 12, 0.018); };
  S["transfer-learning"] = function () { var m = P(3, 6); for (var i = 0; i < 4; i++) { var y = -0.45 + i * 0.24; box(-0.6, y, 0.5, 0.16, "ink", 0.8, 0.15); box(-0.6 + 1.2 * m, y, 0.5, 0.16, "amber", m > 0 ? 0.9 : 0, 0.25); } box(-0.6, 0.51, 0.5, 0.16, "ink", 0.4); box(0.6, 0.51, 0.5, 0.16, "sage", P(6.6, 7.6), 0.3 + 0.3 * Math.sin(t * 4)); txt("already trained", -0.6, -0.66, 0.08, "ink"); txt("new task", 0.6, -0.66, 0.08, "ink", P(5, 6)); txt("new layer", 0.6, 0.51, 0.07, "ink", P(7, 8)); };

  /* ---------- backend and cloud ---------- */
  function chain(list, hold) { var n = list.length, at = (t % (hold * n)) / hold; list.forEach(function (s, i) { var x = (i - (n - 1) / 2) * (2 / n), on = Math.max(0, 1 - Math.abs(at - i - 0.3)); if (i) { line(x - 1.1 / n, 0, x - 0.9 / n, 0, "ink", 0.6); run(x - 1.5 / n, 0, x - 0.5 / n, 0, (at - i + 0.6) * 1.6); } node(s, x, 0, 1.75 / n, on, "amber"); }); }
  S["django"] = function () { chain(["request", "URL", "view", "template", "page"], 1.5); bend(0, 0.1, 0, 0.1, 0, "ink", 0); line(0, 0.1, 0, 0.34, "ink", 0.6); node("model", 0, 0.43, 0.32, beat(2, 5, 1.5), "sage"); txt("database", 0, 0.62, 0.07, "ink", 0.7); };
  S["docker"] = function () { path(curve(function (v) { return [-1 + 2 * v, 0.56 + Math.sin(v * 14 + t * 1.5) * 0.025]; }, 50), "ink", 0.7, 0.014); path([[-0.75, 0.3], [-0.62, 0.52], [0.62, 0.52], [0.75, 0.3], [-0.75, 0.3]], "ink", 0.9, 0.018); for (var i = 0; i < 9; i++) { var row = i < 4 ? 0 : i < 7 ? 1 : 2, n = [4, 3, 2][row], j = i - [0, 4, 7][row], u = P(0.8 + i * 1.1, 1.9 + i * 1.1); box((j - (n - 1) / 2) * 0.29, 0.19 - row * 0.21 - (1 - u) * 0.8, 0.26, 0.18, HUE[i % 3], u, 0.35); } };
  S["kubernetes"] = function () { var r = 0.52, a0 = t * 0.12; ring(0, 0, r, "ink", 0.6, 0.02); ring(0, 0, 0.13, "ink", 0.8, 0.02); for (var i = 0; i < 7; i++) { var a = a0 + i / 7 * TAU, x = Math.cos(a), y = Math.sin(a), bad = i === 2, down = bad ? P(4, 4.6) - P(7, 8) : 0; line(x * 0.13, y * 0.13, x * r, y * r, "ink", 0.5, 0.012); box(x * r, y * r, 0.19, 0.19, down > 0.2 ? "coral" : bad && t > 7 ? "sage" : "amber", 1 - down * 0.65, 0.4 - down * 0.35); } txt(t > 4.4 && t < 7 ? "one pod fails" : t > 7.4 && t < 12 ? "a new one takes over" : "", 0, 0.7, 0.085, "ink"); };
  S["prometheus"] = function () { for (var i = 0; i < 3; i++) { var y = -0.42 + i * 0.42; node("service " + (i + 1), -0.72, y, 0.4, beat(0, 1, 2.5) * 0.5, "ink"); line(-0.5, y, -0.16, 0, "ink", 0.35); run(-0.5, y, -0.16, 0, (t % 2.5) / 1.4, "coral"); } ring(0, 0, 0.14, "coral", 1, 0.02); txt("scrape", 0, 0.24, 0.07, "ink"); for (i = 0; i < 3; i++) (function (i) { path(curve(function (v) { return [0.3 + v * 0.68, -0.42 + i * 0.42 + Math.sin(v * 11 + i * 2 + Math.floor(t / 2.5) * 0.7) * 0.05 + Math.sin(v * 25 + i) * 0.03]; }, 40), HUE[i], 0.95, 0.013, C.clamp(t / 12, 0, 1)); })(i); };
  S["grafana"] = function () { box(-0.5, -0.36, 0.9, 0.6, "ink", 0.6); box(0.5, -0.36, 0.9, 0.6, "ink", 0.6); box(0, 0.36, 1.9, 0.62, "ink", 0.6); var g = 0.35 + 0.3 * Math.sin(t * 0.8) + 0.15; ink("ink", 0.3); c.lineWidth = 0.05; c.beginPath(); c.arc(-0.5, -0.24, 0.22, Math.PI, 0); c.stroke(); ink("sage", 1); c.beginPath(); c.arc(-0.5, -0.24, 0.22, Math.PI, Math.PI * (1 + g)); c.stroke(); for (var i = 0; i < 8; i++) { var h = 0.12 + 0.3 * Math.abs(Math.sin(t * 0.5 + i * 0.9)); box(0.15 + i * 0.1, -0.13 - h / 2, 0.06, h, "amber", 0.9, 0.5); } path(curve(function (v) { return [-0.88 + v * 1.76, 0.4 + Math.sin(v * 8 - t * 0.9) * 0.12 + Math.sin(v * 21 - t * 1.4) * 0.05]; }, 70), "coral", 1, 0.016); };
  S["ci-cd"] = function () { var f = function (v) { var a = v * TAU; return [Math.sin(a) * 0.75, Math.sin(a * 2) * 0.32]; }; path(curve(f, 90), "ink", 0.5, 0.03); var u = (t % 7.5) / 7.5; for (var i = 0; i < 14; i++) { var p = f((u - i * 0.008 + 1) % 1); dot(p[0], p[1], 0.04 - i * 0.0022, "amber", 1 - i / 14); } [["build", 0.1], ["test", 0.27], ["release", 0.42], ["deploy", 0.6], ["watch", 0.77], ["code", 0.92]].forEach(function (s) { var p = f(s[1]), on = Math.max(0, 1 - Math.abs(u - s[1]) * 12); txt(s[0], p[0] * 1.02, p[1] + (p[1] > 0 ? 0.12 : -0.12), 0.08 + on * 0.015, "ink", 0.6 + on * 0.4); }); };
  S["aws-ec2"] = function () { var load = function (v) { return 0.16 + 0.42 * Math.exp(-Math.pow((v - 0.55) * 4.5, 2)); }, u = C.clamp(t / 13, 0, 1), n = 1 + Math.round(load(u) * 8); path(curve(function (v) { return [-0.9 + 1.8 * v, 0.66 - load(v)]; }, 50), "coral", 1, 0.016, u); txt("load", -0.9, 0.36, 0.075, "ink", 0.8, "left"); for (var i = 0; i < 6; i++) { var x = -0.75 + i * 0.3, on = i < n; box(x, -0.36, 0.23, 0.46, on ? "sage" : "ink", on ? 1 : 0.2, on ? 0.2 : 0); for (var j = 0; j < 3; j++) { line(x - 0.07, -0.5 + j * 0.14, x + 0.02, -0.5 + j * 0.14, "ink", on ? 0.8 : 0.2); dot(x + 0.07, -0.5 + j * 0.14, 0.014, "amber", on ? 0.5 + 0.5 * Math.sin(t * 6 + i + j) : 0.15); } } };
  S["aws-s3"] = function () { path([[-0.42, -0.05], [-0.31, 0.6], [0.31, 0.6], [0.42, -0.05]], "ink", 0.9, 0.022); ink("ink", 0.9); c.lineWidth = 0.02; c.beginPath(); c.ellipse(0, -0.05, 0.42, 0.09, 0, 0, TAU); c.stroke(); ["csv", "png", "pkl", "json", "pdf", "log"].forEach(function (s, i) { var u = C.clamp((t - 0.6 - i * 2) / 1.8, 0, 1), y = -0.75 + u * u * (1.2 - Math.floor(i / 2) * 0.17), x = (i % 2 ? 0.13 : -0.13); box(x, y, 0.22, 0.14, HUE[i % 3], u > 0 ? 1 : 0, 0.35); txt(s, x, y, 0.065, "ink", u > 0 ? 1 : 0); }); };

  /* ---------- certifications ---------- */
  S["cert"] = function () { box(0, 0, 1.5, 1.1, "ink", 0.8); box(0, 0, 1.4, 1, "ink", 0.35); for (var i = 0; i < 3; i++) line(-0.5, -0.25 + i * 0.13, 0.5 - i * 0.2, -0.25 + i * 0.13, "ink", 0.7, 0.014, P(1 + i, 2.4 + i)); var u = P(5, 5.8); for (i = 0; i < 16; i++) { var a = i / 16 * TAU + t * 0.15; line(0.4 + Math.cos(a) * 0.17, 0.28 + Math.sin(a) * 0.17, 0.4 + Math.cos(a) * 0.22, 0.28 + Math.sin(a) * 0.22, "amber", u, 0.02); } ring(0.4, 0.28, 0.16 * u, "amber", 1, 0.02); path([[0.33, 0.28], [0.39, 0.34], [0.49, 0.21]], "sage", 1, 0.026, P(6.2, 7.2)); ring(0.4, 0.28, 0.16 + 0.5 * P(5.8, 7.4), "amber", 0.6 * (1 - P(5.8, 7.4)) * u); };

  /* ---------- playing them ---------- */
  H = { P: P, line: line, path: path, curve: curve, dot: dot, ring: ring, box: box, txt: txt, type: type, node: node, run: run, beat: beat, bend: bend, pts: pts, shape: shape, axes: axes, fit: fit, homes: homes, means: means, own: own, kmeans: kmeans, words: words, HUE: HUE, scenes: S, face: getComputedStyle(document.documentElement).getPropertyValue("--body") };
  H.draw = function (f, ctx, cx, cy, size, time, alpha) { var was = [c, t, A]; c = ctx; t = time; A = alpha; c.save(); c.translate(cx, cy); c.scale(size, size); c.lineCap = c.lineJoin = "round"; f(); c.restore(); c = was[0]; t = was[1]; A = was[2]; };
  var cv = document.createElement("canvas"), g, W, HH, now = null, clock = 0; cv.id = "mark"; cv.setAttribute("aria-hidden", "true");
  function size() { W = innerWidth; HH = innerHeight; g = C.fit(cv, W, HH); }
  window.Mark = {
    kit: H,
    mount: function (parent, before) { parent.insertBefore(cv, before); size(); addEventListener("resize", size); },
    has: function (name) { return !!S[name]; },
    play: function (name) { now = S[name] || null; clock = C.reduce ? 10.5 : 0; cv.hidden = !now; if (g) g.clearRect(0, 0, W, HH); }
  };
  C.loop(function (_, dt) {
    if (!now || !g || document.body.dataset.mode !== "page") return;
    clock = (clock + dt) % LOOP; var wide = W > 820;
    g.globalAlpha = 1; g.clearRect(0, 0, W, HH);
    H.draw(now, g, wide ? W * 0.67 : W / 2, HH * (wide ? 0.56 : 0.6), wide ? Math.min(W * 0.29, HH * 0.52) : W * 0.46, clock, C.reduce ? 1 : Math.min(C.smooth(clock / 0.8), C.smooth((LOOP - clock) / 0.9)));
  });
})();
