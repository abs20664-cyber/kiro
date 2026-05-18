/* =====================================================
   MECHERIA SHOPPING — UI Interactions
   Mobile-optimized: touch-aware, reduced-motion-aware,
   passive listeners, conditional handlers.
   ===================================================== */

(() => {
  // ============ DEVICE DETECTION ============
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth <= 900;

  // ============ LOADER ============
  const loader = document.getElementById('loader');
  const loadPct = document.getElementById('loadPct');
  let pct = 0;
  const loadInterval = setInterval(() => {
    pct += Math.random() * 8 + 2;
    if (pct >= 100) {
      pct = 100;
      clearInterval(loadInterval);
      setTimeout(() => loader && loader.classList.add('gone'), 400);
    }
    if (loadPct) loadPct.textContent = Math.floor(pct);
  }, 80);

  // failsafe
  window.addEventListener('load', () => {
    setTimeout(() => loader && loader.classList.add('gone'), 2200);
  });

  // ============ CUSTOM CURSOR (desktop only) ============
  if (isFinePointer && !prefersReducedMotion) {
    const cursor = document.getElementById('cursor');
    const cursorDot = document.getElementById('cursorDot');
    if (cursor && cursorDot) {
      let cx = 0, cy = 0, tx = 0, ty = 0;
      window.addEventListener('mousemove', (e) => {
        tx = e.clientX; ty = e.clientY;
        cursorDot.style.left = tx + 'px';
        cursorDot.style.top = ty + 'px';
      }, { passive: true });
      function loop() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        cursor.style.left = cx + 'px';
        cursor.style.top = cy + 'px';
        requestAnimationFrame(loop);
      }
      loop();

      document.querySelectorAll('[data-cursor="hover"], a, button, input, textarea').forEach((el) => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
      });
    }
  }

  // ============ NAV SCROLL STATE ============
  const nav = document.getElementById('nav');
  const actionBar = document.querySelector('.mobile-action-bar');
  let lastScrollY = 0;
  let scrollDir = 'down';

  if (nav) {
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 30) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');

      // sticky bar: show after scrolling past hero
      if (actionBar) {
        if (y > window.innerHeight * 0.6) actionBar.classList.add('show');
        else actionBar.classList.remove('show');
      }

      scrollDir = y > lastScrollY ? 'down' : 'up';
      lastScrollY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ============ MOBILE MENU ============
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('menu-open');
    };
    const openMenu = () => {
      mobileMenu.classList.add('open');
      menuToggle.classList.add('open');
      menuToggle.setAttribute('aria-expanded', 'true');
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
    };
    menuToggle.addEventListener('click', () => {
      if (mobileMenu.classList.contains('open')) closeMenu();
      else openMenu();
    });
    // close on link click
    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setTimeout(closeMenu, 100));
    });
    // close on backdrop click
    mobileMenu.querySelector('.mobile-menu-bg').addEventListener('click', closeMenu);
    // close on escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) closeMenu();
    });
  }

  // ============ REVEAL ON SCROLL ============
  if (!prefersReducedMotion) {
    const revealEls = document.querySelectorAll('[data-reveal]');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.closest('.steps, .service-grid, .gallery-grid, .testi-track, .check-list')
              ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 80
              : 0;
            setTimeout(() => entry.target.classList.add('in'), delay);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('in'));
  }

  // ============ TILT (cards) — desktop only ============
  if (isFinePointer && !prefersReducedMotion) {
    const tiltEls = document.querySelectorAll('[data-tilt]');
    tiltEls.forEach((el) => {
      el.style.transformStyle = 'preserve-3d';
      el.style.willChange = 'transform';

      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const rx = (-y * 10).toFixed(2);
        const ry = (x * 14).toFixed(2);
        const baseScale = el.classList.contains('featured') ? 1.03 : 1;
        el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px) scale(${baseScale})`;
      });

      el.addEventListener('mouseleave', () => {
        const baseScale = el.classList.contains('featured') ? 1.03 : 1;
        el.style.transform = `perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(${baseScale})`;
      });
    });
  }

  // ============ STAT COUNTERS ============
  const counters = document.querySelectorAll('.count');
  const counterIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const duration = prefersReducedMotion ? 0 : 1800;
        const start = performance.now();

        const fmt = (n) => {
          if (target >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
          return Math.floor(n).toString();
        };

        if (duration === 0) { el.textContent = fmt(target); counterIO.unobserve(el); return; }

        function step(now) {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = fmt(target * eased);
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = fmt(target);
        }
        requestAnimationFrame(step);
        counterIO.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => counterIO.observe(c));

  // ============ ABOUT CARD MOUSE TILT — desktop only ============
  if (isFinePointer && !prefersReducedMotion) {
    const aboutCard = document.querySelector('.about-card-3d');
    const aboutVisual = document.querySelector('.about-visual');
    if (aboutCard && aboutVisual) {
      aboutVisual.addEventListener('mousemove', (e) => {
        const r = aboutVisual.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        aboutCard.style.animation = 'none';
        aboutCard.style.transform = `rotateY(${x * 18 - 8}deg) rotateX(${-y * 12 + 6}deg) translateY(${-y * 10}px)`;
      });
      aboutVisual.addEventListener('mouseleave', () => {
        aboutCard.style.animation = '';
        aboutCard.style.transform = '';
      });
    }
  }

  // ============ SMOOTH ANCHOR (compensate fixed nav) ============
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length <= 1) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const offset = isMobile ? 60 : 70;
      const top = t.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  // ============ LANGUAGE TOGGLE (EN <-> AR) ============
  const langBtn = document.getElementById('langToggle');
  const dict = {
    en: {
      'About': 'About', 'How it works': 'How it works', 'Services': 'Services',
      'Hauls': 'Hauls', 'Contact': 'Contact', 'Order Now': 'Order Now',
    },
    ar: {
      'About': 'من نحن', 'How it works': 'كيف يعمل', 'Services': 'الخدمات',
      'Hauls': 'مشترياتنا', 'Contact': 'تواصل', 'Order Now': 'اطلب الآن',
    },
  };
  let currentLang = 'en';
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'ar' : 'en';
      const isAR = currentLang === 'ar';
      document.documentElement.dir = isAR ? 'rtl' : 'ltr';
      document.documentElement.lang = currentLang;
      document.querySelectorAll('.nav-links a, .mobile-menu-links a').forEach((a) => {
        const en = a.dataset.en || a.firstChild.textContent.trim();
        if (!a.dataset.en) a.dataset.en = en;
        const newText = dict[currentLang][a.dataset.en] || en;
        // Preserve trailing span (mobile menu numbers)
        const numSpan = a.querySelector('span');
        if (numSpan) {
          a.firstChild.textContent = newText + ' ';
        } else {
          a.textContent = newText;
        }
      });
      const cta = document.querySelector('.cta-btn .cta-label');
      if (cta) {
        if (!cta.dataset.en) cta.dataset.en = cta.textContent.trim();
        cta.textContent = dict[currentLang][cta.dataset.en] || cta.dataset.en;
      }
    });
  }

  // ============ PARALLAX EMOJIS — desktop only ============
  if (isFinePointer && !prefersReducedMotion) {
    const floats = document.querySelectorAll('.float-emoji');
    let rafId = null;
    let mx = 0, my = 0;
    window.addEventListener('mousemove', (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        floats.forEach((f, i) => {
          const depth = (i + 1) * 6;
          f.style.transform = `translate(${mx * depth}px, ${my * depth}px)`;
        });
        rafId = null;
      });
    }, { passive: true });
  }

  // ============ ORIENTATION / RESIZE GUARD ============
  // Reload-friendly: if user crosses the mobile breakpoint, certain handlers
  // (cursor, tilt, parallax) need to be re-evaluated. For simplicity we only
  // apply at load — most users stay on one device class.
})();
