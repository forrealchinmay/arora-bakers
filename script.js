/* ==========================================================================
   Arora's Bakers & Snacks Corner — Interactive Behaviors
   ========================================================================== */

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Dynamic footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky Header: Transparent-to-Solid on scroll
  const siteHeader = document.getElementById('siteHeader');
  const updateHeaderState = () => {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 60);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // 3. Mobile Drawer Menu
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const setDrawerOpen = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // 4. Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          window.setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // 5. Subtle Scroll Parallax on flagged imagery
  const parallaxNodes = document.querySelectorAll('[data-parallax]');
  if (parallaxNodes.length > 0 && !prefersReducedMotion) {
    let ticking = false;
    const applyParallax = () => {
      const viewportH = window.innerHeight;
      parallaxNodes.forEach((node) => {
        const speed = parseFloat(node.dataset.parallax || '0.1');
        const rect = node.getBoundingClientRect();
        const progress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
        const offset = Math.max(-28, Math.min(28, progress * speed * -120));
        node.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scale(1.04)`;
      });
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(applyParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // 6. Signature Bestsellers Carousel
  const track = document.getElementById('carouselTrack');
  const viewport = document.getElementById('carouselViewport');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (track && viewport && prevBtn && nextBtn) {
    let currentIndex = 0;

    const getVisibleCount = () => {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1080) return 2;
      return 3;
    };

    const updateCarousel = () => {
      const cards = track.children;
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, cards.length - visible);
      currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));

      const cardWidth = cards[0].getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).gap) || 30;
      const shift = currentIndex * (cardWidth + gap);
      track.style.transform = `translate3d(-${shift}px, 0, 0)`;
    };

    prevBtn.addEventListener('click', () => {
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, track.children.length - visible);
      currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
      updateCarousel();
    });

    nextBtn.addEventListener('click', () => {
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, track.children.length - visible);
      currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
      updateCarousel();
    });

    window.addEventListener('resize', updateCarousel);
  }

  // 7. Interactive Saket Landmark Map Pins
  const mapPins = document.querySelectorAll('.map-pin');
  const landmarkTitle = document.getElementById('landmarkTitle');
  const landmarkDesc = document.getElementById('landmarkDesc');

  mapPins.forEach((pin) => {
    pin.addEventListener('click', () => {
      mapPins.forEach((p) => p.classList.remove('is-active'));
      pin.classList.add('is-active');
      if (landmarkTitle) landmarkTitle.textContent = pin.dataset.pinTitle || '';
      if (landmarkDesc) landmarkDesc.textContent = pin.dataset.pinDesc || '';
    });
  });

  // 8. Interactive Cake & Snack Order Modal (WhatsApp Dispatch)
  const orderModal = document.getElementById('orderModal');
  const orderItemInput = document.getElementById('orderItem');
  const orderForm = document.getElementById('orderForm');

  const toggleOrderModal = (open, presetItem) => {
    if (!orderModal) return;
    if (presetItem && orderItemInput) {
      orderItemInput.value = presetItem;
    }
    orderModal.classList.toggle('is-open', open);
    orderModal.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  document.querySelectorAll('[data-open-order]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      toggleOrderModal(true, trigger.dataset.item || 'Custom Celebration Cake');
    });
  });

  document.querySelectorAll('[data-close-order]').forEach((closer) => {
    closer.addEventListener('click', () => toggleOrderModal(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && orderModal && orderModal.classList.contains('is-open')) {
      toggleOrderModal(false);
    }
  });

  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const item = document.getElementById('orderItem').value.trim();
      const pref = document.getElementById('orderPreference').value;
      const weight = document.getElementById('orderWeight').value;
      const notes = document.getElementById('orderNotes').value.trim();

      const msg = [
        `Hello Arora's Bakers & Snacks Corner (Saket, Meerut),`,
        `I would like to enquire / order:`,
        `• Item: ${item}`,
        `• Preference: ${pref}`,
        `• Quantity / Weight: ${weight}`,
        notes ? `• Notes: ${notes}` : ''
      ]
        .filter(Boolean)
        .join('\n');

      const waUrl = `https://wa.me/917060808808?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      toggleOrderModal(false);
    });
  }
})();
