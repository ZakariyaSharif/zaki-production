/* ==========================================================================
   Zaki Production: main.js
   Small, dependency-free modules. Each init* function is independent.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.ZP_CONFIG || {};
  var I18N = window.ZP_I18N || {};
  var doc = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  doc.classList.add("js");

  /* ---------- Config bindings (links, prices, business info) ---------- */
  function waLink() {
    return "https://wa.me/" + CFG.whatsappNumber + "?text=" + encodeURIComponent(CFG.whatsappMessage || "");
  }
  function initConfig() {
    var social = CFG.social || {};
    $$("[data-href]").forEach(function (a) {
      var key = a.getAttribute("data-href");
      if (key === "whatsapp" && CFG.whatsappNumber) a.href = waLink();
      else if (key === "email" && CFG.email) {
        a.href = "mailto:" + CFG.email;
        if (a.classList.contains("direct-link")) {
          // Keep the native mail option for visitors who do not use Gmail.
          var nativeMail = document.createElement("a");
          nativeMail.href = a.href;
          nativeMail.setAttribute("data-href", "email");
          nativeMail.setAttribute("data-i18n", "contact.mailApp");
          nativeMail.textContent = "Open in my email app";
          nativeMail.style.cssText = "text-decoration:underline;text-underline-offset:4px;padding:8px 0;justify-self:start";
          a.after(nativeMail);
          if (I18N.nl) I18N.nl["contact.mailApp"] = "Open in mijn e-mailapp";
          if (I18N.so) I18N.so["contact.mailApp"] = "Ku fur app-ka emailka";
          var caption = a.querySelector("small");
          caption.removeAttribute("data-i18n");
          caption.textContent = "Gmail ↗";
          a.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(CFG.email);
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }
      }
      else if (social[key]) a.href = social[key];
    });
    $$("[data-bind]").forEach(function (el) {
      var val = el.getAttribute("data-bind").split(".").reduce(function (o, k) { return o && o[k]; }, CFG);
      if (val) el.textContent = val;
    });
    $$("[data-price]").forEach(function (el) {
      var p = (CFG.prices || {})[el.getAttribute("data-price")];
      if (p) el.textContent = /^[\d.,\s]+$/.test(p) ? (CFG.currency || "€") + p : p;
    });
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- i18n ---------- */
  var currentLang = "en";
  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || (I18N.en && I18N.en[key]) || key;
  }
  function initI18n() {
    // Capture English from the HTML so it is the single source of truth
    var en = I18N.en || (I18N.en = {});
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (!(k in en)) en[k] = el.innerHTML.trim();
    });
    $$("[data-i18n-placeholder]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-placeholder");
      if (!(k in en)) en[k] = el.getAttribute("placeholder");
    });

    var param = new URLSearchParams(location.search).get("lang");
    var saved = store.get("zp-lang");
    var nav = (navigator.language || "en").slice(0, 2).toLowerCase();
    var initial = param || saved || (nav === "nl" || nav === "so" ? nav : "en");
    setLang(I18N[initial] ? initial : "en");

    $$(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () {
        setLang(b.getAttribute("data-lang"));
        store.set("zp-lang", currentLang);
      });
    });
  }
  function setLang(lang) {
    currentLang = lang;
    doc.lang = lang;
    var dict = I18N[lang] || {}, en = I18N.en;
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      var v = dict[k] || en[k];
      if (v != null) el.innerHTML = v;
    });
    $$("[data-i18n-placeholder]").forEach(function (el) {
      var k = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", dict[k] || en[k]);
    });
    $$(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
  }

  /* ---------- Header + mobile nav ---------- */
  function initHeader() {
    var header = $(".site-header");
    var toggle = $(".nav-toggle");
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 40); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    function setOpen(open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (open) { var first = $("#main-nav a"); if (first) first.focus(); }
    }
    toggle.addEventListener("click", function () { setOpen(toggle.getAttribute("aria-expanded") !== "true"); });
    $$("#main-nav a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) { setOpen(false); toggle.focus(); }
    });

    // Highlight the section in view
    if ("IntersectionObserver" in window) {
      var links = $$(".main-nav li a");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (l) { l.classList.toggle("is-current", l.getAttribute("href") === "#" + en.target.id); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main section[id]").forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- Hero: lazy video, timecode, parallax ---------- */
  function initHero() {
    var video = $(".hero-video");
    var conn = navigator.connection || {};
    var slow = conn.saveData || /2g/.test(conn.effectiveType || "");
    if (video && !slow && !reduceMotion) {
      // Load the video after first paint so it never blocks the page
      var load = function () {
        $$("source[data-src]", video).forEach(function (s) { s.src = s.getAttribute("data-src"); });
        video.load();
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      };
      if (document.readyState === "complete") setTimeout(load, 200);
      else window.addEventListener("load", function () { setTimeout(load, 200); });
    }

    var tc = $("#timecode"), start = performance.now();
    if (tc && !reduceMotion) {
      var pad = function (n) { return (n < 10 ? "0" : "") + n; };
      setInterval(function () {
        var ms = performance.now() - start, s = Math.floor(ms / 1000);
        tc.textContent = pad(Math.floor(s / 3600)) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60) + ":" + pad(Math.floor((ms % 1000) / 40));
      }, 40);
    }

    var media = $("[data-parallax]");
    if (media && !reduceMotion) {
      var speed = parseFloat(media.getAttribute("data-parallax")) || 0.2, ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () {
          var y = window.scrollY;
          if (y < window.innerHeight * 1.2) media.style.transform = "translate3d(0," + (y * speed) + "px,0)";
          ticking = false;
        });
      }, { passive: true });
    }
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e, i) {
      e.style.transitionDelay = ((i % 4) * 80) + "ms";
      io.observe(e);
    });
  }

  /* ---------- Portfolio filters ---------- */
  function initFilters() {
    var buttons = $$(".filter"), items = $$(".m-item");
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        buttons.forEach(function (x) {
          var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", String(on));
        });
        items.forEach(function (it) {
          var show = f === "all" || it.getAttribute("data-cat") === f;
          it.classList.toggle("is-hidden", !show);
          it.classList.remove("is-entering");
          if (show) { void it.offsetWidth; it.classList.add("is-entering"); }
        });
      });
    });
  }

  /* ---------- Lightbox (photos + highlight reels) ---------- */
  function videoEmbed(key) {
    var v = (CFG.videos || {})[key] || {};
    if (!v.id) return '<div class="lb-video"><p class="lb-empty">' + t("lb.soon") + "</p></div>";
    var src = v.type === "vimeo"
      ? "https://player.vimeo.com/video/" + encodeURIComponent(v.id) + "?autoplay=1&dnt=1"
      : v.type === "file"
        ? null
        : "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.id) + "?autoplay=1&rel=0&modestbranding=1";
    if (!src) return '<div class="lb-video"><video src="' + v.id + '" controls autoplay playsinline></video></div>';
    return '<div class="lb-video"><iframe src="' + src + '" title="Highlight film" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
  }
  function initLightbox() {
    var lb = $("#lightbox"), stage = $("#lb-stage"), cap = $("#lb-caption");
    var index = 0, list = [], opener = null;

    function visible() { return $$(".m-item:not(.is-hidden) .m-open"); }
    function render() {
      var btn = list[index];
      var img = $("img", btn);
      if (btn.hasAttribute("data-video")) stage.innerHTML = videoEmbed(btn.getAttribute("data-video"));
      else stage.innerHTML = '<img src="' + btn.getAttribute("data-full") + '" alt="' + img.alt.replace(/"/g, "&quot;") + '">';
      cap.textContent = ($(".m-cap", btn) || {}).textContent || "";
    }
    function open(btn) {
      list = visible(); index = list.indexOf(btn); opener = btn;
      render(); lb.hidden = false; document.body.style.overflow = "hidden";
      $(".lb-close", lb).focus();
    }
    function close() {
      lb.hidden = true; stage.innerHTML = ""; document.body.style.overflow = "";
      if (opener) opener.focus();
    }
    function step(d) { index = (index + d + list.length) % list.length; render(); }

    $$(".m-open").forEach(function (b) { b.addEventListener("click", function () { open(b); }); });
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", function () { step(-1); });
    $(".lb-next", lb).addEventListener("click", function () { step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target === stage) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "Tab") { // keep focus inside
        var f = $$("button, iframe, video", lb), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var x0 = null; // swipe
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  /* ---------- Testimonials carousel ---------- */
  function initCarousel() {
    var track = $("#carousel-track"); if (!track) return;
    var slides = $$(".slide", track), dots = $(".dots"), current = 0, timer;
    slides.forEach(function (_, i) {
      var d = document.createElement("button");
      d.type = "button"; d.setAttribute("role", "tab");
      d.setAttribute("aria-label", "Review " + (i + 1));
      d.addEventListener("click", function () { go(i); });
      dots.appendChild(d);
    });
    function mark() {
      $$("button", dots).forEach(function (d, i) { d.setAttribute("aria-selected", String(i === current)); });
    }
    function go(i) {
      current = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[current].offsetLeft - track.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      mark();
    }
    $$(".c-btn").forEach(function (b) {
      b.addEventListener("click", function () { go(current + parseInt(b.getAttribute("data-dir"), 10)); });
    });
    track.addEventListener("scroll", function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== current) { current = i; mark(); }
    }, { passive: true });
    mark();

    if (!reduceMotion) {
      var start = function () { stop(); timer = setInterval(function () { go(current + 1); }, 7000); };
      var stop = function () { clearInterval(timer); };
      var wrap = $(".carousel");
      ["mouseenter", "focusin", "touchstart"].forEach(function (ev) { wrap.addEventListener(ev, stop, { passive: true }); });
      ["mouseleave", "focusout"].forEach(function (ev) { wrap.addEventListener(ev, start); });
      start();
    }
  }

  /* ---------- Package buttons prefill the form ---------- */
  function initPackages() {
    $$("[data-package]").forEach(function (a) {
      a.addEventListener("click", function () {
        var pkg = a.getAttribute("data-package");
        $("#f-package").value = pkg;
        var msg = $("#f-message");
        if (!msg.value) msg.value = "Package: " + pkg + "\n\n";
      });
    });
  }

  /* ---------- Contact form ---------- */
  function formSubmitAction() {
    var endpoint = CFG.formEndpoint || "";
    if (endpoint) return endpoint.replace("https://formsubmit.co/ajax/", "https://formsubmit.co/");
    return CFG.email ? "https://formsubmit.co/" + CFG.email : "";
  }
  function inquiryText(form) {
    var lines = ["Zaki Production"];
    new FormData(form).forEach(function (v, k) {
      if (!v || k[0] === "_" || k === "consent" || k === "language") return;
      var field = form.elements.namedItem(k);
      var label = field && field.labels && field.labels[0];
      lines.push((label ? label.textContent.trim() : k) + ": " + v);
    });
    return lines.join("\n");
  }
  function showFormFallback(form, status) {
    var copy = {
      en: {
        lead: "The request could not be sent automatically. Open WhatsApp or email with your details filled in, then press Send.",
        wa: "WhatsApp",
        email: "Email"
      },
      nl: {
        lead: "De aanvraag kon niet automatisch worden verzonden. Open WhatsApp of e-mail met je gegevens, en druk daarna op Verzenden.",
        wa: "WhatsApp",
        email: "E-mail"
      },
      so: {
        lead: "Codsiga si toos ah looma diri karin. Fur WhatsApp ama iimayl oo xogtaadu ku jirto, kadibna taabo Dir.",
        wa: "WhatsApp",
        email: "Iimayl"
      }
    };
    var labels = copy[currentLang] || copy.en;
    var body = inquiryText(form);
    status.className = "form-status err";
    status.replaceChildren();
    status.appendChild(document.createTextNode(labels.lead));
    var actions = document.createElement("span");
    actions.className = "form-fallback";
    [
      [labels.wa, "https://wa.me/" + CFG.whatsappNumber + "?text=" + encodeURIComponent(body), true],
      [labels.email, "mailto:" + CFG.email + "?subject=" + encodeURIComponent("Zaki Production quote request") + "&body=" + encodeURIComponent(body), false]
    ].forEach(function (item) {
      var link = document.createElement("a");
      link.href = item[1];
      link.textContent = item[0];
      link.className = "btn btn-gold";
      if (item[2]) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
      actions.appendChild(link);
    });
    status.appendChild(actions);
    status.scrollIntoView({ block: "nearest" });
  }
  function initForm() {
    var form = $("#quote-form");
    if (!form) return;
    var btn = $("button[type=submit]", form);
    var status = $("#form-status");
    var next = $("#f-next");
    var replyTo = $("#f-replyto");
    form.method = "post";
    form.removeAttribute("target");
    form.action = formSubmitAction();
    if (next && /^https?:$/.test(location.protocol)) {
      var back = new URL(location.href);
      back.searchParams.set("sent", "1");
      back.hash = "contact";
      next.value = back.toString();
    }

    var params = new URLSearchParams(location.search);
    if (params.get("sent") === "1") {
      status.className = "form-status ok";
      status.textContent = t("form.ok");
      form.reset();
      params.delete("sent");
      var clean = location.pathname + (params.toString() ? "?" + params.toString() : "") + "#contact";
      history.replaceState({}, "", clean);
      status.scrollIntoView({ block: "nearest" });
      track("generate_lead", {});
    }

    window.addEventListener("pageshow", function () {
      btn.disabled = false;
      btn.textContent = t("form.submit");
    });

    form.addEventListener("submit", function (event) {
      status.className = "form-status";
      if (!params.get("sent")) status.textContent = "";
      if (form.elements._honey && form.elements._honey.value) {
        event.preventDefault();
        return;
      }
      var phone = form.elements.phone;
      var value = phone.value.trim();
      if (value && (!/^\+?[\d\s().-]+$/.test(value) || !/^\d{6,15}$/.test(value.replace(/\D/g, "")))) {
        event.preventDefault();
        phone.setCustomValidity(({nl:"Vul een geldig telefoonnummer in.",so:"Geli lambar telefoon oo sax ah."})[currentLang] || "Enter a valid phone number or leave it blank.");
        phone.reportValidity();
        return;
      }
      if (form.elements.language) form.elements.language.value = currentLang;
      if (replyTo && form.elements.email) replyTo.value = form.elements.email.value;
      if (!navigator.onLine) {
        event.preventDefault();
        showFormFallback(form, status);
        return;
      }
      btn.disabled = true;
      btn.textContent = t("form.sending");
      // Native POST lets the browser complete FormSubmit confirmation, captcha,
      // or a security check. A background fetch cannot do that, which is why
      // earlier AJAX attempts ended as "delivery could not be confirmed".
    });
    form.elements.phone.addEventListener("input", function () { this.setCustomValidity(""); });
  }

  /* ---------- Cookie consent + analytics (GA4 / Meta Pixel) ---------- */
  var consent = null;
  function track(event, params) {
    if (window.gtag) window.gtag("event", event, params || {});
    if (window.fbq) window.fbq("track", event === "generate_lead" ? "Lead" : "Contact");
  }
  function loadGA(id) {
    if (!id || window.gtag) return;
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true });
  }
  function loadPixel(id) {
    if (!id || window.fbq) return;
    /* Standard Meta Pixel snippet */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", id); window.fbq("track", "PageView");
  }
  function applyConsent(c) {
    consent = c;
    if (c.analytics) loadGA(CFG.googleAnalyticsId);
    if (c.marketing) loadPixel(CFG.metaPixelId);
  }
  function initCookies() {
    var banner = $("#cookie"), prefs = $("#cookie-prefs");
    var boxA = $("#c-analytics"), boxM = $("#c-marketing");
    var saveBtn = $("#c-save"), customBtn = $("#c-custom");

    function save(c) {
      store.set("zp-consent", JSON.stringify({ analytics: c.analytics, marketing: c.marketing, ts: Date.now() }));
      hide(); applyConsent(c);
    }
    function show(custom) {
      banner.hidden = false; document.body.classList.add("cookie-open");
      prefs.hidden = !custom; saveBtn.hidden = !custom; customBtn.hidden = !!custom;
      if (consent) { boxA.checked = consent.analytics; boxM.checked = consent.marketing; }
      requestAnimationFrame(function () { doc.style.setProperty("--cookie-h", (window.innerWidth < 560 ? banner.offsetHeight + 12 : 0) + "px"); });
    }
    function hide() { banner.hidden = true; document.body.classList.remove("cookie-open"); }

    $("#c-accept").addEventListener("click", function () { save({ analytics: true, marketing: true }); });
    $("#c-reject").addEventListener("click", function () { save({ analytics: false, marketing: false }); });
    customBtn.addEventListener("click", function () { show(true); boxA.focus(); });
    saveBtn.addEventListener("click", function () { save({ analytics: boxA.checked, marketing: boxM.checked }); });
    $("#cookie-settings").addEventListener("click", function () { show(true); });

    var saved = null;
    try { saved = JSON.parse(store.get("zp-consent")); } catch (e) {}
    // Re-ask after 6 months, as recommended by the Belgian DPA
    if (saved && Date.now() - saved.ts < 1000 * 60 * 60 * 24 * 182) applyConsent(saved);
    else setTimeout(function () { show(false); }, 1200);
  }

  /* ---------- Track WhatsApp/email clicks as contacts ---------- */
  function initClickTracking() {
    $$('[data-href="whatsapp"], [data-href="email"]').forEach(function (a) {
      a.addEventListener("click", function () { track("contact_click", { method: a.getAttribute("data-href") }); });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initConfig();
    initI18n();
    initHeader();
    initHero();
    initReveal();
    initFilters();
    initLightbox();
    initCarousel();
    initPackages();
    initForm();
    initCookies();
    initClickTracking();
  });
})();
