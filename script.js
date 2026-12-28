const glow = document.querySelector('.cursor-glow');
const progress = document.querySelector('.scroll-progress span');
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('#primary-navigation');
const navLinks = [...document.querySelectorAll('#primary-navigation a[href^="#"]')];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (glow && !reducedMotion) {
  window.addEventListener('pointermove', (event) => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// Keep all content visible when motion is reduced or IntersectionObserver is unavailable.
const revealElements = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealElements.forEach((element) => element.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13, rootMargin: '0px 0px -4% 0px' });

  revealElements.forEach((element) => observer.observe(element));
}

function closeMobileNav(returnFocus = false) {
  if (!menuToggle || !primaryNav) return;

  primaryNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  const icon = menuToggle.querySelector('.menu-toggle-icon');
  if (icon) icon.textContent = '☰';

  if (returnFocus) menuToggle.focus();
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';

    if (isOpen) {
      closeMobileNav();
      return;
    }

    primaryNav.classList.add('is-open');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close navigation');
    const icon = menuToggle.querySelector('.menu-toggle-icon');
    if (icon) icon.textContent = '×';
  });

  primaryNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMobileNav();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMobileNav(true);
    }
  });
}

let ticking = false;

function updateScrollState() {
  const scrollTop = window.scrollY;
  const scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const marker = scrollTop + window.innerHeight * 0.4;
  let current = sections[0]?.id;

  if (header) header.classList.toggle('scrolled', scrollTop > 18);
  if (progress) {
    const percentage = scrollable > 0 ? Math.min(100, Math.max(0, (scrollTop / scrollable) * 100)) : 0;
    progress.style.width = `${percentage}%`;
  }

  sections.forEach((section) => {
    const sectionTop = section.getBoundingClientRect().top + scrollTop;
    if (marker >= sectionTop) current = section.id;
  });

  navLinks.forEach((link) => {
    const isCurrent = link.getAttribute('href') === `#${current}`;
    link.classList.toggle('active', isCurrent);
    if (isCurrent) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

  ticking = false;
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    window.requestAnimationFrame(updateScrollState);
    ticking = true;
  }
}, { passive: true });

window.addEventListener('resize', () => {
  updateScrollState();
  if (window.innerWidth > 720) closeMobileNav();
}, { passive: true });

updateScrollState();
