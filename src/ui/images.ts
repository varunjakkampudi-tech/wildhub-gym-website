/**
 * Image loading polish: lazy images fade in when they actually
 * arrive (no artificial delay, no layout shift — width/height are
 * reserved in markup). Images already complete at boot are marked
 * immediately; failures are marked too so nothing stays hidden.
 * The hero image is excluded: it is the LCP element and must paint
 * as soon as it loads.
 */
export function initImageFade(): void {
  const images = document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]');
  images.forEach((img) => {
    if (img.complete) {
      img.classList.add('is-loaded');
      return;
    }
    img.addEventListener('load', () => img.classList.add('is-loaded'), {
      once: true,
    });
    img.addEventListener('error', () => img.classList.add('is-loaded'), {
      once: true,
    });
  });
  document.documentElement.classList.add('js-images');
}
