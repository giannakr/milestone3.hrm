(function () {
  "use strict";

  var MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
  ];

  // Proposal §4.1 / §2.7 defaults (2027 recruiting cycle).
  var DEFAULTS = {
    startMonth: 0, // January
    startWeek: 1,
    startYear: 2027,
    sourcingWeeks: 4,
    screensWeeks: 4,
    assessmentWeeks: 2,
    offerWeeks: 1,
    nurtureWeeks: 7 // mid-March offer → May start
  };

  var PHASE_COPY = {
    sourcing: {
      title: "Setup & post",
      body:
        "Set up Handshake and post on Handshake, LinkedIn, Silicon Slopes, and Indeed; contact university sales programs; ask clients for referrals; register for career fairs."
    },
    screens: {
      title: "Spring career fairs",
      body: "Spring career fairs; resume screens and phone screens on a rolling basis."
    },
    assessments: {
      title: "Assessments",
      body: "Live written outreach exercise, mock demos, and structured interviews."
    },
    offer: {
      title: "Offer",
      body: "References, background check, and offer."
    },
    nurture: {
      title: "Stay in touch",
      body: "Offer accepted; monthly check-ins with the Founder before the start date."
    },
    start: {
      title: "Onboard & ramp",
      body: "Start date after graduation; ramp-up through the summer before the August rush."
    },
    peak: {
      title: "Back-to-school push",
      body: "New SDR fully ramped before the fall semester begins."
    }
  };

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function addDays(date, days) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function startOfWeekDate(year, monthIndex, weekOfMonth) {
    var first = new Date(year, monthIndex, 1);
    var day = first.getDay(); // 0 Sun … 6 Sat
    var toMonday = day === 0 ? 1 : day === 1 ? 0 : 8 - day;
    var week1 = addDays(first, toMonday);
    return addDays(week1, (weekOfMonth - 1) * 7);
  }

  function formatShort(date) {
    return MONTHS[date.getMonth()].slice(0, 3) + " " + date.getDate() + ", " + date.getFullYear();
  }

  function formatMonthSpan(start, end) {
    if (start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()) {
      return MONTHS[start.getMonth()];
    }
    if (start.getFullYear() === end.getFullYear()) {
      return MONTHS[start.getMonth()] + "–" + MONTHS[end.getMonth()];
    }
    return MONTHS[start.getMonth()] + " " + start.getFullYear() + "–" + MONTHS[end.getMonth()] + " " + end.getFullYear();
  }

  function weekLabel(startWeek, endWeek) {
    if (startWeek === endWeek) return "Week " + startWeek;
    return "Weeks " + startWeek + "–" + endWeek;
  }

  function readControls(root) {
    return {
      startMonth: parseInt(root.querySelector('[data-sim="start-month"]').value, 10),
      startWeek: parseInt(root.querySelector('[data-sim="start-week"]').value, 10),
      startYear: DEFAULTS.startYear,
      sourcingWeeks: parseInt(root.querySelector('[data-sim="sourcing"]').value, 10),
      screensWeeks: parseInt(root.querySelector('[data-sim="screens"]').value, 10),
      assessmentWeeks: parseInt(root.querySelector('[data-sim="assessments"]').value, 10),
      offerWeeks: parseInt(root.querySelector('[data-sim="offer"]').value, 10),
      nurtureWeeks: parseInt(root.querySelector('[data-sim="nurture"]').value, 10)
    };
  }

  function compute(cfg) {
    var postStart = startOfWeekDate(cfg.startYear, cfg.startMonth, cfg.startWeek);
    var w = 1;
    var sourcingStartW = w;
    var sourcingEndW = w + cfg.sourcingWeeks - 1;
    w = sourcingEndW + 1;
    var screensStartW = w;
    var screensEndW = w + cfg.screensWeeks - 1;
    w = screensEndW + 1;
    var assessStartW = w;
    var assessEndW = w + cfg.assessmentWeeks - 1;
    w = assessEndW + 1;
    var offerStartW = w;
    var offerEndW = w + cfg.offerWeeks - 1;
    var weeksToOffer = offerEndW;

    var sourcingStart = postStart;
    var sourcingEnd = addDays(postStart, cfg.sourcingWeeks * 7 - 1);
    var screensStart = addDays(postStart, (screensStartW - 1) * 7);
    var screensEnd = addDays(postStart, screensEndW * 7 - 1);
    var assessStart = addDays(postStart, (assessStartW - 1) * 7);
    var assessEnd = addDays(postStart, assessEndW * 7 - 1);
    var offerStart = addDays(postStart, (offerStartW - 1) * 7);
    var offerEnd = addDays(postStart, offerEndW * 7 - 1);
    var nurtureStart = addDays(offerEnd, 1);
    var startDate = addDays(offerEnd, cfg.nurtureWeeks * 7);
    var nurtureEnd = addDays(startDate, -1);
    // Academic peak stays August of the start year (or next year if start is late).
    var peakYear = startDate.getMonth() <= 7 ? startDate.getFullYear() : startDate.getFullYear() + 1;
    var peakDate = new Date(peakYear, 7, 15);

    return {
      weeksToOffer: weeksToOffer,
      phases: [
        {
          key: "sourcing",
          weeksLabel: weekLabel(sourcingStartW, sourcingEndW),
          monthLabel: formatMonthSpan(sourcingStart, sourcingEnd),
          start: sourcingStart,
          end: sourcingEnd,
          duration: cfg.sourcingWeeks,
          track: "hire"
        },
        {
          key: "screens",
          weeksLabel: weekLabel(screensStartW, screensEndW),
          monthLabel: formatMonthSpan(screensStart, screensEnd),
          start: screensStart,
          end: screensEnd,
          duration: cfg.screensWeeks,
          track: "hire"
        },
        {
          key: "assessments",
          weeksLabel: weekLabel(assessStartW, assessEndW),
          monthLabel: formatMonthSpan(assessStart, assessEnd),
          start: assessStart,
          end: assessEnd,
          duration: cfg.assessmentWeeks,
          track: "hire"
        },
        {
          key: "offer",
          weeksLabel: weekLabel(offerStartW, offerEndW),
          monthLabel: formatMonthSpan(offerStart, offerEnd),
          start: offerStart,
          end: offerEnd,
          duration: cfg.offerWeeks,
          track: "hire"
        },
        {
          key: "nurture",
          weeksLabel: "Nurture",
          monthLabel: formatMonthSpan(nurtureStart, nurtureEnd),
          start: nurtureStart,
          end: nurtureEnd,
          duration: cfg.nurtureWeeks,
          track: "after"
        },
        {
          key: "start",
          weeksLabel: "Start",
          monthLabel: MONTHS[startDate.getMonth()] + " " + startDate.getFullYear(),
          start: startDate,
          end: startDate,
          duration: 1,
          track: "after"
        },
        {
          key: "peak",
          weeksLabel: "Peak",
          monthLabel: "August " + peakYear,
          start: peakDate,
          end: peakDate,
          duration: 1,
          track: "cap"
        }
      ],
      offerDate: offerEnd,
      startDate: startDate,
      postStart: postStart,
      peakDate: peakDate
    };
  }

  function syncValueLabels(root, cfg) {
    var map = {
      sourcing: cfg.sourcingWeeks,
      screens: cfg.screensWeeks,
      assessments: cfg.assessmentWeeks,
      offer: cfg.offerWeeks,
      nurture: cfg.nurtureWeeks
    };
    Object.keys(map).forEach(function (key) {
      var el = root.querySelector('[data-sim-val="' + key + '"]');
      if (el) {
        el.textContent = map[key] + (map[key] === 1 ? " wk" : " wks");
      }
    });
  }

  function renderTrack(trackEl, model) {
    var hirePhases = model.phases.filter(function (p) {
      return p.track === "hire";
    });
    var totalHire = hirePhases.reduce(function (sum, p) {
      return sum + p.duration;
    }, 0);
    trackEl.innerHTML = hirePhases
      .map(function (p) {
        var pct = totalHire ? (p.duration / totalHire) * 100 : 0;
        return (
          '<div class="sim-track__seg sim-track__seg--' +
          p.key +
          '" style="flex:' +
          p.duration +
          '" title="' +
          PHASE_COPY[p.key].title +
          ' · ' +
          p.weeksLabel +
          '">' +
          '<span class="sim-track__seg-label">' +
          PHASE_COPY[p.key].title +
          "</span>" +
          '<span class="sim-track__seg-meta">' +
          p.weeksLabel +
          "</span>" +
          '<span class="sr-only">' +
          Math.round(pct) +
          "% of posting-to-offer</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderList(listEl, model) {
    listEl.innerHTML = model.phases
      .map(function (p) {
        var copy = PHASE_COPY[p.key];
        var cap = p.track === "cap" ? " timeline__item--cap" : "";
        var extra =
          p.key === "peak"
            ? " (~" + model.weeksToOffer + " weeks posting → offer)."
            : "";
        return (
          '<li class="timeline__item' +
          cap +
          '" data-phase="' +
          p.key +
          '">' +
          '<div class="timeline__when">' +
          '<span class="timeline__weeks">' +
          p.weeksLabel +
          "</span>" +
          '<span class="timeline__month">' +
          p.monthLabel +
          "</span>" +
          "</div>" +
          '<div class="timeline__body">' +
          "<h3>" +
          copy.title +
          "</h3>" +
          "<p>" +
          copy.body +
          extra +
          "</p>" +
          "</div>" +
          "</li>"
        );
      })
      .join("");
  }

  function renderSummary(root, model) {
    var set = function (key, text) {
      var el = root.querySelector('[data-sim-out="' + key + '"]');
      if (el) el.textContent = text;
    };
    set("weeks-to-offer", String(model.weeksToOffer));
    set("offer-date", formatShort(model.offerDate));
    set("start-date", formatShort(model.startDate));
    set("post-start", formatShort(model.postStart));
    set("peak-date", "August " + model.peakDate.getFullYear());
  }

  function apply(root) {
    var cfg = readControls(root);
    cfg.sourcingWeeks = clamp(cfg.sourcingWeeks, 2, 6);
    cfg.screensWeeks = clamp(cfg.screensWeeks, 2, 6);
    cfg.assessmentWeeks = clamp(cfg.assessmentWeeks, 1, 4);
    cfg.offerWeeks = clamp(cfg.offerWeeks, 1, 3);
    cfg.nurtureWeeks = clamp(cfg.nurtureWeeks, 4, 12);
    cfg.startWeek = clamp(cfg.startWeek, 1, 4);
    cfg.startMonth = clamp(cfg.startMonth, 0, 5);

    syncValueLabels(root, cfg);
    var model = compute(cfg);
    renderTrack(root.querySelector("[data-sim-track]"), model);
    renderList(root.querySelector("[data-sim-list]"), model);
    renderSummary(root, model);
  }

  function setDefaults(root) {
    root.querySelector('[data-sim="start-month"]').value = String(DEFAULTS.startMonth);
    root.querySelector('[data-sim="start-week"]').value = String(DEFAULTS.startWeek);
    root.querySelector('[data-sim="sourcing"]').value = String(DEFAULTS.sourcingWeeks);
    root.querySelector('[data-sim="screens"]').value = String(DEFAULTS.screensWeeks);
    root.querySelector('[data-sim="assessments"]').value = String(DEFAULTS.assessmentWeeks);
    root.querySelector('[data-sim="offer"]').value = String(DEFAULTS.offerWeeks);
    root.querySelector('[data-sim="nurture"]').value = String(DEFAULTS.nurtureWeeks);
  }

  function init() {
    var root = document.getElementById("timeline-sim");
    if (!root) return;

    setDefaults(root);
    apply(root);

    root.addEventListener("input", function (event) {
      var t = event.target;
      if (!t || !t.getAttribute || !t.getAttribute("data-sim")) return;
      apply(root);
    });
    root.addEventListener("change", function (event) {
      var t = event.target;
      if (!t || !t.getAttribute || !t.getAttribute("data-sim")) return;
      apply(root);
    });

    var resetBtn = root.querySelector("[data-sim-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        setDefaults(root);
        apply(root);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
