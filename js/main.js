/* ─────────────────────────────────────────
   MAIN.JS — nav scroll, scroll reveal,
             ticker pause on hover
   ───────────────────────────────────────── */

document.addEventListener('DOMContentLoaded', () => {

  // ─── NAV: add .scrolled class past 40px ───
  const nav = document.getElementById('main-nav');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });


  // ─── SCROLL REVEAL via IntersectionObserver ───
  const reveals = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // fire once only
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  reveals.forEach(el => revealObserver.observe(el));


  // ─── STATS: count up when scrolled into view ───
  const counters = document.querySelectorAll('.about-stats .count');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (counters.length && !reduceMotion) {
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const duration = 1400;
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased);
          if (t < 1) requestAnimationFrame(tick);
        };
        el.textContent = '0';
        requestAnimationFrame(tick);
        countObserver.unobserve(el);
      });
    }, { threshold: 0.6 });

    counters.forEach(el => countObserver.observe(el));
  }


  // ─── TICKER: pause animation on hover ─────
  const tickerWrap  = document.querySelector('.ticker-wrap');
  const tickerTrack = document.querySelector('.ticker-track');

  if (tickerWrap && tickerTrack) {
    tickerWrap.addEventListener('mouseenter', () => {
      tickerTrack.style.animationPlayState = 'paused';
    });
    tickerWrap.addEventListener('mouseleave', () => {
      tickerTrack.style.animationPlayState = 'running';
    });
  }

  // ─── HERO: pointer + scroll depth effect ──
  const hero = document.getElementById('hero');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (hero && !prefersReducedMotion.matches) {
    const updateHeroScroll = () => {
      const progress = Math.max(0, Math.min(1, window.scrollY / 420));
      hero.style.setProperty('--hero-scroll', progress.toFixed(3));
    };

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      const tiltX = (x - 50) / 18;
      const tiltY = (50 - y) / 24;

      hero.style.setProperty('--hero-pointer-x', `${x.toFixed(2)}%`);
      hero.style.setProperty('--hero-pointer-y', `${y.toFixed(2)}%`);
      hero.style.setProperty('--hero-tilt-x', `${tiltX.toFixed(2)}deg`);
      hero.style.setProperty('--hero-tilt-y', `${tiltY.toFixed(2)}deg`);
    });

    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--hero-tilt-x', '0deg');
      hero.style.setProperty('--hero-tilt-y', '0deg');
    });

    window.addEventListener('scroll', updateHeroScroll, { passive: true });
    updateHeroScroll();
  }

});
