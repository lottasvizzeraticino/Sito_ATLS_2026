'use strict';

(() => {
  const navigation = document.querySelector('.chapter-nav > .atls-wrap');
  const chapters = Array.from(navigation.querySelectorAll('[data-chapter]'), link => ({
    link,
    heading: document.getElementById(link.dataset.chapter)
  }));
  const activationLine = 110;
  let activeLink;
  let pending = false;

  function updateChapter() {
    pending = false;
    let current = chapters[0];
    for (const chapter of chapters) {
      if (chapter.heading.getBoundingClientRect().top > activationLine) break;
      current = chapter;
    }
    if (activeLink === current.link) return;

    activeLink?.removeAttribute('aria-current');
    activeLink = current.link;
    activeLink.setAttribute('aria-current', 'location');

    const linkBounds = activeLink.getBoundingClientRect();
    const menuBounds = navigation.getBoundingClientRect();
    if (linkBounds.left < menuBounds.left || linkBounds.right > menuBounds.right) {
      navigation.scrollLeft += linkBounds.left - menuBounds.left;
    }
  }

  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateChapter);
  }

  // Move focus without starting a second scroll when the link is used from the keyboard.
  const chapterLinks = document.querySelectorAll('.chapter-nav [data-chapter], .chapter-next[href^="#"]');
  for (const link of chapterLinks) {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const hash = link.hash;
      const heading = document.getElementById(hash.slice(1));
      if (!heading) return;

      event.preventDefault();
      if (location.hash !== hash) history.pushState(null, '', hash);
      heading.focus({ preventScroll: true });
      requestAnimationFrame(() => heading.scrollIntoView({ block: 'start' }));
    });
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  updateChapter();
})();
