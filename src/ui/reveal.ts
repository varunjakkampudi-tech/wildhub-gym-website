/**
 * Scroll-reveal (transform-only). Trust stats render final values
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
