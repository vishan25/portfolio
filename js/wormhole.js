/* A wormhole in the style of the film Interstellar: a lensing sphere opens over the page,
   you fall through a tunnel of bent starlight, and the next page opens at the far end. */
(function () {
  "use strict";
  var C = window.Core, cv = document.createElement("canvas"), run = null, gl, effects = {};
  cv.id = "worm"; cv.setAttribute("aria-hidden", "true"); cv.hidden = true; document.body.appendChild(cv);

  var head = [
    "precision highp float; uniform vec2 R; uniform float t, u;",
    "float h(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }",
    "float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);",
    "  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),",
    "             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }",
    "float fbm(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }",
    "float stars(vec2 g, float wrap, float size, float keep){", // round stars on a grid that wraps around the tunnel
    "  vec2 i = floor(g), f = fract(g); i.x = mod(i.x, wrap); float k = h(vec3(i, 3.));",
    "  vec2 c = .25 + .5 * vec2(h(vec3(i, 7.)), h(vec3(i, 13.)));",
    "  return step(keep, k) * smoothstep(size, size * .25, length(f - c)) * (.35 + .65 * h(vec3(i, 21.))); }"
  ].join("\n"), frag = [
    "vec3 tunnel(vec2 p){",
    "  p -= .17 * vec2(sin(t * 1.1), .8 * cos(t * .9)) * exp(-length(p) * 2.4);", // the far end sways, so the tunnel curves
    "  float r = length(p) + 1e-4, L = log(r), fly = t * 1.5; vec2 d = p / r;",
    "  float A = atan(p.y, p.x) / 6.28318 + .5, D = L / 6.28318 - fly * .24;", // equal steps in angle and depth keep shapes undistorted
    "  vec3 q = vec3(d * 1.5, D * 9.5);",
    "  float fold = fbm(q * 1.3 + 4.), cloud = fbm(q + fold * 1.3), wisp = fbm(q * 2.6 + cloud * 2. + 9.);",
    "  float body = smoothstep(.5, .86, cloud * .72 + wisp * .42);",
    "  vec3 tint = mix(vec3(.98, .72, .62), vec3(.74, .86, 1.), smoothstep(.38, .62, n(vec3(d * 1.1 + 5., D * 5.))));",
    "  vec3 c = vec3(.004, .005, .011) + tint * body * (.5 + .9 * wisp);",
    "  c += vec3(1., .95, .88) * pow(body, 2.6) * 1.5;", // hearts of the clouds glow nearly white
    "  float arc = smoothstep(.74, .93, n(vec3(d * 2.3 + 17., D * 150.))) * smoothstep(.35, .7, n(vec3(d * 1.6, D * 14. + 3.)));",
    "  c += mix(vec3(1., .86, .76), vec3(.84, .92, 1.), n(vec3(d * 2., D * 8.))) * arc * .6 * smoothstep(.08, .5, r);", // light bent into arcs around you
    "  float far = smoothstep(.015, .2, r);",
    "  c += vec3(1., .97, .93) * far * (stars(vec2(A * 60., D * 60.), 60., .07, .55) * 1.5 + stars(vec2(A * 130., D * 130.), 130., .1, .5) + stars(vec2(A * 240., D * 240.), 240., .14, .55) * .6);",
    "  c += vec3(1., .94, .86) * (exp(-r * 16.) * 2.6 + exp(-r * 5.) * .28);", // light at the far end
    "  return c; }",
    "void main(){",
    "  vec2 p = (gl_FragCoord.xy - .5 * R) / R.y; float q = length(p);",
    "  float e = smoothstep(0., .3, u), S = 1.35 * pow(e, 1.7) + .0001, k = min(q / S, 1.);",
    "  float x = smoothstep(.7, 1., u), X = 1.35 * pow(x, 1.9);",
    "  vec2 v = p * 1.35 / S / mix(sqrt(max(1. - .93 * k * k, .02)), 1., e);", // glass-ball view of the other side
    "  vec3 c = tunnel(v); float a = smoothstep(S + .005, S - .005, q);",
    "  float ring = exp(-abs(q - S) * 55.) * (1. - e) * step(.001, u), halo = exp(-max(q - S, 0.) * 7.) * (1. - e) * smoothstep(0., .06, u);",
    "  c = c * a + vec3(1., .88, .68) * ring * 1.5; a = max(a, max(ring, halo * .75));", // light bends dark around it
    "  float o = x > 0. ? smoothstep(X - .004, X + .05 * (1. - x) + .004, q) : 1.;",
    "  float ring2 = exp(-abs(q - X) * 45.) * (1. - x) * step(.001, x);",
    "  c = c * o + vec3(1., .92, .78) * ring2; a = max(a * o, ring2);",
    "  c = 1. - exp(-c * 1.7);",
    "  gl_FragColor = vec4(min(c, vec3(a)), a); }"
  ].join("\n");

  function build(src) {
    var pr = gl.createProgram(), o = { pr: pr };
    [[gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }"], [gl.FRAGMENT_SHADER, head + "\n" + src]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
      gl.attachShader(pr, sh);
    });
    gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    ["R", "t", "u"].forEach(function (k) { o[k] = gl.getUniformLocation(pr, k); });
    return o;
  }
  function setup() {
    gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: C.film });
    if (!gl) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
  }
  var ok = !C.reduce && setup();
  function size() { var s = C.film ? 1 : 0.6; cv.width = Math.round(innerWidth * s); cv.height = Math.round(innerHeight * s); if (gl) gl.viewport(0, 0, cv.width, cv.height); }
  size(); addEventListener("resize", size);

  /* an effect: T seconds long; the page changes at `swap` (0 to 1), when it is fully hidden */
  function add(name, fx) { if (ok) fx.gl = build(fx.frag); effects[name] = fx; }
  function finish() { var r = run; run = null; if (!r) return; if (r.then) r.then(); if (r.fx.reset) r.fx.reset(); }
  function play(name, then) {
    var fx = effects[name]; finish();
    if (!ok || !fx.gl || gl.isContextLost()) { then(); return; }
    run = { t: 0, then: then, fx: fx };
  }
  C.loop(function (_, dt) {
    if (!run) return;
    var fx = run.fx, g = fx.gl; run.t += dt; var u = run.t / fx.T;
    if (u >= fx.swap && run.then) { var f = run.then; run.then = null; f(); }
    if (u >= 1) { finish(); cv.hidden = true; return; }
    if (fx.frame) fx.frame(u);
    cv.hidden = false; gl.useProgram(g.pr);
    gl.uniform2f(g.R, cv.width, cv.height); gl.uniform1f(g.t, run.t * (0.75 + 0.5 * Math.sin(u * Math.PI))); gl.uniform1f(g.u, u);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  add("wormhole", { T: 2.9, swap: 0.5, frag: frag });
  window.Wormhole = {
    add: add, play: play,
    go: function (then) { play("wormhole", then); },
    busy: function () { return !!run; }
  };
})();
