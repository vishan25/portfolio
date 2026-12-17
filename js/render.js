/* Builds the normal page from content.js. */
(function () {
  "use strict";
  var P = window.PORTFOLIO, C = window.Core;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var map = function (a, f) { return a.map(f).join(""); };

  document.title = P.name + ", " + P.title;
  document.body.insertAdjacentHTML("beforeend",
    '<header class="top"><a class="brand" href="#hero">' + esc(P.name) + "</a>" +
    '<nav id="nav" aria-label="Sections"><a href="#about">About</a><a href="#skills">Skills</a><a href="#projects">Projects</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>' +
    '<button class="look" type="button" id="look"></button><button id="menu" type="button" aria-label="Menu" aria-controls="nav" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h16"/></svg></button></header>' +
    "<main>" +
    '<section id="hero" class="sec" data-form="galaxy"><div class="col"><h1>' + esc(P.name).replace(" ", "<br>") + '</h1><p class="role">' + esc(P.title) + '</p><p class="lead">' + esc(P.lead) + '</p><p class="acts"><a class="btn" href="#projects">See projects</a><a class="btn quiet" href="#contact">Get in touch</a></p></div></section>' +
    '<section id="about" class="sec" data-form="disc"><div class="col"><h2 data-rise>About</h2>' + map(P.about, function (t, i) { return '<p data-rise class="' + (i ? "" : "big") + '">' + esc(t) + "</p>"; }) + '<ul class="facts" data-rise>' + map(P.facts, function (t) { return "<li>" + esc(t) + "</li>"; }) + "</ul></div></section>" +
    '<section id="skills" class="sec" data-form="net"><div class="col"><h2 data-rise>What I work with</h2><dl class="skills">' + map(P.skills, function (g) { return "<div data-rise><dt>" + esc(g.group) + "</dt><dd>" + esc(g.items.join(", ")) + "</dd></div>"; }) + "</dl></div></section>" +
    '<section id="projects"><div class="sec intro" data-form="map"><div class="col"><h2 data-rise>Projects</h2><p class="big" data-rise>' + esc(P.projectsIntro) + '</p></div></div>' +
    map(P.projects, function (p, i) {
      return '<article class="sec proj" data-form="p' + i + '" data-project="' + i + '"><div class="col"><h3 data-rise>' + esc(p.title) + '</h3><p data-rise>' + esc(p.summary) + '</p>' + (p.result ? '<p class="result" data-rise><b>' + esc(p.result) + "</b> <span>" + esc(p.resultLabel) + "</span></p>" : "") + '<p class="uses" data-rise>' + esc(p.uses.join(", ")) + '</p><p data-rise><button class="btn quiet" type="button" data-open="' + i + '">Read the story</button></p></div>' +
        '<canvas class="art" data-art="' + i + '" aria-hidden="true"></canvas></article>';
    }) + "</section>" +
    '<section id="experience" class="sec" data-form="curve"><div class="col"><h2 data-rise>Experience and education</h2><div class="jobs">' +
    map(P.journey.slice().reverse(), function (j, i) { return "<details data-rise" + (i ? "" : " open") + '><summary><span class="when">' + esc(j.when) + "</span><span><b>" + esc(j.role) + "</b><br>" + esc(j.org) + "</span></summary><p>" + esc(j.detail) + "</p></details>"; }) +
    "</div></div></section>" +
    '<section id="contact" class="sec" data-form="star"><div class="col"><h2 data-rise>' + esc(P.contactTitle) + '</h2><p data-rise><a class="mail" href="mailto:' + esc(P.email) + '">' + esc(P.email) + '</a></p><p class="links" data-rise>' + map(P.links, function (l) { return '<a href="' + esc(l.url) + '">' + esc(l.label) + "</a>"; }) + "</p></div></section></main>" +
    '<dialog id="story" aria-labelledby="story-title"></dialog>');

  /* theme */
  var look = document.getElementById("look");
  /* a sun in dark mode, a moon in light mode: outlines only */
  var ICON = { light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.8 8.8 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7z"/></svg>' };
  function label() { var to = C.colors.light ? "dark" : "light"; look.innerHTML = ICON[to]; look.title = "Switch to " + to + " mode"; look.setAttribute("aria-label", look.title); }
  look.onclick = function () { C.setTheme(C.colors.light ? "dark" : "light"); };
  C.onTheme(label); C.readColors(); label();

  /* the menu on small screens */
  var nav = document.getElementById("nav"), menu = document.getElementById("menu");
  function fold(open) { nav.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); }
  menu.onclick = function () { fold(!nav.classList.contains("open")); };
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) fold(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { e.stopImmediatePropagation(); fold(false); menu.focus(); } }, true);

  /* project story */
  var dlg = document.getElementById("story");
  function open(i) {
    var p = P.projects[i];
    dlg.innerHTML = '<form method="dialog"><button class="btn quiet close">Close</button></form><h2 id="story-title">' + esc(p.title) + '</h2>' + (p.result ? '<p class="result"><b>' + esc(p.result) + "</b> <span>" + esc(p.resultLabel) + "</span></p>" : "") + '<ol class="flow">' + map(p.flow, function (f) { return "<li>" + esc(f) + "</li>"; }) + "</ol><h3>The goal</h3><p>" + esc(p.problem) + "</p><h3>What I did</h3><p>" + esc(p.approach) + "</p>" + (p.outcome ? "<h3>The result</h3><p>" + esc(p.outcome) + "</p>" : "") + '<h3>Built with</h3><p>' + esc(p.uses.join(", ")) + "</p>";
    dlg.showModal();
  }
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-open]"); if (b) open(+b.dataset.open); });
  window.openProject = open;

  /* reveals; content is only hidden once this script is running */
  var rise = [].slice.call(document.querySelectorAll("[data-rise]"));
  if (!C.reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("rises");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e, i) { if (e.isIntersecting) { e.target.style.transitionDelay = Math.min(i, 5) * 70 + "ms"; e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    rise.forEach(function (n) { io.observe(n); });
  }

  /* project art: scattered points settle into the project's chart */
  var arts = [].slice.call(document.querySelectorAll(".art")).map(function (cv) {
    var p = P.projects[+cv.dataset.art], n = 1500, r = C.rng(3 + +cv.dataset.art);
    return { cv: cv, pts: C.shape(p.art, n, 11), from: Array.from({ length: n }, function () { return [C.gauss(r) * 1.1, C.gauss(r) * 0.8, r()]; }), t: 0, on: false, drawn: "" };
  });
  if (arts.length) {
    var sizeArt = function () { arts.forEach(function (a) { a.w = a.cv.clientWidth; a.h = a.cv.clientHeight; a.c = C.fit(a.cv, a.w, a.h); a.drawn = ""; }); };
    sizeArt(); addEventListener("resize", sizeArt); C.onTheme(function () { arts.forEach(function (a) { a.drawn = ""; }); });
    C.loop(function (_, dt) {
      arts.forEach(function (a) {
        if (!a.w) return;
        var b = a.cv.getBoundingClientRect();
        if (b.bottom < 0 || b.top > innerHeight) return;
        if (b.top < innerHeight * 0.75) a.on = true;
        if (a.on) a.t = C.reduce ? 3 : a.t + dt;
        if (a.drawn === "done") return;
        a.drawn = a.t > 2.6 ? "done" : "";
        var c = a.c, s = Math.min(a.w / 2.5, a.h / 1.95), col = [C.colors.ink, C.colors.coral, C.colors.amber];
        c.clearRect(0, 0, a.w, a.h);
        a.pts.forEach(function (p, i) {
          var f = a.from[i], u = C.smooth((a.t - f[2] * 0.9) / 1.5);
          c.globalAlpha = (0.25 + 0.6 * u) * (p[2] ? 1 : 0.75); c.fillStyle = col[p[2]];
          var z = 1.3 + f[2] * 1.3;
          c.fillRect(a.w / 2 + (f[0] + (p[0] - f[0]) * u) * s, a.h / 2 - (f[1] + (p[1] - f[1]) * u) * s, z, z);
        });
      });
    });
  }
})();
