/* A small left-to-right neural network leads to every page.
   You > About (Education, About me, Skills) and Profession (Projects, Companies, Roles). */
(function () {
  "use strict";
  var P = window.PORTFOLIO, C = window.Core, K = C.colors, S = C.smooth, TAU = Math.PI * 2, doc = document;
  var $ = function (s) { return doc.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };

  /* ---------- the network's nodes, built from content.js ---------- */
  var all = [], byId = {};
  function add(parent, label, color, o) {
    var n = Object.assign({ label: label, color: color, parent: parent, kids: [], depth: parent ? parent.depth + 1 : 0, text: "", sum: "" }, o);
    n.id = parent ? (parent.parent ? parent.id + "." : "") + slug(label) : "me";
    if (byId[n.id]) n.id += "-" + (parent.kids.length + 1);
    if (parent) parent.kids.push(n);
    all.push(n); byId[n.id] = n; return n;
  }
  var go = function (n, label) { return '<button type="button" class="go" data-node="' + n.id + '">' + esc(label || n.label) + "</button>"; };
  var paras = function (a) { return a.map(function (t, i) { return '<p class="' + (i ? "" : "big") + '">' + esc(t) + "</p>"; }).join(""); };
  var root = add(null, P.name, "ink"), about = add(root, "About", "amber"), prof = add(root, "Profession", "coral");
  var edu = add(about, "Education", "amber"), me = add(about, "About me", "amber"), skills = add(about, "Skills", "amber");
  var projects = add(prof, "Projects", "coral"), firms = add(prof, "Companies", "sage"), roles = add(prof, "Roles", "sage");
  add(me, "My story", "amber", { text: P.about.join(" "), sum: P.about[0], html: function () { return paras(P.about); } });
  add(me, "Quick facts", "amber", { text: P.facts.join(" "), sum: P.facts.join(". ") + ".", html: function () { return '<ul class="big">' + P.facts.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; } });
  var contact = add(me, "Contact", "amber", { text: "email hire " + P.email + P.links.map(function (l) { return " " + l.label; }).join(""), sum: P.email, html: function () { return '<p><a class="mail" href="mailto:' + esc(P.email) + '">' + esc(P.email) + '</a></p><p class="links">' + P.links.map(function (l) { return '<a href="' + esc(l.url) + '">' + esc(l.label) + "</a>"; }).join("") + "</p>"; } });
  var skillNode = {}, projNode = [];
  P.skills.forEach(function (gr) {
    var gn = add(skills, gr.group, "amber", { sum: gr.items.join(", ") });
    gr.items.forEach(function (s) {
      var used = P.projects.map(function (p, i) { return p.uses.indexOf(s) >= 0 ? i : -1; }).filter(function (i) { return i >= 0; });
      skillNode[s] = add(gn, s, "amber", { mark: slug(s), sum: used.length ? "Used in " + used.map(function (i) { return P.projects[i].short; }).join(", ") : "In my toolkit", html: function () {
        return used.length ? '<p class="big">Where I used ' + esc(s) + '</p><div class="grid">' + used.map(function (i) { return tile(projNode[i]); }).join("") + "</div>" : '<p class="big">' + esc(s) + " is in my toolkit, but not in a project listed here yet.</p>";
      } });
    });
  });
  if ((P.certifications || []).length) {
    var certs = add(about, "Certifications", "amber");
    P.certifications.forEach(function (x) { add(certs, x.name, "amber", { mark: window.Mark.has(x.mark) ? x.mark : "cert", sum: [x.issuer, x.when].filter(Boolean).join(", "), html: function () { return '<p class="big">' + esc([x.issuer, x.when].filter(Boolean).join(", ")) + "</p>" + (x.detail ? "<p>" + esc(x.detail) + "</p>" : "") + (x.url ? '<p class="links"><a href="' + esc(x.url) + '">See the certificate</a></p>' : ""); } }); });
  }
  P.projects.forEach(function (p, i) {
    projNode[i] = add(projects, p.short, "coral", { art: p.art, mark: p.art, sum: p.summary, text: [p.title, p.summary, p.problem, p.approach, p.outcome || "", p.uses.join(" ")].join(" "), html: function () {
      return '<div class="split"><div><p class="big">' + esc(p.summary) + '</p>' + (p.result ? '<p class="result"><b>' + esc(p.result) + "</b> <span>" + esc(p.resultLabel) + "</span></p>" : "") + "<h3>The goal</h3><p>" + esc(p.problem) + "</p><h3>What I did</h3><p>" + esc(p.approach) + "</p>" + (p.outcome ? "<h3>The result</h3><p>" + esc(p.outcome) + "</p>" : "") + '<p class="uses">' + esc(p.when) + '</p></div><div>' + (p.video ? '<video class="chart" controls playsinline preload="none" poster="' + esc(p.video) + '.jpg" src="' + esc(p.video) + '.mp4" aria-label="How ' + esc(p.title) + ' works, one minute"></video>' : '<canvas class="chart" data-chart="' + p.art + '" aria-hidden="true"></canvas>') + '<ol class="flow">' + p.flow.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ol><p>Built with " + p.uses.map(function (u) { return skillNode[u] ? go(skillNode[u]) : esc(u); }).join("") + "</p></div></div>";
    } });
  });
  P.journey.forEach(function (j) {
    var head = '<p class="big">' + esc(j.role) + ", " + esc(j.when) + "</p><p>" + esc(j.detail) + "</p>";
    if (j.kind === "education") { add(edu, j.short, "amber", { sum: j.role + ", " + j.org, text: j.detail, html: function () { return head + "<p>" + esc(j.org) + "</p>"; } }); return; }
    var r, f = add(firms, j.org, "sage", { sum: j.role + ", " + j.when, text: j.company || "", html: function () { return '<p class="big">' + esc(j.company || "") + "</p><p>My role: " + go(r, j.role) + "</p>"; } });
    r = add(roles, j.role, "sage", { sum: j.org + ", " + j.when, text: j.detail, html: function () { return head + "<p>Company: " + go(f, j.org) + "</p>"; } });
  });
  function trail(n) { var t = []; for (; n; n = n.parent) t.unshift(n); return t; }
  function sum(n) { return n.sum || n.kids.map(function (k) { return k.label; }).join(", "); }
  function tile(n) { return '<button type="button" class="tile" data-node="' + n.id + '" style="--c:var(--' + n.color + ')">' + (n.art ? '<canvas class="chart" data-chart="' + n.art + '" aria-hidden="true"></canvas>' : "") + "<b>" + esc(n.label) + "</b><span>" + esc(sum(n)) + "</span></button>"; }

  /* ---------- page parts ---------- */
  var top = $(".top"), look = $("#look"), main = $("main");
  look.insertAdjacentHTML("beforebegin", '<form class="search" role="search"><input id="find" type="search" placeholder="Search" aria-label="Search this portfolio" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hits"><ul id="hits" role="listbox" aria-label="Matches" hidden></ul></form>');
  top.insertAdjacentHTML("afterend", '<div id="view"><div id="bar"><button class="btn quiet" type="button" id="back">Back</button><ol id="path"></ol><button class="btn quiet" type="button" id="leave">Normal view</button></div><div id="net" class="net" aria-hidden="true"></div><div id="page" tabindex="-1"></div><p id="say" role="status"></p></div>');
  [].forEach.call(doc.querySelectorAll(".skills dd"), function (dd, i) { dd.innerHTML = P.skills[i].items.map(function (s, k, a) { return '<span style="white-space:nowrap"><button type="button" data-node="' + skillNode[s].id + '">' + esc(s) + "</button>" + (k < a.length - 1 ? "," : "") + "</span>"; }).join(" "); });
  window.Mark.mount($("#view"), $("#page"));
  var view = $("#view"), page = $("#page"), say = $("#say"), find = $("#find"), hits = $("#hits"), body = doc.body;

  /* project charts drawn as points */
  function charts() {
    [].forEach.call(page.querySelectorAll("[data-chart]"), function (cv) {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      var c = C.fit(cv, w, h), s = Math.min(w / 2.45, h / 1.85), col = [K.ink, K.coral, K.amber], r = C.rng(4);
      C.shape(cv.dataset.chart, w > 340 ? 2200 : 1100, 11).forEach(function (p) { var z = 1 + r() * 1.2; c.globalAlpha = 0.35 + r() * 0.6; c.fillStyle = col[p[2]]; c.fillRect(w / 2 + p[0] * s, h / 2 - p[1] * s, z, z); });
    });
  }

  /* ---------- the neural network: small, straight lines, every layer fully joined ---------- */
  function Net(box) { this.box = box; this.cv = doc.createElement("canvas"); box.appendChild(this.cv); this.layers = null; this.size(); }
  Net.prototype.size = function () { big = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue("--z")) || 1; BIG = BASE * big; this.W = this.box.clientWidth; this.H = this.box.clientHeight; if (this.W) this.c = C.fit(this.cv, this.W, this.H); };
  var BASE = 1.2355, BIG = BASE, big = 1; // size of the network; it opens out from 2 circles at the left to 10 at the right
  /* Each column is one level: you, About or Profession, the section, the group or item, the skill.
     Every page has its own fixed circle, and the path stops there; columns after it stay unlit. */
  var ROOM = [2, 6, 6, 6, 10], ZOOM = 2.5;
  function circle(n) {
    if (!n.parent) return 0;
    if (n.depth === 1) return n === about ? 1 : 4;
    var kids = n.parent.kids, i = kids.indexOf(n), room = ROOM[n.depth];
    if (n.depth === 2) return n.parent === about ? i : Math.max(room, about.kids.length + prof.kids.length) - prof.kids.length + i; // About's on top, Profession's below
    return Math.floor((Math.max(room, kids.length) - kids.length) / 2) + i;
  }
  Net.prototype.build = function (path) {
    var r = C.rng(7), self = this; // the same network every time
    this.age = 0; this.reach = 0; this.boom = 0; this.zoom = 0; this.layers = []; this.route = path.map(circle); this.last = path.length - 1;
    ROOM.forEach(function (room, i) {
      var count = i === 2 ? Math.max(room, about.kids.length + prof.kids.length) : path[i] && i ? Math.max(room, path[i].parent.kids.length) : room, L = [];
      for (var j = 0; j < count; j++) L.push({ g: r(), w: Array.from({ length: 24 }, r) }); // brightness, and a weight for each line
      L.at = path[i] ? self.route[i] : -1; L.name = path[i] ? path[i].label : ""; self.layers.push(L);
    });
  };
  Net.prototype.flat = function (i, j) { // place in the whole network, before the zoom
    var N = this.layers.length, wide = Math.min(620 * BIG, this.W - 84), row = Math.min(21 * BIG, this.H / 13);
    return [this.W / 2 + (i / (N - 1) - 0.5) * wide, this.H / 2 + (j - (this.layers[i].length - 1) / 2) * row];
  };
  /* the view closes in on the signal and follows it from circle to circle */
  Net.prototype.aim = function () {
    var i = Math.min(this.last, Math.floor(this.reach)), f = this.reach - i, p = this.flat(i, this.route[i]), q = f ? this.flat(i + 1, this.route[i + 1]) : p, z = this.zoom;
    this.z = 1 + (ZOOM - 1) * z + 1.6 * Math.pow(this.boom / 0.45, 2);
    this.cam = [this.W / 2 + (p[0] + (q[0] - p[0]) * f - this.W / 2) * z, this.H / 2 + (p[1] + (q[1] - p[1]) * f - this.H / 2) * z, this.W * (0.5 - 0.1 * z)];
  };
  Net.prototype.xy = function (i, j) { var p = this.flat(i, j); return [this.cam[2] + (p[0] - this.cam[0]) * this.z, this.H / 2 + (p[1] - this.cam[1]) * this.z]; };
  Net.prototype.draw = function (t, dt) {
    if (!this.W || !this.layers) return;
    var c = this.c, self = this, N = this.layers.length, at = this.reach, green = K.light ? "#0b7d45" : "#16e07c", small = this.W < 600, i, j, k; this.aim();
    var near1 = Math.pow(this.z, 0.7), fat = Math.sqrt(this.z), r = (small ? 6.5 : 7.5) * BIG * near1, pts = this.layers.map(function (L, i) { return L.map(function (n, j) { return self.xy(i, j); }); });
    this.age += dt; c.globalAlpha = 1; c.clearRect(0, 0, this.W, this.H); c.strokeStyle = green; c.lineCap = "round";
    function line(p, q, u, w, al) { c.globalAlpha = al; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); c.stroke(); }
    for (i = 1; i < N; i++) {
      var grow = C.smooth((this.age - (i - 1) * 0.07) / 0.3), near = Math.max(0, 1 - Math.abs(at - i + 0.5) * 1.1); // lines brighten where the signal is
      for (j = 0; j < this.layers[i - 1].length; j++) for (k = 0; k < this.layers[i].length; k++) {
        var w = this.layers[i - 1][j].w[k]; line(pts[i - 1][j], pts[i][k], grow, (0.5 + w * 0.9) * BIG * fat, (0.24 + 0.6 * w * w) * (0.75 + 0.6 * near) * Math.min(1, grow * 3));
      }
    }
    for (i = 1; i <= this.last && at > i - 1; i++) { // the route so far
      var p = this.xy(i - 1, this.route[i - 1]), q = this.xy(i, this.route[i]), u = Math.min(1, at - i + 1) * C.smooth((this.age - (i - 1) * 0.07) / 0.3);
      line(p, q, u, 7 * BIG * fat, 0.2); line(p, q, u, 2.6 * BIG * fat, 1);
      if (u < 1) { c.fillStyle = K.ink; c.globalAlpha = 1; c.beginPath(); c.arc(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, 3.6 * BIG * fat, 0, TAU); c.fill(); }
    }
    var dark = K.light ? [214, 222, 221] : [34, 34, 38], lit = K.light ? [92, 104, 110] : [214, 214, 214];
    this.layers.forEach(function (L, i) {
      var show = C.smooth((self.age - i * 0.07) / 0.22), busy = Math.max(0, 1 - Math.abs(at - i) * 1.6);
      L.forEach(function (n, j) {
        var p = pts[i][j], on = j === L.at && at >= i - 0.02, g = C.clamp(n.g + busy * 0.5 * Math.sin(t * 16 + n.g * 40), 0, 1);
        c.globalAlpha = show;
        if (on) { c.save(); c.shadowColor = green; c.shadowBlur = 18; c.fillStyle = K.ink; c.beginPath(); c.arc(p[0], p[1], r + 1.5, 0, TAU); c.fill(); c.restore(); }
        else { c.fillStyle = "rgb(" + dark.map(function (d, m) { return Math.round(d + (lit[m] - d) * g); }).join(",") + ")"; c.beginPath(); c.arc(p[0], p[1], r, 0, TAU); c.fill(); }
        c.strokeStyle = on ? green : K.ink; c.lineWidth = on ? 2 : 1.2; c.globalAlpha = show * (on ? 1 : 0.8); c.stroke();
      });
      if (!L.name || at < i - 0.02) return;
      var text = small && !i ? L.name.split(" ")[0] : L.name; // first name only on phones
      var p = pts[i][L.at], to = i < self.last ? pts[i + 1][self.route[i + 1]] : null, up = !i || (to ? to[1] >= p[1] : p[1] > pts[i - 1][self.route[i - 1]][1] ? false : true);
      if (i && to && to[1] < p[1]) up = false; // the name keeps clear of the line that leaves the circle
      var tall = small ? 20 : 24 * big, y = p[1] + (up ? -1 : 1) * (r + tall / 2 + 5), seen = show * C.clamp(p[0] / 70, 0, 1) * (i ? self.zoom : 1); if (!seen) return;
      c.font = "600 " + (small ? 13 : 17 * big) + "px " + self.font; c.textAlign = "center"; c.textBaseline = "middle";
      var half = c.measureText(text).width / 2, x = C.clamp(p[0], half + 12, self.W - half - 12);
      c.globalAlpha = 0.88 * seen; c.fillStyle = K.bg; c.fillRect(x - half - 6, y - tall / 2, half * 2 + 12, tall); c.globalAlpha = seen; c.fillStyle = K.ink; c.fillText(text, x, y);
    });
    if (this.boom) { var e = pts[this.last][this.route[this.last]], b = this.boom / 0.45; c.strokeStyle = green; [1, 0.55].forEach(function (m) { c.globalAlpha = Math.max(0, 1 - b) * m; c.lineWidth = 3 * m; c.beginPath(); c.arc(e[0], e[1], r + b * 120 * m, 0, TAU); c.stroke(); }); }
  };
  Net.prototype.clear = function () { this.layers = null; if (this.c) this.c.clearRect(0, 0, this.W, this.H); };
  Net.prototype.font = getComputedStyle(doc.documentElement).getPropertyValue("--display");

  /* ---------- travelling ---------- */
  var net = new Net($("#net")), mode = "home", here = null, walk = null, opener = null;
  function depth() { return history.state && history.state.d || 0; }
  function setMode(m) {
    if (mode === "home" && m !== "home") opener = doc.activeElement;
    var was = mode; mode = m; body.dataset.mode = m; main.inert = m !== "home"; page.inert = m !== "page";
    if (window.Web) { window.Web.strength(m === "net" ? 0.6 : 1); if (was !== m && m !== "net") window.Web.respin(); }
    if (m === "net") net.size();
  }
  function strip(n, fresh) {
    $("#path").innerHTML = trail(n).map(function (m, i, a) { var end = i === a.length - 1; return "<li" + (end && fresh ? ' class="new"' : "") + ' style="--c:var(--' + m.color + ')">' + (end ? '<b aria-current="page">' + esc(m.label) + "</b>" : '<button type="button" data-node="' + m.id + '">' + esc(m.label) + "</button>") + "</li>"; }).join("");
    $("#path").scrollLeft = 9999; // on narrow screens, keep the current page in view
  }
  function showPage(n, fresh) {
    walk = null; here = n; setMode("page"); strip(n, fresh); window.Mark.play(n.mark);
    page.innerHTML = "<h2>" + esc(n.label) + "</h2>" + (n.kids.length ? '<div class="grid' + (n === projects ? " wide" : "") + '">' + n.kids.map(tile).join("") + "</div>" : n.html());
    page.scrollTop = 0; page.classList.remove("in"); void page.offsetWidth; page.classList.add("in"); charts();
    if (!find.matches(":focus") || fresh) page.focus({ preventScroll: true });
  }
  function goHome() { page.innerHTML = ""; walk = null; here = null; say.textContent = ""; setMode("home"); net.clear(); if (opener && opener.focus) opener.focus({ preventScroll: true }); }

  function travel(n, opt) {
    opt = opt || {};
    if (walk || window.Wormhole.busy()) return;
    if (n === root) { if (mode !== "home") leave(); return; }
    if (n === here && mode === "page") return;
    if (!opt.silent) history.pushState({ d: depth() + 1 }, "", "#/" + n.id);
    if (C.reduce) { say.textContent = ""; showPage(n, true); return; }
    /* from a page, the signal first goes back along its branch to where the two branches meet, then on to the new page */
    var path = trail(n), old = here ? trail(here) : [root], meet = 0;
    while (meet + 1 < old.length && old[meet + 1] === path[meet + 1]) meet++;
    net.build(old); net.reach = old.length - 1; net.zoom = net.age = here ? 1 : 0; setMode("net"); strip(root);
    walk = { t: 0, wait: here ? 0.45 : 1.05, up: old.length - 1 - meet, meet: meet, path: path, end: n }; here = null; // from the start: the whole network first, then the view moves in
    if (!walk.up) turn(walk);
  }
  var HOP = 0.7, BACK = 0.5, BOOM = 0.45;
  function turn(w) { var z = net.zoom, age = net.age; net.build(w.path); net.reach = w.meet; net.zoom = z; net.age = age; w.turned = true; }
  function step(dt) {
    if (!walk) return;
    var w = walk; w.t += dt; if (net.zoom < 1) net.zoom = C.smooth((w.t - 0.4) / 0.6);
    var t = w.t - w.wait, u = Math.max(0, t / BACK), hop = Math.floor(u);
    say.setAttribute("aria-live", "off");
    if (hop < w.up) { net.reach = w.meet + w.up - hop - C.smooth((u - hop) * 1.35); say.textContent = "Training, going back " + (hop + 1) + " of " + w.up; return; }
    if (!w.turned) turn(w);
    t -= w.up * BACK; u = Math.max(0, t / HOP); hop = Math.floor(u); var last = net.last;
    net.reach = Math.min(last, w.meet + hop + C.smooth((u - hop) * 1.35)); // a short rest at every circle
    if (last > w.meet) say.textContent = "Training, step " + Math.min(last, w.meet + hop + 1) + " of " + last + ", loss " + (0.9 * Math.max(0.02, 1 - net.reach / last)).toFixed(2);
    var over = t - (last - w.meet) * HOP; if (over <= 0) return;
    net.boom = over; if (over < BOOM) return;
    net.aim(); var e = net.xy(last, net.route[last]); $("#net").style.transformOrigin = e[0] + "px " + e[1] + "px";
    say.setAttribute("aria-live", "polite"); say.textContent = "Found " + w.end.label; showPage(w.end, true);
  }
  C.loop(function (t, dt) {
    if (mode === "net") { step(dt); net.draw(t, dt); }
    if (C.q.has("slow") && t > 2.8) doc.documentElement.classList.remove("loading"); // demo of a slow connection
  });

  /* ---------- search ---------- */
  var found = [], pick = 0;
  function match(s) {
    var words = s.toLowerCase().split(/\s+/).filter(Boolean), w0 = words.join(" ");
    if (!words.length) return [];
    return all.slice(1).map(function (n) {
      var l = n.label.toLowerCase(), full = l + " " + (n.text + " " + n.sum).toLowerCase();
      if (!words.every(function (w) { return full.indexOf(w) >= 0; })) return null;
      return { n: n, s: l === w0 ? 4 : l.indexOf(w0) === 0 ? 3 : l.indexOf(w0) >= 0 ? 2 : 1 };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 6).map(function (m) { return m.n; });
  }
  function list() {
    found = match(find.value); var any = !!find.value.trim(); pick = Math.min(pick, Math.max(0, found.length - 1));
    hits.hidden = !any; find.setAttribute("aria-expanded", any);
    hits.innerHTML = found.length ? found.map(function (n, i) { return '<li role="option" id="hit' + i + '" data-hit="' + i + '" aria-selected="' + (i === pick) + '">' + esc(n.label) + "<small>" + esc(trail(n).slice(1, -1).map(function (m) { return m.label; }).join(" / ") || "Start") + "</small></li>"; }).join("") : '<li class="none">No match. Try a skill, a project or a company.</li>';
    if (found.length) find.setAttribute("aria-activedescendant", "hit" + pick); else find.removeAttribute("aria-activedescendant");
  }
  function choose(i) { var n = found[i]; if (!n) return; find.value = ""; hits.hidden = true; find.setAttribute("aria-expanded", "false"); travel(n); }
  find.addEventListener("input", function () { pick = 0; list(); });
  find.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (found.length) { pick = (pick + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length; list(); } }
    if (e.key === "Escape" && !hits.hidden) { e.stopPropagation(); find.value = ""; list(); }
  });
  $(".search").addEventListener("submit", function (e) { e.preventDefault(); if (found.length && find.value.trim()) choose(pick); });
  hits.addEventListener("pointerdown", function (e) { e.preventDefault(); });
  hits.addEventListener("click", function (e) { var l = e.target.closest("[data-hit]"); if (l) choose(+l.dataset.hit); });
  find.addEventListener("blur", function () { hits.hidden = true; find.setAttribute("aria-expanded", "false"); });
  find.addEventListener("focus", function () { if (find.value) list(); });

  /* ---------- links, back, history ---------- */
  var navTo = { "#about": about, "#skills": skills, "#projects": projects, "#experience": prof, "#contact": contact };
  top.addEventListener("click", function (e) {
    var a = e.target.closest("nav a, .brand"); if (!a) return;
    var n = navTo[a.getAttribute("href")];
    if (n) { e.preventDefault(); travel(n); } else if (mode !== "home") { e.preventDefault(); leave(); }
  });
  doc.addEventListener("click", function (e) { var b = e.target.closest("[data-node]"); if (b) travel(byId[b.dataset.node]); });
  function leave() { if (window.Wormhole.busy()) return; history.pushState({ d: 0 }, "", location.pathname + location.search); window.Wormhole.go(goHome); }
  function open(n) { say.textContent = ""; showPage(n); }
  function back() {
    if (window.Wormhole.busy()) return;
    if (depth() > 0) history.back();
    else if (here && here.parent !== root) { var p = here.parent; history.replaceState({ d: 0 }, "", "#/" + p.id); window.Wormhole.go(function () { open(p); }); }
    else leave();
  }
  function fromUrl() { return location.hash.indexOf("#/") === 0 && location.hash !== "#/me" ? byId[decodeURIComponent(location.hash.slice(2))] : null; }
  addEventListener("popstate", function () {
    var n = fromUrl(); walk = null;
    if (n) window.Wormhole.go(function () { open(n); }); else if (mode !== "home") window.Wormhole.go(goHome);
  });
  $("#back").onclick = back; $("#leave").onclick = leave;
  addEventListener("keydown", function (e) { if (e.key === "Escape" && mode !== "home" && hits.hidden) back(); });
  addEventListener("resize", function () { net.size(); charts(); });
  C.onTheme(charts);
  doc.fonts.ready.then(function () { net.size(); });
  setMode("home"); C.start();
  var first = fromUrl(); if (first) travel(first, { silent: true });
})();
