(function () {
  "use strict";

  const DATA = window.CRAFT_DATA;
  if (!DATA) return;

  const STORAGE_LANG = "ian-craft-lang";
  const STORAGE_THEME = "ian-craft-theme";

  let currentLang = "en";
  let currentTheme = "light";
  let activeWork = null;
  let lastTriggerEl = null;
  let lastInputWasKeyboard = false;

  try {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    const savedLang = localStorage.getItem(STORAGE_LANG);
    if (urlLang === "zh" || urlLang === "en") {
      /* English only */;
    } else if (savedLang === "zh" || savedLang === "en") {
      /* English only */;
    }
    const savedTheme = localStorage.getItem(STORAGE_THEME);
    currentTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  } catch (_) {}

  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Tab" ||
      e.key === "Enter" ||
      e.key === " " ||
      e.key === "Escape"
    ) {
      lastInputWasKeyboard = true;
    }
  });
  document.addEventListener("pointerdown", () => {
    lastInputWasKeyboard = false;
  });

  function getWorkMode(work) {
    if (work && work.mode) return work.mode;
    if (work && work.interactive === false) return "static";
    return "interactive";
  }

  function workAriaLabel(work) {
    const cap = localized(work.caption);
    if (work.slides) {
      return (currentLang === "zh" ? "查看设计案例：" : "View case study: ") + cap;
    }
    const mode = getWorkMode(work);
    if (mode === "static") {
      return (currentLang === "zh" ? "查看界面方案：" : "View interface concept: ") + cap;
    }
    if (mode === "motion") {
      return (currentLang === "zh" ? "查看动效演示：" : "View motion demo: ") + cap;
    }
    return (currentLang === "zh" ? "打开交互演示：" : "Open interactive demo: ") + cap;
  }

  function dict() {
    return DATA.i18n[currentLang] || DATA.i18n.zh;
  }

  function localized(field) {
    if (typeof field === "string") return field;
    return field[currentLang] || field.en || "";
  }

  function getAllWorks() {
    const list = [];
    DATA.works.forEach((entry) => {
      if (entry.type === "stack" && Array.isArray(entry.items)) {
        entry.items.forEach((sub) => list.push(sub));
      } else {
        list.push(entry);
      }
    });
    return list;
  }

  function findWorkById(id) {
    return getAllWorks().find((w) => w.id === id);
  }

  const themeToggleBtn = document.getElementById("theme-toggle");

  function syncThemeButtonLabel() {
    if (!themeToggleBtn) return;
    const d = dict();
    const label = currentTheme === "dark" ? d.themeToLight : d.themeToDark;
    themeToggleBtn.setAttribute("aria-label", label);
    themeToggleBtn.setAttribute("title", label);
  }

  function applyTheme(theme, persist) {
    currentTheme = theme === "dark" ? "dark" : "light";
    if (currentTheme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_THEME, currentTheme);
      } catch (_) {}
    }
    syncThemeButtonLabel();
  }

  function applyLanguage(lang, persist) {
    currentLang = lang === "zh" ? "zh" : "en";
    const d = dict();
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title = d.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && d[key] !== undefined) {
        el.textContent = d[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      if (key && d[key] !== undefined) {
        el.innerHTML = d[key];
      }
    });

    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-set-lang") === currentLang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });

    document.querySelectorAll("[data-work-card]").forEach((cardEl) => {
      const id = cardEl.getAttribute("data-work-id");
      const work = findWorkById(id);
      if (!work) return;
      const tagEl = cardEl.querySelector(".work-tag");
      const itemWrap = cardEl.closest(".work-stack-item, .work-item");
      const capEl = itemWrap ? itemWrap.querySelector(".work-caption") : null;
      if (tagEl) tagEl.textContent = localized(work.tag);
      if (capEl) capEl.textContent = localized(work.caption);
      cardEl.setAttribute("aria-label", workAriaLabel(work));
    });

    if (activeWork) {
      syncModalChrome();
    }

    syncThemeButtonLabel();
    updateClock();
    scheduleFooterReveal();

    if (persist) {
      try {
        localStorage.setItem(STORAGE_LANG, currentLang);
      } catch (_) {}
    }
  }

  document.querySelectorAll("[data-set-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyLanguage(btn.getAttribute("data-set-lang"), true);
    });
  });

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      applyTheme(currentTheme === "dark" ? "light" : "dark", true);
    });
  }

  const gridEl = document.getElementById("craft-grid");

  function arrowSvg() {
    return (
      '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true">' +
      '<path d="M3.5 10.5L10.5 3.5M5 3.5h5.5V9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  function createWorkArticle(work, cardIndex) {
    const item = document.createElement("article");
    item.className = "work-item";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "work-card" + (work.tone === "dark" ? " work-card--dark" : "");
    btn.style.setProperty("--card-bg", work.bg || "#f5f5f7");
    if (work.ratio) {
      btn.style.setProperty("--card-ratio", work.ratio);
    }
    btn.dataset.workCard = "true";
    btn.dataset.workId = work.id;
    btn.setAttribute("aria-label", workAriaLabel(work));

    const img = document.createElement("img");
    img.className = "work-media";
    img.src = work.cover;
    img.alt = work.alt || localized(work.caption);
    img.decoding = "async";
    img.loading = cardIndex < 12 ? "eager" : "lazy";
    if (cardIndex === 0) img.fetchPriority = "high";

    const tag = document.createElement("span");
    tag.className = "work-tag";
    tag.textContent = localized(work.tag);

    const arrow = document.createElement("span");
    arrow.className = "work-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.innerHTML = arrowSvg();

    btn.appendChild(img);
    btn.appendChild(tag);
    btn.appendChild(arrow);

    let hoverPrefetchTimer = null;

    btn.addEventListener("pointerenter", () => {
      if (work.demo) {
        if (hoverPrefetchTimer) window.clearTimeout(hoverPrefetchTimer);
        hoverPrefetchTimer = window.setTimeout(() => {
          hoverPrefetchTimer = null;
          if (performance.now() - lastScrollAt > 180) {
            prefetchWorkDoc(work);
          }
        }, 120);
      }
      if (work.slides && work.slides.length > 1 && !work._slidesPreloaded) {
        work._slidesPreloaded = true;
        const preSlide = new Image();
        preSlide.src = work.slides[1].src;
      }
    });

    btn.addEventListener("pointerleave", () => {
      if (hoverPrefetchTimer) {
        window.clearTimeout(hoverPrefetchTimer);
        hoverPrefetchTimer = null;
      }
    });

    btn.addEventListener("pointerdown", (e) => {
      if (hoverPrefetchTimer) {
        window.clearTimeout(hoverPrefetchTimer);
        hoverPrefetchTimer = null;
      }
      if (e.button === 0 && work.demo) {
        prewarmWork(work);
      }
    });

    btn.addEventListener("click", () => {
      openWorkModal(work, btn);
    });

    item.appendChild(btn);
    return item;
  }

  let currentMasonryCols = 0;

  function getMasonryColumnCount() {
    const w = window.innerWidth;
    if (w >= 1400) return 4;
    if (w >= 1040) return 3;
    if (w >= 680) return 2;
    return 1;
  }

  function parseAspectHeight(ratioStr) {
    if (!ratioStr || typeof ratioStr !== "string") return 0.75;
    const parts = ratioStr.split("/").map((n) => parseFloat(n.trim()));
    if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
      return parts[1] / parts[0];
    }
    return 0.75;
  }

  function renderGrid(force) {
    if (!gridEl) return;
    const colCount = getMasonryColumnCount();
    if (!force && colCount === currentMasonryCols) return;
    currentMasonryCols = colCount;

    const frag = document.createDocumentFragment();
    const cols = [];
    const heights = [];

    for (let i = 0; i < colCount; i++) {
      const colEl = document.createElement("div");
      colEl.className = "masonry-col";
      cols.push(colEl);
      heights.push(0);
      frag.appendChild(colEl);
    }

    getAllWorks().forEach((work, idx) => {
      let target = 0;
      for (let i = 1; i < colCount; i++) {
        if (heights[i] < heights[target] - 0.001) {
          target = i;
        }
      }
      cols[target].appendChild(createWorkArticle(work, idx));
      heights[target] += parseAspectHeight(work.ratio) + 0.02;
    });

    gridEl.innerHTML = "";
    gridEl.appendChild(frag);
  }

  const workModal = document.getElementById("work-modal");
  const modalStageShell = document.getElementById("modal-stage-shell");
  const modalTitle = document.getElementById("modal-title");
  const modalSlideCounter = document.getElementById("modal-slide-counter");
  const modalDirectLink = document.getElementById("modal-direct-link");
  const modalCloseBtn = document.getElementById("modal-close");

  const GALLERY_AUTOPLAY_MS = 4000;
  const MAX_IFRAME_POOL = 1;
  const POOL_IDLE_PURGE_MS = 600;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const iframePool = new Map();
  const prefetchedDocs = new Set();
  let lastScrollAt = 0;

  function prefetchWorkDoc(work) {
    if (!work || !work.demo || activeWork) return;
    if (prefetchedDocs.has(work.demo)) return;
    prefetchedDocs.add(work.demo);
    try {
      fetch(work.demo, { credentials: "same-origin", priority: "low" }).catch(
        () => {
          prefetchedDocs.delete(work.demo);
        }
      );
    } catch (_) {}
  }
  let activeIframe = null;
  let activeGalleryStage = null;
  let activeGalleryImgs = [];
  let activeSlideIndex = 0;
  let galleryAutoplayTimer = null;
  let gallerySlideStartedAt = 0;
  let galleryRemainingMs = GALLERY_AUTOPLAY_MS;
  let galleryPaused = false;
  let modalMountTimer = null;
  let modalLoaderTimer = null;
  let poolPurgeTimer = null;
  let modalOpenRaf = 0;
  let modalSessionToken = 0;

  if (workModal) workModal.inert = true;

  let pageScrollLocked = false;
  const SCROLL_KEYS = new Set([
    "ArrowUp",
    "ArrowDown",
    "PageUp",
    "PageDown",
    "Home",
    "End",
    " ",
  ]);

  function preventParentScroll(e) {
    if (!pageScrollLocked) return;
    if (e.cancelable) e.preventDefault();
  }

  function preventParentScrollKey(e) {
    if (!pageScrollLocked) return;
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (SCROLL_KEYS.has(e.key)) {
      e.preventDefault();
    }
  }

  function lockPageScroll() {
    if (pageScrollLocked) return;
    pageScrollLocked = true;
    window.addEventListener("wheel", preventParentScroll, { passive: false });
    window.addEventListener("touchmove", preventParentScroll, { passive: false });
    window.addEventListener("keydown", preventParentScrollKey, { passive: false });
  }

  function unlockPageScroll() {
    if (!pageScrollLocked) return;
    pageScrollLocked = false;
    window.removeEventListener("wheel", preventParentScroll);
    window.removeEventListener("touchmove", preventParentScroll);
    window.removeEventListener("keydown", preventParentScrollKey);
  }

  function syncScrollLock() {
    const anyOpen =
      Boolean(activeWork) ||
      Boolean(contactModal && contactModal.classList.contains("is-open"));
    if (anyOpen) {
      lockPageScroll();
    } else {
      unlockPageScroll();
    }
  }

  function isGalleryWork(work) {
    return Boolean(work && Array.isArray(work.slides) && work.slides.length > 0);
  }

  function canGalleryAutoplay() {
    return Boolean(
      isGalleryWork(activeWork) &&
        activeWork.slides.length > 1 &&
        !reducedMotionQuery.matches &&
        !document.hidden
    );
  }

  function clearGalleryAutoplay() {
    if (galleryAutoplayTimer) {
      window.clearTimeout(galleryAutoplayTimer);
      galleryAutoplayTimer = null;
    }
  }

  function scheduleGalleryAutoplay(delayMs) {
    clearGalleryAutoplay();
    if (!canGalleryAutoplay()) return;

    galleryRemainingMs = Math.max(120, delayMs != null ? delayMs : GALLERY_AUTOPLAY_MS);
    if (galleryPaused) return;

    gallerySlideStartedAt = performance.now();
    galleryAutoplayTimer = window.setTimeout(() => {
      galleryAutoplayTimer = null;
      if (canGalleryAutoplay() && !galleryPaused) {
        setGallerySlide(activeSlideIndex + 1);
      }
    }, galleryRemainingMs);
  }

  function setGalleryPaused(paused) {
    if (!canGalleryAutoplay()) return;
    if (paused === galleryPaused) return;
    galleryPaused = paused;
    if (galleryPaused) {
      if (galleryAutoplayTimer) {
        const elapsed = performance.now() - gallerySlideStartedAt;
        galleryRemainingMs = Math.max(250, galleryRemainingMs - elapsed);
        clearGalleryAutoplay();
      }
    } else {
      scheduleGalleryAutoplay(galleryRemainingMs);
    }
  }

  function syncModalChrome() {
    if (!activeWork) return;
    const d = dict();
    if (modalTitle) modalTitle.textContent = localized(activeWork.caption);
    const gallery = isGalleryWork(activeWork);
    const hasMultiSlides = Boolean(gallery && activeWork.slides.length > 1);
    if (workModal) {
      workModal.classList.toggle("is-gallery", gallery);
      workModal.classList.toggle("has-multi-slides", hasMultiSlides);
      workModal.classList.toggle("has-external", Boolean(gallery && activeWork.external));
    }
    if (modalSlideCounter) {
      modalSlideCounter.textContent = hasMultiSlides
        ? (activeSlideIndex + 1) + " / " + activeWork.slides.length
        : "";
    }
    if (modalDirectLink) {
      modalDirectLink.href = gallery
        ? activeWork.external || activeWork.cover
        : activeWork.direct || activeWork.demo;
      modalDirectLink.textContent = gallery ? d.modalCaseLink : d.modalDirect;
    }
  }

  function computeStageGeometry(work, slide) {
    const stageW = slide ? slide.w || 1600 : work.stageW || 1440;
    const stageH = slide ? slide.h || 1200 : work.stageH || 1080;

    const isMobile = window.innerWidth < 680;
    let availW;
    let availH;
    let maxScale;

    if (isMobile) {
      availW = Math.max(280, window.innerWidth - 24);
      availH = Math.max(220, window.innerHeight - 96);
      maxScale = 1;
    } else {
      availW = Math.min(Math.max(480, window.innerWidth * 0.72), 1008);
      availH = Math.min(Math.max(360, window.innerHeight * 0.74), 756);
      maxScale = work.maxScale || 1;
    }

    const scale = Math.min(availW / stageW, availH / stageH, maxScale);
    return {
      stageW,
      stageH,
      scale,
      renderedW: Math.round(stageW * scale),
      renderedH: Math.round(stageH * scale),
    };
  }

  function applyIframeGeometry(iframe, work) {
    const g = computeStageGeometry(work, null);
    iframe.style.width = g.stageW + "px";
    iframe.style.height = g.stageH + "px";
    iframe.style.transform = "scale(" + g.scale + ")";
    return g;
  }

  function layoutModalStage() {
    if (!activeWork || !modalStageShell) return;

    const gallery = isGalleryWork(activeWork);
    const slide = gallery ? activeWork.slides[activeSlideIndex] : null;
    const g = computeStageGeometry(activeWork, slide);

    modalStageShell.style.width = g.renderedW + "px";
    modalStageShell.style.height = g.renderedH + "px";

    if (activeIframe) {
      activeIframe.style.width = g.stageW + "px";
      activeIframe.style.height = g.stageH + "px";
      activeIframe.style.transform = "scale(" + g.scale + ")";
    }
  }

  function setGallerySlide(index) {
    if (!isGalleryWork(activeWork) || !activeGalleryImgs.length) return;
    const slides = activeWork.slides;
    activeSlideIndex = ((index % slides.length) + slides.length) % slides.length;

    layoutModalStage();
    activeGalleryImgs.forEach((img, i) => {
      img.classList.toggle("is-active", i === activeSlideIndex);
    });
    syncModalChrome();
    scheduleGalleryAutoplay(GALLERY_AUTOPLAY_MS);
  }

  function waitForIframeReady(iframe) {
    return new Promise((resolve) => {
      let win = null;
      let doc = null;
      try {
        win = iframe.contentWindow;
        doc = iframe.contentDocument;
      } catch (_) {
        resolve();
        return;
      }

      const cap = (promise, ms) =>
        Promise.race([
          promise.catch(() => {}),
          new Promise((r) => window.setTimeout(r, ms)),
        ]);

      const tasks = [];
      if (doc && doc.fonts && doc.fonts.ready) {
        tasks.push(cap(doc.fonts.ready, 180));
      }
      if (doc) {
        const imgs = Array.from(doc.querySelectorAll("img"));
        if (imgs.length) {
          tasks.push(
            cap(
              Promise.all(
                imgs.map((img) =>
                  img.decode ? img.decode().catch(() => {}) : Promise.resolve()
                )
              ),
              240
            )
          );
        }
      }

      Promise.all(tasks).then(() => {

        window.requestAnimationFrame(() => window.requestAnimationFrame(resolve));
      });
    });
  }

  function destroyPoolEntry(entry) {
    if (!entry) return;
    iframePool.delete(entry.id);
    if (entry.iframe) {
      try {
        entry.iframe.src = "about:blank";
      } catch (_) {}
      entry.iframe.remove();
    }
  }

  function purgeIdleIframes() {
    cancelPoolPurge();
    if (activeWork) return;
    Array.from(iframePool.values()).forEach(destroyPoolEntry);
  }

  function evictPoolIfNeeded(keepId) {
    while (iframePool.size >= MAX_IFRAME_POOL) {
      let oldest = null;
      iframePool.forEach((entry) => {
        if (entry.id === keepId) return;
        if (activeWork && entry.id === activeWork.id) return;
        if (!oldest || entry.lastUsed < oldest.lastUsed) {
          oldest = entry;
        }
      });
      if (!oldest) break;
      destroyPoolEntry(oldest);
    }
  }

  function cancelPoolPurge() {
    if (poolPurgeTimer) {
      window.clearTimeout(poolPurgeTimer);
      poolPurgeTimer = null;
    }
  }

  function schedulePoolPurge() {
    cancelPoolPurge();
    poolPurgeTimer = window.setTimeout(() => {
      poolPurgeTimer = null;
      purgeIdleIframes();
    }, POOL_IDLE_PURGE_MS);
  }

  function ensureIframeEntry(work) {
    if (!modalStageShell || !work || !work.demo) return null;
    cancelPoolPurge();

    const existing = iframePool.get(work.id);
    if (existing) {
      existing.lastUsed = Date.now();
      applyIframeGeometry(existing.iframe, work);
      return existing;
    }

    evictPoolIfNeeded(work.id);

    const iframe = document.createElement("iframe");
    iframe.className = "modal-iframe";
    iframe.title = localized(work.caption) + " interactive preview";
    iframe.setAttribute("allow", "fullscreen");
    iframe.setAttribute("tabindex", "-1");
    const geom = applyIframeGeometry(iframe, work);
    if (!activeWork) {
      modalStageShell.style.width = geom.renderedW + "px";
      modalStageShell.style.height = geom.renderedH + "px";
    }

    const entry = {
      id: work.id,
      work,
      iframe,
      ready: false,
      lastUsed: Date.now(),
      readyPromise: null,
    };

    entry.readyPromise = new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        entry.ready = true;
        resolve();
      };

      const onLoad = () => {
        try {
          const href = iframe.contentWindow && iframe.contentWindow.location.href;
          if (href === "about:blank") return;
        } catch (_) {}
        iframe.removeEventListener("load", onLoad);
        waitForIframeReady(iframe).then(finish);
      };

      iframe.addEventListener("load", onLoad);
      window.setTimeout(finish, 4500);
    });

    iframePool.set(work.id, entry);
    iframe.src = work.demo;
    modalStageShell.appendChild(iframe);
    return entry;
  }

  function prewarmWork(work) {
    if (!work || !work.demo || activeWork) return;
    ensureIframeEntry(work);
    schedulePoolPurge();
  }

  function openWorkModal(work, triggerEl, skipHash) {
    if (!workModal || !modalStageShell) return;

    cancelPoolPurge();
    deactivateStageMedia();
    const session = ++modalSessionToken;

    activeWork = work;
    activeSlideIndex = 0;
    galleryPaused = false;
    galleryRemainingMs = GALLERY_AUTOPLAY_MS;
    lastTriggerEl = triggerEl || document.activeElement;

    syncModalChrome();
    modalStageShell.style.setProperty("--stage-bg", work.bg || "#f2f2f4");
    modalStageShell.classList.remove("is-loaded", "show-loader");
    layoutModalStage();

    if (isGalleryWork(work)) {
      const slides = work.slides;
      const stageEl = document.createElement("div");
      stageEl.className =
        "modal-gallery-stage" + (slides.length <= 1 ? " is-single" : "");
      if (slides.length > 1) {
        stageEl.addEventListener("click", () => {
          setGallerySlide(activeSlideIndex + 1);
        });
      }

      const firstSlide = slides[0];
      const firstImg = document.createElement("img");
      firstImg.className = "modal-gallery-slide is-active";
      firstImg.decoding = "async";
      firstImg.src = firstSlide.src;
      firstImg.alt =
        firstSlide.alt || localized(work.caption) + " (1/" + slides.length + ")";
      firstImg.addEventListener("load", () => {
        if (activeGalleryStage === stageEl) {
          modalStageShell.classList.add("is-loaded");
        }
      });
      stageEl.appendChild(firstImg);

      activeGalleryStage = stageEl;
      activeGalleryImgs = [firstImg];
      modalStageShell.appendChild(stageEl);

      if (firstImg.complete) modalStageShell.classList.add("is-loaded");

      if (slides.length > 1) {
        modalMountTimer = window.setTimeout(() => {
          modalMountTimer = null;
          if (session !== modalSessionToken || activeGalleryStage !== stageEl) return;
          for (let i = 1; i < slides.length; i++) {
            const s = slides[i];
            const img = document.createElement("img");
            img.className = "modal-gallery-slide";
            img.decoding = "async";
            img.src = s.src;
            img.alt = s.alt || localized(work.caption) + " (" + (i + 1) + "/" + slides.length + ")";
            stageEl.appendChild(img);
            activeGalleryImgs.push(img);
          }
          scheduleGalleryAutoplay(GALLERY_AUTOPLAY_MS);
        }, 320);
      }
    } else {

      const entry = ensureIframeEntry(work);
      if (entry) {
        activeIframe = entry.iframe;
        activeIframe.setAttribute("tabindex", "0");
        activeIframe.classList.add("is-active");
        layoutModalStage();

        if (entry.ready) {
          activeIframe.classList.add("is-instant");
          modalStageShell.classList.add("is-loaded");
        } else {
          modalLoaderTimer = window.setTimeout(() => {
            modalLoaderTimer = null;
            if (
              session === modalSessionToken &&
              modalStageShell &&
              !modalStageShell.classList.contains("is-loaded")
            ) {
              modalStageShell.classList.add("show-loader");
            }
          }, 260);

          entry.readyPromise.then(() => {
            if (activeIframe === entry.iframe && session === modalSessionToken) {
              if (modalLoaderTimer) {
                window.clearTimeout(modalLoaderTimer);
                modalLoaderTimer = null;
              }
              modalStageShell.classList.remove("show-loader");
              modalStageShell.classList.add("is-loaded");
            }
          });
        }
      }
    }

    syncScrollLock();
    workModal.inert = false;
    workModal.setAttribute("aria-hidden", "false");

    if (modalOpenRaf) cancelAnimationFrame(modalOpenRaf);
    modalOpenRaf = requestAnimationFrame(() => {
      modalOpenRaf = 0;
      if (session !== modalSessionToken) return;
      workModal.classList.add("is-open");
    });

    if (!skipHash) {
      const targetHash = "#work=" + encodeURIComponent(work.id);
      if (window.location.hash !== targetHash) {
        history.pushState({ workId: work.id }, "", targetHash);
      }
    }

    window.setTimeout(() => {
      if (modalCloseBtn && lastInputWasKeyboard) {
        modalCloseBtn.focus({ preventScroll: true });
      }
    }, 60);
  }

  function deactivateStageMedia() {
    clearGalleryAutoplay();
    galleryPaused = false;
    if (modalOpenRaf) {
      cancelAnimationFrame(modalOpenRaf);
      modalOpenRaf = 0;
    }
    if (modalMountTimer) {
      window.clearTimeout(modalMountTimer);
      modalMountTimer = null;
    }
    if (modalLoaderTimer) {
      window.clearTimeout(modalLoaderTimer);
      modalLoaderTimer = null;
    }
    iframePool.forEach((entry) => {
      entry.iframe.classList.remove("is-active", "is-instant");
      entry.iframe.setAttribute("tabindex", "-1");
    });
    activeIframe = null;
    if (activeGalleryStage) {
      activeGalleryStage.remove();
      activeGalleryStage = null;
    }
    activeGalleryImgs = [];
  }

  function closeWorkModal(skipHash) {
    if (!workModal || (!workModal.classList.contains("is-open") && !activeWork)) return;

    modalSessionToken++;
    clearGalleryAutoplay();
    if (modalOpenRaf) {
      cancelAnimationFrame(modalOpenRaf);
      modalOpenRaf = 0;
    }
    if (modalMountTimer) {
      window.clearTimeout(modalMountTimer);
      modalMountTimer = null;
    }
    if (modalLoaderTimer) {
      window.clearTimeout(modalLoaderTimer);
      modalLoaderTimer = null;
    }

    workModal.classList.remove("is-open");
    workModal.inert = true;
    workModal.setAttribute("aria-hidden", "true");

    const prevTrigger = lastTriggerEl;
    const restoreFocus = lastInputWasKeyboard;
    activeWork = null;
    syncScrollLock();

    window.setTimeout(() => {
      if (!activeWork) {
        deactivateStageMedia();
        purgeIdleIframes();
        if (modalStageShell) modalStageShell.classList.remove("is-loaded", "show-loader");
        if (workModal) workModal.classList.remove("is-gallery", "has-multi-slides", "has-external");
      }
    }, 240);

    if (!skipHash && window.location.hash.startsWith("#work=")) {
      history.pushState({}, "", window.location.pathname + window.location.search);
    }

    if (restoreFocus && prevTrigger && typeof prevTrigger.focus === "function") {
      prevTrigger.focus({ preventScroll: true });
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!canGalleryAutoplay()) {
      clearGalleryAutoplay();
      return;
    }
    setGalleryPaused(document.hidden);
  });

  if (workModal) {
    modalCloseBtn.addEventListener("click", () => closeWorkModal(false));
    workModal.addEventListener("click", (e) => {
      if (e.target === workModal || e.target.classList.contains("modal-backdrop")) {
        closeWorkModal(false);
      }
    });
  }

  window.addEventListener("resize", () => {
    renderGrid(false);
    if (activeWork) layoutModalStage();
  });

  function syncFromHash() {
    if (!workModal) return;
    const match = window.location.hash.match(/^#work=([^&]+)/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const found = findWorkById(id);
      if (found) {
        openWorkModal(found, null, true);
        return;
      }
    }
    if (workModal.classList.contains("is-open")) {
      closeWorkModal(true);
    }
  }

  window.addEventListener("popstate", syncFromHash);
  window.addEventListener("hashchange", syncFromHash);

  const contactModal = document.getElementById("contact-modal");
  const contactCloseBtn = document.getElementById("contact-close");
  const wechatCopyBtn = document.getElementById("wechat-copy-btn");

  function copyText(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, () => fallbackCopy(text, onDone));
    } else {
      fallbackCopy(text, onDone);
    }
  }

  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {}
    ta.remove();
    onDone();
  }

  let contactOpenRaf = 0;

  function openContactModal(triggerEl) {
    if (!contactModal) return;
    lastTriggerEl = triggerEl || document.activeElement;
    contactModal.setAttribute("aria-hidden", "false");
    if (contactOpenRaf) cancelAnimationFrame(contactOpenRaf);
    contactOpenRaf = requestAnimationFrame(() => {
      contactOpenRaf = 0;
      contactModal.classList.add("is-open");
      syncScrollLock();
    });
    lockPageScroll();
    window.setTimeout(() => {
      if (contactCloseBtn && lastInputWasKeyboard) {
        contactCloseBtn.focus({ preventScroll: true });
      }
    }, 60);
  }

  function closeContactModal() {
    if (contactOpenRaf) {
      cancelAnimationFrame(contactOpenRaf);
      contactOpenRaf = 0;
    }
    if (!contactModal || !contactModal.classList.contains("is-open")) return;
    contactModal.classList.remove("is-open");
    contactModal.setAttribute("aria-hidden", "true");
    syncScrollLock();
    if (
      lastInputWasKeyboard &&
      lastTriggerEl &&
      typeof lastTriggerEl.focus === "function"
    ) {
      lastTriggerEl.focus({ preventScroll: true });
    }
  }

  document.querySelectorAll("[data-open-wechat]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openContactModal(el);
    });
  });

  if (contactModal) {
    contactCloseBtn.addEventListener("click", closeContactModal);
    contactModal.addEventListener("click", (e) => {
      if (e.target === contactModal || e.target.classList.contains("modal-backdrop")) {
        closeContactModal();
      }
    });
  }

  if (wechatCopyBtn) {
    let timer = null;
    wechatCopyBtn.addEventListener("click", () => {
      const id = DATA.meta.wechat;
      copyText(id, () => {
        wechatCopyBtn.textContent = dict().sheetCopied;
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          wechatCopyBtn.textContent = dict().sheetCopy;
        }, 1800);
      });
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (contactModal && contactModal.classList.contains("is-open")) {
        closeContactModal();
      } else if (workModal && (workModal.classList.contains("is-open") || activeWork)) {
        closeWorkModal(false);
      }
      return;
    }
    if (
      workModal &&
      workModal.classList.contains("is-open") &&
      isGalleryWork(activeWork) &&
      activeWork.slides.length > 1
    ) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setGallerySlide(activeSlideIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setGallerySlide(activeSlideIndex + 1);
      }
    }
  });

  const clockEl = document.getElementById("live-clock");

  function updateClock() {
    if (!clockEl) return;
    try {
      const fmt = new Intl.DateTimeFormat(
        currentLang === "zh" ? "zh-CN" : "en-US",
        {
          timeZone: DATA.meta.timezone,
          hour: "numeric",
          minute: "2-digit",
          hour12: currentLang !== "zh",
        }
      );
      clockEl.textContent = DATA.meta.timezoneLabel + " · " + fmt.format(new Date());
    } catch (_) {
      clockEl.textContent = DATA.meta.timezoneLabel;
    }
  }

  const siteFooter = document.getElementById("site-footer");
  const pageForeground = document.querySelector(".page-foreground");

  let footerRaf = 0;
  let cachedVh = window.innerHeight;
  let cachedFooterH = 0;
  let cachedDocH = 0;
  let cachedShouldStatic = false;
  let lastFooterClamped = -1;

  function applyFooterRevealValues(clamped) {
    if (!siteFooter || clamped === lastFooterClamped) return;
    lastFooterClamped = clamped;
    const eased = 1 - Math.pow(1 - clamped, 1.45);
    const topRaw = Math.max(0, Math.min(1, (clamped - 0.35) / 0.65));
    const topEased = 1 - Math.pow(1 - topRaw, 1.6);
    siteFooter.style.setProperty("--reveal", eased.toFixed(4));
    siteFooter.style.setProperty("--top-reveal", topEased.toFixed(4));
  }

  function updateFooterReveal() {
    footerRaf = 0;
    if (!siteFooter) return;

    if (reducedMotionQuery.matches || cachedShouldStatic) {
      applyFooterRevealValues(1);
      return;
    }

    const scrollY = window.scrollY || window.pageYOffset;
    const distFromBottom = Math.max(0, cachedDocH - (scrollY + cachedVh));
    const raw = 1 - distFromBottom / Math.max(1, cachedFooterH);
    const clamped = Math.max(0, Math.min(1, raw));
    applyFooterRevealValues(clamped);
  }

  function measureFooterMetrics() {
    if (!siteFooter) return;
    cachedVh = window.innerHeight;
    cachedFooterH = siteFooter.offsetHeight;
    cachedShouldStatic = window.innerWidth < 680 || cachedFooterH > cachedVh * 0.92;
    siteFooter.classList.toggle("is-static", cachedShouldStatic);
    cachedDocH = document.documentElement.scrollHeight;
    lastFooterClamped = -1;
    updateFooterReveal();
  }

  function scheduleFooterReveal() {
    lastScrollAt = performance.now();
    if (!footerRaf) {
      footerRaf = window.requestAnimationFrame(updateFooterReveal);
    }
  }

  window.addEventListener("scroll", scheduleFooterReveal, { passive: true });
  window.addEventListener("resize", measureFooterMetrics, { passive: true });
  window.addEventListener("load", measureFooterMetrics, { once: true });

  if (typeof ResizeObserver === "function") {
    const metricsObserver = new ResizeObserver(() => {
      measureFooterMetrics();
    });
    if (pageForeground) metricsObserver.observe(pageForeground);
    if (siteFooter) metricsObserver.observe(siteFooter);
  }

  renderGrid();
  document.documentElement.lang = "en";
  applyLanguage(currentLang, false);
  measureFooterMetrics();
  window.setInterval(updateClock, 15000);
  syncFromHash();
})();
