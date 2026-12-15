/* SentinelPath — site interactions + Safety Score demo */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav ---------- */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("mobileMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Safety Score demo ---------- */
  var form = document.getElementById("demoForm");
  if (!form) return;

  var els = {
    time: document.getElementById("timeOfDay"),
    lighting: document.getElementById("lighting"),
    traffic: document.getElementById("traffic"),
    route: document.getElementById("routeType"),
    familiarity: document.getElementById("familiarity"),
    familiarityOut: document.getElementById("familiarityOut"),
    run: document.getElementById("demoRun"),
    gauge: document.getElementById("gaugeValue"),
    num: document.getElementById("gaugeNum"),
    band: document.getElementById("gaugeBand"),
    bars: document.getElementById("signalBars"),
    rec: document.getElementById("recommendationText")
  };

  /* Weighted signal model (illustrative).
     Default scene — evening / bright / moderate / main corridor /
     fairly familiar — lands on the product's signature 87. */
  var MODEL = {
    base: 42,
    time:     { morning: 10, midday: 13, evening: 6,  lateNight: -8 },
    lighting: { bright: 14,  patchy: 4,  dim: -14 },
    traffic:  { busy: 13,    moderate: 8, quiet: -10 },
    route:    { main: 10,    mixed: 2,   shortcut: -14 }
  };
  var SIGNAL_SCORE = {
    time:     { morning: 82, midday: 94, evening: 68, lateNight: 34 },
    lighting: { bright: 95,  patchy: 58, dim: 24 },
    traffic:  { busy: 92,    moderate: 72, quiet: 30 },
    route:    { main: 90,    mixed: 62,  shortcut: 26 }
  };
  var LABELS = {
    time: { morning: "Morning commute", midday: "Midday", evening: "Evening", lateNight: "Late night" },
    lighting: { bright: "bright, consistent lighting", patchy: "patchy lighting", dim: "dim, unlit stretches" },
    traffic: { busy: "lively foot traffic", moderate: "moderate foot traffic", quiet: "quiet, empty streets" },
    route: { main: "a main corridor", mixed: "mixed streets", shortcut: "a shortcut" }
  };

  var GAUGE_LEN = 257.6; /* arc length of the gauge path */
  els.gauge.style.strokeDasharray = String(GAUGE_LEN);
  els.gauge.style.strokeDashoffset = String(GAUGE_LEN);

  var displayed = 0;
  var animFrame = null;

  function bandFor(score) {
    if (score >= 80) return { label: "Low risk", color: "#2dd4bf" };
    if (score >= 62) return { label: "Moderate — stay aware", color: "#a7f3d0" };
    if (score >= 45) return { label: "Elevated — reroute advised", color: "#f2c14e" };
    return { label: "High — choose another route", color: "#fb923c" };
  }

  function familiarityLabel(v) {
    if (v >= 80) return "Very familiar";
    if (v >= 55) return "Familiar";
    if (v >= 30) return "Somewhat new";
    return "New area";
  }

  function recommendation(score, s) {
    var scene = LABELS.time[s.time] + " on " + LABELS.route[s.route] +
      " with " + LABELS.lighting[s.lighting] + " and " + LABELS.traffic[s.traffic] + ". ";
    if (score >= 80) {
      return scene + "This Guardian Route™ keeps you in lit, populated streets. " +
        "SafeCheck can share your ETA with your circle for a calm, confirmed arrival.";
    }
    if (score >= 62) {
      return scene + "Workable, with awareness. Guardian Route™ suggests favoring the " +
        "better-lit blocks where you can, and turning on SafeCheck so your circle sees your ETA.";
    }
    if (score >= 45) {
      return scene + "Guardian Route™ recommends rerouting to a main corridor — a few extra " +
        "minutes buys consistent lighting and more people around. SafeCheck check-ins advised.";
    }
    return scene + "SentinelPath would not send you this way. Choose a lit main corridor, " +
      "consider transit or a ride for this leg, and keep SafeCheck active until you arrive.";
  }

  function renderBars(signals) {
    els.bars.innerHTML = signals.map(function (sig) {
      return '<div class="signal">' +
        '<span class="signal-name">' + sig.name + "</span>" +
        '<span class="signal-track"><span class="signal-fill" style="display:block;width:' + sig.value + '%"></span></span>' +
        '<span class="signal-val">' + sig.value + "</span></div>";
    }).join("");
  }

  function animateNumber(target) {
    if (animFrame) cancelAnimationFrame(animFrame);
    var start = displayed;
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 800, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      displayed = Math.round(start + (target - start) * eased);
      els.num.textContent = String(displayed);
      if (p < 1) animFrame = requestAnimationFrame(step);
    }
    animFrame = requestAnimationFrame(step);
  }

  function compute() {
    var s = {
      time: els.time.value,
      lighting: els.lighting.value,
      traffic: els.traffic.value,
      route: els.route.value,
      familiarity: Number(els.familiarity.value)
    };
    els.familiarityOut.textContent = familiarityLabel(s.familiarity);

    var raw = MODEL.base + MODEL.time[s.time] + MODEL.lighting[s.lighting] +
      MODEL.traffic[s.traffic] + MODEL.route[s.route] + s.familiarity * 0.1;
    var score = Math.max(8, Math.min(98, Math.round(raw)));
    var band = bandFor(score);

    els.gauge.style.stroke = band.color;
    els.gauge.style.strokeDashoffset = String(GAUGE_LEN * (1 - score / 100));
    els.band.textContent = band.label;
    els.band.style.color = band.color;
    animateNumber(score);

    renderBars([
      { name: "Lighting", value: SIGNAL_SCORE.lighting[s.lighting] },
      { name: "Foot traffic", value: SIGNAL_SCORE.traffic[s.traffic] },
      { name: "Time context", value: SIGNAL_SCORE.time[s.time] },
      { name: "Route quality", value: SIGNAL_SCORE.route[s.route] },
      { name: "Familiarity", value: s.familiarity }
    ]);

    els.rec.textContent = recommendation(score, s);
  }

  ["change", "input"].forEach(function (evt) {
    form.addEventListener(evt, compute);
  });
  els.run.addEventListener("click", compute);
  form.addEventListener("submit", function (e) { e.preventDefault(); compute(); });

  compute();
})();
