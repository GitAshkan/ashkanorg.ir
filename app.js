/* =========================================================
   امن‌راه — تعامل‌های صفحه: منوی موبایل، پیشرفت نقشه راه،
   تب‌های مسیرهای تخصصی و انیمیشن نمایش با اسکرول
   ========================================================= */
(function () {
  "use strict";

  /* ---------- ابزارهای کمکی ---------- */

  var faDigits = "۰۱۲۳۴۵۶۷۸۹";

  function toFa(value) {
    return String(value).replace(/\d/g, function (d) {
      return faDigits[Number(d)];
    });
  }

  var storage = {
    get: function (key) {
      try {
        return window.localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: function (key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (e) {
        /* اگر مرورگر اجازه ذخیره ندهد، برنامه بدون خطا ادامه می‌دهد */
      }
    }
  };

  /* ---------- ۱) منوی موبایل ---------- */

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
      nav.classList.toggle("open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });

    document.addEventListener("click", function (event) {
      if (
        toggle.getAttribute("aria-expanded") === "true" &&
        !nav.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        setOpen(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  /* ---------- ۲) پیشرفت نقشه راه ---------- */

  function initProgress() {
    var STORAGE_KEY = "cyber-roadmap-progress-v1";
    var boxes = Array.prototype.slice.call(
      document.querySelectorAll('.checklist input[type="checkbox"][data-skill]')
    );
    var text = document.getElementById("progress-text");
    var fill = document.getElementById("progress-fill");
    var track = document.getElementById("progress-track");
    var resetBtn = document.getElementById("reset-progress");
    if (!boxes.length) return;

    function loadSaved() {
      var saved = [];
      try {
        var parsed = JSON.parse(storage.get(STORAGE_KEY) || "[]");
        if (Array.isArray(parsed)) saved = parsed;
      } catch (e) {
        saved = [];
      }
      return saved;
    }

    function save() {
      var checked = boxes
        .filter(function (box) {
          return box.checked;
        })
        .map(function (box) {
          return box.dataset.skill;
        });
      storage.set(STORAGE_KEY, JSON.stringify(checked));
    }

    function update() {
      var done = 0;
      boxes.forEach(function (box) {
        if (box.checked) done += 1;
      });

      var total = boxes.length;
      var percent = total ? Math.round((done / total) * 100) : 0;

      if (text) {
        text.textContent =
          toFa(done) + " از " + toFa(total) + " مهارت" + (percent === 100 ? " — کامل شد!" : "");
      }
      if (fill) fill.style.width = percent + "%";
      if (track) {
        track.setAttribute("aria-valuenow", String(percent));
        track.setAttribute("aria-valuetext", toFa(percent) + " درصد");
      }

      /* وضعیت هر مرحله: آیا همه مهارت‌هایش تیک خورده؟ */
      document.querySelectorAll(".phase").forEach(function (phase) {
        var phaseBoxes = Array.prototype.slice.call(
          phase.querySelectorAll('.checklist input[type="checkbox"]')
        );
        var allDone =
          phaseBoxes.length > 0 &&
          phaseBoxes.every(function (box) {
            return box.checked;
          });
        phase.classList.toggle("is-done", allDone);
      });
    }

    /* بازیابی وضعیت ذخیره‌شده */
    var saved = loadSaved();
    boxes.forEach(function (box) {
      if (saved.indexOf(box.dataset.skill) !== -1) box.checked = true;
    });

    boxes.forEach(function (box) {
      box.addEventListener("change", function () {
        save();
        update();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        var anyChecked = boxes.some(function (box) {
          return box.checked;
        });
        if (anyChecked && !window.confirm("همه تیک‌های نقشه راه پاک شود؟")) return;

        boxes.forEach(function (box) {
          box.checked = false;
        });
        storage.set(STORAGE_KEY, "[]");
        update();
      });
    }

    update();
  }

  /* ---------- ۳) تب‌های مسیرهای تخصصی ---------- */

  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab[role="tab"]'));
    if (!tabs.length) return;

    function selectTab(tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;

        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        selectTab(tab, false);
      });

      tab.addEventListener("keydown", function (event) {
        var index = tabs.indexOf(tab);
        var next = null;

        /* در چیدمان راست‌به‌چپ، فلش چپ به تب بعدی و فلش راست به تب قبلی می‌رود */
        if (event.key === "ArrowLeft") next = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowRight") next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") next = tabs[0];
        else if (event.key === "End") next = tabs[tabs.length - 1];

        if (next) {
          event.preventDefault();
          selectTab(next, true);
        }
      });
    });
  }

  /* ---------- ۴) انیمیشن نمایش با اسکرول ---------- */

  function initReveal() {
    var elements = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!elements.length) return;

    var reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) {
        el.classList.add("visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  function init() {
    initNav();
    initProgress();
    initTabs();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
