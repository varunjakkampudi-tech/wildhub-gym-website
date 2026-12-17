import { isTrainingGoal, matchesGoal, type TrainingGoal } from '../lib/trainingFilter';
import { whatsappLink } from '../lib/whatsapp';

const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Cinematic hero video: loaded only on wider screens, never for
 * reduced-motion or data-saver visitors. The poster/animated image
 * hero is the complete experience without it.
 */
export function initHeroVideo(): void {
  const video = document.querySelector<HTMLVideoElement>('[data-hero-video]');
  const source = video?.dataset.src;
  if (!video || !source) return;
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  const eligible =
    window.matchMedia('(min-width: 56rem)').matches &&
    !reducedMotion() &&
    connection?.saveData !== true &&
    connection?.effectiveType !== '2g' &&
    connection?.effectiveType !== 'slow-2g';
  if (!eligible) return;
  video.src = source;
  video.addEventListener(
    'canplay',
    () => {
      video.classList.add('is-playing');
      void video.play().catch(() => video.classList.remove('is-playing'));
    },
    { once: true },
  );
  video.load();
}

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

  // Per-card "Ask trainer" WhatsApp CTAs with intent-specific text.
  document.querySelectorAll<HTMLAnchorElement>('[data-training-intent]').forEach((link) => {
    const intent = link.dataset.trainingIntent;
    if (intent) {
      link.href = whatsappLink(
        `Hi WILDHUB Gym! I'm interested in ${intent}. Please guide me on how to start and share membership details.`,
      );
    }
  });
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

/** Subtle card tilt — fine pointers only, never for reduced motion. */
export function initCardTilt(): void {
  if (reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}
