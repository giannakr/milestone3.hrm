(function () {
  "use strict";

  var ACTIVE_KEY = "prova-presenter-active";
  var STEP_KEY = "prova-presenter-step";
  var UNLOCK_KEY = "prova-unlocked";

  var page = (document.body && document.body.getAttribute("data-page")) || "careers";

  var STEPS = [
    {
      id: "intro",
      page: "careers",
      title: "Careers intro",
      body: "Open with the Founding SDR story: on-site in Lehi, founder mentorship, and an honest preview before anyone applies.",
      selector: "#top .hero__inner",
      href: "index.html#top"
    },
    {
      id: "why",
      page: "careers",
      title: "Why Prova",
      body: "Three differentiators against bigger Lehi firms: founder mentorship, real company impact, and an education mission.",
      selector: "#why",
      href: "index.html#why"
    },
    {
      id: "audience",
      page: "careers",
      title: "Who this fits",
      body: "New grads, former educators, and experienced reps — three audiences the posting and ads speak to directly.",
      selector: "#audience",
      href: "index.html#audience"
    },
    {
      id: "role",
      page: "careers",
      title: "The role",
      body: "How the SDR spends time, what success looks like, and the basics (pay, reporting line, start timing).",
      selector: "#role",
      href: "index.html#role"
    },
    {
      id: "reality",
      page: "careers",
      title: "Realistic job preview",
      body: "Cold outreach, rejection, commission pay, and on-site Lehi — said up front so candidates can self-select.",
      selector: "#reality",
      href: "index.html#reality"
    },
    {
      id: "reframe",
      page: "careers",
      title: "Why that still might fit",
      body: "Same barriers, real counters: coached outreach, expected no’s, commission upside, and in-person mentorship.",
      selector: "#rjp-reframe",
      href: "index.html#rjp-reframe"
    },
    {
      id: "process",
      page: "careers",
      title: "Hiring process",
      body: "Seven steps from resume screen through offer on a roughly 10–11 week posting-to-offer cadence.",
      selector: "#process",
      href: "index.html#process"
    },
    {
      id: "weights",
      page: "careers",
      title: "Evaluation weights",
      body: "Mock demo 35%, structured interview 30%, written exercise 20%, references 15% — ties favor coachability.",
      selector: "#eval-weights",
      href: "index.html#eval-weights"
    },
    {
      id: "strategy",
      page: "strategy",
      title: "Employer strategy",
      body: "Shift to the consulting proposal: how Prova finds the Founding SDR across channels, ads, CRM, and timeline.",
      selector: "#strategy-top",
      href: "strategy.html#strategy-top"
    },
    {
      id: "sourcing",
      page: "strategy",
      title: "Active and passive",
      body: "Active job boards for people already looking, plus Meta as a high-priority additive passive channel.",
      selector: "#sourcing",
      href: "strategy.html#sourcing"
    },
    {
      id: "channels",
      page: "strategy",
      title: "Channel map",
      body: "Campus, Handshake, LinkedIn, Meta, Silicon Slopes, and the rest of the proposal channel plan.",
      selector: "#channels",
      href: "strategy.html#channels"
    },
    {
      id: "ads",
      page: "strategy",
      title: "Advertising strategy",
      body: "Founding SDR Program messaging, creative by audience, who to target, and January–May campaign timing.",
      selector: "#ads",
      href: "strategy.html#ads"
    },
    {
      id: "budget",
      page: "strategy",
      title: "Budget allocation",
      body: "Proposal spend lines for LinkedIn, Handshake, Indeed, fairs, and referrals — Meta stays additive, not in these figures.",
      selector: "#budget",
      href: "strategy.html#budget"
    },
    {
      id: "crm",
      page: "crm",
      title: "Recruiting CRM",
      body: "HubSpot readiness: private-app connection path, server-side token, and sample-or-live recruiting view.",
      selector: "#crm-top",
      href: "crm.html#crm-top"
    },
    {
      id: "pipeline",
      page: "crm",
      title: "Sample candidates & pipeline",
      body: "SDR hiring candidates and deal stages — live when HubSpot is connected, labeled sample data otherwise.",
      selector: "#pipeline",
      href: "crm.html#pipeline"
    },
    {
      id: "timeline",
      page: "strategy",
      title: "Implementation timeline",
      body: "Back on strategy: §4.1 phases with the interactive planning simulator from first post through August push.",
      selector: "#timeline",
      href: "strategy.html#timeline"
    },
    {
      id: "close",
      page: "careers",
      title: "Closing",
      body: "Return to careers home to close: the candidate story, the employer plan, and a clear next step for review.",
      selector: "#top .hero__inner",
      href: "index.html#top"
    }
  ];

  var TOTAL = STEPS.length;
  var running = false;
  var root = null;
  var mark = null;
  var highlightSelector = null;
  var scrollRaf = null;
  var lastFocus = null;

  function storageGet(store, key) {
    try {
      return store.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(store, key, value) {
    try {
      store.setItem(key, value);
    } catch (e) {
      /* ignore */
    }
  }

  function storageRemove(store, key) {
    try {
      store.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  function isActive() {
    return storageGet(sessionStorage, ACTIVE_KEY) === "1";
  }

  function currentIndex() {
    var raw = storageGet(sessionStorage, STEP_KEY);
    var n = raw == null ? 0 : parseInt(raw, 10);
    if (isNaN(n) || n < 0) return 0;
    if (n >= TOTAL) return TOTAL - 1;
    return n;
  }

  function setIndex(i) {
    storageSet(sessionStorage, STEP_KEY, String(i));
  }

  function headerOffset() {
    var bar = document.querySelector(".topbar");
    if (!bar) return 72;
    return Math.ceil(bar.getBoundingClientRect().height) + 12;
  }

  function scrollTargetIntoView(el, opts) {
    if (!el) return;
    opts = opts || {};
    if (opts.forceTop) {
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (e) {
        window.scrollTo(0, 0);
      }
      return;
    }
    var rect = el.getBoundingClientRect();
    var offset = headerOffset();
    var alreadyVisible =
      rect.top >= offset && rect.top < window.innerHeight * 0.55;
    if (alreadyVisible && rect.bottom <= window.innerHeight - 40) return;
    var y = rect.top + window.scrollY - offset;
    if (y < 0) y = 0;
    try {
      window.scrollTo({ top: y, behavior: "smooth" });
    } catch (e) {
      window.scrollTo(0, y);
    }
  }

  function navigateForStep(step) {
    if (!step.href) return false;
    var targetPage = "careers";
    if (step.href.indexOf("strategy.html") === 0) targetPage = "strategy";
    else if (step.href.indexOf("crm.html") === 0) targetPage = "crm";
    if (targetPage !== page) {
      storageSet(sessionStorage, ACTIVE_KEY, "1");
      window.location.href = step.href;
      return true;
    }
    if (step.selector) {
      var el = document.querySelector(step.selector);
      if (el) scrollTargetIntoView(el, { forceTop: step.id === "intro" || step.id === "close" });
    }
    return false;
  }

  function clearHighlight() {
    var prev = document.querySelectorAll(".presenter-target");
    for (var i = 0; i < prev.length; i++) {
      prev[i].classList.remove("presenter-target");
    }
    highlightSelector = null;
    if (mark) {
      mark.hidden = true;
      mark.style.cssText = "";
    }
  }

  function positionMark(el) {
    if (!mark || !el) return;
    var rect = el.getBoundingClientRect();
    var pad = 12;
    var minTop = headerOffset() + window.scrollY;
    var top = Math.max(minTop, rect.top + window.scrollY - pad);
    var bottom = rect.bottom + window.scrollY + pad;
    mark.hidden = false;
    mark.style.top = top + "px";
    mark.style.left = Math.max(0, rect.left + window.scrollX - pad) + "px";
    mark.style.width = rect.width + pad * 2 + "px";
    mark.style.height = Math.max(48, bottom - top) + "px";
  }

  function highlight(selector, opts) {
    clearHighlight();
    if (!selector) return;
    var el = document.querySelector(selector);
    if (!el) return;
    highlightSelector = selector;
    el.classList.add("presenter-target");
    scrollTargetIntoView(el, opts);
    positionMark(el);
    window.setTimeout(function () {
      if (highlightSelector === selector) {
        var again = document.querySelector(selector);
        if (again) positionMark(again);
      }
    }, 320);
    window.setTimeout(function () {
      if (highlightSelector === selector) {
        var again = document.querySelector(selector);
        if (again) positionMark(again);
      }
    }, 700);
  }

  function syncMarkFromScroll() {
    if (!running || !highlightSelector) return;
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = null;
      var el = document.querySelector(highlightSelector);
      if (el) positionMark(el);
    });
  }

  function podiumSvg() {
    return (
      '<svg class="presenter-podium__icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M4 19h16v2H4v-2zm2.2-3 1.3-8h9l1.3 8H6.2zM9 4.5c0-1.1.9-2 2-2h2c1.1 0 2 .9 2 2V6H9V4.5z"/>' +
      "</svg>"
    );
  }

  function ensureDom() {
    if (root) return;

    mark = document.createElement("div");
    mark.className = "presenter-mark";
    mark.hidden = true;
    mark.setAttribute("aria-hidden", "true");

    root = document.createElement("div");
    root.id = "presenter-view";
    root.className = "presenter-view";
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "false");
    root.setAttribute("aria-labelledby", "presenter-title");
    root.setAttribute("aria-describedby", "presenter-body");
    root.innerHTML =
      '<div class="presenter-view__chrome" role="document">' +
      '  <div class="presenter-view__brand">' +
      podiumSvg() +
      '    <span class="presenter-view__label">Presenter</span>' +
      '    <span class="presenter-view__progress" id="presenter-progress"></span>' +
      "  </div>" +
      '  <div class="presenter-view__copy">' +
      '    <h2 id="presenter-title" class="presenter-view__title"></h2>' +
      '    <p id="presenter-body" class="presenter-view__body"></p>' +
      "  </div>" +
      '  <div class="presenter-view__actions">' +
      '    <button type="button" class="btn btn--text presenter-view__exit" data-presenter-exit="1">Exit</button>' +
      '    <button type="button" class="btn btn--text" data-presenter-skip="1">Skip</button>' +
      '    <div class="presenter-view__nav">' +
      '      <button type="button" class="btn btn--ghost btn--sm" data-presenter-back="1">Back</button>' +
      '      <button type="button" class="btn btn--primary btn--sm" data-presenter-next="1">Next</button>' +
      "    </div>" +
      "  </div>" +
      '  <p class="presenter-view__hint">← → to move · Esc to exit · page stays scrollable</p>' +
      "</div>";

    document.body.appendChild(mark);
    document.body.appendChild(root);

    root.addEventListener("click", function (event) {
      var t = event.target;
      if (!t || !t.closest) return;
      if (t.closest("[data-presenter-exit]") || t.closest("[data-presenter-skip]")) {
        endPresenter();
        return;
      }
      if (t.closest("[data-presenter-back]")) {
        go(-1);
        return;
      }
      if (t.closest("[data-presenter-next]")) {
        go(1);
      }
    });
  }

  function pauseSiteTour() {
    try {
      sessionStorage.removeItem("prova-tour-active");
    } catch (e) {
      /* ignore */
    }
    document.body.classList.remove("is-tour-open");
    var tour = document.getElementById("site-tour");
    if (tour) tour.hidden = true;
    var spotlight = document.querySelector(".tour-spotlight");
    if (spotlight) spotlight.hidden = true;
    var targets = document.querySelectorAll(".tour-target");
    for (var i = 0; i < targets.length; i++) {
      targets[i].classList.remove("tour-target");
    }
    var chooser = document.getElementById("path-chooser");
    if (chooser) chooser.hidden = true;
    document.body.classList.remove("is-path-chooser-open");
  }

  function render() {
    var i = currentIndex();
    var step = STEPS[i];
    if (!step) {
      endPresenter();
      return;
    }

    if (step.page !== page) {
      if (navigateForStep(step)) return;
    } else if (step.selector) {
      navigateForStep(step);
    }

    ensureDom();
    root.hidden = false;
    document.body.classList.add("is-presenter-open");
    running = true;
    storageSet(sessionStorage, ACTIVE_KEY, "1");

    var progress = root.querySelector("#presenter-progress");
    var title = root.querySelector("#presenter-title");
    var body = root.querySelector("#presenter-body");
    var backBtn = root.querySelector("[data-presenter-back]");
    var nextBtn = root.querySelector("[data-presenter-next]");

    if (progress) progress.textContent = i + 1 + " / " + TOTAL;
    if (title) title.textContent = step.title;
    if (body) body.textContent = step.body;
    if (backBtn) backBtn.disabled = i <= 0;
    if (nextBtn) nextBtn.textContent = i === TOTAL - 1 ? "Finish" : "Next";

    if (step.page === page) {
      highlight(step.selector, { forceTop: step.id === "intro" || step.id === "close" });
    } else {
      clearHighlight();
    }

    window.setTimeout(function () {
      if (nextBtn) nextBtn.focus();
    }, 50);
  }

  function go(delta) {
    var i = currentIndex();
    var next = i + delta;
    if (delta < 0 && next < 0) return;
    if (next >= TOTAL) {
      endPresenter();
      return;
    }
    setIndex(next);
    var step = STEPS[next];
    if (step.page !== page && step.href) {
      storageSet(sessionStorage, ACTIVE_KEY, "1");
      window.location.href = step.href;
      return;
    }
    render();
  }

  function endPresenter() {
    running = false;
    clearHighlight();
    if (root) root.hidden = true;
    document.body.classList.remove("is-presenter-open");
    storageRemove(sessionStorage, ACTIVE_KEY);
    storageRemove(sessionStorage, STEP_KEY);
    syncLaunchButtons(false);
    if (lastFocus && typeof lastFocus.focus === "function") {
      try {
        lastFocus.focus();
      } catch (e) {
        /* ignore */
      }
    }
  }

  function startPresenter(force) {
    ensureDom();
    lastFocus = document.activeElement;
    pauseSiteTour();
    if (force) setIndex(0);
    else if (storageGet(sessionStorage, STEP_KEY) == null) setIndex(0);
    storageSet(sessionStorage, ACTIVE_KEY, "1");
    syncLaunchButtons(true);
    render();
  }

  function syncLaunchButtons(active) {
    var buttons = document.querySelectorAll("[data-presenter-launch]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", active ? "true" : "false");
      if (active) buttons[i].classList.add("is-active");
      else buttons[i].classList.remove("is-active");
    }
  }

  function wireLaunchButtons() {
    var buttons = document.querySelectorAll("[data-presenter-launch]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        event.preventDefault();
        if (running) {
          endPresenter();
          return;
        }
        startPresenter(true);
      });
    }
  }

  function onKeydown(event) {
    if (!running || !root || root.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      endPresenter();
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  }

  function maybeResume() {
    if (!isActive()) return;
    // Wait until site is unlocked / visible
    var site = document.getElementById("site");
    if (site && site.hidden) return;
    if (storageGet(sessionStorage, UNLOCK_KEY) !== "1") return;
    startPresenter(false);
  }

  // Prefer presenter resume over the path chooser / site tour when mid-deck.
  function wrapUnlockHook() {
    window.ProvaSiteUX = window.ProvaSiteUX || {};
    var prior = window.ProvaSiteUX.onUnlocked;
    window.ProvaSiteUX.onUnlocked = function (isFreshUnlock) {
      if (isActive()) {
        window.setTimeout(function () {
          startPresenter(false);
        }, 180);
        return;
      }
      if (typeof prior === "function") prior(isFreshUnlock);
    };
    window.ProvaSiteUX.startPresenter = function () {
      startPresenter(true);
    };
    window.ProvaSiteUX.isPresenterActive = isActive;
  }

  wrapUnlockHook();
  document.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", syncMarkFromScroll);
  window.addEventListener("scroll", syncMarkFromScroll, { passive: true });

  function boot() {
    wireLaunchButtons();
    maybeResume();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
