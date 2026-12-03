(function () {
  "use strict";

  var TOUR_DONE_KEY = "prova-tour-done";
  var TOUR_STEP_KEY = "prova-tour-step";
  var TOUR_ACTIVE_KEY = "prova-tour-active";
  var PATH_SHOWN_KEY = "prova-path-shown";
  var PATH_CHOICE_KEY = "prova-path-choice";
  var UNLOCK_KEY = "prova-unlocked";

  // Step index for the first employer-focused stop (channels on strategy).
  var EMPLOYER_TOUR_START = 5;
  // Last candidate-facing content stop before jumping to "done" on the candidate path.
  var CANDIDATE_TOUR_END = 4;

  var page = (document.body && document.body.getAttribute("data-page")) || "careers";

  var STEPS = [
    {
      id: "welcome",
      page: "any",
      title: "Welcome to milestone3.hrm",
      body: "This preview has three ways in: candidate careers (EVP, realistic job preview, hiring process), employer/founder strategy (channels, ads, Meta, timeline, HubSpot CRM), or a full site tour of both.",
      selector: null
    },
    {
      id: "evp",
      page: "careers",
      title: "Employer value proposition",
      body: "Why Prova: founder mentorship, real company impact, and an education mission, framed for candidates who won’t win a salary war against bigger Lehi firms.",
      selector: "#why",
      href: "index.html#why"
    },
    {
      id: "rjp",
      page: "careers",
      title: "Realistic job preview",
      body: "Honest barriers (cold outreach, rejection, commission, on-site Lehi) plus counters so candidates can self-select before they apply.",
      selector: "#reality",
      href: "index.html#reality"
    },
    {
      id: "hiring",
      page: "careers",
      title: "Hiring process",
      body: "A seven-step path from resume screen through offer, with evaluation weights and a ~10–11 week posting-to-offer cadence.",
      selector: "#process",
      href: "index.html#process"
    },
    {
      id: "employers",
      page: "careers",
      title: "For employers & founders",
      body: "The business strategy lives on its own page: sourcing channels, advertising, Meta as an additive passive channel, HubSpot readiness, and the hiring timeline. Use the header chip anytime.",
      selector: "#employers",
      href: "index.html#employers"
    },
    {
      id: "channels",
      page: "strategy",
      title: "Sourcing & channel map",
      body: "Primary active boards plus Meta near the top as a high-priority additive passive channel, then the rest of the consulting proposal channel plan.",
      selector: "#channels",
      href: "strategy.html#channels"
    },
    {
      id: "ads",
      page: "strategy",
      title: "Ads & Meta (additive)",
      body: "Advertising plan with Meta as a high-priority additive passive supplement alongside primary boards—not in the original proposal budgets.",
      selector: "#ads",
      href: "strategy.html#ads"
    },
    {
      id: "timeline",
      page: "strategy",
      title: "Hiring timeline",
      body: "Proposal §4.1 phases with an interactive planning simulator: adjust sourcing, screens, assessments, and offer weeks — offer date, start date, and weeks-to-offer stay in sync. Defaults match the consulting plan.",
      selector: "#timeline",
      href: "strategy.html#timeline"
    },
    {
      id: "crm",
      page: "crm",
      title: "HubSpot CRM readiness",
      body: "Recruiting CRM view: connection status, pipeline stages, and sample-or-live HubSpot data for SDR hiring.",
      selector: "#connect",
      href: "crm.html#connect"
    },
    {
      id: "done",
      page: "any",
      title: "You’re set",
      body: "Replay this tour anytime from the header. Candidates stay on the careers story; employers/founders use Strategy and Recruiting CRM; Full site tour covers both.",
      selector: null
    }
  ];

  var DONE_INDEX = STEPS.length - 1;
  var highlightSelector = null;
  var scrollRaf = null;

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
      /* ignore quota / private mode */
    }
  }

  function storageRemove(store, key) {
    try {
      store.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  function tourDone() {
    return storageGet(localStorage, TOUR_DONE_KEY) === "1";
  }

  function markTourDone() {
    storageSet(localStorage, TOUR_DONE_KEY, "1");
    storageRemove(sessionStorage, TOUR_ACTIVE_KEY);
    storageRemove(sessionStorage, TOUR_STEP_KEY);
  }

  function pathChoice() {
    var raw = storageGet(sessionStorage, PATH_CHOICE_KEY);
    if (raw === "employer" || raw === "full" || raw === "candidate") return raw;
    return "candidate";
  }

  function currentStepIndex() {
    var raw = storageGet(sessionStorage, TOUR_STEP_KEY);
    var n = raw == null ? 0 : parseInt(raw, 10);
    if (isNaN(n) || n < 0) return 0;
    if (n >= STEPS.length) return STEPS.length - 1;
    return n;
  }

  function setStepIndex(i) {
    storageSet(sessionStorage, TOUR_STEP_KEY, String(i));
  }

  function tourFloor() {
    return pathChoice() === "employer" ? EMPLOYER_TOUR_START : 0;
  }

  function progressMeta(i) {
    var choice = pathChoice();
    if (choice === "employer") {
      var employerTotal = DONE_INDEX - EMPLOYER_TOUR_START + 1;
      var employerShown = i >= DONE_INDEX ? employerTotal : i - EMPLOYER_TOUR_START + 1;
      if (employerShown < 1) employerShown = 1;
      return { shown: employerShown, total: employerTotal };
    }
    if (choice === "candidate") {
      // welcome → employers, then done (skip strategy/crm stops)
      var candidateTotal = CANDIDATE_TOUR_END + 2; // 0..4 + done
      var candidateShown =
        i >= DONE_INDEX ? candidateTotal : Math.min(i, CANDIDATE_TOUR_END) + 1;
      return { shown: candidateShown, total: candidateTotal };
    }
    return { shown: i + 1, total: STEPS.length };
  }

  function nextStepIndex(i) {
    var choice = pathChoice();
    if (i >= DONE_INDEX) return STEPS.length;
    if (choice === "candidate" && i === CANDIDATE_TOUR_END) return DONE_INDEX;
    return i + 1;
  }

  function prevStepIndex(i) {
    var choice = pathChoice();
    var floor = tourFloor();
    if (choice === "candidate" && i === DONE_INDEX) return CANDIDATE_TOUR_END;
    if (i <= floor) return floor;
    return i - 1;
  }

  function pageFile() {
    if (page === "strategy") return "strategy.html";
    if (page === "crm") return "crm.html";
    return "index.html";
  }

  function scrollTargetIntoView(el) {
    if (!el || typeof el.scrollIntoView !== "function") return;
    // Prefer start so tall sections keep their heading in view; users can
    // still scroll manually to see the rest while the tour panel stays up.
    try {
      el.scrollIntoView({ behavior: "smooth", block: "start", inline: "nearest" });
    } catch (e) {
      el.scrollIntoView(true);
    }
  }

  function navigateForStep(step) {
    if (!step.href) return false;
    var targetPage = "careers";
    if (step.href.indexOf("strategy.html") === 0) targetPage = "strategy";
    else if (step.href.indexOf("crm.html") === 0) targetPage = "crm";
    if (targetPage !== page) {
      storageSet(sessionStorage, TOUR_ACTIVE_KEY, "1");
      window.location.href = step.href;
      return true;
    }
    if (step.selector) {
      var el = document.querySelector(step.selector);
      if (el) scrollTargetIntoView(el);
    }
    return false;
  }

  /* —— Path chooser —— */
  var chooserEl = null;
  var chooserLastFocus = null;

  function ensureChooser() {
    if (chooserEl) return chooserEl;
    chooserEl = document.createElement("div");
    chooserEl.id = "path-chooser";
    chooserEl.className = "path-chooser";
    chooserEl.hidden = true;
    chooserEl.setAttribute("role", "dialog");
    chooserEl.setAttribute("aria-modal", "true");
    chooserEl.setAttribute("aria-labelledby", "path-chooser-title");
    chooserEl.innerHTML =
      '<div class="path-chooser__backdrop" data-path-dismiss="1"></div>' +
      '<div class="path-chooser__panel" role="document">' +
      '  <p class="path-chooser__eyebrow">Choose a path</p>' +
      '  <h2 id="path-chooser-title" class="path-chooser__title">Who is this visit for?</h2>' +
      '  <p class="path-chooser__copy">Recommended: take the full walkthrough. Or jump straight to candidate careers or employer strategy.</p>' +
      '  <div class="path-chooser__actions">' +
      '    <button type="button" class="path-card path-card--full path-card--recommended" data-path="full" aria-describedby="path-full-hint">' +
      '      <span class="path-card__kicker">Recommended · default</span>' +
      '      <span class="path-card__title">Full site tour</span>' +
      '      <span class="path-card__desc">All of the website: candidate job content first, then employer strategy, Meta, timeline, and HubSpot CRM.</span>' +
      '      <span id="path-full-hint" class="path-card__hint">Best first visit — covers both sides</span>' +
      "    </button>" +
      '    <button type="button" class="path-card" data-path="candidate">' +
      '      <span class="path-card__kicker">Candidate</span>' +
      '      <span class="path-card__title">Candidate careers</span>' +
      '      <span class="path-card__desc">EVP, realistic job preview, and hiring process for the Founding SDR role.</span>' +
      "    </button>" +
      '    <button type="button" class="path-card path-card--employer" data-path="employer">' +
      '      <span class="path-card__kicker">Business</span>' +
      '      <span class="path-card__title">For employers / founders</span>' +
      '      <span class="path-card__desc">Channels, ads, Meta additive reach, timeline, and HubSpot CRM readiness.</span>' +
      "    </button>" +
      "  </div>" +
      '  <button type="button" class="path-chooser__skip" data-path-dismiss="1">Stay on this page</button>' +
      "</div>";
    document.body.appendChild(chooserEl);

    // Direct listeners on each path card (more reliable than nested-target delegation).
    var pathButtons = chooserEl.querySelectorAll("[data-path]");
    for (var i = 0; i < pathButtons.length; i++) {
      pathButtons[i].addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var btn = event.currentTarget;
        choosePath(btn.getAttribute("data-path"));
      });
    }

    chooserEl.addEventListener("click", function (event) {
      var t = event.target;
      if (!t) return;
      if (t.nodeType === 3) t = t.parentElement;
      if (!t || !t.closest) return;
      // Path cards handled above; only dismiss here.
      if (t.closest("[data-path]")) return;
      if (t.closest("[data-path-dismiss]")) {
        dismissChooser();
      }
    });

    return chooserEl;
  }

  function showChooser() {
    var el = ensureChooser();
    chooserLastFocus = document.activeElement;
    el.hidden = false;
    document.body.classList.add("is-path-chooser-open");
    window.setTimeout(function () {
      var preferred = el.querySelector('[data-path="full"]') || el.querySelector("[data-path]");
      if (preferred) preferred.focus();
    }, 40);
  }

  function hideChooser() {
    if (!chooserEl) return;
    chooserEl.hidden = true;
    document.body.classList.remove("is-path-chooser-open");
    if (chooserLastFocus && typeof chooserLastFocus.focus === "function") {
      try {
        chooserLastFocus.focus();
      } catch (e) {
        /* ignore */
      }
    }
  }

  function dismissChooser() {
    storageSet(sessionStorage, PATH_SHOWN_KEY, "1");
    hideChooser();
    maybeStartTourSoon(false);
  }

  function choosePath(path) {
    storageSet(sessionStorage, PATH_SHOWN_KEY, "1");
    var normalized =
      path === "employer" ? "employer" : path === "full" ? "full" : "candidate";
    storageSet(sessionStorage, PATH_CHOICE_KEY, normalized);
    hideChooser();

    // Path pick is an explicit start: always launch that walkthrough, even if a
    // prior visit marked the tour done in localStorage (that used to no-op Full site).
    storageRemove(localStorage, TOUR_DONE_KEY);
    storageSet(sessionStorage, TOUR_ACTIVE_KEY, "1");

    if (normalized === "employer") {
      setStepIndex(EMPLOYER_TOUR_START);
      if (page !== "strategy") {
        window.location.href = "strategy.html#channels";
        return;
      }
      window.setTimeout(function () {
        startTour(false);
      }, 280);
      return;
    }

    // full or candidate: welcome → … on careers
    setStepIndex(0);
    if (page !== "careers") {
      window.location.href = "index.html";
      return;
    }
    window.setTimeout(function () {
      startTour(false);
    }, 280);
  }

  function maybeStartTourSoon(navigating) {
    if (navigating) {
      if (!tourDone()) storageSet(sessionStorage, TOUR_ACTIVE_KEY, "1");
      return;
    }
    if (!tourDone()) {
      window.setTimeout(function () {
        startTour(false);
      }, 280);
    }
  }

  /* —— Tour UI —— */
  var tourRoot = null;
  var tourSpotlight = null;
  var tourPanel = null;
  var tourLastFocus = null;
  var tourRunning = false;

  function ensureTourDom() {
    if (tourRoot) return;
    tourSpotlight = document.createElement("div");
    tourSpotlight.className = "tour-spotlight";
    tourSpotlight.hidden = true;
    tourSpotlight.setAttribute("aria-hidden", "true");

    tourRoot = document.createElement("div");
    tourRoot.id = "site-tour";
    tourRoot.className = "site-tour";
    tourRoot.hidden = true;
    tourRoot.setAttribute("role", "dialog");
    tourRoot.setAttribute("aria-modal", "true");
    tourRoot.setAttribute("aria-labelledby", "site-tour-title");
    tourRoot.setAttribute("aria-describedby", "site-tour-body");
    tourRoot.innerHTML =
      '<div class="site-tour__scrim" data-tour-skip="1"></div>' +
      '<div class="site-tour__panel" role="document">' +
      '  <p class="site-tour__progress" id="site-tour-progress"></p>' +
      '  <h2 id="site-tour-title" class="site-tour__title"></h2>' +
      '  <p id="site-tour-body" class="site-tour__body"></p>' +
      '  <div class="site-tour__actions">' +
      '    <button type="button" class="btn btn--text" data-tour-skip="1">Skip</button>' +
      '    <div class="site-tour__nav">' +
      '      <button type="button" class="btn btn--ghost btn--sm" data-tour-back="1">Back</button>' +
      '      <button type="button" class="btn btn--primary btn--sm" data-tour-next="1">Next</button>' +
      "    </div>" +
      "  </div>" +
      "</div>";

    document.body.appendChild(tourSpotlight);
    document.body.appendChild(tourRoot);

    tourPanel = tourRoot.querySelector(".site-tour__panel");

    tourRoot.addEventListener("click", function (event) {
      var t = event.target;
      if (!t || !t.closest) return;
      if (t.closest("[data-tour-skip]")) {
        endTour(true);
        return;
      }
      if (t.closest("[data-tour-back]")) {
        goTour(-1);
        return;
      }
      if (t.closest("[data-tour-next]")) {
        goTour(1);
      }
    });
  }

  function clearHighlight() {
    var prev = document.querySelectorAll(".tour-target");
    for (var i = 0; i < prev.length; i++) {
      prev[i].classList.remove("tour-target");
    }
    highlightSelector = null;
    if (tourSpotlight) {
      tourSpotlight.hidden = true;
      tourSpotlight.style.cssText = "";
    }
  }

  function positionSpotlight(el) {
    if (!tourSpotlight || !el) return;
    var rect = el.getBoundingClientRect();
    var pad = 10;
    tourSpotlight.hidden = false;
    tourSpotlight.style.top = Math.max(0, rect.top + window.scrollY - pad) + "px";
    tourSpotlight.style.left = Math.max(0, rect.left + window.scrollX - pad) + "px";
    tourSpotlight.style.width = rect.width + pad * 2 + "px";
    tourSpotlight.style.height = rect.height + pad * 2 + "px";
  }

  function highlight(selector, opts) {
    clearHighlight();
    if (!selector) return;
    var el = document.querySelector(selector);
    if (!el) return;
    highlightSelector = selector;
    el.classList.add("tour-target");
    var shouldScroll = !opts || opts.scroll !== false;
    if (shouldScroll) scrollTargetIntoView(el);
    positionSpotlight(el);
    // Re-measure after smooth scroll settles so tall sections stay framed.
    window.setTimeout(function () {
      if (highlightSelector === selector) {
        var again = document.querySelector(selector);
        if (again) positionSpotlight(again);
      }
    }, 320);
    window.setTimeout(function () {
      if (highlightSelector === selector) {
        var again = document.querySelector(selector);
        if (again) positionSpotlight(again);
      }
    }, 700);
  }

  function syncSpotlightFromScroll() {
    if (!tourRunning || !highlightSelector) return;
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = null;
      var el = document.querySelector(highlightSelector);
      if (el) positionSpotlight(el);
    });
  }

  function renderTourStep() {
    var i = currentStepIndex();
    var step = STEPS[i];
    if (!step) {
      endTour(true);
      return;
    }

    // If this step belongs on another page, navigate first
    if (step.page !== "any" && step.page !== page) {
      if (navigateForStep(step)) return;
    } else if (step.selector && step.page === page) {
      navigateForStep(step);
    }

    ensureTourDom();
    tourRoot.hidden = false;
    document.body.classList.add("is-tour-open");
    tourRunning = true;
    storageSet(sessionStorage, TOUR_ACTIVE_KEY, "1");

    var progress = tourRoot.querySelector("#site-tour-progress");
    var title = tourRoot.querySelector("#site-tour-title");
    var body = tourRoot.querySelector("#site-tour-body");
    var backBtn = tourRoot.querySelector("[data-tour-back]");
    var nextBtn = tourRoot.querySelector("[data-tour-next]");

    if (progress) {
      var meta = progressMeta(i);
      progress.textContent = "Step " + meta.shown + " of " + meta.total;
    }
    if (title) title.textContent = step.title;
    if (body) body.textContent = step.body;
    if (backBtn) backBtn.disabled = i <= tourFloor();
    if (nextBtn) nextBtn.textContent = i === DONE_INDEX ? "Finish" : "Next";

    if (step.page === page || step.page === "any") {
      // navigateForStep already scrolled; highlight re-frames without a second jump
      // unless we still need the first scroll (selector-only steps).
      highlight(step.selector, { scroll: true });
    } else {
      clearHighlight();
    }

    window.setTimeout(function () {
      if (nextBtn) nextBtn.focus();
    }, 50);
  }

  function goTour(delta) {
    var i = currentStepIndex();
    var next = delta < 0 ? prevStepIndex(i) : nextStepIndex(i);
    if (delta < 0 && next === i) return;
    if (next >= STEPS.length) {
      endTour(true);
      return;
    }
    setStepIndex(next);
    var step = STEPS[next];
    if (step.page !== "any" && step.page !== page && step.href) {
      storageSet(sessionStorage, TOUR_ACTIVE_KEY, "1");
      window.location.href = step.href;
      return;
    }
    renderTourStep();
  }

  function endTour(markDone) {
    tourRunning = false;
    clearHighlight();
    if (tourRoot) tourRoot.hidden = true;
    document.body.classList.remove("is-tour-open");
    if (markDone) markTourDone();
    else {
      storageRemove(sessionStorage, TOUR_ACTIVE_KEY);
      storageRemove(sessionStorage, TOUR_STEP_KEY);
    }
    if (tourLastFocus && typeof tourLastFocus.focus === "function") {
      try {
        tourLastFocus.focus();
      } catch (e) {
        /* ignore */
      }
    }
  }

  function startTour(force) {
    if (!force && tourDone() && storageGet(sessionStorage, TOUR_ACTIVE_KEY) !== "1") {
      return;
    }
    ensureTourDom();
    tourLastFocus = document.activeElement;
    if (force) {
      storageRemove(localStorage, TOUR_DONE_KEY);
      // Replay walks the full site so every stop is reachable from the header.
      storageSet(sessionStorage, PATH_CHOICE_KEY, "full");
      setStepIndex(0);
    } else if (storageGet(sessionStorage, TOUR_STEP_KEY) == null) {
      setStepIndex(tourFloor());
    }
    storageSet(sessionStorage, TOUR_ACTIVE_KEY, "1");
    renderTourStep();
  }

  function onKeydown(event) {
    if (chooserEl && !chooserEl.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissChooser();
        return;
      }
      if (event.key === "Tab") {
        trapFocus(event, chooserEl);
      }
      return;
    }
    if (tourRunning && tourRoot && !tourRoot.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        endTour(true);
        return;
      }
      if (event.key === "ArrowRight" || event.key === "Enter") {
        if (event.target && event.target.getAttribute && event.target.getAttribute("data-tour-back")) {
          /* let button handle */
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goTour(1);
        }
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTour(-1);
      }
      if (event.key === "Tab") {
        trapFocus(event, tourRoot);
      }
    }
  }

  function trapFocus(event, root) {
    var focusable = root.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function wireReplayButtons() {
    var buttons = document.querySelectorAll("[data-replay-tour]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        event.preventDefault();
        if (chooserEl && !chooserEl.hidden) hideChooser();
        // Exit Presenter View if it is open so Replay tour stays distinct.
        try {
          sessionStorage.removeItem("prova-presenter-active");
          sessionStorage.removeItem("prova-presenter-step");
        } catch (e) {
          /* ignore */
        }
        document.body.classList.remove("is-presenter-open");
        var presenter = document.getElementById("presenter-view");
        if (presenter) presenter.hidden = true;
        storageSet(sessionStorage, PATH_SHOWN_KEY, "1");
        startTour(true);
      });
    }
  }

  /**
   * Called by gate.js after a successful password unlock.
   * Shows path chooser once per session, then auto-starts the tour if needed.
   */
  function onUnlocked(isFreshUnlock) {
    storageSet(sessionStorage, UNLOCK_KEY, "1");

    // Presenter View owns the session when mid-deck; skip path chooser / tour.
    if (storageGet(sessionStorage, "prova-presenter-active") === "1") {
      return;
    }

    var pathShown = storageGet(sessionStorage, PATH_SHOWN_KEY) === "1";
    var resumeTour = storageGet(sessionStorage, TOUR_ACTIVE_KEY) === "1" && !tourDone();

    if (resumeTour) {
      // Continuing a cross-page tour; skip chooser
      window.setTimeout(function () {
        startTour(false);
      }, 200);
      return;
    }

    if (isFreshUnlock && !pathShown) {
      showChooser();
      return;
    }

    if (isFreshUnlock && !tourDone()) {
      window.setTimeout(function () {
        startTour(false);
      }, 280);
    }
  }

  // Expose for gate.js
  window.ProvaSiteUX = {
    onUnlocked: onUnlocked,
    startTour: startTour,
    unlockKey: UNLOCK_KEY,
    isTourDone: tourDone
  };

  document.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", syncSpotlightFromScroll);
  window.addEventListener("scroll", syncSpotlightFromScroll, { passive: true });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireReplayButtons);
  } else {
    wireReplayButtons();
  }
})();
