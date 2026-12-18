import { landingPaths } from './landing-copy';
import { mountDemo } from './landing-demo';

const url = new URL(window.location.href);
const legacyLanguage = url.searchParams.get('lang');

if (legacyLanguage === 'vi' || legacyLanguage === 'en') {
  url.searchParams.delete('lang');
  const destination = landingPaths[legacyLanguage];
  if (url.pathname.replace(/\/?$/, '/') === destination) {
    window.history.replaceState(window.history.state, '', url);
  } else {
    url.pathname = destination;
    window.location.replace(url);
  }
}

const demo = document.querySelector<HTMLElement>('#demo');
if (demo) mountDemo(demo);

const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
const nav = document.querySelector<HTMLElement>('#siteNav');
const mobileMenu = window.matchMedia('(max-width: 900px)');
const menuLabels = {
  open: toggle?.getAttribute('aria-label') ?? '',
  close: toggle?.dataset.closeLabel ?? '',
};

function setMenuOpen(open: boolean) {
  toggle?.setAttribute('aria-expanded', String(open));
  nav?.classList.toggle('is-open', open);
  toggle?.setAttribute('aria-label', open ? menuLabels.close : menuLabels.open);
}

toggle?.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
nav?.addEventListener('click', (event) => {
  if (mobileMenu.matches && event.target instanceof Element && event.target.closest('a')) {
    setMenuOpen(false);
  }
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    toggle.focus();
  }
});
mobileMenu.addEventListener('change', () => setMenuOpen(false));

const header = document.querySelector('.site-header');
function updateHeader() {
  header?.classList.toggle('is-scrolled', window.scrollY > 8);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

document.documentElement.classList.add('js');
