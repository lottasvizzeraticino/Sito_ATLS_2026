'use strict';

(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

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

  let visible = !('IntersectionObserver' in window);
  let hovered = false;
  let timer;

  function advance() {
    const origin = cards[0].offsetLeft;
    const index = cards.reduce((closest, card, i) => {
      const distance = candidate => Math.abs(candidate.offsetLeft - origin - track.scrollLeft);
      return distance(card) < distance(cards[closest]) ? i : closest;
    }, 0);
    const next = cards[(index + 1) % cards.length];
    track.scrollTo({ left: next.offsetLeft - origin, behavior: 'smooth' });
  }

  function schedule() {
    window.clearInterval(timer);
    if (motion.matches || !visible || hovered || document.hidden || track.contains(document.activeElement)) return;
    timer = window.setInterval(advance, 3800);
  }

  track.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovered = true;
    schedule();
  });
  track.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  track.addEventListener('pointerdown', schedule);
  track.addEventListener('focusin', schedule);
  track.addEventListener('focusout', () => window.setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.5;
      schedule();
    }, { threshold: 0.5 }).observe(track);
  }
  schedule();
})();
