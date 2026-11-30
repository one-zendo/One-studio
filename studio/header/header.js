export function initHeader(header) {
  const button = header.querySelector('.os-menu');
  const nav = header.querySelector('.os-primary');
  if (!button || !nav) return;
  const wide = matchMedia('(min-width: 64rem)');
  const setOpen = (open, restore = false) => {
    nav.hidden = !wide.matches && !open;
    button.setAttribute('aria-expanded', String(!nav.hidden));
    if (restore && !wide.matches) button.focus();
  };
  const sync = () => {
    const restore = !wide.matches && nav.contains(document.activeElement);
    const menuFocused = document.activeElement === button;
    button.hidden = wide.matches;
    setOpen(false, restore);
    if (wide.matches && menuFocused) nav.querySelector('a')?.focus();
  };
  button.addEventListener('click', () => setOpen(nav.hidden));
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !wide.matches && !nav.hidden) { event.preventDefault(); setOpen(false, true); }
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('a') && !wide.matches) setOpen(false, true);
  });
  wide.addEventListener('change', sync);
  sync();
  const measure = () => document.documentElement.style.setProperty('--os-header-height', header.getBoundingClientRect().height + 'px');
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(header);
  else window.addEventListener('resize', measure);
}
document.querySelectorAll('[data-os-header]').forEach(initHeader);
