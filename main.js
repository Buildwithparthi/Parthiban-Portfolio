/* ==========================================================================
   BUILDWITHPARTHI — Interactive Navigation & Cinematic Motion Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const siteHeader = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const pageProgressBar = document.getElementById('pageProgressBar');
  const sections = document.querySelectorAll('.section-observe');
  const navAnchors = document.querySelectorAll('.nav-link[data-section]');
  const chapterDots = document.querySelectorAll('.chapter-dot[data-section]');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  /**
   * Show a brief non-blocking toast notification.
   */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-shown'));

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-shown');
      setTimeout(() => {
        toastEl.hidden = true;
      }, 260);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     1. Footer Year
     ------------------------------------------------------------------------ */
  const footerYear = document.getElementById('footerYear');
  if (footerYear) {
    footerYear.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function closeMobileMenu() {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('is-open');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isExpanded));
      navLinks.classList.toggle('is-open', !isExpanded);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMobileMenu();
    });
  }

  /* ------------------------------------------------------------------------
     3. Smooth Anchor Scrolling (Accounting for Fixed Header Height)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      closeMobileMenu();

      const headerOffset = siteHeader ? siteHeader.offsetHeight : 76;
      const targetTop =
        targetId === '#hero'
          ? 0
          : targetEl.getBoundingClientRect().top + window.scrollY - headerOffset + 8;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Scroll Progress Bar, Header Backdrop & Subtle Parallax
     ------------------------------------------------------------------------ */
  const parallaxElements = prefersReducedMotion
    ? []
    : Array.from(document.querySelectorAll('[data-parallax]'));

  let isTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // Header glass background toggle
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 24);
    }

    // Animated top page progress indicator
    if (pageProgressBar && maxScroll > 0) {
      const progress = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
      pageProgressBar.style.width = `${progress.toFixed(2)}%`;
    }

    // Subtle scroll-driven parallax inside the hero viewport
    if (parallaxElements.length > 0 && scrollY < window.innerHeight * 1.25) {
      parallaxElements.forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax') || '0');
        el.style.transform = `translate3d(0, ${(scrollY * speed).toFixed(1)}px, 0)`;
      });
    }

    isTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!isTicking) {
        window.requestAnimationFrame(updateOnScroll);
        isTicking = true;
      }
    },
    { passive: true }
  );

  updateOnScroll();

  /* ------------------------------------------------------------------------
     5. Active Section Highlighting (Header Nav + Right Chapter Rail)
     ------------------------------------------------------------------------ */
  function setActiveSection(sectionName) {
    navAnchors.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-section') === sectionName);
    });
    chapterDots.forEach((dot) => {
      dot.classList.toggle('is-active', dot.getAttribute('data-section') === sectionName);
    });
  }

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const name = entry.target.getAttribute('data-section');
            if (name) setActiveSection(name);
          }
        });
      },
      {
        rootMargin: '-38% 0px -48% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     6. Scroll-Triggered Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal-on-scroll');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     7. Lightweight Floating Particles Behind Portrait
     ------------------------------------------------------------------------ */
  const particleContainer = document.getElementById('heroParticles');

  if (particleContainer && !prefersReducedMotion) {
    const particleCount = 16;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < particleCount; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'particle';

      const size = (Math.random() * 3 + 1.5).toFixed(1);
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${(Math.random() * 88 + 6).toFixed(1)}%`;
      dot.style.top = `${(Math.random() * 82 + 8).toFixed(1)}%`;
      dot.style.setProperty('--dur', `${(Math.random() * 5 + 5).toFixed(2)}s`);
      dot.style.setProperty('--delay', `${(Math.random() * 3).toFixed(2)}s`);
      dot.style.setProperty('--dx', `${((Math.random() - 0.5) * 26).toFixed(1)}px`);
      dot.style.setProperty('--dy', `${(-(Math.random() * 28 + 10)).toFixed(1)}px`);

      fragment.appendChild(dot);
    }

    particleContainer.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     7b. Subtle 3D Mouse Parallax for Fixed Hero Character
     ------------------------------------------------------------------------ */
  const heroSection = document.getElementById('hero');
  const characterTilt = document.getElementById('characterTilt');

  if (heroSection && characterTilt && isFinePointer && !prefersReducedMotion) {
    heroSection.addEventListener(
      'mousemove',
      (event) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;

        const rotateY = (nx * 7).toFixed(2);
        const rotateX = (-ny * 5).toFixed(2);
        const shiftX = (nx * 12).toFixed(1);
        const shiftY = (ny * 8).toFixed(1);

        characterTilt.style.transform = `perspective(1000px) translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      },
      { passive: true }
    );

    heroSection.addEventListener('mouseleave', () => {
      characterTilt.style.transform = '';
    });
  }

  /* ------------------------------------------------------------------------
     8. Custom Red Desktop Cursor & Smooth Trailing Ring
     ------------------------------------------------------------------------ */
  const cursorDot = document.getElementById('cursorDot');
  const cursorTrail = document.getElementById('cursorTrail');

  if (cursorDot && cursorTrail && isFinePointer && !prefersReducedMotion) {
    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let trailX = -100;
    let trailY = -100;
    let cursorVisible = false;

    window.addEventListener(
      'mousemove',
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;

        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;

        if (!cursorVisible) {
          cursorVisible = true;
          trailX = mouseX;
          trailY = mouseY;
          cursorDot.classList.add('is-visible');
          cursorTrail.classList.add('is-visible');
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      cursorDot.classList.remove('is-visible');
      cursorTrail.classList.remove('is-visible');
    });

    const interactiveTargets = 'a, button, input, textarea, .project-card, .skill-tile';
    document.addEventListener('mouseover', (event) => {
      if (event.target.closest(interactiveTargets)) {
        cursorTrail.classList.add('is-hovering');
      }
    });

    document.addEventListener('mouseout', (event) => {
      if (event.target.closest(interactiveTargets)) {
        cursorTrail.classList.remove('is-hovering');
      }
    });

    function animateTrail() {
      trailX += (mouseX - trailX) * 0.16;
      trailY += (mouseY - trailY) * 0.16;

      cursorTrail.style.left = `${trailX.toFixed(1)}px`;
      cursorTrail.style.top = `${trailY.toFixed(1)}px`;

      window.requestAnimationFrame(animateTrail);
    }

    window.requestAnimationFrame(animateTrail);
  }

  /* ------------------------------------------------------------------------
     9. Placeholder Link Feedback, Copy Email & Contact Form Demo Validation
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-placeholder-link]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showToast('Placeholder link — replace with your live repository or demo URL.');
    });
  });

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const emailValue = document.getElementById('emailValue');

  if (copyEmailBtn && emailValue) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = emailValue.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'Copied';
        showToast('Email copied to clipboard.');
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        showToast('Copy unavailable — please copy the address manually.');
      }
    });
  }

  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      formFeedback.classList.remove('is-error');

      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !emailPattern.test(email) || message.length < 5) {
        formFeedback.classList.add('is-error');
        formFeedback.textContent = 'Please enter your name, a valid email, and a short message.';
        return;
      }

      formFeedback.textContent =
        'Validated locally! Connect a form service or your real email to receive submissions.';
      contactForm.reset();
    });
  }
});
