/* ============================================================
   MBOSS LEXON LLP — Main JavaScript
   ============================================================ */

'use strict';

/* ── Navbar Scroll Effect ── */
const mainNav = document.getElementById('mainNav');
if (mainNav) {
  window.addEventListener('scroll', () => {
    mainNav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ── Scroll Reveal ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

/* ── Stagger reveal for children ── */
const staggerObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const children = entry.target.querySelectorAll('.reveal, .reveal-left, .reveal-right');
      children.forEach((child, i) => {
        setTimeout(() => child.classList.add('visible'), i * 80);
      });
      staggerObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05 });

document.querySelectorAll('.stagger-children').forEach(el => {
  staggerObserver.observe(el);
});

/* ── Hero Particles ── */
function initParticles() {
  const container = document.querySelector('.hero-particles');
  if (!container) return;
  const count = 36;
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    const left    = Math.random() * 100;
    const dur     = 9 + Math.random() * 12;
    const delay   = -(Math.random() * dur);   // negative: already mid-flight on load
    const size    = 1 + Math.random() * 2.5;
    const opacity = 0.3 + Math.random() * 0.45;
    span.style.cssText = `left:${left}%;--dur:${dur}s;animation-delay:${delay}s;width:${size}px;height:${size}px;opacity:${opacity};`;
    container.appendChild(span);
  }
}
initParticles();

/* ── Counter Animation ── */
function animateCounter(el) {
  const target = parseFloat(el.dataset.target || el.textContent.replace(/[^0-9.]/g, ''));
  const suffix = el.dataset.suffix || el.textContent.replace(/[0-9.]/g, '');
  const duration = 1800;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;
    el.textContent = (Number.isInteger(target) ? Math.floor(current) : current.toFixed(1)) + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.trust-bar, .stats-section').forEach(el => {
  counterObserver.observe(el);
});

/* ── Smooth Active Nav ── */
function setActiveNav() {
  const path = window.location.pathname;
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && path.includes(href) && href !== '/') {
      link.classList.add('active');
    } else if (href === 'index.html' && (path === '/' || path.endsWith('index.html'))) {
      link.classList.add('active');
    }
  });
}
setActiveNav();

/* ── Dropdown hover on desktop ── */
if (window.innerWidth >= 992) {
  document.querySelectorAll('.navbar .dropdown').forEach(drop => {
    drop.addEventListener('mouseenter', () => {
      drop.querySelector('.dropdown-menu')?.classList.add('show');
      drop.querySelector('.dropdown-toggle')?.setAttribute('aria-expanded', 'true');
    });
    drop.addEventListener('mouseleave', () => {
      drop.querySelector('.dropdown-menu')?.classList.remove('show');
      drop.querySelector('.dropdown-toggle')?.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ── Contact Form Handling ── */
const contactForm = document.getElementById('consultationForm');
if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = this.querySelector('[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
    btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '✓ Message Sent — We\'ll Contact You Shortly';
      btn.classList.replace('btn-primary-brand', 'btn-success');
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.classList.replace('btn-success', 'btn-primary-brand');
        btn.disabled = false;
        contactForm.reset();
      }, 4000);
    }, 1800);
  });
}

/* ── FAQ active class toggle ── */
document.querySelectorAll('.faq-accordion .accordion-button').forEach(btn => {
  btn.addEventListener('click', function() {
    const item = this.closest('.accordion-item');
    setTimeout(() => {
      document.querySelectorAll('.faq-accordion .accordion-item').forEach(i => i.classList.remove('active-item'));
      if (!this.classList.contains('collapsed')) {
        item.classList.add('active-item');
      }
    }, 10);
  });
});

/* ── Back to top on hash links ── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function(e) {
    const hash = this.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ── Tooltip init (Bootstrap) ── */
if (typeof bootstrap !== 'undefined') {
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
    new bootstrap.Tooltip(el);
  });
}

/* ── Testimonial Slider ── */
(function () {
  const track = document.getElementById('testiTrack');
  const dotsWrap = document.getElementById('testiDots');
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');
  if (!track || !dotsWrap) return;

  const slides = Array.from(track.querySelectorAll('.testi-slide'));
  let current = 0;
  let autoTimer = null;

  function visible() {
    if (window.innerWidth >= 992) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  }

  function maxIdx() {
    return Math.max(0, slides.length - visible());
  }

  function goTo(idx) {
    current = Math.min(Math.max(idx, 0), maxIdx());
    const slideW = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${current * (slideW + 18)}px)`;
    dotsWrap.querySelectorAll('.testi-dot').forEach((d, i) =>
      d.classList.toggle('active', i === current)
    );
  }

  function buildDots() {
    const count = maxIdx() + 1;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.className = 'testi-dot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', 'Testimonial ' + (i + 1));
      btn.addEventListener('click', () => { goTo(i); resetAuto(); });
      dotsWrap.appendChild(btn);
    }
  }

  function next() { goTo(current >= maxIdx() ? 0 : current + 1); }
  function prev() { goTo(current <= 0 ? maxIdx() : current - 1); }

  function resetAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 4500);
  }

  prevBtn?.addEventListener('click', () => { prev(); resetAuto(); });
  nextBtn?.addEventListener('click', () => { next(); resetAuto(); });

  let touchX = 0;
  track.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { diff > 0 ? next() : prev(); resetAuto(); }
  }, { passive: true });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { buildDots(); goTo(0); }, 150);
  });

  buildDots();
  resetAuto();
})();

/* ── Mobile: close nav on link click ── */
const navbarCollapse = document.querySelector('.navbar-collapse');
if (navbarCollapse) {
  navbarCollapse.querySelectorAll('.nav-link:not(.dropdown-toggle)').forEach(link => {
    link.addEventListener('click', () => {
      const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
      bsCollapse?.hide();
    });
  });
}

/* ── Premium hero parallax + magnetic CTAs ── */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {
  const premiumHero = document.querySelector('.premium-hero');
  const heroMedia = document.querySelector('.premium-hero-media img');
  const heroPanel = document.querySelector('.hero-command-panel');

  if (premiumHero && heroMedia) {
    premiumHero.addEventListener('pointermove', (event) => {
      const rect = premiumHero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroMedia.style.setProperty('--mx', `${x * 12}px`);
      heroMedia.style.setProperty('--my', `${y * 10}px`);
      heroMedia.style.transform = `scale(1.08) translate3d(${x * -12}px, ${y * -10}px, 0)`;
      if (heroPanel) {
        heroPanel.style.transform = `translate3d(${x * 10}px, ${y * 8}px, 0)`;
      }
    }, { passive: true });

    premiumHero.addEventListener('pointerleave', () => {
      heroMedia.style.transform = '';
      if (heroPanel) heroPanel.style.transform = '';
    });
  }

  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate3d(${x * 0.12}px, ${y * 0.18}px, 0)`;
    }, { passive: true });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}
