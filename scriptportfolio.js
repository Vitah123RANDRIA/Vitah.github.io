'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-link');
const header = document.querySelector('.site-header');

// Menu accessible : ouverture, fermeture au clic et à la touche Échap.
function closeMenu() {
  if (!menuButton || !navLinks) return;
  navLinks.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Ouvrir le menu');
}
if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    if (!navLinks.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
}

// Apparition progressive des éléments au défilement.
const revealElements = [...document.querySelectorAll('.reveal')];
const staggerGroups = document.querySelectorAll('.skills-grid, .practice-grid, .info-grid, .qualities-list, .timeline');
staggerGroups.forEach(group => {
  [...group.children].forEach((item, index) => item.style.setProperty('--reveal-delay', `${Math.min(index * 90, 360)}ms`));
});
if (!reduceMotion && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealElements.forEach(element => revealObserver.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('visible'));
}

// Année automatique dans le pied de page.
const yearElement = document.getElementById('year');
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Navigation active et barre de progression discrète dans l'en-tête.
const sections = document.querySelectorAll('main section[id]');
if ('IntersectionObserver' in window && navItems.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}
let scrollTicking = false;
function updateScrollState() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  if (header) header.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, progress))));
  document.body.classList.toggle('is-scrolled', window.scrollY > 16);
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) { window.requestAnimationFrame(updateScrollState); scrollTicking = true; }
}, { passive: true });
updateScrollState();

// Léger effet de profondeur sur la carte du profil (ordinateurs uniquement).
const heroVisual = document.querySelector('.hero-visual');
if (heroVisual && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const profileCard = heroVisual.querySelector('.profile-card');
  heroVisual.addEventListener('pointermove', event => {
    if (!profileCard) return;
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    profileCard.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
    profileCard.style.setProperty('--tilt-y', `${(x * 6).toFixed(2)}deg`);
  });
  heroVisual.addEventListener('pointerleave', () => {
    if (!profileCard) return;
    profileCard.style.setProperty('--tilt-x', '0deg');
    profileCard.style.setProperty('--tilt-y', '0deg');
  });
}

document.documentElement.classList.add('motion-ready');
