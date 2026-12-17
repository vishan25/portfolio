/* Shared helpers: seeded random, theme, one animation clock, point-chart shapes. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var film = q.has("film"); // the recorder steps time itself
  var reduce = !film && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()); }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }

  /* clock */
  var loops = [], now = 0, last = 0;
  function frame(dt) { now += dt; loops.forEach(function (f) { f(now, dt); }); }
  function start() {
    if (film) {
      window.__step = function (dt) {
        document.getAnimations().forEach(function (a) {
          var end = a.effect.getComputedTiming().endTime;
          if (!a.__held) { a.__held = true; a.pause(); a.currentTime = 0; }
          var t = a.currentTime + dt * 1000;
          if (t >= end) a.finish(); else a.currentTime = t;
        });
        frame(dt);
      };
      frame(0);
      return;
    }
    requestAnimationFrame(function tick(ms) {
      var dt = last ? Math.min((ms - last) / 1000, 0.05) : 0;
      last = ms;
      frame(reduce ? 0 : dt);
      requestAnimationFrame(tick);
    });
  }

  /* theme */
  var colors = {}, themeCbs = [];
  function readColors() {
    var s = getComputedStyle(document.documentElement);
    ["bg", "ink", "soft", "line", "amber", "coral", "sage"].forEach(function (k) {
      colors[k] = s.getPropertyValue("--" + k).trim();
    });
    colors.light = document.documentElement.dataset.theme === "light";
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("look", t); } catch (e) {}
    readColors();
    themeCbs.forEach(function (f) { f(); });
  }
  var saved = null;
  try { saved = film ? null : localStorage.getItem("look"); } catch (e) {}
  document.documentElement.dataset.theme = q.get("look") || saved || "dark";

  function fit(canvas, w, h) {
    var d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * d; canvas.height = h * d;
    var c = canvas.getContext("2d");
    c.setTransform(d, 0, 0, d, 0, 0);
    return c;
  }

  /* Each project is drawn as a chart made of points.
     Returns [x, y, kind]; x about -1.1..1.1, y about -0.8..0.8 (up).
     kind 0 = neutral, 1 = coral, 2 = amber */
  function C2(c, N) { return clamp(c, 0, N - 1); }
  function oval(x, y, cx, cy, a, b) { x = (x - cx) / a; y = (y - cy) / b; return x * x + y * y < 1; }
  function alpaca(x, y) {
    return oval(x, y, -0.08, -0.12, 0.5, 0.27) || (Math.abs(x - 0.33 - (y - 0.2) * 0.12) < 0.115 && y > -0.1 && y < 0.5) || oval(x, y, 0.38, 0.52, 0.16, 0.14) || oval(x, y, 0.53, 0.46, 0.14, 0.075) ||
      oval(x, y, 0.3, 0.68, 0.035, 0.1) || oval(x, y, 0.41, 0.69, 0.035, 0.1) || oval(x, y, -0.58, -0.02, 0.1, 0.08) ||
      (y < -0.2 && y > -0.75 && [-0.45, -0.3, 0.14, 0.29].some(function (l) { return Math.abs(x - l) < 0.052; }));
  }
  function shape(type, n, seed) {
    var r = rng(seed || 7), out = [], i, u, x, y, v;
    var ring = function (cx, cy, rad, k) { v = r() * 6.2832; out.push([cx + rad * Math.cos(v), cy + rad * Math.sin(v), k]); };
    for (i = 0; i < n; i++) {
      u = i / n; v = r();
      if (type === "route") { // places joined by a trip
        var pin = [[-0.95, -0.45], [-0.5, 0.3], [0.05, -0.1], [0.5, 0.5], [0.95, 0.05]];
        if (u < 0.3) { out.push([-1.1 + 2.2 * v, -0.75 + 1.5 * r(), 0]); if (Math.sin(out[i][0] * 5 + Math.sin(out[i][1] * 4)) + Math.cos(out[i][1] * 6) < 0.3) out[i] = [pin[i % 5][0] + gauss(r) * 0.12, pin[i % 5][1] + gauss(r) * 0.1, 0]; }
        else if (u < 0.62) { var k = Math.min(3, Math.floor(v * 4)), f = v * 4 - k; f = Math.round(f * 9) / 9 + gauss(r) * 0.008; out.push([pin[k][0] + (pin[k + 1][0] - pin[k][0]) * f, pin[k][1] + (pin[k + 1][1] - pin[k][1]) * f + Math.sin(f * 3.1416) * 0.12, 2]); }
        else if (u < 0.85) ring(pin[i % 5][0], pin[i % 5][1], 0.09 + gauss(r) * 0.004, 1);
        else ring(pin[i % 5][0], pin[i % 5][1], 0.045 * Math.sqrt(r()), 1);
      } else if (type === "clusters") { // three groups of homes, each with its own price line
        var g = [[-0.65, -0.3, 0.45], [0.02, 0.1, 0.95], [0.7, 0.3, 0.6]][i % 3];
        if (u < 0.09) out.push([-1.12 + 2.24 * v, -0.8, 0]);
        else if (u < 0.36) { x = (v - 0.5) * 0.62; out.push([g[0] + x, g[1] + x * g[2] + gauss(r) * 0.005, 1]); }
        else { x = gauss(r) * 0.13; out.push([g[0] + x, g[1] + x * g[2] + gauss(r) * 0.1, [0, 2, 0][i % 3]]); }
      } else if (type === "attention") { // which source word each translated word looks at
        var N = 9, at = [0, 1, 3, 2, 4, 6, 5, 7, 8], row = Math.floor(r() * N), c = u < 0.6 ? at[row] : u < 0.8 ? C2(at[row] + (v < 0.5 ? -1 : 1), N) : Math.floor(v * N);
        var strong = c === at[row], cell = strong ? 0.07 : 0.045;
        out.push([(c - 4) * 0.2 + (r() * 2 - 1) * cell, (4 - row) * 0.165 + (r() * 2 - 1) * cell * 0.82, strong ? 1 : Math.abs(c - at[row]) === 1 ? 2 : 0]);
      } else { // alpaca, with a detection box
        if (u < 0.07) { out.push([-1.12 + 2.24 * v, -0.8, 0]); continue; }
        if (u < 0.2) { v = Math.floor(r() * 4); y = Math.round(r() * 22) / 22 + gauss(r) * 0.005; out.push(v < 2 ? [v ? 0.82 : -0.78, -0.76 + 1.56 * y, 1] : [-0.78 + 1.6 * y, v < 3 ? -0.76 : 0.8, 1]); continue; }
        do { x = -0.7 + 1.45 * r(); y = -0.76 + 1.52 * r(); } while (!alpaca(x, y));
        out.push([x, y, y > 0.36 && r() < 0.8 ? 2 : 0]);
      }
    }
    return out;
  }

  window.Core = {
    q: q, film: film, reduce: reduce, rng: rng, gauss: gauss, clamp: clamp, smooth: smooth, colors: colors, fit: fit, shape: shape,
    loop: function (f) { loops.push(f); }, start: start, setTheme: setTheme, readColors: readColors,
    onTheme: function (f) { themeCbs.push(f); }
  };
})();
