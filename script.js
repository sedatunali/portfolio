/* ==========================================================================
   Seda Tunali — Portfolio Interactivity
   Hash routing, light/dark toggle, before/after slider, tabs, lightbox, print
   ========================================================================== */

(function () {
  "use strict";

  const VALID_VIEWS = new Set([
    "home",
    "navify-monitoring",
    "global-launch-platform",
    "immersive-stage",
    "cx-lab",
  ]);

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Light default, optional Dark mode saved in localStorage)
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("st-portfolio-theme");

  if (savedTheme === "dark") {
    root.setAttribute("data-theme", "dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      if (next === "dark") {
        root.setAttribute("data-theme", "dark");
      } else {
        root.removeAttribute("data-theme");
      }
      localStorage.setItem("st-portfolio-theme", next);
      themeBtn.setAttribute(
        "aria-label",
        next === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    });
  }

  /* ------------------------------------------------------------------------
     2. Hash Routing (Home + 4 Case Studies, zero-404 on GitHub Pages)
     ------------------------------------------------------------------------ */
  const views = document.querySelectorAll(".view");
  const navLinks = document.querySelectorAll("[data-nav]");

  function parseRoute() {
    const raw = (window.location.hash || "#home").replace(/^#/, "");
    if (raw === "work" || raw === "about") {
      return { view: "home", anchor: raw };
    }
    if (VALID_VIEWS.has(raw)) {
      return { view: raw, anchor: null };
    }
    return { view: "home", anchor: null };
  }

  function renderRoute(trackVisit) {
    const { view, anchor } = parseRoute();

    views.forEach((el) => {
      el.classList.toggle("is-active", el.id === `view-${view}`);
    });

    navLinks.forEach((link) => {
      const target = link.getAttribute("data-nav");
      const active =
        (target === "work" && (view !== "home" || anchor === "work")) ||
        (target === "about" && view === "home" && anchor === "about");
      link.classList.toggle("active", active);
    });

    if (trackVisit) {
      const trackedPath = anchor ? `/#${anchor}` : `/${view}`;
      if (
        window.goatcounter &&
        typeof window.goatcounter.count === "function"
      ) {
        window.goatcounter.count({ path: trackedPath });
      }
      if (typeof window.gtag === "function") {
        window.gtag("event", "page_view", {
          page_path: trackedPath,
          page_title: `Seda Tunali | ${anchor || view}`,
        });
      }
    }

    if (anchor) {
      const targetEl = document.getElementById(anchor);
      if (targetEl) {
        requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        return;
      }
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  window.addEventListener("hashchange", () => renderRoute(true));
  renderRoute(false);

  /* ------------------------------------------------------------------------
     3. Before / After Interactive Comparison Slider (Desktop + Mobile Touch)
     ------------------------------------------------------------------------ */
  const compareShell = document.getElementById("navify-compare");
  if (compareShell) {
    const range = compareShell.querySelector(".compare-range");
    const stage = compareShell.querySelector(".compare-stage");
    const modeBtns = compareShell.querySelectorAll("[data-compare-mode]");

    const updatePosition = (val) => {
      const clamped = Math.max(5, Math.min(95, Number(val)));
      stage.style.setProperty("--pos", `${clamped}%`);
      if (range && Number(range.value) !== Math.round(clamped)) {
        range.value = String(Math.round(clamped));
      }
    };

    if (range && stage) {
      updatePosition(range.value);
      range.addEventListener("input", (e) => updatePosition(e.target.value));

      // Smooth direct touch & pointer drag anywhere across the comparison stage
      const setFromClientX = (clientX) => {
        const rect = stage.getBoundingClientRect();
        if (!rect.width) return;
        const pct = ((clientX - rect.left) / rect.width) * 100;
        updatePosition(pct);
      };

      let dragging = false;
      stage.addEventListener("pointerdown", (e) => {
        dragging = true;
        if (stage.setPointerCapture) stage.setPointerCapture(e.pointerId);
        setFromClientX(e.clientX);
      });
      stage.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        setFromClientX(e.clientX);
      });
      const stopDrag = () => {
        dragging = false;
      };
      stage.addEventListener("pointerup", stopDrag);
      stage.addEventListener("pointercancel", stopDrag);
    }

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-compare-mode");
        compareShell.setAttribute("data-mode", mode);
        modeBtns.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle("is-active", isMatch);
          b.setAttribute("aria-pressed", String(isMatch));
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Accessible Tab Switchers (Global Launch Platform Workflow Explorer)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-tabs]").forEach((container) => {
    const buttons = container.querySelectorAll("[data-tab-btn]");
    const panels = container.querySelectorAll("[data-tab-panel]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-tab-btn");
        buttons.forEach((b) => {
          const isMatch = b === btn;
          b.classList.toggle("is-active", isMatch);
          b.setAttribute("aria-selected", String(isMatch));
        });
        panels.forEach((p) => {
          p.classList.toggle("is-active", p.getAttribute("data-tab-panel") === key);
        });
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Image Lightbox (Zoom any screenshot or photo cleanly)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightboxCaption.textContent = caption || alt || "";
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-zoom]").forEach((img) => {
    img.addEventListener("click", () => {
      openLightbox(
        img.getAttribute("src"),
        img.getAttribute("alt"),
        img.getAttribute("data-caption")
      );
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  /* ------------------------------------------------------------------------
     6. Print / Save as PDF Button
     ------------------------------------------------------------------------ */
  const printBtn = document.getElementById("print-pdf-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      const { view } = parseRoute();
      if (view === "home") {
        document.body.classList.add("print-all");
      } else {
        document.body.classList.remove("print-all");
      }
      window.print();
      setTimeout(() => document.body.classList.remove("print-all"), 500);
    });
  }
})();
