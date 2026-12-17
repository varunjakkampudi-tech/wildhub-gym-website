import './styles/main.css';
import { initDropdown, initNav } from './ui/nav';
import { initReveal } from './ui/reveal';
import { initOpenStatus } from './ui/openStatus';
import { initEnquiryForm, initMembershipLinks } from './ui/enquiryForm';
import {
  initGallery,
  initMapFacade,
  initReviewCarousel,
  initTrainingFilter,
  initWhatsAppFloat,
} from './ui/interactions';
import { initCalculator, initVisitForm } from './ui/tools';

/**
 * Composition root. The page is complete static HTML; each module
 * below is an independent enhancement that no-ops if its markup is
 * absent, so a failure in one can never blank the page.
 */
function boot(): void {
  initNav();
  initDropdown();
  initOpenStatus();
  initReveal();
  initTrainingFilter();
  initGallery();
  initReviewCarousel();
  initWhatsAppFloat();
  initMapFacade();
  initMembershipLinks();
  initCalculator();
  initVisitForm();
  initEnquiryForm();

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
