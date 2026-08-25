/* BRUMA — comportamiento base compartido por todas las páginas */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Cabecera: transición sutil al hacer scroll + altura real disponible para elementos sticky */
  var header = document.querySelector('.header');
  if (header) {
    var updateHeaderState = function () {
      if (window.scrollY > 24) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });

    var setHeaderHeight = function () {
      document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
    };
    setHeaderHeight();
    window.addEventListener('resize', setHeaderHeight);
  }

  /* Sub-navegación pegajosa por categorías (Carta) con resaltado activo */
  var subnav = document.querySelector('[data-subnav]');
  if (subnav) {
    var subnavLinks = Array.prototype.slice.call(subnav.querySelectorAll('a'));
    var categories = subnavLinks
      .map(function (link) { return document.querySelector(link.getAttribute('href')); })
      .filter(Boolean);

    var setActiveLink = function (id) {
      subnavLinks.forEach(function (link) {
        var isActive = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', isActive);
        if (isActive) { link.setAttribute('aria-current', 'true'); }
        else { link.removeAttribute('aria-current'); }
      });
    };

    if (categories.length && 'IntersectionObserver' in window) {
      var categoryObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) { setActiveLink(entry.target.id); }
          });
        },
        { rootMargin: '-45% 0px -50% 0px' }
      );
      categories.forEach(function (section) { categoryObserver.observe(section); });
    }

    subnavLinks.forEach(function (link) {
      link.addEventListener('click', function (event) {
        var target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        event.preventDefault();
        var offset = header.offsetHeight + subnav.offsetHeight;
        var top = target.getBoundingClientRect().top + window.pageYOffset - offset + 1;
        window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    });
  }

  /* Menú móvil fullscreen */
  var menuToggle = document.querySelector('[data-menu-open]');
  var menuClose = document.querySelector('[data-menu-close]');
  var mobileMenu = document.querySelector('.mobile-menu');

  if (menuToggle && mobileMenu && menuClose) {
    var lastFocused = null;

    var openMenu = function () {
      lastFocused = document.activeElement;
      mobileMenu.classList.add('is-open');
      document.body.classList.add('menu-open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuClose.focus();
      document.addEventListener('keydown', onKeydown);
    };

    var closeMenu = function () {
      mobileMenu.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      document.removeEventListener('keydown', onKeydown);
      if (lastFocused) lastFocused.focus();
    };

    var onKeydown = function (event) {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    menuToggle.addEventListener('click', openMenu);
    menuClose.addEventListener('click', closeMenu);

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  /* Reveal al hacer scroll */
  var revealTargets = document.querySelectorAll('[data-reveal]');
  if (revealTargets.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
      );
      revealTargets.forEach(function (el) { observer.observe(el); });
    }
  }
})();
