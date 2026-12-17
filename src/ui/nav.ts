/** Sticky header scroll state + accessible mobile menu. */
export function initNav(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  if (!header) return;

  const onScroll = (): void => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (!toggle || !menu) return;
  const setOpen = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

/** Accessible Training dropdown: click/Enter/Space toggle, Esc + outside click close. */
export function initDropdown(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-dropdown-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-dropdown-menu]');
  if (!toggle || !menu) return;
  const setOpen = (open: boolean): void => {
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  };
  const isOpen = (): boolean => toggle.getAttribute('aria-expanded') === 'true';
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a')) setOpen(false);
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !(event.target as HTMLElement).closest('.nav-dropdown')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  toggle.closest('.nav-dropdown')?.addEventListener('focusout', (event) => {
    const next = (event as FocusEvent).relatedTarget as HTMLElement | null;
    if (isOpen() && next && !toggle.closest('.nav-dropdown')?.contains(next)) setOpen(false);
  });
}

/**
 * Scrollspy: mark the nav link for the section in view
 * (aria-current + lime underline). Also opens the collapsed Fitness
 * Tools <details> when a #tools link is followed, so the calculator
 * is never hidden behind a closed disclosure after navigation.
 */
export function initScrollspy(): void {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>(
      '.main-nav a[href^="#"], .mobile-menu a[href^="#"]',
    ),
  );
  const byId = new Map<string, HTMLAnchorElement[]>();
  for (const link of links) {
    const id = link.getAttribute('href')?.slice(1) ?? '';
    if (id) byId.set(id, [...(byId.get(id) ?? []), link]);
  }
  const sections = [...byId.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const [id, idLinks] of byId) {
            for (const link of idLinks) {
              const active = id === entry.target.id;
              link.classList.toggle('is-active', active);
              if (active) link.setAttribute('aria-current', 'true');
              else link.removeAttribute('aria-current');
            }
          }
        }
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
  }

  const tools = document.querySelector<HTMLDetailsElement>('[data-tools-details]');
  if (tools) {
    const openIfTargeted = (): void => {
      if (window.location.hash === '#tools') tools.open = true;
    };
    openIfTargeted();
    window.addEventListener('hashchange', openIfTargeted);
    document
      .querySelectorAll<HTMLAnchorElement>('a[href="#tools"]')
      .forEach((link) => link.addEventListener('click', () => (tools.open = true)));
  }
}
