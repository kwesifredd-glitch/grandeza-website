// Splash screen: hides the brand animation once the page has loaded.
// Loaded as a file (not inline) so the Content Security Policy can stay strict.
(function () {
  var el = document.getElementById('splash');
  if (!el) return;
  if (location.pathname.indexOf('/admin') === 0) { el.remove(); return; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var minTime = reduce ? 400 : 1900, start = Date.now(), done = false;
  function hide() {
    if (done) return; done = true;
    var wait = Math.max(0, minTime - (Date.now() - start));
    setTimeout(function () {
      el.classList.add('splash-done');
      setTimeout(function () { el.remove(); }, 650);
    }, wait);
  }
  if (document.readyState === 'complete') hide(); else window.addEventListener('load', hide);
  setTimeout(hide, 6000);
})();
