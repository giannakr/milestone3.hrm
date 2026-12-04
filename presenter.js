(function () {
  "use strict";

  var ACTIVE_KEY = "prova-presenter-active";
  var STEP_KEY = "prova-presenter-step";
  var UNLOCK_KEY = "prova-unlocked";

  var page = (document.body && document.body.getAttribute("data-page")) || "careers";

  // Section highlights for Presenter View (short cues, not script lines).
  var STEPS = [
    {
      id: "intro",
      page: "careers",
      title: "Careers intro",
      highlights: [
        "First dedicated SDR hire",
        "Compete with bigger Lehi tech",
        "Edge: access, ownership, mission",
        "One platform for candidates + Prova"
      ],
      selector: "#top .hero__inner",
      href: "index.html#top"
    },
    {
      id: "why",
      page: "careers",
      title: "Why Prova",
      highlights: [
        "Founder mentorship",
        "Real company impact",
        "Education mission"
      ],
      selector: "#why",
      href: "index.html#why"
    },
    {
      id: "audience",
      page: "careers",
      title: "Who this fits",
      highlights: [
        "New graduates",
        "Former educators",
        "Experienced reps"
      ],
      selector: "#audience",
      href: "index.html#audience"
    },
    {
      id: "role",
      page: "careers",
      title: "The role",
      highlights: [
        "~35% prospect · ~25% demos · ~20% close",
        "24+ demos / 5+ accounts per quarter",
        "Pay, reporting line, Lehi basics"
      ],
      selector: "#role",
      href: "index.html#role"
    },
    {
      id: "reality",
      page: "careers",
      title: "Realistic job preview",
      highlights: [
        "Cold outreach",
        "Rejection",
        "Commission pay",
        "On-site Lehi · no relocation help"
      ],
      selector: "#reality",
      href: "index.html#reality"
    },
    {
      id: "reframe",
      page: "careers",
      title: "Why that still might fit",
      highlights: [
        "Coached under “no”s",
        "Upside you can move",
        "In-person mentorship trade",
        "Self-selection"
      ],
      selector: "#rjp-reframe",
      href: "index.html#rjp-reframe"
    },
    {
      id: "process",
      page: "careers",
      title: "Hiring process",
      highlights: [
        "7 steps · screen → offer",
        "Written cold email + mock demo",
        "Coachability as through-line"
      ],
      selector: "#process",
      href: "index.html#process"
    },
    {
      id: "weights",
      page: "careers",
      title: "Evaluation weights",
      highlights: [
        "Demo 35% · Interview 30%",
        "Written 20% · Refs 15%",
        "Ties → coachability"
      ],
      selector: "#eval-weights",
      href: "index.html#eval-weights"
    },
    {
      id: "strategy",
      page: "strategy",
      title: "Employer strategy",
      highlights: [
        "Employer playbook page",
        "Proposal → usable resource",
        "Reach talent without overspend"
      ],
      selector: "#strategy-top",
      href: "strategy.html#strategy-top"
    },
    {
      id: "sourcing",
      page: "strategy",
      title: "Active and passive",
      highlights: [
        "Active: Handshake · LinkedIn · Silicon Slopes",
        "Passive: Meta (additive)",
        "Supplements boards — doesn’t replace"
      ],
      selector: "#sourcing",
      href: "strategy.html#sourcing"
    },
    {
      id: "channels",
      page: "strategy",
      title: "Channel map",
      highlights: [
        "Utah sales programs (UVU priority)",
        "Handshake · LinkedIn · Silicon Slopes",
        "Professor referrals Prova already has"
      ],
      selector: "#channels",
      href: "strategy.html#channels"
    },
    {
      id: "ads",
      page: "strategy",
      title: "Advertising strategy",
      highlights: [
        "Prova Founding SDR Program",
        "Same message · shift emphasis by audience",
        "Grads · educators · experienced reps"
      ],
      selector: "#ads",
      href: "strategy.html#ads"
    },
    {
      id: "budget",
      page: "strategy",
      title: "Budget allocation",
      highlights: [
        "Core ~$1,475–$2,150",
        "Fairs · LinkedIn · referrals",
        "Meta not in proposal figures"
      ],
      selector: "#budget",
      href: "strategy.html#budget"
    },
    {
      id: "crm",
      page: "crm",
      title: "Recruiting CRM",
      highlights: [
        "HubSpot over a separate ATS",
        "Centralize candidates & stages",
        "Fit for a single hire"
      ],
      selector: "#crm-top",
      href: "crm.html#crm-top"
    },
    {
      id: "pipeline",
      page: "crm",
      title: "Sample candidates & pipeline",
      highlights: [
        "Sample data (not live HubSpot yet)",
        "Stages · notes · next steps",
        "Connection path ready"
      ],
      selector: "#pipeline",
      href: "crm.html#pipeline"
    },
    {
      id: "timeline",
      page: "strategy",
      title: "Implementation timeline",
      highlights: [
        "Jan post → Feb fairs/screens",
        "Mar assess → mid-Mar offer",
        "May start · ramped for August"
      ],
      selector: "#timeline",
      href: "strategy.html#timeline"
    },
    {
      id: "close",
      page: "careers",
      title: "Closing",
      highlights: [
        "M1 analysis → M2 attract/select → M3 platform",
        "Next: apply destination · budget · HubSpot",
        "Foundation for first SDR + future hiring"
      ],
      selector: "#top .hero__inner",
      href: "index.html#top"
    }
  ];

  var TOTAL = STEPS.length;
  var running = false;
  var root = null;
  var chrome = null;
  var mark = null;
  var highlightSelector = null;
  var scrollRaf = null;
  var lastFocus = null;
  var lastDock = -1;
  var dockVelocity = 1;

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
    root.setAttribute("aria-describedby", "presenter-highlights");
    root.innerHTML =
      '<div class="presenter-view__chrome" role="document">' +
      '  <div class="presenter-view__brand">' +
      podiumSvg() +
      '    <span class="presenter-view__label">Presenter</span>' +
      '    <span class="presenter-view__progress" id="presenter-progress"></span>' +
      "  </div>" +
      '  <div class="presenter-view__copy">' +
      '    <h2 id="presenter-title" class="presenter-view__title"></h2>' +
      '    <ul id="presenter-highlights" class="presenter-view__highlights"></ul>' +
      "  </div>" +
      '  <div class="presenter-view__actions">' +
      '    <button type="button" class="btn btn--text presenter-view__exit" data-presenter-exit="1">Exit</button>' +
      '    <button type="button" class="btn btn--text" data-presenter-skip="1">Skip</button>' +
      '    <div class="presenter-view__nav">' +
      '      <button type="button" class="btn btn--ghost btn--sm" data-presenter-back="1">Back</button>' +
      '      <button type="button" class="btn btn--primary btn--sm" data-presenter-next="1">Next</button>' +
      "    </div>" +
      "  </div>" +
      '  <p class="presenter-view__hint">Space / → next · ← back · Esc exit</p>' +
      "</div>";

    document.body.appendChild(mark);
    document.body.appendChild(root);
    chrome = root.querySelector(".presenter-view__chrome");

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

  function rectsOverlap(a, b, pad) {
    pad = pad || 0;
    return !(
      a.right + pad <= b.left ||
      a.left - pad >= b.right ||
      a.bottom + pad <= b.top ||
      a.top - pad >= b.bottom
    );
  }

  function overlapArea(a, b) {
    var x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    var y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return x * y;
  }

  function dockCandidates(panelW, panelH) {
    var margin = 16;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var maxLeft = Math.max(margin, vw - panelW - margin);
    var maxTop = Math.max(margin, vh - panelH - margin);
    // Spot-to-spot docks (corners + mid sides) — DVD-style bounce path.
    return [
      { id: 0, left: margin, top: maxTop }, // bottom-left
      { id: 1, left: maxLeft, top: maxTop }, // bottom-right
      { id: 2, left: maxLeft, top: margin + headerOffset() }, // top-right
      { id: 3, left: margin, top: margin + headerOffset() }, // top-left
      { id: 4, left: margin, top: Math.round((vh - panelH) / 2) }, // mid-left
      { id: 5, left: maxLeft, top: Math.round((vh - panelH) / 2) } // mid-right
    ];
  }

  function pickDock(targetEl, opts) {
    opts = opts || {};
    if (!chrome) return null;
    var panelW = chrome.offsetWidth || Math.min(420, window.innerWidth - 32);
    var panelH = chrome.offsetHeight || 220;
    var docks = dockCandidates(panelW, panelH);
    var avoid = null;
    if (targetEl) {
      var r = targetEl.getBoundingClientRect();
      avoid = {
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom
      };
    }

    // On scroll/resize, stick to the same dock unless it badly covers the target.
    if (opts.keepDock && lastDock >= 0) {
      var same = null;
      for (var s = 0; s < docks.length; s++) {
        if (docks[s].id === lastDock) {
          same = docks[s];
          break;
        }
      }
      if (same) {
        var sameBox = {
          left: same.left,
          top: same.top,
          right: same.left + panelW,
          bottom: same.top + panelH
        };
        if (!avoid || overlapArea(sameBox, avoid) < panelW * panelH * 0.35) {
          return { left: same.left, top: same.top, w: panelW, h: panelH };
        }
      }
    }

    var ranked = docks.map(function (d) {
      var box = {
        left: d.left,
        top: d.top,
        right: d.left + panelW,
        bottom: d.top + panelH
      };
      var score = 0;
      if (avoid) {
        score += overlapArea(box, avoid);
        if (rectsOverlap(box, avoid, 24)) score += 50000;
      }
      // Prefer bouncing away from the last dock (DVD-like path).
      if (d.id === lastDock) score += 8000;
      var nextPrefer = (lastDock + dockVelocity + docks.length) % docks.length;
      if (lastDock >= 0 && d.id !== nextPrefer) score += 350;
      // Slight preference for bottom docks when nothing to avoid.
      if (!avoid && (d.id === 0 || d.id === 1)) score -= 50;
      return { dock: d, score: score };
    });

    ranked.sort(function (a, b) {
      return a.score - b.score;
    });
    var chosen = ranked[0].dock;

    if (lastDock >= 0 && chosen.id === lastDock) {
      dockVelocity = -dockVelocity;
    } else if (lastDock >= 0) {
      dockVelocity = chosen.id > lastDock ? 1 : -1;
    }
    lastDock = chosen.id;
    return { left: chosen.left, top: chosen.top, w: panelW, h: panelH };
  }

  function placePanel(animate, keepDock) {
    if (!chrome || !root || root.hidden) return;
    var target = highlightSelector ? document.querySelector(highlightSelector) : null;
    var pos = pickDock(target, { keepDock: !!keepDock });
    if (!pos) return;
    chrome.classList.toggle("is-moving", !!animate);
    chrome.style.left = pos.left + "px";
    chrome.style.top = pos.top + "px";
    chrome.style.right = "auto";
    chrome.style.bottom = "auto";
  }

  function fillHighlights(list) {
    var ul = root.querySelector("#presenter-highlights");
    if (!ul) return;
    ul.innerHTML = "";
    var items = list || [];
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement("li");
      li.textContent = items[i];
      ul.appendChild(li);
    }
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
    var backBtn = root.querySelector("[data-presenter-back]");
    var nextBtn = root.querySelector("[data-presenter-next]");

    if (progress) progress.textContent = i + 1 + " / " + TOTAL;
    if (title) title.textContent = step.title;
    fillHighlights(step.highlights);
    if (backBtn) backBtn.disabled = i <= 0;
    if (nextBtn) nextBtn.textContent = i === TOTAL - 1 ? "Finish" : "Next";

    if (step.page === page) {
      highlight(step.selector, { forceTop: step.id === "intro" || step.id === "close" });
    } else {
      clearHighlight();
    }

    // Place after content/highlight layout so size + avoid-rect are accurate.
    window.requestAnimationFrame(function () {
      placePanel(true);
      window.setTimeout(function () {
        placePanel(true);
      }, 360);
    });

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
    if (chrome) {
      chrome.classList.remove("is-moving");
      chrome.style.left = "";
      chrome.style.top = "";
      chrome.style.right = "";
      chrome.style.bottom = "";
    }
    document.body.classList.remove("is-presenter-open");
    storageRemove(sessionStorage, ACTIVE_KEY);
    storageRemove(sessionStorage, STEP_KEY);
    lastDock = -1;
    dockVelocity = 1;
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
    if (force) {
      setIndex(0);
      lastDock = -1;
      dockVelocity = 1;
    } else if (storageGet(sessionStorage, STEP_KEY) == null) {
      setIndex(0);
    }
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

  function isTypingTarget(el) {
    if (!el || !el.tagName) return false;
    var tag = el.tagName.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return true;
    if (el.isContentEditable) return true;
    return false;
  }

  function onKeydown(event) {
    if (!running || !root || root.hidden) return;
    if (isTypingTarget(event.target)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      endPresenter();
      return;
    }
    // Space / → / PageDown advance; ← / PageUp go back.
    if (
      event.key === "ArrowRight" ||
      event.key === " " ||
      event.key === "Spacebar" ||
      event.code === "Space" ||
      event.key === "PageDown"
    ) {
      event.preventDefault();
      go(1);
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "PageUp") {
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
  function onViewportChange() {
    syncMarkFromScroll();
    if (running) placePanel(false, true);
  }

  window.addEventListener("resize", onViewportChange);
  window.addEventListener("scroll", function () {
    syncMarkFromScroll();
    if (running) placePanel(false, true);
  }, { passive: true });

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
