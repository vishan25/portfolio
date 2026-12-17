/* The web behind every page, and the little red slinger who clears it around the cursor.
   An original character, not a copyrighted one. */
(function () {
  "use strict";
  var C = window.Core, K = C.colors, TAU = Math.PI * 2, W, H, g, f, segs = [], born = 0, now = 0, seed = 3;
  var back = document.createElement("canvas"), front = document.createElement("canvas");
  back.id = "web"; front.id = "slinger"; [back, front].forEach(function (c) { c.setAttribute("aria-hidden", "true"); });
  document.body.prepend(back); document.body.appendChild(front);
  var mouse = null, me = { x: -80, y: 60, vx: 0, vy: 0 }, strength = 1, shown = 1;

  function spin() {
    var r = C.rng(seed), n = 24, m = 17, cx = W * (0.3 + r() * 0.45), cy = H * (0.35 + r() * 0.35), far = Math.hypot(W, H) * 0.78, pts = [], i, j;
    segs = []; born = now;
    for (i = 0; i < n; i++) { var a = (i + (r() - 0.5) * 0.5) / n * TAU, row = [[cx, cy]]; for (j = 1; j <= m; j++) { var d = far * Math.pow(j / m, 1.3) * (0.97 + r() * 0.06); row.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); } pts.push(row); }
    for (i = 0; i < n; i++) for (j = 1; j <= m; j++) {
      var p = pts[i][j], o = pts[i][j - 1], q = pts[(i + 1) % n][j], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      [{ a: o, b: p }, { a: p, b: q, c: [mx + (cx - mx) * 0.13, my + (cy - my) * 0.13] }].forEach(function (s) {
        s.x = (s.a[0] + s.b[0]) / 2; s.y = (s.a[1] + s.b[1]) / 2; s.j = j / m; s.cut = 0;
        if (s.x > -150 && s.x < W + 150 && s.y > -150 && s.y < H + 150) segs.push(s);
      });
    }
  }
  var webW = 0, webH = 0, scale = 1;
  function size() {
    W = innerWidth; H = innerHeight; g = C.fit(back, W, H); f = C.fit(front, W, H);
    scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--z")) || 1;
    if (W !== webW || Math.abs(H - webH) > 140) { webW = W; webH = H; spin(); } // a phone's address bar sliding away does not spin a new web
  }
  size(); addEventListener("resize", size);
  function track(e) { mouse = { x: e.clientX, y: e.clientY }; }
  addEventListener("pointermove", track); addEventListener("pointerdown", track);
  /* on a touch screen he comes to the finger, then goes back to his corner so he does not cover the text */
  var rest = 0;
  ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerType !== "touch") return; clearTimeout(rest); rest = setTimeout(function () { mouse = null; }, 1200); }); });
  addEventListener("pointerdown", function () { clearTimeout(rest); });

  function slinger(t, dt) {
    var size = W < 821 || H < 481 ? 0.9 : 1.4 * scale; // he hangs from the cursor and stays there
    var tx = mouse ? mouse.x + 5 : W - 22 * size, ty = mouse ? mouse.y + 30 * size : W < 821 ? H * 0.86 + Math.sin(t * 0.7) * H * 0.05 : H * 0.62 + Math.sin(t * 0.7) * H * 0.2;
    if (C.reduce) { me.x = tx; me.y = ty; } else {
      me.vx += ((tx - me.x) * 190 - me.vx * 21) * dt; me.vy += ((ty - me.y) * 190 - me.vy * 21) * dt; me.x += me.vx * dt; me.y += me.vy * dt;
    }
    var c = f, lean = C.clamp(me.vx / 900, -0.8, 0.8) + (C.reduce ? 0 : Math.sin(t * 2) * 0.06), wave = C.reduce ? 0 : Math.sin(t * 9) * 0.5, red = K.light ? "#c3161f" : "#e5272e", deep = "#8f0f17";
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    c.globalAlpha = 0.4; c.strokeStyle = K.ink; c.lineWidth = 1.2; c.beginPath(); c.moveTo(me.x - me.vx * 0.12, -5); c.quadraticCurveTo(me.x - me.vx * 0.05, me.y * 0.5, me.x + Math.sin(lean) * 24 * size, me.y - 25 * size); c.stroke();
    c.globalAlpha = 1; c.translate(me.x, me.y); c.rotate(lean); c.scale(size, size);
    c.strokeStyle = deep; c.lineWidth = 4.6; c.beginPath(); c.moveTo(-2, 13); c.lineTo(-8, 18); c.lineTo(-5, 25); c.stroke(); // far leg
    c.strokeStyle = red; c.beginPath();
    c.moveTo(3, 2); c.lineTo(8, -9); c.lineTo(1, -25); // hand on the thread
    c.moveTo(-3, 3); c.lineTo(-11, 2 + wave * 5); c.lineTo(-18, -4 + wave * 12); // hand sweeping the web
    c.moveTo(2, 13); c.lineTo(9, 16); c.lineTo(12, 23); c.stroke();
    c.fillStyle = red; c.beginPath(); c.ellipse(0, 7, 6, 9, 0, 0, TAU); c.fill();
    c.strokeStyle = "#f4ede2"; c.lineWidth = 2; c.beginPath(); c.moveTo(-5.4, 10); c.lineTo(5.4, 10); c.stroke(); // belt
    c.beginPath(); c.arc(0, -10, 10.5, 0, TAU); c.fill();
    [-4.4, 4.4].forEach(function (x) { c.fillStyle = "#1a0b0d"; c.beginPath(); c.arc(x, -10.5, 4.6, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + lean * 1.5, -10.5, 3.1, 0, TAU); c.fill(); });
    c.restore();
  }

  C.loop(function (t, dt) {
    now = t; shown += (strength - shown) * (C.reduce ? 1 : Math.min(1, dt * 4));
    g.globalAlpha = 1; g.clearRect(0, 0, W, H); f.clearRect(0, 0, W, H); g.strokeStyle = K.ink; g.lineWidth = 1;
    var age = C.reduce ? 9 : t - born, step = C.reduce ? 1 : dt;
    segs.forEach(function (s) {
      var d = Math.hypot(s.x - me.x, s.y - me.y), e = mouse ? Math.hypot(s.x - mouse.x, s.y - mouse.y) : 1e9;
      s.cut = Math.min(d, e) < 135 ? Math.min(1, s.cut + step * 7) : Math.max(0, s.cut - step * 0.14); // grows back slowly
      var a = C.smooth(age * 1.5 - s.j * 1.2) * (1 - s.cut) * (K.light ? 0.19 : 0.15) * shown;
      if (a < 0.008) return;
      g.globalAlpha = a; g.beginPath(); g.moveTo(s.a[0], s.a[1]);
      if (s.c) g.quadraticCurveTo(s.c[0], s.c[1] + s.cut * 14, s.b[0], s.b[1]); else g.lineTo(s.b[0], s.b[1]);
      g.stroke();
    });
    slinger(t, dt);
  });
  window.Web = { respin: function () { seed++; spin(); }, strength: function (v) { strength = v; } };
})();
