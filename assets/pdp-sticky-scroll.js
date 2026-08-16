/**
 * PDP Sticky Scroll: añade/quita la clase is-minimized en .pdp-hero--root
 * según el scroll. Usa la misma clave localStorage que la sección (pdp-hero-minimized).
 * No modifica estilos; solo la clase que el CSS del tema ya define.
 */
(function () {
  var STORAGE_KEY = 'pdp-hero-minimized';
  var THRESHOLD = 80;

  function run() {
    var root = document.querySelector('.pdp-hero--root');
    if (!root) return;

    var header = document.querySelector('.custom-header') || document.querySelector('header');
    var headerHeight = header ? header.getBoundingClientRect().height : 0;
    var ticking = false;

    function updateMinimized() {
      var rect = root.getBoundingClientRect();
      var shouldMinimize = rect.top < -(headerHeight + THRESHOLD);

      if (shouldMinimize) {
        root.classList.add('is-minimized');
        try { localStorage.setItem(STORAGE_KEY, 'true'); } catch (e) {}
      } else {
        root.classList.remove('is-minimized');
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      }
      ticking = false;
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateMinimized);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateMinimized();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
