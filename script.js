/* ============================================================
   Smaya Hotel Thirthahalli — Information Website Scripts
   Mobile menu, EN/ಕನ್ನಡ language switcher, filters & animations
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile Menu Toggle ---------- */
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* ---------- Bilingual EN / ಕನ್ನಡ Switcher ---------- */
  const langBtns = document.querySelectorAll('.lang-btn');
  const translatableEls = document.querySelectorAll('[data-en][data-kn]');
  const langBlocks = document.querySelectorAll('[data-lang-block]');

  function setLanguage(lang) {
    document.documentElement.lang = lang === 'kn' ? 'kn' : 'en';
    translatableEls.forEach((el) => {
      const value = lang === 'kn' ? el.dataset.kn : el.dataset.en;
      if (value) el.innerHTML = value;
    });
    langBlocks.forEach((block) => {
      block.hidden = block.dataset.langBlock !== lang;
    });
    langBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    try {
      localStorage.setItem('smaya_lang', lang);
    } catch (_) {}
  }

  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });

  // Restore saved language across all pages
  try {
    const savedLang = localStorage.getItem('smaya_lang');
    if (savedLang === 'kn' || savedLang === 'en') {
      setLanguage(savedLang);
    }
  } catch (_) {}

  /* ---------- Menu Category Filtering ---------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      menuCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !matches);
      });
    });
  });

  /* ---------- Hero Auto-Slideshow ---------- */
  const heroSlides = document.querySelectorAll('.hero-slide');
  const heroDots = document.querySelectorAll('.hero-dot');
  const heroCaption = document.getElementById('heroSlideCaption');
  const heroEl = document.getElementById('hero');

  if (heroSlides.length > 1) {
    let currentSlide = 0;
    let slideTimer = null;

    function showSlide(index) {
      currentSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, i) => {
        slide.classList.toggle('active', i === currentSlide);
      });
      heroDots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
      if (heroCaption) {
        heroCaption.textContent = heroSlides[currentSlide].dataset.caption || '';
      }
    }

    function startAutoSlide() {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      stopAutoSlide();
      slideTimer = setInterval(() => showSlide(currentSlide + 1), 4500);
    }

    function stopAutoSlide() {
      if (slideTimer) {
        clearInterval(slideTimer);
        slideTimer = null;
      }
    }

    heroDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        showSlide(Number(dot.dataset.slide));
        startAutoSlide();
      });
    });

    heroEl?.addEventListener('mouseenter', stopAutoSlide);
    heroEl?.addEventListener('mouseleave', startAutoSlide);
    startAutoSlide();
  }

  /* ---------- Scroll Reveal Animation ---------- */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }
});
