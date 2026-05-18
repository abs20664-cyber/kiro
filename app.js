/* =====================================================
   MECHERIA SHOPPING — UI Interactions
   Loader, cursor, reveals, tilt, counters, nav, lang.
   ===================================================== */

(() => {
  // ============ LOADER ============
  const loader = document.getElementById('loader');
  const loadPct = document.getElementById('loadPct');
  let pct = 0;
  const loadInterval = setInterval(() => {
    pct += Math.random() * 8 + 2;
    if (pct >= 100) {
      pct = 100;
      clearInterval(loadInterval);
      setTimeout(() => loader && loader.classList.add('gone'), 500);
    }
    if (loadPct) loadPct.textContent = Math.floor(pct);
  }, 90);

  // failsafe
  window.addEventListener('load', () => {
    setTimeout(() => loader && loader.classList.add('gone'), 2400);
  });

  // ============ CUSTOM CURSOR ============
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursorDot');
  if (cursor && cursorDot && window.matchMedia('(pointer:fine)').matches) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      cursorDot.style.left = tx + 'px';
      cursorDot.style.top = ty + 'px';
    });
    function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.left = cx + 'px';
      cursor.style.top = cy + 'px';
      requestAnimationFrame(loop);
    }
    loop();

    // hover state
    document.querySelectorAll('[data-cursor="hover"], a, button, input, textarea').forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
  }

  // ============ NAV SCROLL STATE ============
  const nav = document.getElementById('nav');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 30) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ============ REVEAL ON SCROLL ============
  const revealEls = document.querySelectorAll('[data-reveal]');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // small stagger when multiple in same section enter together
          const delay = entry.target.closest('.steps, .service-grid, .gallery-grid, .testi-track, .check-list')
            ? Array.from(entry.target.parentElement.children).indexOf(entry.target) * 90
            : 0;
          setTimeout(() => entry.target.classList.add('in'), delay);
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => io.observe(el));

  // ============ TILT (cards) ============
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

  // ============ STAT COUNTERS ============
  const counters = document.querySelectorAll('.count');
  const counterIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const duration = 1800;
        const start = performance.now();

        const fmt = (n) => {
          if (target >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
          return Math.floor(n).toString();
        };

        function step(now) {
          const t = Math.min((now - start) / duration, 1);
          // easeOutCubic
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

  // ============ ABOUT CARD MOUSE TILT ============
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

  // ============ SMOOTH ANCHOR (compensate fixed nav) ============
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length <= 1) return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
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
      // update nav links
      document.querySelectorAll('.nav-links a').forEach((a) => {
        const en = a.dataset.en || a.textContent.trim();
        if (!a.dataset.en) a.dataset.en = en;
        a.textContent = dict[currentLang][a.dataset.en] || en;
      });
      const cta = document.querySelector('.cta-btn span');
      if (cta) {
        if (!cta.dataset.en) cta.dataset.en = cta.textContent.trim();
        cta.textContent = dict[currentLang][cta.dataset.en] || cta.dataset.en;
      }
    });
  }

  // ============ MARQUEE (duplicate for seamless loop) ============
  // already duplicated in HTML — just keep speed reasonable

  // ============ PARALLAX EMOJIS ============
  const floats = document.querySelectorAll('.float-emoji');
  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    floats.forEach((f, i) => {
      const depth = (i + 1) * 6;
      f.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
    });
  });
})();
