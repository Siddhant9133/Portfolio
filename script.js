/* ==========================================================================
   Siddhant Sharma — Portfolio
   Vanilla JS. No libraries.

   Each behaviour lives in its own init function and is started at the bottom
   of this file, so anything can be removed without breaking the rest.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Small shared helpers
     ------------------------------------------------------------------ */
  const $  = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /** Runs a callback at most once per animation frame. */
  function onFrame(callback) {
    let ticking = false;
    return function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        callback();
        ticking = false;
      });
    };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ------------------------------------------------------------------
     1. Loading screen
     Hides once the page has finished loading, with a short floor so the
     animation never flashes on fast connections.
     ------------------------------------------------------------------ */
  function initLoader() {
    const loader = $('#loader');
    if (!loader) return;

    document.body.classList.add('is-locked');

    const hide = () => {
      loader.classList.add('is-done');
      document.body.classList.remove('is-locked');
      window.setTimeout(() => loader.remove(), 600);
    };

    window.addEventListener('load', () => window.setTimeout(hide, 500));
    // Safety net: never trap the visitor behind the loader.
    window.setTimeout(hide, 4000);
  }


  /* ------------------------------------------------------------------
     2. Navigation — sticky state, mobile menu, smooth scrolling
     ------------------------------------------------------------------ */
  function initNav() {
    const nav = $('#nav');
    const menu = $('#navMenu');
    const toggle = $('#navToggle');
    if (!nav || !menu || !toggle) return;

    /* Sticky background once the page scrolls */
    const setStuck = onFrame(() => {
      nav.classList.toggle('is-stuck', window.scrollY > 24);
    });
    setStuck();
    window.addEventListener('scroll', setStuck, { passive: true });

    /* Mobile menu open / close */
    const setMenu = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('is-locked', open);
    };

    toggle.addEventListener('click', () => {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Close after picking a destination, or on Escape, or on click outside.
    menu.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!menu.classList.contains('is-open')) return;
      if (menu.contains(event.target) || toggle.contains(event.target)) return;
      setMenu(false);
    });

    // Reset the menu when resizing back up to desktop.
    window.addEventListener('resize', onFrame(() => {
      if (window.innerWidth > 860) setMenu(false);
    }), { passive: true });
  }


  /* ------------------------------------------------------------------
     3. Active navigation highlighting
     Marks the link whose section currently sits under the navbar.
     ------------------------------------------------------------------ */
  function initScrollSpy() {
    const links = $$('.nav__link');
    if (!links.length) return;

    const sections = links
      .map((link) => {
        const id = link.getAttribute('href');
        const section = id && id.startsWith('#') ? $(id) : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    const update = onFrame(() => {
      const line = window.scrollY + window.innerHeight * 0.32;
      let current = sections[0];

      sections.forEach((entry) => {
        if (entry.section.offsetTop <= line) current = entry;
      });

      // Bottom of the page always belongs to the last section.
      if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 4) {
        current = sections[sections.length - 1];
      }

      sections.forEach(({ link }) => link.classList.toggle('is-active', link === current.link));
    });

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }


  /* ------------------------------------------------------------------
     4. Reading progress bar
     ------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = $('#scrollProgress');
    if (!bar) return;

    const update = onFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      bar.style.transform = `scaleX(${Math.min(progress, 1)})`;
    });

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }


  /* ------------------------------------------------------------------
     5. Scroll reveal
     One observer for every .reveal element; each one animates once.
     ------------------------------------------------------------------ */
  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    items.forEach((item) => observer.observe(item));
  }




  /* ------------------------------------------------------------------
     6. Counters
     Counts up to data-target with an ease-out curve.
     ------------------------------------------------------------------ */
  function initCounters() {
    const counters = $$('.counter');
    if (!counters.length) return;

    const run = (el) => {
      const target = Number(el.dataset.target) || 0;

      if (prefersReducedMotion) {
        el.textContent = String(target);
        return;
      }

      const duration = 1400;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach((counter) => observer.observe(counter));
  }


  /* ------------------------------------------------------------------
     7. Hero typing effect
     Types each role, holds, deletes, moves on. Screen readers get the
     static text from the .sr-only span in the markup instead.
     ------------------------------------------------------------------ */
  function initTyping() {
    const target = $('#typed');
    if (!target) return;

    const roles = ['Frontend Developer', 'Shopify Developer'];

    if (prefersReducedMotion) {
      target.textContent = roles[0];
      return;
    }

    const TYPE_SPEED = 75;
    const DELETE_SPEED = 40;
    const HOLD = 1600;

    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const role = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      target.textContent = role.slice(0, charIndex);

      let delay = deleting ? DELETE_SPEED : TYPE_SPEED;

      if (!deleting && charIndex === role.length) {
        deleting = true;
        delay = HOLD;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 320;
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(tick, 700);
  }


  /* ------------------------------------------------------------------
     8. Project filtering (All / Client / Personal)
     ------------------------------------------------------------------ */
  function initFilters() {
    const buttons = $$('.filter');
    const cards = $$('.project');
    const empty = $('#projectsEmpty');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter;

        buttons.forEach((other) => {
          const active = other === button;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });

        let shown = 0;
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !match);
          if (match) shown += 1;
        });

        if (empty) empty.hidden = shown !== 0;
      });
    });
  }


  /* ------------------------------------------------------------------
     9. Project screenshots
     Until real screenshots are dropped into assets/projects/, each card
     falls back to a clean title panel rather than a broken image.
     ------------------------------------------------------------------ */
  function initImageFallbacks() {
    $$('.project__media img').forEach((img) => {
      const showFallback = () => img.parentElement.classList.add('is-fallback');
      img.addEventListener('error', showFallback);
      if (img.complete && img.naturalWidth === 0) showFallback();
    });
  }


  /* ------------------------------------------------------------------
     10. Back to top
     ------------------------------------------------------------------ */
  function initToTop() {
    const button = $('#toTop');
    if (!button) return;

    const update = onFrame(() => {
      button.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6);
    });

    update();
    window.addEventListener('scroll', update, { passive: true });

    button.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }


  /* ------------------------------------------------------------------
     11. Button ripple
     ------------------------------------------------------------------ */
  function initRipple() {
    if (prefersReducedMotion) return;

    document.addEventListener('click', (event) => {
      const button = event.target.closest('.btn');
      if (!button) return;

      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');

      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

      button.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 650);
    });
  }




  /* ------------------------------------------------------------------
     12. Footer year
     ------------------------------------------------------------------ */
  function initYear() {
    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());
  }


  /* ------------------------------------------------------------------
     Start everything
     ------------------------------------------------------------------ */
  function init() {
    initLoader();
    initNav();
    initScrollSpy();
    initScrollProgress();
    initReveal();
    initCounters();
    initTyping();
    initFilters();
    initImageFallbacks();
    initToTop();
    initRipple();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();