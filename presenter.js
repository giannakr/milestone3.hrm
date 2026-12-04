(function () {
  "use strict";

  var ACTIVE_KEY = "prova-presenter-active";
  var STEP_KEY = "prova-presenter-step";
  var UNLOCK_KEY = "prova-unlocked";

  var page = (document.body && document.body.getAttribute("data-page")) || "careers";

  // Presenter copy: section heading + one confident summary sentence.
  var STEPS = [
    {
      id: "intro",
      page: "careers",
      title: "Careers intro",
      summary: "This careers platform turns our recruiting recommendations into a practical tool for Prova’s first dedicated SDR hire.",
      selector: "#top .hero__inner",
      href: "index.html#top",
      dock: "br"
    },
    {
      id: "why",
      page: "careers",
      title: "Why Prova",
      summary: "We brand the role around founder mentorship, real company impact, and Prova’s education mission.",
      selector: "#why",
      href: "index.html#why",
      dock: "ml"
    },
    {
      id: "audience",
      page: "careers",
      title: "Who this fits",
      summary: "The posting speaks directly to new graduates, former educators, and experienced sales representatives.",
      selector: "#audience",
      href: "index.html#audience",
      dock: "br"
    },
    {
      id: "role",
      page: "careers",
      title: "The role",
      summary: "Candidates see how time is spent, what success looks like, and the essentials on pay, reporting, and location.",
      selector: "#role",
      href: "index.html#role",
      dock: "tr"
    },
    {
      id: "reality",
      page: "careers",
      title: "Realistic job preview",
      summary: "We state the hard parts up front—cold outreach, rejection, commission pay, and on-site Lehi with no relocation help.",
      selector: "#reality",
      href: "index.html#reality",
      dock: "bl"
    },
    {
      id: "reframe",
      page: "careers",
      title: "Why that still might fit",
      summary: "Each barrier is paired with a real counter so the right candidates can self-select with clear eyes.",
      selector: "#rjp-reframe",
      href: "index.html#rjp-reframe",
      dock: "mr"
    },
    {
      id: "process",
      page: "careers",
      title: "Hiring process",
      summary: "A seven-step path from resume screen to offer, built to surface coachability and job-related skill.",
      selector: "#process",
      href: "index.html#process",
      dock: "tl"
    },
    {
      id: "weights",
      page: "careers",
      title: "Evaluation weights",
      summary: "Final decisions weight the mock demo most heavily, then interview, written exercise, and references—with ties favoring coachability.",
      selector: "#eval-weights",
      href: "index.html#eval-weights",
      dock: "br"
    },
    {
      id: "strategy",
      page: "strategy",
      title: "Employer strategy",
      summary: "This employer-facing page turns the consulting proposal into a usable recruiting playbook for Prova.",
      selector: "#strategy-top",
      href: "strategy.html#strategy-top",
      dock: "bl"
    },
    {
      id: "sourcing",
      page: "strategy",
      title: "Active and passive",
      summary: "We reach active seekers on core boards and add Meta as a passive channel that widens the funnel without replacing them.",
      selector: "#sourcing",
      href: "strategy.html#sourcing",
      dock: "mr"
    },
    {
      id: "channels",
      page: "strategy",
      title: "Channel map",
      summary: "Utah sales programs, Handshake, LinkedIn, Silicon Slopes, and professor referrals form the channel plan.",
      selector: "#channels",
      href: "strategy.html#channels",
      dock: "bl"
    },
    {
      id: "ads",
      page: "strategy",
      title: "Advertising strategy",
      summary: "We brand the role as the Prova Founding SDR Program and keep one message while shifting emphasis by audience.",
      selector: "#ads",
      href: "strategy.html#ads",
      dock: "tr"
    },
    {
      id: "budget",
      page: "strategy",
      title: "Budget allocation",
      summary: "The core recruiting budget is about $1,475–$2,150; Meta stays additive and outside those proposal figures.",
      selector: "#budget",
      href: "strategy.html#budget",
      dock: "ml"
    },
    {
      id: "crm",
      page: "crm",
      title: "Recruiting CRM",
      summary: "Instead of a separate ATS for one hire, we show how HubSpot can centralize recruiting in one place.",
      selector: "#crm-top",
      href: "crm.html#crm-top",
      dock: "br"
    },
    {
      id: "pipeline",
      page: "crm",
      title: "Sample candidates & pipeline",
      summary: "Sample candidates and stages show how Kaden can track progress—with a clear path to connect live HubSpot later.",
      selector: "#pipeline",
      href: "crm.html#pipeline",
      dock: "tl"
    },
    {
      id: "timeline",
      page: "strategy",
      title: "Implementation timeline",
      summary: "The plan runs January posting through a May start so the SDR is ramped before the August academic push.",
      selector: "#timeline",
      href: "strategy.html#timeline",
      dock: "mr"
    },
    {
      id: "close",
      page: "careers",
      title: "Closing",
      summary: "Job analysis, selection strategy, and this platform give Prova a foundation to hire its first SDR and grow from there.",
      selector: "#top .hero__inner",
      href: "index.html#top",
      dock: "bl"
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
  var activeDock = null;
  var userDragged = false;
  var dragState = null;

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
    root.setAttribute("aria-describedby", "presenter-summary");
    root.innerHTML =
      '<div class="presenter-view__chrome" role="document">' +
      '  <div class="presenter-view__drag" data-presenter-drag="1" role="button" tabindex="0" aria-label="Drag Presenter panel" title="Drag to move">' +
      '    <svg class="presenter-view__drag-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' +
      '      <path fill="currentColor" d="M13 5.5 16.5 9H14v6h2.5L13 18.5 9.5 15H12V9H9.5L13 5.5zm-7.5 5L2 13l3.5 2.5V14H9v-2H5.5V10.5zM18.5 10.5V12H15v2h3.5v1.5L22 13l-3.5-2.5z"/>' +
      "    </svg>" +
      '    <span class="presenter-view__drag-label">Move</span>' +
      "  </div>" +
      '  <div class="presenter-view__brand">' +
      podiumSvg() +
      '    <span class="presenter-view__label">Presenter</span>' +
      '    <span class="presenter-view__progress" id="presenter-progress"></span>' +
      "  </div>" +
      '  <div class="presenter-view__copy">' +
      '    <h2 id="presenter-title" class="presenter-view__title"></h2>' +
      '    <p id="presenter-summary" class="presenter-view__summary"></p>' +
      "  </div>" +
      '  <div class="presenter-view__actions">' +
      '    <button type="button" class="btn btn--text presenter-view__exit" data-presenter-exit="1">Exit</button>' +
      '    <button type="button" class="btn btn--text" data-presenter-skip="1">Skip</button>' +
      '    <div class="presenter-view__nav">' +
      '      <button type="button" class="btn btn--ghost btn--sm" data-presenter-back="1">Back</button>' +
      '      <button type="button" class="btn btn--primary btn--sm" data-presenter-next="1">Next</button>' +
      "    </div>" +
      "  </div>" +
      '  <p class="presenter-view__hint">Top-left Move handle drags the box · Space / → next · ← back · Esc exit</p>' +
      "</div>";

    document.body.appendChild(mark);
    document.body.appendChild(root);
    chrome = root.querySelector(".presenter-view__chrome");
    wireChromeDrag(chrome);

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

  function clampPanelPosition(left, top, panelW, panelH) {
    var margin = 8;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var maxLeft = Math.max(margin, vw - panelW - margin);
    var maxTop = Math.max(margin, vh - panelH - margin);
    if (left < margin) left = margin;
    if (top < margin) top = margin;
    if (left > maxLeft) left = maxLeft;
    if (top > maxTop) top = maxTop;
    return { left: left, top: top };
  }

  function wireChromeDrag(panel) {
    if (!panel) return;
    var handle = panel.querySelector("[data-presenter-drag]");
    if (!handle || handle.getAttribute("data-drag-wired") === "1") return;
    handle.setAttribute("data-drag-wired", "1");

    function onPointerMove(event) {
      if (!dragState || dragState.pointerId !== event.pointerId || !chrome) return;
      var panelW = chrome.offsetWidth || 420;
      var panelH = chrome.offsetHeight || 220;
      var next = clampPanelPosition(
        event.clientX - dragState.offsetX,
        event.clientY - dragState.offsetY,
        panelW,
        panelH
      );
      chrome.style.left = next.left + "px";
      chrome.style.top = next.top + "px";
      chrome.style.right = "auto";
      chrome.style.bottom = "auto";
      dragState.moved = true;
      userDragged = true;
      event.preventDefault();
    }

    function endDrag(event) {
      if (!dragState) return;
      if (event && event.pointerId != null && dragState.pointerId !== event.pointerId) return;
      var pid = dragState.pointerId;
      dragState = null;
      if (chrome) chrome.classList.remove("is-dragging");
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerup", endDrag, true);
      window.removeEventListener("pointercancel", endDrag, true);
      try {
        handle.releasePointerCapture(pid);
      } catch (e) {
        /* ignore */
      }
      if (event) event.preventDefault();
    }

    handle.addEventListener("pointerdown", function (event) {
      if (!running || !chrome) return;
      if (event.button != null && event.button !== 0) return;

      var rect = chrome.getBoundingClientRect();
      dragState = {
        pointerId: event.pointerId,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top,
        moved: false
      };
      chrome.classList.remove("is-docking");
      chrome.classList.add("is-dragging");
      window.addEventListener("pointermove", onPointerMove, true);
      window.addEventListener("pointerup", endDrag, true);
      window.addEventListener("pointercancel", endDrag, true);
      try {
        handle.setPointerCapture(event.pointerId);
      } catch (e) {
        /* ignore */
      }
      event.preventDefault();
      event.stopPropagation();
    });

    // Keep handle from triggering presenter action clicks.
    handle.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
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

  // Named viewport docks — fixed while on a step; only change on step advance.
  function resolveDockPixels(dockKey, panelW, panelH) {
    var margin = 16;
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var maxLeft = Math.max(margin, vw - panelW - margin);
    var topSafe = margin + headerOffset();
    var maxTop = Math.max(topSafe, vh - panelH - margin);
    var midTop = Math.round((vh - panelH) / 2);
    if (midTop < topSafe) midTop = topSafe;
    var key = dockKey || "br";
    if (vw < 640) {
      // Narrow screens: keep the panel readable at the bottom edge.
      if (key === "tl" || key === "tr" || key === "ml" || key === "mr") {
        key = key.indexOf("l") >= 0 || key === "ml" ? "bl" : "br";
      }
    }
    switch (key) {
      case "bl":
        return { left: margin, top: maxTop };
      case "br":
        return { left: maxLeft, top: maxTop };
      case "tl":
        return { left: margin, top: topSafe };
      case "tr":
        return { left: maxLeft, top: topSafe };
      case "ml":
        return { left: margin, top: midTop };
      case "mr":
        return { left: maxLeft, top: midTop };
      default:
        return { left: maxLeft, top: maxTop };
    }
  }

  function placePanel() {
    if (!chrome || !root || root.hidden) return;
    // Never overwrite coordinates while the user is actively dragging.
    if (dragState) return;
    var step = STEPS[currentIndex()];
    var dockKey = (step && step.dock) || "br";
    var changed = activeDock !== dockKey;
    activeDock = dockKey;
    userDragged = false;
    var panelW = chrome.offsetWidth || Math.min(420, window.innerWidth - 32);
    var panelH = chrome.offsetHeight || 220;
    var pos = resolveDockPixels(dockKey, panelW, panelH);
    // Short transition only when the designated dock changes; otherwise snap with no motion.
    chrome.classList.remove("is-dragging");
    chrome.classList.toggle("is-docking", changed);
    chrome.setAttribute("data-dock", dockKey);
    chrome.style.left = pos.left + "px";
    chrome.style.top = pos.top + "px";
    chrome.style.right = "auto";
    chrome.style.bottom = "auto";
    if (changed) {
      window.setTimeout(function () {
        if (chrome) chrome.classList.remove("is-docking");
      }, 300);
    }
  }

  // Resize-end only: keep current placement on-screen (never on scroll).
  function reanchorPanel() {
    if (!chrome || !root || root.hidden || dragState) return;
    var panelW = chrome.offsetWidth || Math.min(420, window.innerWidth - 32);
    var panelH = chrome.offsetHeight || 220;
    chrome.classList.remove("is-docking");
    if (userDragged) {
      var left = parseFloat(chrome.style.left);
      var top = parseFloat(chrome.style.top);
      if (isNaN(left) || isNaN(top)) {
        var rect = chrome.getBoundingClientRect();
        left = rect.left;
        top = rect.top;
      }
      var clamped = clampPanelPosition(left, top, panelW, panelH);
      chrome.style.left = clamped.left + "px";
      chrome.style.top = clamped.top + "px";
      return;
    }
    if (!activeDock) return;
    var pos = resolveDockPixels(activeDock, panelW, panelH);
    chrome.style.left = pos.left + "px";
    chrome.style.top = pos.top + "px";
  }

  function fillSummary(text) {
    var el = root.querySelector("#presenter-summary");
    if (!el) return;
    el.textContent = text || "";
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
    fillSummary(step.summary);
    if (backBtn) backBtn.disabled = i <= 0;
    if (nextBtn) nextBtn.textContent = i === TOTAL - 1 ? "Finish" : "Next";

    if (step.page === page) {
      highlight(step.selector, { forceTop: step.id === "intro" || step.id === "close" });
    } else {
      clearHighlight();
    }

    // Glue once to this step’s designated dock (no scroll-linked updates).
    placePanel();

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
      chrome.classList.remove("is-docking");
      chrome.classList.remove("is-dragging");
      chrome.removeAttribute("data-dock");
      chrome.style.left = "";
      chrome.style.top = "";
      chrome.style.right = "";
      chrome.style.bottom = "";
    }
    document.body.classList.remove("is-presenter-open");
    storageRemove(sessionStorage, ACTIVE_KEY);
    storageRemove(sessionStorage, STEP_KEY);
    activeDock = null;
    userDragged = false;
    dragState = null;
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
      activeDock = null;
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
  // Scroll updates highlight frame only — never touches panel left/top.
  window.addEventListener("scroll", syncMarkFromScroll, { passive: true });
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    syncMarkFromScroll();
    if (!running) return;
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      resizeTimer = null;
      reanchorPanel();
    }, 160);
  });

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
