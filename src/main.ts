import './styles/main.css';
import { initDropdown, initNav, initScrollspy } from './ui/nav';
import { initReveal } from './ui/reveal';
import { initOpenStatus } from './ui/openStatus';
import { initCombinedForm, initMembershipLinks } from './ui/enquiryForm';
import {
  initGallery,
  initMapFacade,
  initReviewCarousel,
  initTrainingFilter,
} from './ui/interactions';
import { initCalculator } from './ui/tools';
import { initImageFade } from './ui/images';

/**
 * Composition root. The page is complete static HTML; each module
 * below is an independent enhancement that no-ops if its markup is
 * absent, so a failure in one can never blank the page.
 */
function boot(): void {
  initNav();
  initDropdown();
  initScrollspy();
  initOpenStatus();
  initReveal();
  initImageFade();
  initTrainingFilter();
  initGallery();
  initReviewCarousel();
  initMapFacade();
  initMembershipLinks();
  initCalculator();
  initCombinedForm();

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
