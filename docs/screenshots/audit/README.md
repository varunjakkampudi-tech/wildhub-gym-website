# UI audit screenshots

Captured 2026-12-19 from the local production build at 1440x900,
390x844 and 320x568: hero, why, training (including filter state),
gallery and lightbox, membership, trainer guidance, reviews,
amenities, location, calculators open, FAQ (including open state),
enquiry form for every interest, footer, sticky action bar and 404.

## Responsive breakpoint audit (2026-12-19)

Widths 320, 360, 390, 430, 768, 820, 1024, 1280 and 1440 checked
across all sections: zero horizontal overflow at every width, no
clipped headings/buttons/labels, grids step 1 -> 2 -> 3/4 columns,
gallery 2 -> 4 columns, form 1 -> 2 columns. Hamburger navigation
below 896px, full navigation from 896px; sticky Call/Chat/Directions
action bar below 896px with body bottom padding clearing the footer.
Tablet evidence: `tablet768-*.jpg` (768x1024, including lightbox,
open menu and footer) and `tablet1024-*.jpg` (1024x768, including
lightbox). Amenities render inside the About section at tablet
widths. No layout fixes were required.
