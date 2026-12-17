import { getOpenStatus } from '../lib/openNow';

/**
 * Live Open Now / Closed pills + "today" highlight in the hours table.
 * Re-evaluated every minute so a page left open stays truthful.
 * Static HTML ships a neutral fallback label for no-JS visitors.
 */
export function initOpenStatus(): void {
  const pills = document.querySelectorAll<HTMLElement>('[data-open-status]');
  const rows = document.querySelectorAll<HTMLElement>('[data-day-row]');
  if (pills.length === 0 && rows.length === 0) return;

  const render = (): void => {
    const status = getOpenStatus();
    pills.forEach((pill) => {
      const label = pill.querySelector<HTMLElement>('[data-open-label]');
      if (label)
        label.textContent = pill.hasAttribute('data-open-short') ? status.shortLabel : status.label;
      else pill.textContent = status.label;
      pill.classList.toggle('is-open', status.isOpen);
      pill.classList.toggle('is-closed', !status.isOpen);
    });
    rows.forEach((row) => {
      const isToday = Number(row.dataset.dayRow) === status.todayIndex;
      row.classList.toggle('is-today', isToday);
      if (isToday) row.setAttribute('aria-current', 'date');
      else row.removeAttribute('aria-current');
    });
  };

  render();
  window.setInterval(render, 60_000);
}
