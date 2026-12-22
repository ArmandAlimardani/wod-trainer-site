/*
 * The site's only script. Progressive: without it every page is complete and readable.
 *  1. The language chooser (site root) sends the visitor to /fr/ or /en/ from the browser's language.
 *  2. The example clock runs while it is on screen, with a button to stop it. Under prefers-reduced-motion it stands still.
 * No cookie, no storage, no network request.
 */
(function () {
  'use strict';

  if (document.body.hasAttribute('data-language-chooser')) {
    // The first of the visitor's languages that the site has (fr or en) wins; English otherwise.
    const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    const chosen = languages
      .map(function (language) {
        return String(language).toLowerCase().slice(0, 2);
      })
      .find(function (code) {
        return code === 'fr' || code === 'en';
      });
    window.location.replace(document.body.getAttribute(chosen === 'fr' ? 'data-fr' : 'data-en'));
    return;
  }

  const clock = document.querySelector('[data-clock]');
  if (!clock || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const face = document.querySelector('[data-time]');
  const parts = face.textContent.split(':').map(Number);
  const start = parts[0] * 60 + parts[1];
  let left = start;
  let isOnScreen = false;
  let isStopped = false;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button button-clock';
  button.textContent = clock.getAttribute('data-pause');
  button.addEventListener('click', function () {
    isStopped = !isStopped;
    button.textContent = clock.getAttribute(isStopped ? 'data-resume' : 'data-pause');
  });
  clock.append(button);

  new IntersectionObserver(function (entries) {
    isOnScreen = entries[entries.length - 1].isIntersecting;
  }).observe(face);

  window.setInterval(function () {
    if (!isOnScreen || isStopped) return;
    left = left > 0 ? left - 1 : start;
    face.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  }, 1000);
})();
