const AUTOPLAY_SPEED = 18;
const RESUME_DELAY = 3200;
const DRAG_THRESHOLD = 5;

type RailState = {
  loopWidth: number;
  dragging: boolean;
  dragged: boolean;
  startPointerX: number;
  lastPointerX: number;
  resumeTimer: number;
  visible: boolean;
  backwardWrapEnabled: boolean;
};

function initRail(viewport: HTMLElement) {
  if (viewport.dataset.infiniteRailReady === 'true') return;

  const track = viewport.querySelector<HTMLElement>('[data-infinite-rail-track]');
  const firstItem = track?.firstElementChild as HTMLElement | null;
  const cloneStart = track?.querySelector<HTMLElement>('[data-infinite-rail-clone-start]');

  if (!track || !firstItem || !cloneStart) return;

  const state: RailState = {
    loopWidth: 0,
    dragging: false,
    dragged: false,
    startPointerX: 0,
    lastPointerX: 0,
    resumeTimer: 0,
    visible: true,
    backwardWrapEnabled: false
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const touchAutoplay = viewport.hasAttribute('data-rail-touch-autoplay');
  const centered = viewport.hasAttribute('data-rail-centered');
  const mobile = window.matchMedia('(max-width: 600px)');
  const desktopSpeed = Number(viewport.dataset.railDesktopSpeed) || AUTOPLAY_SPEED;
  const cards = Array.from(track.children) as HTMLElement[];
  let step = 0;
  let dwell = 0;
  const deckActive = () => centered && mobile.matches;
  const presentDeck = () => {
    if (!deckActive() || !step) return;
    const focus = viewport.scrollLeft / step;
    cards.forEach((card, index) => {
      const weight = Math.max(0, 1 - Math.abs(focus - index));
      card.style.setProperty('--deck-scale', String(0.68 + 0.32 * weight));
      card.style.setProperty('--deck-layer', String(Math.round(weight * 100)));
    });
  };
  let autoplayPaused = false;
  let previousFrame = 0;
  let autoplayRemainder = 0;
  let keyboardFocus = false;
  let pointerInside = false;

  const measure = () => {
    state.loopWidth = cloneStart.offsetLeft - firstItem.offsetLeft;
    step = state.loopWidth / cards.indexOf(cloneStart);
    presentDeck();
  };

  const normalize = () => {
    if (state.loopWidth <= 0) return;

    // Keep a neighbour on both sides at the seam of the mobile deck.
    const start = deckActive() ? step : 0;
    if (viewport.scrollLeft >= state.loopWidth + start) {
      viewport.scrollLeft -= state.loopWidth;
    } else if (
      (deckActive() && viewport.scrollLeft < step * 0.45) ||
      (state.backwardWrapEnabled && viewport.scrollLeft <= 0)
    ) {
      viewport.scrollLeft += state.loopWidth;
    }
  };

  const pause = () => {
    window.clearTimeout(state.resumeTimer);
    autoplayPaused = true;
    viewport.classList.add('is-paused');
  };

  const resumeLater = () => {
    window.clearTimeout(state.resumeTimer);
    state.resumeTimer = window.setTimeout(() => {
      if (pointerInside || keyboardFocus) return;
      autoplayPaused = false;
      viewport.classList.remove('is-paused');
    }, RESUME_DELAY);
  };

  const finishDrag = () => {
    if (!state.dragging) return;
    state.dragging = false;
    viewport.classList.remove('is-dragging');
    resumeLater();
  };

  viewport.addEventListener('mousedown', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    keyboardFocus = false;
    pause();
    state.backwardWrapEnabled = true;
    if (viewport.scrollLeft <= 0) viewport.scrollLeft = state.loopWidth;
    state.dragging = true;
    state.dragged = false;
    state.startPointerX = event.clientX;
    state.lastPointerX = event.clientX;
    viewport.classList.add('is-dragging');
  });

  window.addEventListener('mousemove', (event) => {
    if (!state.dragging) return;
    const delta = event.clientX - state.lastPointerX;
    state.lastPointerX = event.clientX;
    if (Math.abs(event.clientX - state.startPointerX) >= DRAG_THRESHOLD) state.dragged = true;
    if (!state.dragged) return;
    event.preventDefault();
    viewport.scrollLeft -= delta;
    normalize();
  });

  window.addEventListener('mouseup', finishDrag);
  window.addEventListener('blur', finishDrag);
  viewport.addEventListener('dragstart', (event) => event.preventDefault());
  viewport.addEventListener(
    'touchstart',
    () => {
      if (touchAutoplay) pause();
      state.backwardWrapEnabled = true;
      if (viewport.scrollLeft <= 0) viewport.scrollLeft = state.loopWidth;
    },
    { passive: true }
  );

  viewport.addEventListener(
    'click',
    (event) => {
      if (!state.dragged) return;
      event.preventDefault();
      event.stopPropagation();
      state.dragged = false;
    },
    true
  );

  if (touchAutoplay) {
    viewport.addEventListener('touchend', resumeLater, { passive: true });
    viewport.addEventListener('touchcancel', resumeLater, { passive: true });
  }
  let scrollFrame = 0;
  viewport.addEventListener(
    'scroll',
    () => {
      window.cancelAnimationFrame(scrollFrame);
      scrollFrame = window.requestAnimationFrame(() => {
        normalize();
        presentDeck();
      });
    },
    { passive: true }
  );

  viewport.addEventListener(
    'wheel',
    () => {
      pause();
      resumeLater();
    },
    { passive: true }
  );

  viewport.addEventListener('mouseenter', () => {
    pointerInside = finePointer.matches;
    if (pointerInside) pause();
  });
  viewport.addEventListener('mouseleave', () => {
    pointerInside = false;
    resumeLater();
  });
  viewport.addEventListener('focusin', () => {
    keyboardFocus = document.activeElement?.matches(':focus-visible') ?? false;
    if (keyboardFocus) pause();
  });
  viewport.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && viewport.contains(event.relatedTarget)) return;
    keyboardFocus = false;
    resumeLater();
  });
  const restore = () => {
    previousFrame = 0;
    pointerInside = finePointer.matches && viewport.matches(':hover');
    if (!document.hidden) resumeLater();
  };
  window.addEventListener('focus', restore);
  window.addEventListener('pageshow', restore);
  document.addEventListener('visibilitychange', restore);

  viewport.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    pause();
    state.backwardWrapEnabled = true;
    if (viewport.scrollLeft <= 0) viewport.scrollLeft = state.loopWidth;
    viewport.scrollBy({
      left: event.key === 'ArrowRight' ? viewport.clientWidth * 0.72 : -viewport.clientWidth * 0.72,
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
    resumeLater();
  });

  const observer = new IntersectionObserver(
    ([entry]) => {
      state.visible = entry?.isIntersecting ?? false;
    },
    { rootMargin: '160px 0px' }
  );
  observer.observe(viewport);

  const resizeObserver = new ResizeObserver(() => {
    const progress = state.loopWidth > 0 ? viewport.scrollLeft / state.loopWidth : 0;
    measure();
    if (state.loopWidth > 0) viewport.scrollLeft = Math.max(1, progress * state.loopWidth);
  });
  resizeObserver.observe(track);

  const tick = (time: number) => {
    const elapsed = previousFrame ? Math.min(time - previousFrame, 50) : 0;
    previousFrame = time;

    if (
      elapsed > 0 &&
      state.visible &&
      !autoplayPaused &&
      !state.dragging &&
      (finePointer.matches || touchAutoplay) &&
      viewport.dataset.railPaused !== 'true' &&
      !reducedMotion.matches &&
      !document.hidden
    ) {
      // CSSOM may round subpixel scroll writes. Preserve the fraction between frames.
      if (deckActive()) {
        dwell += elapsed;
        if (dwell >= 4500 && step > 0) {
          dwell = 0;
          viewport.scrollTo({
            left: (Math.round(viewport.scrollLeft / step) + 1) * step,
            behavior: 'smooth'
          });
        }
      } else {
        autoplayRemainder += (desktopSpeed * elapsed) / 1000;
        const pixels = Math.floor(autoplayRemainder);
        autoplayRemainder -= pixels;
        viewport.scrollLeft += pixels;
        normalize();
      }
    } else {
      dwell = 0;
    }

    window.requestAnimationFrame(tick);
  };

  measure();
  viewport.scrollLeft = deckActive() ? step : 1;
  presentDeck();
  viewport.dataset.infiniteRailReady = 'true';
  window.requestAnimationFrame(tick);
}

export function initInfiniteHorizontalRails(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-infinite-rail]').forEach(initRail);
}
