import { isTrainingGoal, matchesGoal, type TrainingGoal } from '../lib/trainingFilter';

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Goal filter for training cards (toggle buttons, aria-pressed). */
export function initTrainingFilter(): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-goal-filter]');
  const cards = document.querySelectorAll<HTMLElement>('[data-training-card]');
  const status = document.querySelector<HTMLElement>('[data-filter-status]');
  if (buttons.length === 0 || cards.length === 0) return;

  const apply = (goal: TrainingGoal): void => {
    let visible = 0;
    cards.forEach((card) => {
      const show = matchesGoal(card.dataset.goals ?? '', goal);
      card.classList.toggle('is-filtered-out', !show);
      card.hidden = !show;
      if (show) visible += 1;
    });
    buttons.forEach((button) =>
      button.setAttribute('aria-pressed', String(button.dataset.goalFilter === goal)),
    );
    if (status) {
      status.textContent =
        goal === 'all'
          ? `Showing all ${visible} training options.`
          : `Showing ${visible} training option${visible === 1 ? '' : 's'} for your goal.`;
    }
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const goal = button.dataset.goalFilter ?? 'all';
      if (isTrainingGoal(goal)) apply(goal);
    });
  });
}

/**
 * Lightbox swipe direction: a horizontal swipe past the threshold
 * steps one image (left = next, right = previous). Vertical-dominant
 * gestures return 0 so scrolling the dialog never changes the image.
 * Pure, unit-tested.
 */
export function swipeStep(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  threshold = 40,
): -1 | 0 | 1 {
  const dx = endX - startX;
  const dy = endY - startY;
  if (Math.abs(dx) <= threshold || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/** Accessible gallery lightbox using the native <dialog> element. */
export function initGallery(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  const items = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-gallery-item]'));
  if (!dialog || items.length === 0 || typeof dialog.showModal !== 'function') return;

  const image = dialog.querySelector<HTMLImageElement>('[data-lightbox-image]');
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]');
  const counter = dialog.querySelector<HTMLElement>('[data-lightbox-counter]');
  if (!image || !caption || !counter) return;

  let index = 0;
  let lastTrigger: HTMLElement | null = null;

  const render = (): void => {
    const item = items[index];
    if (!item) return;
    image.src = item.dataset.full ?? '';
    image.alt = item.dataset.alt ?? '';
    caption.textContent = item.dataset.caption ?? '';
    counter.textContent = `${index + 1} / ${items.length}`;
  };
  const step = (delta: number): void => {
    index = (index + delta + items.length) % items.length;
    render();
  };

  const closeButton = dialog.querySelector<HTMLButtonElement>('[data-lightbox-close]');
  items.forEach((item, i) => {
    item.addEventListener('click', () => {
      index = i;
      lastTrigger = item;
      render();
      dialog.showModal();
      // Land keyboard focus inside the dialog so arrow keys and Tab
      // work immediately; focus returns to the thumbnail on close.
      closeButton?.focus();
    });
  });
  closeButton?.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => step(-1));
  dialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => step(1));
  // Listen on the document (guarded by dialog.open) rather than the
  // dialog itself: if focus sits on the dialog backdrop or body,
  // keydown never reaches a dialog-scoped listener.
  document.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      index = 0;
      render();
    } else if (event.key === 'End') {
      event.preventDefault();
      index = items.length - 1;
      render();
    }
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  // Touch swipe (v5): horizontal swipe >40px steps prev/next, same
  // wrap-around as buttons/arrows. Gestures starting on a button are
  // ignored so a tap/swipe on prev/next/close can never double-fire
  // with the button's click. Listeners are passive — native scroll
  // and pinch zoom are untouched.
  let touchStart: { x: number; y: number } | null = null;
  dialog.addEventListener(
    'touchstart',
    (event) => {
      const touch = event.touches.length === 1 ? event.touches[0] : undefined;
      const onButton = (event.target as HTMLElement).closest('button, a') !== null;
      touchStart = touch && !onButton ? { x: touch.clientX, y: touch.clientY } : null;
    },
    { passive: true },
  );
  dialog.addEventListener(
    'touchend',
    (event) => {
      const touch = event.changedTouches[0];
      if (!touchStart || !touch || !dialog.open) {
        touchStart = null;
        return;
      }
      const delta = swipeStep(touchStart.x, touchStart.y, touch.clientX, touch.clientY);
      touchStart = null;
      if (delta !== 0) step(delta);
    },
    { passive: true },
  );
  dialog.addEventListener('touchcancel', () => {
    touchStart = null;
  });
  dialog.addEventListener('close', () => lastTrigger?.focus());
}

/**
 * Review carousel: scroll-snap track + prev/next buttons.
 * Controls exist only when the track actually overflows (on desktop all
 * reviews fit, so dead buttons would be a keyboard/AT trap). The track
 * is a focusable, labelled scroll region only while it can scroll.
 */
export function initReviewCarousel(): void {
  const track = document.querySelector<HTMLElement>('[data-review-track]');
  const controls = document.querySelector<HTMLElement>('[data-review-controls]');
  const prev = document.querySelector<HTMLButtonElement>('[data-review-prev]');
  const next = document.querySelector<HTMLButtonElement>('[data-review-next]');
  if (!track || !prev || !next) return;

  const update = (): void => {
    const overflow = track.scrollWidth > track.clientWidth + 1;
    if (controls) controls.hidden = !overflow;
    track.tabIndex = overflow ? 0 : -1;
    track.setAttribute('aria-label', overflow ? 'Member reviews, scrollable' : 'Member reviews');
    const maxScroll = track.scrollWidth - track.clientWidth;
    prev.disabled = !overflow || track.scrollLeft <= 1;
    next.disabled = !overflow || track.scrollLeft >= maxScroll - 1;
  };

  const scrollByCard = (direction: number): void => {
    const card = track.querySelector<HTMLElement>('.review-card');
    const width = card ? card.offsetWidth + 20 : track.clientWidth;
    track.scrollBy({ left: direction * width, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => scrollByCard(-1));
  next.addEventListener('click', () => scrollByCard(1));
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
  update();
}

/**
 * Click-to-load Google Map facade: no third-party iframe (and its
 * cookies) loads until the visitor explicitly asks for the map.
 * Address + directions links are plain HTML and work without JS.
 */
export function initMapFacade(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-map-load]');
  const frame = document.querySelector<HTMLElement>('[data-map-frame]');
  if (!button || !frame) return;
  button.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.title = 'Map showing WILDHUB Gym location in Chinnamiram, Bhimavaram';
    iframe.src = 'https://www.google.com/maps?q=16.542769,81.494507&z=16&output=embed';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
  });
}
