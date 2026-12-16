import gsap from 'gsap';
import { GALLERY_ARC_ITEMS } from '../data/projects.js';

const RESPONSIVE_CONFIG = {
  DESKTOP: { scaleY: 1.82, margin: 20 },
  TABLET: { scaleY: 1.88, margin: 18 },
  MOBILE: { scaleY: 1.96, margin: 10 },
};

function getViewportType() {
  const w = window.innerWidth;
  if (w <= 560) return 'MOBILE';
  if (w <= 1024) return 'TABLET';
  return 'DESKTOP';
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function wrapRange(val, halfSpan, totalPeriod) {
  const shifted = (((val + totalPeriod / 2) % totalPeriod) + totalPeriod) % totalPeriod - totalPeriod / 2;
  return Math.max(-halfSpan, Math.min(halfSpan, shifted));
}

/**
 * Mounts the curved circular-arc image carousel and full-screen clip-expand viewer
 * inspired by M.Fisher's Quarry House gallery.
 */
export function initArcGallery() {
  const root = document.getElementById('arc-gallery');
  if (!root) return () => {};

  const stage = root.querySelector('#arc-stage');
  const imagesTrack = root.querySelector('#arc-carousel-images');
  const progressEl = root.querySelector('#arc-progress');
  const prefixEl = root.querySelector('#arc-title-prefix');
  const nameEl = root.querySelector('#arc-title-name');
  const subEl = root.querySelector('#arc-title-sub');
  const prevBtn = root.querySelector('#arc-prev-btn');
  const nextBtn = root.querySelector('#arc-next-btn');

  if (!stage || !imagesTrack) return () => {};

  const items = GALLERY_ARC_ITEMS;
  const N = items.length;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 1024;

  // Build carousel cards
  imagesTrack.innerHTML = items
    .map(
      (item, idx) => `
      <div class="arc-card-wrapper" data-arc-index="${idx}">
        <div class="arc-card">
          <button
            type="button"
            class="arc-card__btn"
            aria-label="Inspect ${item.prefix} ${item.title}"
            data-arc-open="${idx}"
          >
            <span class="arc-card__mask">
              <img
                src="${item.image}"
                alt="${item.prefix} ${item.title} — ${item.subtitle}"
                class="arc-card__img"
                draggable="false"
              />
            </span>
          </button>
        </div>
      </div>
    `
    )
    .join('');

  const wrappers = Array.from(imagesTrack.querySelectorAll('.arc-card-wrapper'));
  wrappers.forEach((el) => {
    el._boundsHover = 0;
    el._boundsHoverActive = 0;
    el._scale = 1;
    el._scaleActive = 1;
    el._bounds = { x: 0, y: 0, ang: 0, width: 320, height: 400 };
  });

  // Build Full-Screen Clip-Expand Viewer overlay
  const viewerEl = document.createElement('div');
  viewerEl.className = 'arc-viewer';
  viewerEl.id = 'arc-viewer';
  viewerEl.setAttribute('aria-hidden', 'true');
  viewerEl.innerHTML = `
    <div class="arc-viewer__backdrop"></div>
    <div class="arc-viewer__clip" id="arc-viewer-clip">
      <div class="arc-viewer__clip-wrap" id="arc-viewer-clip-wrap">
        <div class="arc-viewer__slides" id="arc-viewer-slides">
          ${items
            .map(
              (item, idx) => `
              <div class="arc-viewer__slide ${idx === 0 ? 'is-current' : ''}" data-slide-index="${idx}">
                <div class="arc-viewer__pan" style="background-image: url('${item.image}')"></div>
              </div>
            `
            )
            .join('')}
        </div>
      </div>
    </div>

    <div class="arc-viewer__controls">
      <button type="button" class="arc-viewer__zone arc-viewer__zone--prev" data-viewer-prev aria-label="Previous image"></button>
      <button type="button" class="arc-viewer__zone arc-viewer__zone--close" data-viewer-close aria-label="Close image viewer"></button>
      <button type="button" class="arc-viewer__zone arc-viewer__zone--next" data-viewer-next aria-label="Next image"></button>
    </div>

    <div class="arc-viewer__hud">
      <div class="arc-viewer__hud-top">
        <span class="arc-viewer__counter" id="arc-viewer-counter">01 / ${String(N).padStart(2, '0')}</span>
        <button type="button" class="arc-viewer__close-pill" data-viewer-close aria-label="Close full-screen viewer">
          <span>Close</span>
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div class="arc-viewer__hud-bottom">
        <div class="arc-viewer__caption">
          <span class="arc-viewer__caption-prefix" id="arc-viewer-prefix">The</span>
          <h3 class="arc-viewer__caption-title" id="arc-viewer-title"></h3>
          <p class="arc-viewer__caption-sub" id="arc-viewer-sub"></p>
        </div>
        <div class="arc-viewer__nav-pills">
          <button type="button" class="arc-viewer__nav-btn" data-viewer-prev aria-label="Previous plate">← Prev</button>
          <button type="button" class="arc-viewer__nav-btn" data-viewer-next aria-label="Next plate">Next →</button>
          <button type="button" class="arc-viewer__nav-btn arc-viewer__dossier-btn" id="arc-viewer-dossier">Project Dossier ↗</button>
        </div>
      </div>
    </div>

    <div class="arc-viewer__cursor" id="arc-viewer-cursor" aria-hidden="true">
      <span id="arc-viewer-cursor-label">close <em>image</em></span>
    </div>
  `;
  document.body.appendChild(viewerEl);

  const clipEl = viewerEl.querySelector('#arc-viewer-clip');
  const slidesWrap = viewerEl.querySelector('#arc-viewer-slides');
  const slideEls = Array.from(viewerEl.querySelectorAll('.arc-viewer__slide'));
  const cursorEl = viewerEl.querySelector('#arc-viewer-cursor');
  const cursorLabelEl = viewerEl.querySelector('#arc-viewer-cursor-label');
  const viewerCounterEl = viewerEl.querySelector('#arc-viewer-counter');
  const viewerPrefixEl = viewerEl.querySelector('#arc-viewer-prefix');
  const viewerTitleEl = viewerEl.querySelector('#arc-viewer-title');
  const viewerSubEl = viewerEl.querySelector('#arc-viewer-sub');
  const viewerDossierBtn = viewerEl.querySelector('#arc-viewer-dossier');

  const state = {
    stageWidth: 0,
    stageHeight: 0,
    cardRealWidth: 320,
    cardStep: 340,
    cardHeight: 400,
    circleCircumference: 5100,
    radiusCircle: 811,
    totalLoop: N * 340,
    yPositionItems: 220,
    delta: 0,
    currentPercent: 0,
    targetPercent: 0,
    activeIndex: 0,
    hoverIndex: null,
    progressAnimIn: prefersReduced ? 1 : 0,
    isMoveReady: prefersReduced,
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragLastX: 0,
    viewerOpen: false,
    viewerIndex: 0,
    viewerAnimating: false,
    shiftX: 50,
    shiftY: 50,
    targetShiftX: 50,
    targetShiftY: 50,
    slideProgress: 0,
    slideTween: null,
  };

  function updateTitleDisplay(idx, animate = true) {
    const item = items[idx];
    if (!item || !nameEl) return;

    if (!animate || prefersReduced) {
      if (prefixEl) prefixEl.textContent = item.prefix;
      nameEl.textContent = item.title;
      if (subEl) subEl.textContent = item.subtitle;
      return;
    }

    gsap.killTweensOf([nameEl, subEl]);
    gsap.to([nameEl, subEl], {
      opacity: 0,
      y: 8,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        if (prefixEl) prefixEl.textContent = item.prefix;
        nameEl.textContent = item.title;
        if (subEl) subEl.textContent = item.subtitle;
        gsap.fromTo(
          [nameEl, subEl],
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', stagger: 0.04 }
        );
      },
    });
  }

  function updateViewerMeta(idx) {
    const item = items[idx];
    if (!item) return;
    if (viewerCounterEl) {
      viewerCounterEl.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    }
    if (viewerPrefixEl) viewerPrefixEl.textContent = item.prefix;
    if (viewerTitleEl) viewerTitleEl.textContent = item.title;
    if (viewerSubEl) viewerSubEl.textContent = item.subtitle;
    if (viewerDossierBtn) {
      viewerDossierBtn.dataset.projectTarget = item.projectId || '';
      viewerDossierBtn.style.display = item.projectId ? '' : 'none';
    }
  }

  function measure() {
    const vp = getViewportType();
    const cfg = RESPONSIVE_CONFIG[vp];
    const stageRect = stage.getBoundingClientRect();
    const titleEl = root.querySelector('.arc-gallery__title');
    const firstCard = wrappers[0]?.querySelector('.arc-card');
    if (!firstCard) return;

    state.stageWidth = stageRect.width || window.innerWidth;
    state.stageHeight = stageRect.height || window.innerHeight;
    state.cardRealWidth = firstCard.offsetWidth || 320;
    state.cardHeight = firstCard.offsetHeight || 400;
    state.cardStep = state.cardRealWidth + cfg.margin;
    state.circleCircumference = 15 * state.cardStep;
    state.radiusCircle = state.circleCircumference / (Math.PI * 2);
    state.totalLoop = N * state.cardStep;

    // Guarantee clean vertical separation above the centered title block on every screen height
    const titleRect = titleEl ? titleEl.getBoundingClientRect() : null;
    const minGapAboveTitle = vp === 'MOBILE' ? 22 : 34;
    const reservedBottom = titleRect
      ? Math.max(0, stageRect.bottom - titleRect.top) + minGapAboveTitle
      : state.stageHeight * 0.28;
    const topClearance = vp === 'MOBILE' ? 14 : 20;
    const availableUpper = state.stageHeight - reservedBottom - topClearance;
    const centeredY = reservedBottom + Math.max(0, (availableUpper - state.cardHeight) / 2);

    state.yPositionItems = Math.max(reservedBottom, centeredY);
  }

  function layoutCards() {
    const step = state.cardStep;
    const circ = state.circleCircumference;
    const radius = state.radiusCircle;
    const halfVisibleSpan = 4.35 * step;

    for (let i = 0; i < N; i += 1) {
      const el = wrappers[i];
      el._boundsHoverActive = lerp(el._boundsHoverActive, el._boundsHover, 0.18);
      el._scaleActive = lerp(el._scaleActive, el._scale, 0.18);

      const rawOffset =
        state.currentPercent * step + i * step * state.progressAnimIn + el._boundsHoverActive;
      const wrapped = wrapRange(rawOffset, halfVisibleSpan, state.totalLoop);
      const isOffArc = Math.abs(wrapped) >= halfVisibleSpan - 1;

      const angleFraction = wrapped / circ;
      const theta = angleFraction * Math.PI * 2 - Math.PI / 2;
      const cos = Math.cos(theta);
      const sin = Math.sin(theta);
      const ang = Number(((180 / Math.PI) * Math.atan2(sin, cos) + 90).toFixed(2));
      const x = Number((cos * radius + state.stageWidth / 2).toFixed(2));
      const y = Number((sin * radius + radius - state.yPositionItems).toFixed(2));

      el._bounds = {
        x,
        y,
        ang,
        width: state.cardRealWidth * el._scaleActive,
        height: state.cardHeight * el._scaleActive,
      };

      const distSlots = Math.abs(wrapped) / step;
      el.style.zIndex = String(Math.round((N - distSlots) * 10));
      el.style.opacity = isOffArc ? '0' : '1';
      el.style.pointerEvents = isOffArc ? 'none' : 'auto';
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate3d(0, 0, 1, ${ang}deg) scale(${el._scaleActive.toFixed(4)})`;
    }
  }

  function setHover(index) {
    if (state.progressAnimIn < 0.98 || isTouchDevice() || state.isDragging || state.viewerOpen) {
      index = null;
    }
    if (state.hoverIndex === index) return;
    state.hoverIndex = index;

    const hoveredX = index !== null ? wrappers[index]?._bounds.x ?? 0 : 0;
    const step = state.cardStep;

    wrappers.forEach((el, i) => {
      if (index === null) {
        gsap.to(el, {
          _scale: 1,
          _boundsHover: 0,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: true,
        });
        return;
      }

      const cardX = el._bounds.x;
      const dist = Math.abs(hoveredX - cardX) / step || 1;
      const push = (0.055 * step) / Math.max(dist, 0.85);
      const shift = i === index ? 0 : cardX < hoveredX ? -push * dist : push * dist;

      gsap.to(el, {
        _scale: i === index ? 1.02 : 0.975,
        _boundsHover: shift,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: true,
      });
    });
  }

  function rotateBy(slots) {
    state.targetPercent -= slots;
  }

  function snapToIndex(targetIdx) {
    const currSlot = ((-Math.round(state.targetPercent) % N) + N) % N;
    let diff = ((targetIdx - currSlot) % N + N) % N;
    if (diff > N / 2) diff -= N;
    state.targetPercent -= diff;
  }

  function tick() {
    const dtRatio = gsap.ticker.deltaRatio();
    const smooth = 1 - Math.pow(0.9, dtRatio);

    state.delta *= 0.5;
    state.targetPercent += state.delta / Math.max(state.cardStep, 1);
    if (!state.isDragging) {
      state.targetPercent = lerp(state.targetPercent, Math.round(state.targetPercent), 0.14 * smooth);
    }
    state.currentPercent = lerp(state.currentPercent, state.targetPercent, 0.22 * smooth);

    const nextActive = ((-Math.round(state.currentPercent) % N) + N) % N;
    if (nextActive !== state.activeIndex) {
      state.activeIndex = nextActive;
      updateTitleDisplay(nextActive, true);
    }

    if (progressEl) {
      let pct = Math.round((-state.currentPercent / N) * 100) % 100;
      pct = (pct + 100) % 100;
      progressEl.textContent = `${String(pct).padStart(2, '0')}%`;
    }

    // Smooth viewer pan
    if (state.viewerOpen) {
      state.shiftX = lerp(state.shiftX, state.targetShiftX, 0.1 * smooth);
      state.shiftY = lerp(state.shiftY, state.targetShiftY, 0.1 * smooth);
      slidesWrap.style.setProperty('--shift-x', `${state.shiftX.toFixed(2)}%`);
      slidesWrap.style.setProperty('--shift-y', `${state.shiftY.toFixed(2)}%`);
    }

    layoutCards();
  }

  // =========================================================================
  // FULL-SCREEN CLIP-EXPAND VIEWER LOGIC
  // =========================================================================

  function getCardViewportBounds(idx) {
    const el = wrappers[idx];
    const b = el?._bounds || { x: window.innerWidth / 2, y: -200, ang: 0, width: 320, height: 400 };
    const trackRect = imagesTrack.getBoundingClientRect();
    return {
      lx: trackRect.left + b.x,
      ly: trackRect.top - window.innerHeight + b.y,
      ang: b.ang,
      width: b.width,
      height: b.height,
    };
  }

  function applyClipBounds(bounds) {
    if (!clipEl) return;
    clipEl.style.setProperty('--lx', `${bounds.lx}px`);
    clipEl.style.setProperty('--ly', `${bounds.ly}px`);
    clipEl.style.setProperty('--ang', `${bounds.ang}deg`);
    clipEl.style.setProperty('--width', `${bounds.width}px`);
    clipEl.style.setProperty('--height', `${bounds.height}px`);
  }

  function setActiveViewerSlide(idx, prevIdx = null) {
    slideEls.forEach((s, i) => {
      s.classList.remove('is-current', 'is-next', 'is-prev');
      if (i === idx) s.classList.add('is-current');
      if (prevIdx !== null && i === prevIdx) s.classList.add('is-prev');
    });
  }

  function openViewer(idx) {
    if (state.viewerAnimating || state.viewerOpen) return;
    state.viewerOpen = true;
    state.viewerAnimating = true;
    state.viewerIndex = idx;
    state.shiftX = 50;
    state.shiftY = 50;
    state.targetShiftX = 50;
    state.targetShiftY = 50;

    setHover(null);
    snapToIndex(idx);
    updateViewerMeta(idx);
    setActiveViewerSlide(idx);
    slidesWrap.style.setProperty('--progress', '0');

    const bounds = getCardViewportBounds(idx);
    applyClipBounds(bounds);
    gsap.set(clipEl, { '--p': 0 });

    viewerEl.classList.add('is-open');
    viewerEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');

    gsap.to(stage, {
      opacity: 0,
      scale: 0.94,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: true,
    });

    gsap.to(clipEl, {
      '--p': 1,
      duration: prefersReduced ? 0.05 : 1.0,
      ease: 'power3.inOut',
      overwrite: true,
      onComplete: () => {
        state.viewerAnimating = false;
      },
    });
  }

  function closeViewer(onClosed) {
    if (!state.viewerOpen || state.viewerAnimating) return;
    state.viewerAnimating = true;

    // Sync underlying carousel instantaneously if needed so clip returns to active slot
    snapToIndex(state.viewerIndex);
    state.currentPercent = state.targetPercent;
    layoutCards();

    const bounds = getCardViewportBounds(state.viewerIndex);
    applyClipBounds(bounds);

    viewerEl.classList.add('is-closing');
    gsap.to(stage, {
      opacity: 1,
      scale: 1,
      duration: 0.85,
      ease: 'power2.out',
      overwrite: true,
    });

    gsap.to(clipEl, {
      '--p': 0,
      duration: prefersReduced ? 0.05 : 0.95,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: () => {
        applyClipBounds(getCardViewportBounds(state.viewerIndex));
      },
      onComplete: () => {
        viewerEl.classList.remove('is-open', 'is-closing');
        viewerEl.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-locked');
        state.viewerOpen = false;
        state.viewerAnimating = false;
        if (typeof onClosed === 'function') onClosed();
      },
    });
  }

  function stepViewer(dir) {
    if (!state.viewerOpen) return;
    const prevIdx = state.viewerIndex;
    const nextIdx = (prevIdx + dir + N) % N;
    if (nextIdx === prevIdx) return;

    state.viewerIndex = nextIdx;
    snapToIndex(nextIdx);
    updateViewerMeta(nextIdx);

    slideEls.forEach((s) => s.classList.remove('is-current', 'is-next', 'is-prev', 'is-outgoing'));
    const currentEl = slideEls[prevIdx];
    const incomingEl = slideEls[nextIdx];
    if (currentEl) currentEl.classList.add('is-outgoing');
    if (incomingEl) incomingEl.classList.add('is-next');

    slidesWrap.dataset.dir = dir > 0 ? 'next' : 'prev';
    if (state.slideTween) state.slideTween.kill();

    const proxy = { p: 0 };
    slidesWrap.style.setProperty('--progress', '0');
    state.slideTween = gsap.to(proxy, {
      p: 1,
      duration: prefersReduced ? 0.05 : 1.05,
      ease: 'power3.inOut',
      onUpdate: () => {
        slidesWrap.style.setProperty('--progress', proxy.p.toFixed(4));
      },
      onComplete: () => {
        setActiveViewerSlide(nextIdx);
        slidesWrap.style.setProperty('--progress', '0');
      },
    });
  }

  // =========================================================================
  // EVENTS: DRAG / SWIPE / WHEEL / KEYBOARD / CLICKS
  // =========================================================================

  const onPointerDown = (e) => {
    if (state.viewerOpen || !state.isMoveReady) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    state.isDragging = true;
    state.dragMoved = false;
    state.dragStartX = e.clientX;
    state.dragLastX = e.clientX;
    stage.classList.add('is-dragging');
    setHover(null);
  };

  const onPointerMove = (e) => {
    if (state.viewerOpen) {
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      state.targetShiftX = 50 + nx * 16;
      state.targetShiftY = 50 + ny * 16;

      if (cursorEl && !isTouchDevice()) {
        cursorEl.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      return;
    }

    if (!state.isDragging) return;
    const dx = e.clientX - state.dragLastX;
    state.dragLastX = e.clientX;
    if (Math.abs(e.clientX - state.dragStartX) > 6) {
      state.dragMoved = true;
    }
    state.delta += dx * 1.45;
  };

  const onPointerUp = () => {
    if (!state.isDragging) return;
    state.isDragging = false;
    stage.classList.remove('is-dragging');
    setTimeout(() => {
      state.dragMoved = false;
    }, 40);
  };

  const onWheel = (e) => {
    if (state.viewerOpen) return;
    // Spin on horizontal trackpad gesture or Shift+Wheel, leaving vertical wheel free to scroll down to Archive
    const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
    if (!isHorizontal) return;
    e.preventDefault();
    const rawDelta = e.shiftKey ? e.deltaY : e.deltaX;
    state.delta -= rawDelta * 0.85;
    setHover(null);
  };

  const onKeyDown = (e) => {
    if (state.viewerOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeViewer();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepViewer(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepViewer(-1);
      }
      return;
    }

    const rect = root.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
    if (!inView) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      rotateBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      rotateBy(-1);
    }
  };

  // Card hover & click delegation
  wrappers.forEach((w, idx) => {
    const btn = w.querySelector('[data-arc-open]');
    btn?.addEventListener('mouseenter', () => setHover(idx));
    btn?.addEventListener('mouseleave', () => setHover(null));
    btn?.addEventListener('click', (e) => {
      if (state.dragMoved) {
        e.preventDefault();
        return;
      }
      openViewer(idx);
    });
  });

  // Viewer zone cursor cues & controls
  const prevZone = viewerEl.querySelector('.arc-viewer__zone--prev');
  const closeZone = viewerEl.querySelector('.arc-viewer__zone--close');
  const nextZone = viewerEl.querySelector('.arc-viewer__zone--next');

  const setCursorText = (html) => {
    if (cursorLabelEl) cursorLabelEl.innerHTML = html;
  };
  prevZone?.addEventListener('mouseenter', () => {
    cursorEl?.classList.add('is-active');
    setCursorText('prev <em>image</em>');
  });
  closeZone?.addEventListener('mouseenter', () => {
    cursorEl?.classList.add('is-active');
    setCursorText('close <em>image</em>');
  });
  nextZone?.addEventListener('mouseenter', () => {
    cursorEl?.classList.add('is-active');
    setCursorText('next <em>image</em>');
  });
  viewerEl.addEventListener('mouseleave', () => cursorEl?.classList.remove('is-active'));

  viewerEl.querySelectorAll('[data-viewer-prev]').forEach((b) =>
    b.addEventListener('click', () => stepViewer(-1))
  );
  viewerEl.querySelectorAll('[data-viewer-next]').forEach((b) =>
    b.addEventListener('click', () => stepViewer(1))
  );
  viewerEl.querySelectorAll('[data-viewer-close]').forEach((b) =>
    b.addEventListener('click', () => closeViewer())
  );
  viewerDossierBtn?.addEventListener('click', () => {
    const projectId = viewerDossierBtn.dataset.projectTarget;
    closeViewer(() => {
      if (!projectId) return;
      const matchingTrigger = document.querySelector(`[data-open-project="${projectId}"]`);
      matchingTrigger?.click();
    });
  });

  prevBtn?.addEventListener('click', () => rotateBy(-1));
  nextBtn?.addEventListener('click', () => rotateBy(1));

  stage.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  document.fonts?.ready?.then(() => measure());

  // Initial setup + iconic arc reveal animation
  measure();
  updateTitleDisplay(0, false);
  layoutCards();

  gsap.ticker.add(tick);

  if (!prefersReduced) {
    root.classList.add('is-revealed');
    gsap.to(state, {
      progressAnimIn: 1,
      duration: 1.75,
      delay: 0.2,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (state.progressAnimIn > 0.72) state.isMoveReady = true;
      },
      onComplete: () => {
        state.isMoveReady = true;
      },
    });
  } else {
    root.classList.add('is-revealed');
  }

  return () => {
    gsap.ticker.remove(tick);
    stage.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', measure);
    window.removeEventListener('load', measure);
    viewerEl.remove();
  };
}
