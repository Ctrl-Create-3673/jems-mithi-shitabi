/* Shitaabi 2026 feedback form. Labels live in index.html (Lisan ud Dawat, Kanz fonts); keys must match apps-script/Code.gs. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CFG = window.MS_CONFIG, DEMO = !CFG.API_URL || /[?&]demo\b/.test(location.search);
  var WORDS = ["Poor", "Needs Improvement", "Good", "Very Good", "Excellent"];

  function el(tag, text) { var n = document.createElement(tag); if (text != null) n.textContent = text; return n; }
  function say(msg) { var a = $("#fb-alert"); a.textContent = msg || ""; a.hidden = !msg; }
  function val(id) { return $(id).value.trim(); }
  function pick(name) { var c = $('input[name="' + name + '"]:checked'); return c ? c.value : ""; }

  $("#theme").addEventListener("click", function () {
    var t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t; try { localStorage.setItem("ms-theme", t); } catch (e) {}
  });
  $("#demo-tag").hidden = !DEMO;

  // Star widgets: 5 radios, filled up to the chosen one, with the scale word beside them
  $$("[data-stars]").forEach(function (box) {
    for (var i = 1; i <= 5; i++) {
      var lb = el("label"), inp = el("input"); inp.type = "radio"; inp.name = "r-" + box.dataset.stars; inp.value = i; inp.setAttribute("aria-label", i + " – " + WORDS[i - 1]);
      lb.appendChild(inp); lb.appendChild(el("span", "★")); box.appendChild(lb);
    }
    box.addEventListener("change", function (ev) {
      var v = Number(ev.target.value);
      $$("label", box).forEach(function (l, j) { l.classList.toggle("on", j < v); });
      box.parentNode.querySelector(".rate-word").textContent = v + " – " + WORDS[v - 1];
      box.closest(".rate").classList.remove("missing");
    });
  });

  $("#fb-form").addEventListener("submit", function (ev) {
    ev.preventDefault(); say();
    var ratings = {}, missing = 0;
    $$("[data-stars]").forEach(function (box) {
      var k = box.dataset.stars; ratings[k] = Number(pick("r-" + k));
      if (!ratings[k]) { missing++; box.closest(".rate").classList.add("missing"); }
    });
    if (val("#f-its") && !/^\d{8}$/.test(val("#f-its"))) return say("ITS No should be 8 digits.");
    if (val("#f-email") && !$("#f-email").checkValidity()) return say("Please check the email address.");
    if (!pick("c-role")) { $(".chips").scrollIntoView({ behavior: "smooth", block: "center" }); return say("Please choose your role."); }
    if (missing) { $(".rate.missing").scrollIntoView({ behavior: "smooth", block: "center" }); return say("Please give a star rating to every part (" + missing + " left, outlined in red)."); }
    var body = { action: "feedback", name: val("#f-name"), its: val("#f-its"), email: val("#f-email"), role: pick("c-role"), ratings: ratings,
      suggestions: val("#f-sugg"), liked: val("#f-liked"), better: val("#f-better"), future: val("#f-future"), website: $("#f-website").value };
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
