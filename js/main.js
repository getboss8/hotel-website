/* ==========================================================================
   JOWHARA HOTEL — MAIN JAVASCRIPT
   Description: Navigation, sliders, lightbox, animations, form validation
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ------------------------------------------------------------------------
     1. PRELOADER
     ------------------------------------------------------------------------ */
  const preloader = document.querySelector('.preloader');
  if (preloader) {
    window.addEventListener('load', function () {
      setTimeout(function () {
        preloader.classList.add('loaded');
      }, 300);
    });
    // Fallback in case 'load' already fired
    setTimeout(function () {
      preloader.classList.add('loaded');
    }, 1800);
  }

  /* ------------------------------------------------------------------------
     2. STICKY HEADER ON SCROLL
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.header');

  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleHeaderScroll);
  handleHeaderScroll();

  /* ------------------------------------------------------------------------
     3. MOBILE HAMBURGER MENU
     ------------------------------------------------------------------------ */
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navOverlay = document.querySelector('.nav-overlay');

  function closeMobileMenu() {
    hamburger?.classList.remove('active');
    navMenu?.classList.remove('active');
    navOverlay?.classList.remove('active');
    document.body.style.overflow = '';
  }

  function toggleMobileMenu() {
    hamburger?.classList.toggle('active');
    navMenu?.classList.toggle('active');
    navOverlay?.classList.toggle('active');
    document.body.style.overflow = navMenu?.classList.contains('active') ? 'hidden' : '';
  }

  if (hamburger) {
    hamburger.addEventListener('click', toggleMobileMenu);
  }

  if (navOverlay) {
    navOverlay.addEventListener('click', closeMobileMenu);
  }

  // Close mobile menu when a nav link is clicked
  document.querySelectorAll('.nav-menu a').forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ------------------------------------------------------------------------
     4. SMOOTH SCROLL FOR ANCHOR LINKS (same-page)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const offset = 90;
        const top = targetEl.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. SCROLL-TRIGGERED FADE-IN ANIMATIONS
     ------------------------------------------------------------------------ */
  const fadeEls = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window && fadeEls.length) {
    const fadeObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(function (el) { fadeObserver.observe(el); });
  } else {
    // Fallback: just show everything
    fadeEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ------------------------------------------------------------------------
     6. ANIMATED COUNTERS
     ------------------------------------------------------------------------ */
  const counters = document.querySelectorAll('.counter-number');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1800;
    const startTime = performance.now();

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const current = Math.floor(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(update);
  }

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      const target = parseInt(el.getAttribute('data-target'), 10) || 0;
      el.textContent = target + (el.getAttribute('data-suffix') || '');
    });
  }

  /* ------------------------------------------------------------------------
     7. TESTIMONIAL SLIDER
     ------------------------------------------------------------------------ */
  const track = document.querySelector('.testimonial-track');
  const slides = document.querySelectorAll('.testimonial-slide');
  const dotsWrap = document.querySelector('.testimonial-dots');

  if (track && slides.length) {
    let currentSlide = 0;
    let autoSlideTimer;

    // Build dots
    if (dotsWrap) {
      dotsWrap.innerHTML = '';
      slides.forEach(function (_, i) {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', function () {
          goToSlide(i);
          resetAutoSlide();
        });
        dotsWrap.appendChild(dot);
      });
    }

    function goToSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';
      if (dotsWrap) {
        dotsWrap.querySelectorAll('button').forEach(function (dot, i) {
          dot.classList.toggle('active', i === currentSlide);
        });
      }
    }

    function nextSlide() { goToSlide(currentSlide + 1); }

    function resetAutoSlide() {
      clearInterval(autoSlideTimer);
      autoSlideTimer = setInterval(nextSlide, 6000);
    }

    document.querySelector('.testimonial-prev')?.addEventListener('click', function () {
      goToSlide(currentSlide - 1);
      resetAutoSlide();
    });

    document.querySelector('.testimonial-next')?.addEventListener('click', function () {
      goToSlide(currentSlide + 1);
      resetAutoSlide();
    });

    resetAutoSlide();
  }

  /* ------------------------------------------------------------------------
     8. ROOM FILTERING (rooms.html)
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const roomCards = document.querySelectorAll('.room-card[data-category]');

  if (filterBtns.length && roomCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter');

        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        roomCards.forEach(function (card) {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. GALLERY CATEGORY FILTERING (gallery.html)
     ------------------------------------------------------------------------ */
  const galleryFilterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item[data-category]');

  if (galleryFilterBtns.length && galleryItems.length) {
    galleryFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter');

        galleryFilterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        galleryItems.forEach(function (item) {
          const category = item.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            item.style.display = '';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. GALLERY LIGHTBOX
     ------------------------------------------------------------------------ */
  const lightbox = document.querySelector('.lightbox');

  if (lightbox && galleryItems.length) {
    const lightboxImg = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('.lightbox-caption');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxPrev = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');

    let visibleItems = [];
    let currentIndex = 0;

    function refreshVisibleItems() {
      visibleItems = Array.from(galleryItems).filter(function (item) {
        return item.style.display !== 'none';
      });
    }

    function openLightbox(item) {
      refreshVisibleItems();
      currentIndex = visibleItems.indexOf(item);
      updateLightboxImage();
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function updateLightboxImage() {
      const item = visibleItems[currentIndex];
      if (!item) return;
      const img = item.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption) lightboxCaption.textContent = img.alt;
    }

    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }

    galleryItems.forEach(function (item) {
      item.addEventListener('click', function () { openLightbox(item); });
    });

    lightboxClose?.addEventListener('click', closeLightbox);

    lightboxPrev?.addEventListener('click', function () {
      currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
      updateLightboxImage();
    });

    lightboxNext?.addEventListener('click', function () {
      currentIndex = (currentIndex + 1) % visibleItems.length;
      updateLightboxImage();
    });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxPrev?.click();
      if (e.key === 'ArrowRight') lightboxNext?.click();
    });
  }

  /* ------------------------------------------------------------------------
     11. MENU TABS (restaurant.html)
     ------------------------------------------------------------------------ */
  const menuTabs = document.querySelectorAll('.menu-tab');
  const menuPanels = document.querySelectorAll('.menu-panel');

  if (menuTabs.length && menuPanels.length) {
    menuTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const target = tab.getAttribute('data-tab');

        menuTabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');

        menuPanels.forEach(function (panel) {
          panel.classList.toggle('active', panel.getAttribute('data-panel') === target);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. BACK TO TOP BUTTON
     ------------------------------------------------------------------------ */
  const backToTopBtn = document.querySelector('.back-to-top');

  if (backToTopBtn) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    });

    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     13. CONTACT FORM VALIDATION
     ------------------------------------------------------------------------ */
  const contactForm = document.querySelector('#contactForm');

  if (contactForm) {
    const formSuccess = document.querySelector('.form-success');

    function showError(group, message) {
      group.classList.add('error');
      const errorEl = group.querySelector('.form-error');
      if (errorEl) errorEl.textContent = message;
    }

    function clearError(group) {
      group.classList.remove('error');
    }

    function validateField(input) {
      const group = input.closest('.form-group');
      const value = input.value.trim();

      if (input.hasAttribute('required') && value === '') {
        showError(group, 'This field is required.');
        return false;
      }

      if (input.type === 'email' && value !== '') {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          showError(group, 'Please enter a valid email address.');
          return false;
        }
      }

      if (input.type === 'tel' && value !== '') {
        const phonePattern = /^[+]?[\d\s().-]{7,}$/;
        if (!phonePattern.test(value)) {
          showError(group, 'Please enter a valid phone number.');
          return false;
        }
      }

      if (input.tagName === 'TEXTAREA' && value !== '' && value.length < 10) {
        showError(group, 'Message should be at least 10 characters.');
        return false;
      }

      clearError(group);
      return true;
    }

    // Live validation on blur
    contactForm.querySelectorAll('input, textarea, select').forEach(function (input) {
      input.addEventListener('blur', function () { validateField(input); });
      input.addEventListener('input', function () {
        const group = input.closest('.form-group');
        if (group.classList.contains('error')) validateField(input);
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      let isValid = true;
      contactForm.querySelectorAll('input, textarea, select').forEach(function (input) {
        if (!validateField(input)) isValid = false;
      });

      if (isValid) {
        if (formSuccess) {
          formSuccess.classList.add('show');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        contactForm.reset();
        setTimeout(function () {
          formSuccess?.classList.remove('show');
        }, 6000);
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. ACTIVE NAV LINK HIGHLIGHT (based on current page)
     ------------------------------------------------------------------------ */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  document.querySelectorAll('.nav-menu a').forEach(function (link) {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ------------------------------------------------------------------------
     15. BOOKING WIDGET — SET MIN DATES (if present)
     ------------------------------------------------------------------------ */
  const checkInInput = document.querySelector('#checkIn');
  const checkOutInput = document.querySelector('#checkOut');

  if (checkInInput && checkOutInput) {
    const today = new Date().toISOString().split('T')[0];
    checkInInput.setAttribute('min', today);
    checkOutInput.setAttribute('min', today);

    checkInInput.addEventListener('change', function () {
      checkOutInput.setAttribute('min', checkInInput.value);
      if (checkOutInput.value && checkOutInput.value < checkInInput.value) {
        checkOutInput.value = checkInInput.value;
      }
    });
  }

  /* ------------------------------------------------------------------------
     16. BOOKING WIDGET SUBMIT -> REDIRECT TO CONTACT (simple inquiry flow)
     ------------------------------------------------------------------------ */
  const bookingWidgetForm = document.querySelector('#bookingWidgetForm');

  if (bookingWidgetForm) {
    bookingWidgetForm.addEventListener('submit', function (e) {
      e.preventDefault();
      window.location.href = 'contact.html';
    });
  }

});
