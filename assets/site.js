/*
 * WEB-01 — the site's only script. Progressive: without it every page is complete and readable.
 *  1. The language chooser (site root) sends the visitor to /fr/ or /en/ from the browser's language.
 *  2. Elements marked .reveal fade in once when they enter the viewport (skipped under prefers-reduced-motion).
 * No cookie, no storage, no network request.
 */
(function () {
  'use strict';
  const root = document.documentElement;

  if (document.body && document.body.hasAttribute('data-language-chooser')) {
    // The first of the visitor's languages that the site has (fr or en) wins; English otherwise.
    const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    let chosen = 'en';
    for (const language of languages) {
      const code = String(language).toLowerCase().slice(0, 2);
      if (code === 'fr' || code === 'en') {
        chosen = code;
        break;
      }
    }
    window.location.replace(document.body.getAttribute(chosen === 'fr' ? 'data-fr' : 'data-en'));
    return;
  }

  // Narrow screens: the main menu scrolls sideways. Bring the current page into view, and drop the edge fade once the
  // menu is scrolled to its end.
  const nav = document.querySelector('.site-nav');
  const current = nav && nav.querySelector('[aria-current="page"]');
  if (nav && nav.scrollWidth > nav.clientWidth) {
    if (current) nav.scrollLeft = Math.max(0, current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2);
    const updateEdge = function () {
      nav.classList.toggle('at-end', nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 2);
    };
    nav.addEventListener('scroll', updateEdge, { passive: true });
    updateEdge();
  }

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  root.classList.remove('no-js');
  root.classList.add('js');

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );

  document.querySelectorAll('.reveal').forEach(function (element) {
    observer.observe(element);
  });

  // Safety net: whatever the observer does, an element that is (or has been) on screen is shown. Runs at load, on
  // scroll and on resize, at most once per frame, so no content can stay hidden.
  let scheduled = false;
  function revealOnScreen() {
    scheduled = false;
    const limit = window.innerHeight;
    document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (element) {
      if (element.getBoundingClientRect().top < limit) element.classList.add('is-visible');
    });
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(revealOnScreen);
  }
  window.addEventListener('load', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();
})();
