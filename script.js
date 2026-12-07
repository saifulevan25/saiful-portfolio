/* =====================================================================
   Portfolio — MD. Saiful Islam
   Vanilla JavaScript. No dependencies.
   Sections:
     1. Helpers
     2. Footer year
     3. Header: scrolled state + mobile menu
     4. Scroll reveal (Intersection Observer)
     5. Active nav link while scrolling
     6. Image fallbacks (profile + sample thumbnails)
     7. Work filter pills
   ===================================================================== */

(() => {
  'use strict';

  /* ---------- 1. Helpers ---------- */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 2. Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- 3. Header: scrolled state + mobile menu ---------- */
  const header = $('.site-header');
  const nav = $('#site-nav');
  const navToggle = $('.nav-toggle');

  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (nav && navToggle) {
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };

    navToggle.addEventListener('click', () => {
      setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    // Close the mobile menu after choosing a link, pressing Escape, or resizing to desktop
    $$('a', nav).forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenu(false);
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', () => setMenu(false));
  }

  /* ---------- 4. Scroll reveal (Intersection Observer) ---------- */
  const revealEls = $$('.reveal');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // animate once
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 5. Active nav link while scrolling ---------- */
  const navLinks = $$('.nav a');
  const trackedSections = navLinks
    .map((link) => {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? $(href) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* ---------- 6. Image fallbacks ---------- */
  $$('img[data-fallback]').forEach((img) => {
    const wrapper = img.closest('.media');
    const markMissing = () => wrapper && wrapper.classList.add('is-missing');

    img.addEventListener('error', markMissing);
    if (img.complete && img.naturalWidth === 0) markMissing();
  });

  /* ---------- 7. Work filter pills ---------- */
  const pills = $$('.pill');
  const cards = $$('.work-card');

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;

      pills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', String(active));
      });

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
        card.classList.remove('is-entering');

        if (match && !prefersReducedMotion) {
          void card.offsetWidth;
          card.classList.add('is-entering');
        }
      });
    });
  });
})();