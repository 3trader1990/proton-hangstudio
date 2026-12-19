(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};

  // Kontaktadatok kitöltése a configból
  document.querySelectorAll(".js-email").forEach(function (a) {
    if (!cfg.email) return;
    a.textContent = cfg.email;
    a.href = "mailto:" + cfg.email;
  });
  document.querySelectorAll(".js-phone").forEach(function (a) {
    if (cfg.phoneDisplay) a.textContent = cfg.phoneDisplay;
    if (cfg.phoneLink) a.href = "tel:" + cfg.phoneLink;
  });
  document.querySelectorAll(".js-address").forEach(function (el) {
    if (cfg.address) el.textContent = cfg.address;
  });
  document.getElementById("year").textContent = new Date().getFullYear();

  // Mobil menü
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("menu");
  toggle.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Ajánlatkérő űrlap
  var form = document.getElementById("quote-form");
  var status = form.querySelector(".form-status");
  var button = form.querySelector('button[type="submit"]');

  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = "form-status" + (kind ? " " + kind : "");
  }

  function collect() {
    var fd = new FormData(form);
    return {
      nev: (fd.get("nev") || "").trim(),
      email: (fd.get("email") || "").trim(),
      telefon: (fd.get("telefon") || "").trim(),
      ugyfel_tipus: fd.get("ugyfel_tipus") || "",
      szolgaltatas: fd.getAll("szolgaltatas"),
      terjedelem: (fd.get("terjedelem") || "").trim(),
      hatarido: fd.get("hatarido") || "",
      keret: fd.get("keret") || "",
      leiras: (fd.get("leiras") || "").trim(),
      _gotcha: fd.get("_gotcha") || ""
    };
  }

  function validate(d) {
    var ok = true;
    form.querySelectorAll(".invalid").forEach(function (el) { el.classList.remove("invalid"); });
    function bad(el) { el.classList.add("invalid"); ok = false; }
    if (!d.nev) bad(form.elements.nev);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) bad(form.elements.email);
    if (!d.szolgaltatas.length) bad(form.querySelector("fieldset"));
    if (!d.leiras) bad(form.elements.leiras);
    if (!form.elements.adatkezeles.checked) bad(form.querySelector(".consent"));
    return ok;
  }

  function asText(d) {
    return [
      "Név: " + d.nev,
      "E-mail: " + d.email,
      "Telefon: " + (d.telefon || "–"),
      "Ügyfél: " + d.ugyfel_tipus,
      "Szolgáltatás: " + d.szolgaltatas.join(", "),
      "Terjedelem: " + (d.terjedelem || "–"),
      "Határidő: " + (d.hatarido || "–"),
      "Keret: " + (d.keret || "Még nem tudom"),
      "",
      "Leírás:",
      d.leiras
    ].join("\n");
  }

  form.addEventListener("input", function (e) {
    var t = e.target.closest(".invalid") || e.target;
    if (t.classList) t.classList.remove("invalid");
    var fs = e.target.closest("fieldset.invalid, .consent.invalid");
    if (fs) fs.classList.remove("invalid");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = collect();
    if (d._gotcha) return; // bot
    if (!validate(d)) {
      setStatus("Kérjük, töltsd ki a csillaggal jelölt mezőket.", "err");
      var first = form.querySelector(".invalid");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    var subject = "Ajánlatkérés – " + d.szolgaltatas.join(", ") + " – " + d.nev;

    // Nincs végpont: e-mail-kliens megnyitása kitöltött levéllel
    if (!cfg.formEndpoint) {
      window.location.href = "mailto:" + encodeURIComponent(cfg.email || "") +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(asText(d));
      setStatus("Megnyitottuk a levelezőprogramodat a kitöltött ajánlatkéréssel – csak el kell küldeni.", "ok");
      return;
    }

    button.disabled = true;
    setStatus("Küldés…");
    var payload = Object.assign({}, d, {
      szolgaltatas: d.szolgaltatas.join(", "),
      _subject: subject,
      _replyto: d.email
    });
    delete payload._gotcha;

    fetch(cfg.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      form.reset();
      setStatus("Köszönjük! Megkaptuk az ajánlatkérésedet, 24 órán belül jelentkezünk.", "ok");
    }).catch(function () {
      setStatus("Hiba történt a küldéskor. Kérjük, írj nekünk közvetlenül: " + (cfg.email || ""), "err");
    }).finally(function () {
      button.disabled = false;
    });
  });
})();

// Görgetésre megjelenő elemek és számláló animáció
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || reduce) return;
  document.documentElement.classList.add("js");

  function countUp(el) {
    var to = parseInt(el.getAttribute("data-to"), 10), start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll(".count").forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  document.querySelectorAll(".reveal").forEach(function (el, i) {
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    io.observe(el);
  });
})();
