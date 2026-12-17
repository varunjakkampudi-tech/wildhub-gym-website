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
