/* Shitaabi 2026 feedback form. Keep ROLES and SEGMENTS in step with apps-script/Code.gs. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CFG = window.MS_CONFIG, DEMO = !CFG.API_URL || /[?&]demo\b/.test(location.search);
  var ROLES = ["Guest", "Parent", "Teacher", "Student", "Khidmat Guzaar", "Other"];
  var SEGMENTS = [["majlis", "Shitaabi Majlis"], ["seating", "Seating Arrangements"], ["barnamaj", "Barnamaj Programme"], ["jaman", "Jaman Arrangements"],
    ["coordination", "Overall Coordination"], ["time", "Time Management"], ["students", "Student Participation and Discipline"]];
  var WORDS = ["Poor", "Needs Improvement", "Good", "Very Good", "Excellent"];

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function say(msg) { var a = $("#fb-alert"); a.textContent = msg || ""; a.hidden = !msg; }

  $("#theme").addEventListener("click", function () {
    var t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t; try { localStorage.setItem("ms-theme", t); } catch (e) {}
  });
  $("#demo-tag").hidden = !DEMO;

  // Segment rating rows
  SEGMENTS.forEach(function (s) {
    var fs = el("fieldset", "field rate"); fs.appendChild(el("legend", "label", s[1]));
    var st = el("div", "stars"); st.dataset.stars = s[0]; fs.appendChild(st); fs.appendChild(el("output", "rate-word")).setAttribute("aria-hidden", "true");
    $("#segments").appendChild(fs);
  });
  // Star widgets: 5 radios, highlighted up to the chosen one, with the scale word beside them
  $$("[data-stars]").forEach(function (box) {
    for (var i = 1; i <= 5; i++) {
      var lb = el("label"), inp = el("input"); inp.type = "radio"; inp.name = "r-" + box.dataset.stars; inp.value = i; inp.setAttribute("aria-label", i + " – " + WORDS[i - 1]);
      lb.appendChild(inp); lb.appendChild(el("span", null, "★")); box.appendChild(lb);
    }
    box.addEventListener("change", function (ev) {
      var v = Number(ev.target.value);
      $$("label", box).forEach(function (l, j) { l.classList.toggle("on", j < v); });
      box.parentNode.querySelector(".rate-word").textContent = WORDS[v - 1];
      box.closest(".rate").classList.remove("missing");
    });
  });
  // Single-choice chips
  [["role", ROLES], ["appreciated", SEGMENTS.map(function (s) { return s[1]; })]].forEach(function (c) {
    var box = $('[data-choice="' + c[0] + '"]');
    c[1].forEach(function (v) { var lb = el("label"), inp = el("input"); inp.type = "radio"; inp.name = "c-" + c[0]; inp.value = v; lb.appendChild(inp); lb.appendChild(el("span", null, v)); box.appendChild(lb); });
  });

  function pick(name) { var c = $('input[name="' + name + '"]:checked'); return c ? c.value : ""; }

  $("#fb-form").addEventListener("submit", function (ev) {
    ev.preventDefault(); say();
    var ratings = {}, missing = [];
    SEGMENTS.concat([["overall", "Overall experience"]]).forEach(function (s) {
      ratings[s[0]] = Number(pick("r-" + s[0]));
      if (!ratings[s[0]]) { missing.push(s[1]); $('[data-stars="' + s[0] + '"]').closest(".rate").classList.add("missing"); }
    });
    if (!pick("c-role")) return say("Please choose your role.");
    if (missing.length) { $(".rate.missing").scrollIntoView({ behavior: "smooth", block: "center" }); return say("Please rate: " + missing.join(", ") + "."); }
    var body = { action: "feedback", name: $("#f-name").value.trim(), role: pick("c-role"), ratings: ratings, appreciated: pick("c-appreciated"),
      liked: $("#f-liked").value.trim(), better: $("#f-better").value.trim(), suggestions: $("#f-sugg").value.trim(), website: $("#f-website").value };
    var btn = $("button[type=submit]", this); btn.disabled = true; btn.classList.add("is-busy");
    var call = DEMO ? new Promise(function (r) { setTimeout(function () { console.log("demo feedback", body); r({ ok: true }); }, 400); })
      : fetch(CFG.API_URL, { method: "POST", body: JSON.stringify(body), redirect: "follow" }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); });
    call.catch(function () { return { ok: false, error: "Can't reach the server. Check your connection and try again." }; })
      .then(function (res) {
        if (!res.ok) return say(res.error || "Something went wrong. Please try again.");
        $("#fb-form").hidden = true; $("#fb-done").hidden = false; $("#fb-done").focus(); window.scrollTo(0, 0);
      })
      .finally(function () { btn.disabled = false; btn.classList.remove("is-busy"); });
  });
})();
