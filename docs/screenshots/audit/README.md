# UI audit screenshots

Captured 2026-12-19 from the local production build at 1440x900,
390x844 and 320x568: hero, why, training (including filter state),
gallery and lightbox, membership, trainer guidance, reviews,
amenities, location, calculators open, FAQ (including open state),
enquiry form for every interest, footer, sticky action bar and 404.

## Availability — read this first

As of 2026-12-19 this folder in the repository contains **only this
README**. The 103 audit JPGs are **local-only** (kept with the
maintainer's working copy, not committed), because binary uploads go
through the GitHub web UI. Nothing below should be read as claiming
the images are in the repo. The committed visual-regression baselines
live in `tests/screenshots/` and are in the repo.

Local-only files (103): desktop-01-hero.jpg, desktop-02-why.jpg, desktop-03-training.jpg, desktop-04-gallery.jpg, desktop-05-membership.jpg, desktop-06-trainer.jpg, desktop-07-reviews.jpg, desktop-08-amenities.jpg, desktop-09-location.jpg, desktop-10-tools.jpg, desktop-11-faq.jpg, desktop-12-contact.jpg, desktop-13-footer.jpg, desktop-14-training-filter.jpg, desktop-15-lightbox.jpg, desktop-16-calculators.jpg, desktop-17-enquiry-0-choose-.jpg, desktop-17-enquiry-1-membership-fees.jpg, desktop-17-enquiry-2-book-a-visit.jpg, desktop-17-enquiry-3-trial-visit.jpg, desktop-17-enquiry-4-personal-training.jpg, desktop-17-enquiry-5-student-membership.jpg, desktop-17-enquiry-6-other.jpg, desktop-18-faq-open.jpg, desktop-19-404.jpg, mobile-01-hero.jpg, mobile-02-why.jpg, mobile-03-training.jpg, mobile-04-gallery.jpg, mobile-05-membership.jpg, mobile-06-trainer.jpg, mobile-07-reviews.jpg, mobile-08-amenities.jpg, mobile-09-location.jpg, mobile-10-tools.jpg, mobile-11-faq.jpg, mobile-12-contact.jpg, mobile-13-footer.jpg, mobile-14-training-filter.jpg, mobile-15-lightbox.jpg, mobile-16-calculators.jpg, mobile-17-enquiry-0-choose-.jpg, mobile-17-enquiry-1-membership-fees.jpg, mobile-17-enquiry-2-book-a-visit.jpg, mobile-17-enquiry-3-trial-visit.jpg, mobile-17-enquiry-4-personal-training.jpg, mobile-17-enquiry-5-student-membership.jpg, mobile-17-enquiry-6-other.jpg, mobile-18-faq-open.jpg, mobile-19-404.jpg, small-01-hero.jpg, small-02-why.jpg, small-03-training.jpg, small-04-gallery.jpg, small-05-membership.jpg, small-06-trainer.jpg, small-07-reviews.jpg, small-08-amenities.jpg, small-09-location.jpg, small-10-tools.jpg, small-11-faq.jpg, small-12-contact.jpg, small-13-footer.jpg, small-14-training-filter.jpg, small-15-lightbox.jpg, small-16-calculators.jpg, small-17-enquiry-0-choose-.jpg, small-17-enquiry-1-membership-fees.jpg, small-17-enquiry-2-book-a-visit.jpg, small-17-enquiry-3-trial-visit.jpg, small-17-enquiry-4-personal-training.jpg, small-17-enquiry-5-student-membership.jpg, small-17-enquiry-6-other.jpg, small-18-faq-open.jpg, small-19-404.jpg, tablet1024-01-home.jpg, tablet1024-02-about.jpg, tablet1024-03-training.jpg, tablet1024-04-gallery.jpg, tablet1024-05-membership.jpg, tablet1024-06-trainers.jpg, tablet1024-07-reviews.jpg, tablet1024-09-location.jpg, tablet1024-10-tools.jpg, tablet1024-11-faq.jpg, tablet1024-12-visit.jpg, tablet1024-13-contact.jpg, tablet1024-14-lightbox.jpg, tablet768-01-home.jpg, tablet768-02-about.jpg, tablet768-03-training.jpg, tablet768-04-gallery.jpg, tablet768-05-membership.jpg, tablet768-06-trainers.jpg, tablet768-07-reviews.jpg, tablet768-09-location.jpg, tablet768-10-tools.jpg, tablet768-11-faq.jpg, tablet768-12-visit.jpg, tablet768-13-contact.jpg, tablet768-14-lightbox.jpg, tablet768-15-menu.jpg, tablet768-16-footer.jpg.

Tablet subset (28 files, priority if uploading):
tablet1024-01-home.jpg, tablet1024-02-about.jpg, tablet1024-03-training.jpg, tablet1024-04-gallery.jpg, tablet1024-05-membership.jpg, tablet1024-06-trainers.jpg, tablet1024-07-reviews.jpg, tablet1024-09-location.jpg, tablet1024-10-tools.jpg, tablet1024-11-faq.jpg, tablet1024-12-visit.jpg, tablet1024-13-contact.jpg, tablet1024-14-lightbox.jpg, tablet768-01-home.jpg, tablet768-02-about.jpg, tablet768-03-training.jpg, tablet768-04-gallery.jpg, tablet768-05-membership.jpg, tablet768-06-trainers.jpg, tablet768-07-reviews.jpg, tablet768-09-location.jpg, tablet768-10-tools.jpg, tablet768-11-faq.jpg, tablet768-12-visit.jpg, tablet768-13-contact.jpg, tablet768-14-lightbox.jpg, tablet768-15-menu.jpg, tablet768-16-footer.jpg.

## Responsive breakpoint audit (2026-12-19)

Widths 320, 360, 390, 430, 768, 820, 1024, 1280 and 1440 checked
across all sections: zero horizontal overflow at every width, no
clipped headings/buttons/labels, grids step 1 -> 2 -> 3/4 columns,
gallery 2 -> 4 columns, form 1 -> 2 columns. Hamburger navigation
below 896px, full navigation from 896px; sticky Call/Chat/Directions
action bar below 896px with body bottom padding clearing the footer.
Tablet evidence (local-only, see above): `tablet768-*.jpg`
(768x1024, including lightbox, open menu and footer) and
`tablet1024-*.jpg` (1024x768, including lightbox). Amenities render
inside the About section at tablet widths.
