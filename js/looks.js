/* Changing the look. Dark to light: a black hole pulls in everything on screen, then light comes out of it.
   Light to dark: a big bang throws everything back out, now in the dark. Played by js/wormhole.js. */
(function () {
  "use strict";
  var C = window.Core, worm = document.getElementById("worm"), bits = null, undo = [], far = 1;
  var WHOLE = "a, button, input, canvas, video, summary, .tag, #path li, .flow li, .facts li";

  /* ---------- everything on screen becomes a loose piece: letters, words, buttons, charts ---------- */
  function inView(r) { return r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; }
  function wrap(text, parent) { var e = document.createElement("w-d"); e.style.cssText = "display:inline-block;white-space:nowrap"; e.textContent = text; parent.appendChild(e); return e; }
  function split(node, out) { // letters in headings, words elsewhere; the original text is put back afterwards
    var box = document.createDocumentFragment(), added = [], letters = /^H[12]$/.test(node.parentNode.tagName);
    node.data.split(/(\s+)/).forEach(function (w) {
      if (!w) return; if (/^\s/.test(w)) { added.push(box.appendChild(document.createTextNode(w))); return; }
      var e = wrap(letters ? "" : w, box); added.push(e);
      if (letters) w.split("").forEach(function (ch) { out.push(wrap(ch, e)); }); else out.push(e);
    });
    undo.push(function () { if (added[0].parentNode) { added[0].parentNode.insertBefore(node, added[0]); added.forEach(function (e) { e.remove(); }); } });
    node.parentNode.replaceChild(box, node);
  }
  function collect(el, out) {
    if (el.matches(WHOLE)) { if (inView(el.getBoundingClientRect())) out.push(el); return; }
    [].slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) { if (n.data.trim() && inView(el.getBoundingClientRect())) split(n, out); }
      else if (n.nodeType === 1 && getComputedStyle(n).visibility !== "hidden") collect(n, out);
    });
  }
  function loosen() {
    var els = [], r = C.rng(9), page = document.getElementById("page"), home = document.body.dataset.mode === "home", cx = innerWidth / 2, cy = innerHeight / 2;
    [".top"].concat(home ? ["main"] : ["#bar", "#page"]).forEach(function (q) { collect(document.querySelector(q), els); });
    if (page.scrollHeight <= page.clientHeight + 1) { page.style.overflow = "visible"; undo.push(function () { page.style.overflow = ""; }); }
    var bar = document.querySelector(".top"); bar.style.background = "none"; undo.push(function () { bar.style.background = ""; });
    far = Math.hypot(cx, cy);
    bits = els.map(function (el) { return { el: el, r: el.getBoundingClientRect() }; }).filter(function (b) { return inView(b.r); }).map(function (b) {
      var x = b.r.left + b.r.width / 2 - cx, y = b.r.top + b.r.height / 2 - cy, st = b.el.style, was = [st.transform, st.transition, st.willChange, st.opacity];
      st.transition = "none"; st.willChange = "transform";
      undo.push(function () { st.transform = was[0]; st.transition = was[1]; st.willChange = was[2]; st.opacity = was[3]; });
      return { st: st, x: x, y: y, d: Math.hypot(x, y) + 0.01, a: Math.atan2(y, x), q: r(), spin: (r() - 0.5) * 2 };
    });
    ["web", "slinger", "mark"].forEach(function (id) { var el = document.getElementById(id); undo.push(function () { el.style.transform = ""; }); });
  }
  function settle() { if (!bits) return; bits = null; undo.reverse().forEach(function (f) { f(); }); undo = []; worm.style.zIndex = ""; }
  /* put a piece at distance d and angle a from the middle, stretched along the line to the middle */
  function put(b, d, a, size, stretch, turn, alpha) {
    b.st.transform = "translate(" + (Math.cos(a) * d - b.x).toFixed(1) + "px," + (Math.sin(a) * d - b.y).toFixed(1) + "px) rotate(" + a.toFixed(3) + "rad) scale(" + (size * stretch).toFixed(4) + "," + (size / Math.sqrt(stretch)).toFixed(4) + ") rotate(" + (turn - a).toFixed(3) + "rad)";
    b.st.opacity = alpha.toFixed(2);
  }
  function sheet(scale, deg) { ["web", "slinger", "mark"].forEach(function (id) { document.getElementById(id).style.transform = "rotate(" + deg.toFixed(1) + "deg) scale(" + Math.max(0.001, scale).toFixed(4) + ")"; }); }

  /* gravity: near things go first, everything speeds up, circles faster and stretches as it gets close */
  function fall(u) {
    if (!bits) loosen();
    bits.forEach(function (b) {
      var k = C.clamp((u - 0.07 - 0.15 * b.d / far - 0.06 * b.q) / 0.25, 0, 1), left = Math.pow(1 - k * k, 0.75), d = b.d * left, near = C.clamp(1 - d / (far * 0.62), 0, 1) * C.smooth(k * 3);
      put(b, d, b.a + 2.1 * (1 / (left + 0.32) - 0.757), Math.max(0.02, 1 - 0.93 * Math.pow(near, 1.6)), 1 + 2.2 * near * near, b.spin * k * k * 1.5, C.clamp((1 - k) * 12, 0, 1));
    });
    var w = Math.pow(C.smooth((u - 0.1) / 0.38), 2); sheet(1 - w, -200 * w);
  }
  /* the blast throws every piece out from the middle; it tumbles, overshoots and lands in its place */
  function thrown(b, v) {
    var k = C.clamp((v - 0.01 - 0.1 * b.q) / 0.62, 0, 1), e = 1 - k, p = 1 - e * e * e * (1 - 4.2 * k), z = 1 - Math.pow(e, 4);
    put(b, b.d * p, b.a + b.spin * 0.25 * e * e, 0.04 + 0.96 * z + 0.5 * z * e * 1.6, 1 + 1.6 * Math.pow(e, 3), b.spin * 5 * e * e, C.clamp(v * 30, 0, 1));
  }

  /* light rays are bent step by step around the hole, so the glowing disk wraps over and under it */
  window.Wormhole.add("blackhole", { T: 3.8, swap: 0.61, reset: settle,
    frame: function (u) { if (u < 0.61) fall(u); },
    frag: [
      "vec4 disk(vec3 o, vec3 v){",
      "  float r = length(o.xz), w = t * 7. * pow(r, -1.5), s = sin(w), k = cos(w); vec2 d = mat2(k, s, -s, k) * o.xz / r;",
      "  float f = n(vec3(d * 2.2, r * 5.)) * .6 + n(vec3(d * 5., r * 13.)) * .4;",
      "  float side = 1. + .6 * dot(vec2(-o.z, o.x) / r, v.xz);", // the side turning towards you is brighter
      "  float I = pow(2.7 / r, 1.9) * (.35 + 1.5 * f) * side * side * 1.7;",
      "  float a = smoothstep(2.3, 2.9, r) * smoothstep(8., 4.5, r) * (.45 + .55 * f);",
      "  return vec4(mix(vec3(1., .42, .2), vec3(1., .86, .68), clamp(I * .7, 0., 1.)) * I * a, a); }",
      "void main(){",
      "  vec2 p = (gl_FragCoord.xy - .5 * R) / R.y; float q = length(p), ro = -.3 + t * .05; vec2 s = mat2(cos(ro), sin(ro), -sin(ro), cos(ro)) * p * max(1., .85 * R.y / R.x);",
      "  float L = mix(log(190.), log(14.), smoothstep(0., .34, u)); L = mix(L, log(2.1), pow(smoothstep(.47, .62, u), 1.6)); float D = exp(L);",
      "  vec3 o = D * vec3(0., .15, -.989), fw = -o / D, up = vec3(0., .989, .15), v = normalize(fw * 1.7 + vec3(1., 0., 0.) * s.x + up * s.y);",
      "  float b = dot(o, v), g = b * b - dot(o, o) + 441., hole = 0., A = 0.; vec3 c = vec3(0.);",
      "  if (D < 21. || g > 0.) {",
      "    if (D >= 21.) o += v * (-b - sqrt(g));",
      "    vec3 m = cross(o, v); float h2 = dot(m, m);",
      "    for (int i = 0; i < 100; i++) {",
      "      float r = length(o); if (r < 1.) { hole = 1.; break; } if (r > 21.5 && dot(o, v) > 0.) break;",
      "      float ds = clamp(r * .1, .04, 1.4); v -= 1.5 * h2 * o / pow(r, 5.) * ds; vec3 e = o + v * ds;",
      "      if (e.y * o.y < 0.) { vec3 x = mix(o, e, o.y / (o.y - e.y)); float xr = length(x.xz); if (xr > 2.3 && xr < 8.) { vec4 k = disk(x, normalize(v)); c += k.rgb * (1. - A); A += k.a * (1. - A); } }",
      "      o = e;",
      "    }",
      "  }",
      "  v = normalize(v); vec2 sky = vec2(atan(v.x, v.z), asin(clamp(v.y, -1., 1.)));",
      "  float st = stars(sky * 34., 1e4, .06, .55) * 1.6 + stars(sky * 80., 1e4, .09, .5) * .8, fog = smoothstep(.45, .85, fbm(v * 3.2 + 2.));",
      "  c += (vec3(1., .96, .9) * st + vec3(.5, .34, .36) * fog * .35) * (1. - A) * (1. - hole) * smoothstep(.04, .34, u);",
      "  float a = max(max(hole, A), smoothstep(.44, .54, u));",
      "  float x = smoothstep(.64, 1., u), X = 1.4 * pow(x, 2.2), born = smoothstep(.6, .7, u);",
      "  c = mix(c, vec3(0.), smoothstep(.56, .61, u));",
      "  vec2 dir = p / (q + 1e-4); float ray = .6 + .8 * n(vec3(dir * 5., t * 1.5));", // light pours out of the far side
      "  c += vec3(1., .97, .91) * born * (exp(-max(q - X, 0.) * mix(34., 1.2, sqrt(x))) * 2.4 + ray * exp(-max(q - X, 0.) * mix(14., 1., x)) * x * 1.6);",
      "  c = 1. - exp(-c * 1.5); a = max(a, max(c.r, c.b));",
      "  float out_ = x > 0. ? smoothstep(X - .16 * x - .002, X + .03, q) : 1.;",
      "  gl_FragColor = vec4(min(c, vec3(a)), a) * out_; }"
    ].join("\n") });

  window.Wormhole.add("bigbang", { T: 3.6, swap: 0.165, reset: settle,
    frame: function (u) {
      if (!bits) loosen();
      if (u < 0.165) { var g = C.smooth(u / 0.15); bits.forEach(function (b) { put(b, b.d * (1 - 0.16 * g), b.a, 1 - 0.1 * g, 1, b.spin * 0.07 * g * Math.sin(u * 320 + b.q * 9), 1); }); sheet(1, 0); return; }
      worm.style.zIndex = 0; // the pieces fly in front of the clouds
      var v = (u - 0.165) / 0.835; bits.forEach(function (b) { thrown(b, v); }); var e = 1 - C.clamp(v / 0.6, 0, 1); sheet(1 - e * e * e, 0);
    },
    frag: [
      "void main(){",
      "  vec2 p = (gl_FragCoord.xy - .5 * R) / R.y; float q = length(p), g = smoothstep(0., .15, u), b = max(0., (u - .15) / .85), on = step(.15, u);",
      "  vec2 dir = p / (q + 1e-4);",
      // before: everything dims and its light is drawn into one point
      "  float pull = smoothstep(.55, .95, n(vec3(dir * 9., log(q + .01) * 1.5 + t * 6.))) * exp(-q * 3.) * g;",
      "  vec3 c = vec3(1., .95, .85) * ((exp(-q * mix(160., 45., g)) * 3. + exp(-q * 9.) * .5) * g + pull * .5) * (1. - on); float a = g * (.35 + .5 * smoothstep(0., .8, q)) * (1. - on);",
      "  c = 1. - exp(-c * 1.5); a = max(a, c.r);",
      // after: clouds grow with the blast front, white hot first, then cooling
      "  if (u >= .15) {",
      "    float F = 1.8 * (1. - exp(-b * 5.)) + .001; vec2 s = p / F; float rr = length(s);",
      "    vec3 k = vec3(s * 2.4, b * 1.5 + 3.); float w = fbm(k), w2 = fbm(k * 1.8 + vec3(w * 2.4, w * 1.6, 5.)), f = fbm(vec3(s * 6., b * 2.) + w2 * 2.2);",
      "    float lit = fbm(k * 1.8 + vec3(w * 2.4, w * 1.6, 5.) - vec3(dir * .16, 0.)) - w2;", // which side of a cloud faces the blast
      "    float body = smoothstep(.28, .72, w2 * .62 + f * .42), edge = smoothstep(1.08, .8, rr + (w - .5) * .9 + (f - .5) * .35);",
      "    float heat = (1.5 - rr * .75) * exp(-b * 3.4) + (body - .5) * .55 * exp(-b * 1.6) + exp(-q * 5.) * exp(-b * 5.);",
      "    vec3 col = mix(vec3(.035, .03, .055), vec3(.36, .13, .2), smoothstep(.02, .22, heat));",
      "    col = mix(col, vec3(.98, .36, .2), smoothstep(.16, .42, heat)); col = mix(col, vec3(1., .72, .36), smoothstep(.36, .66, heat)); col = mix(col, vec3(1., .96, .88) * 1.25, smoothstep(.6, 1., heat));",
      "    col *= clamp(.4 + .95 * body - lit * 2.2, .12, 1.8);",
      "    col += mix(vec3(.95, .62, .52), vec3(.55, .68, .95), smoothstep(.4, .6, w)) * pow(body, 2.) * .2 * smoothstep(.12, .5, b);", // pale nebula left behind
      "    float spark = stars(s * 26. + 50., 1e4, .07, .6) + stars(s * 60. + 90., 1e4, .1, .6) * .7; col += vec3(1., .93, .82) * spark * (1. - body * .6) * smoothstep(.04, .2, b) * 1.3;",
      "    float front = exp(-abs(q - F * 1.02) * 16.) * exp(-b * 6.), flash = 1. - smoothstep(.025, .13, b);",
      "    col += vec3(1., .9, .75) * front * 1.4 + vec3(1., .98, .94) * flash * 2.5;",
      "    c = 1. - exp(-col * 1.45); a = max(max(edge, smoothstep(.15, .16, u)), max(front, flash));",
      "    float z = smoothstep(.42, 1., u) * 1.3; a *= smoothstep(z - .3, z, body * .7 + w * .3 + .001);", // the clouds thin out over the dark page
      "    c *= a;",
      "  }",
      "  gl_FragColor = vec4(min(c, vec3(a)), a); }"
    ].join("\n") });

  document.getElementById("look").onclick = function () {
    if (window.Wormhole.busy()) return;
    var to = C.colors.light ? "dark" : "light";
    if (document.body.dataset.mode === "net") { C.setTheme(to); return; } // already on the way somewhere
    window.Wormhole.play(to === "light" ? "blackhole" : "bigbang", function () { if (to === "light") settle(); C.setTheme(to); if (window.Web) window.Web.respin(); });
  };
})();
