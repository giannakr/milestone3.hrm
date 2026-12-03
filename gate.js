(function () {
  "use strict";

  var PASSWORD = "TAER26";
  var UNLOCK_KEY = "prova-unlocked";

  var gate = document.getElementById("gate");
  var site = document.getElementById("site");
  var form = document.getElementById("gate-form");
  var input = document.getElementById("gate-password");
  var error = document.getElementById("gate-error");
  var applyBtn = document.getElementById("apply-btn");
  var applySoon = document.getElementById("apply-soon");

  function storageGet(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch (e) {
      /* ignore */
    }
  }

  function unlock(opts) {
    opts = opts || {};
    if (!gate || !site) return;
    gate.hidden = true;
    site.hidden = false;
    document.body.style.overflow = "";
    storageSet(UNLOCK_KEY, "1");

    if (window.ProvaSiteUX && typeof window.ProvaSiteUX.onUnlocked === "function") {
      window.ProvaSiteUX.onUnlocked(!!opts.fresh);
    }
  }

  function showGate() {
    if (!gate || !site) return;
    gate.hidden = false;
    site.hidden = true;
    document.body.style.overflow = "hidden";
    if (input) {
      input.value = "";
      window.setTimeout(function () {
        input.focus();
      }, 50);
    }
  }

  // Session unlock so path choice + multi-page tour can navigate without re-prompting.
  // New browser sessions still require TAER26.
  if (storageGet(UNLOCK_KEY) === "1") {
    unlock({ fresh: false });
  } else {
    showGate();
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var value = (input && input.value ? input.value : "").trim();
      if (value === PASSWORD) {
        if (error) error.hidden = true;
        unlock({ fresh: true });
        return;
      }
      if (error) error.hidden = false;
      if (input) {
        input.select();
        input.focus();
      }
    });
  }

  if (applyBtn && applySoon) {
    applyBtn.addEventListener("click", function () {
      applySoon.hidden = false;
      applyBtn.setAttribute("aria-expanded", "true");
    });
  }
})();
