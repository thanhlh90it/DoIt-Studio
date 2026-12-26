const settings = window.RECALL3 || {};

// Store labels become links once their address is known.
for (const label of document.querySelectorAll('[data-store]')) {
  const address = settings[label.dataset.store];
  if (!address) continue;
  const link = document.createElement('a');
  link.className = 'store';
  link.href = address;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.append(label.firstChild.cloneNode());
  const small = document.createElement('small');
  small.textContent = label.dataset.on;
  link.append(small);
  label.replaceWith(link);
}

const contact = document.querySelector('[data-contact]');
if (contact && settings.email) {
  contact.href = 'mailto:' + settings.email;
  contact.hidden = false;
}

// The visitor's own pick of language wins over the phone's.
for (const link of document.querySelectorAll('[data-language]')) {
  link.addEventListener('click', () => {
    try {
      localStorage.setItem('recall3-language', link.dataset.language);
    } catch {}
  });
}

// The week's windows light up one by one when they come into view.
const week = document.querySelector('.week');
if (week && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  week.classList.add('wait');
  new IntersectionObserver((seen, watch) => {
    if (!seen.some((one) => one.isIntersecting)) return;
    week.classList.remove('wait');
    watch.disconnect();
  }, { threshold: 0.6 }).observe(week);
}
