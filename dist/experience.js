'use strict';

(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const german = document.documentElement.lang.startsWith('de');

  if (!motion.matches && 'IntersectionObserver' in window && Element.prototype.animate) {
    const reveals = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (motion.matches || entry.target.contains(document.activeElement)) continue;
        entry.target.animate(
          [{ opacity: 0.58, translate: '0 18px' }, { opacity: 1, translate: '0 0' }],
          { duration: 560, easing: 'cubic-bezier(.2,.65,.3,1)' }
        );
      }
    }, { threshold: 0, rootMargin: '0px 0px -24px' });

    const sections = document.querySelectorAll(
      '.section-heading, .history-row, .honour-card, .featured-sponsors, .supporters, ' +
      '.culture-chapter-head, .reader-section, .contact-grid, .form-aside, .privacy h2'
    );
    for (const section of sections) {
      if (section.getBoundingClientRect().top >= window.innerHeight) reveals.observe(section);
    }
  }

  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;
  const track = carousel.querySelector('.supporter-track');
  const cards = Array.from(track.children);
  if (cards.length < 2) return;

  const controls = carousel.querySelector('.carousel-controls');
  const rotation = carousel.querySelector('[data-rotation]');
  let paused = motion.matches;
  let visible = !('IntersectionObserver' in window);
  let hovered = false;
  let nextIndex = null;
  let timer;

  function move(direction) {
    const origin = cards[0].offsetLeft;
    const index = nextIndex ?? cards.reduce((closest, card, i) => {
      const distance = candidate => Math.abs(candidate.offsetLeft - origin - track.scrollLeft);
      return distance(card) < distance(cards[closest]) ? i : closest;
    }, 0);
    nextIndex = (index + direction + cards.length) % cards.length;
    track.scrollTo({
      left: cards[nextIndex].offsetLeft - origin,
      behavior: motion.matches ? 'instant' : 'smooth'
    });
  }

  function schedule() {
    window.clearInterval(timer);
    if (paused || !visible || hovered || document.hidden || carousel.contains(document.activeElement)) return;
    timer = window.setInterval(() => move(1), 5000);
  }

  function updateRotation() {
    rotation.textContent = paused ? (german ? 'Abspielen' : 'Riproduci') : (german ? 'Pause' : 'Pausa');
    schedule();
  }

  carousel.querySelector('[data-previous]').addEventListener('click', () => move(-1));
  carousel.querySelector('[data-next]').addEventListener('click', () => move(1));
  rotation.addEventListener('click', () => { paused = !paused; updateRotation(); });
  for (const event of ['pointerdown', 'wheel', 'focusin']) {
    track.addEventListener(event, () => { nextIndex = null; }, { passive: true });
  }
  carousel.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; schedule(); } });
  carousel.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  carousel.addEventListener('focusin', schedule);
  carousel.addEventListener('focusout', () => window.setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', event => { if (event.matches) { paused = true; updateRotation(); } });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: 0.35 }).observe(carousel);
  }
  controls.hidden = false;
  updateRotation();
})();
