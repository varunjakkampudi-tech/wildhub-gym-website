/**
 * Scroll-reveal + hero parallax. Trust stats render final values
 * immediately (no numeric count-up that could mislead).
 * Progressive enhancement only: markup is fully visible without JS,
 * and everything here is disabled under prefers-reduced-motion.
 */
const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (items.length === 0) return;
  if (reducedMotion() || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('js-reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  );
  items.forEach((item) => observer.observe(item));
}

/** Subtle layered parallax on the hero (transform-only, rAF-throttled). */
export function initParallax(): void {
  const layers = document.querySelectorAll<HTMLElement>('[data-parallax]');
  if (layers.length === 0 || reducedMotion()) return;

  let ticking = false;
  const update = (): void => {
    const y = window.scrollY;
    layers.forEach((layer) => {
      const speed = Number(layer.dataset.parallax ?? '0');
      layer.style.transform = `translate3d(0, ${Math.round(y * speed)}px, 0)`;
    });
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
}
