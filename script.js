/**
 * NEXUS — SaaS Landing Page Scripts
 * ─────────────────────────────────
 * Features:
 *  1. Sticky header on scroll
 *  2. Mobile hamburger menu toggle
 *  3. Smooth scrolling for all anchor links
 *  4. Scroll-reveal animations (IntersectionObserver)
 *  5. Mockup dashboard animated counters
 *  6. Progress-bar animation inside the mockup
 *  7. Feature card spotlight effect (mouse-tracking)
 *  8. Sign-up form validation + success state
 *  9. Submit button loading state
 * 10. Back-to-top button visibility
 */

/* ────────────────────────────────────────────────────────────
   1. STICKY HEADER
   ──────────────────────────────────────────────────────────── */
const header = document.getElementById('header');

function handleHeaderScroll() {
  if (window.scrollY > 30) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll(); // run once on load


/* ────────────────────────────────────────────────────────────
   2. MOBILE HAMBURGER MENU
   ──────────────────────────────────────────────────────────── */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  navLinks.classList.toggle('open', isOpen);
  // Prevent body scroll when menu is open
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close menu when a nav link is clicked
navLinks.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});


/* ────────────────────────────────────────────────────────────
   3. SMOOTH SCROLLING
   ──────────────────────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();

    const headerH = header.getBoundingClientRect().height;
    const targetY = target.getBoundingClientRect().top + window.scrollY - headerH - 16;

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  });
});


/* ────────────────────────────────────────────────────────────
   4. SCROLL-REVEAL ANIMATIONS
   ──────────────────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || '0', 10);
        setTimeout(() => {
          entry.target.classList.add('in-view');
        }, delay);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('[data-animate]').forEach(el => {
  revealObserver.observe(el);
});


/* ────────────────────────────────────────────────────────────
   5. MOCKUP ANIMATED COUNTERS
   ──────────────────────────────────────────────────────────── */
/**
 * Animates a number from 0 to `target` over `duration` ms.
 * @param {HTMLElement} el      - The element to update
 * @param {number}      target  - Final value
 * @param {number}      duration
 */
function animateCounter(el, target, duration = 1400) {
  const start = performance.now();

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out quad
    const ease     = 1 - (1 - progress) * (1 - progress);
    el.textContent = Math.floor(ease * target).toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString();
    }
  }

  requestAnimationFrame(update);
}

// Observe the mockup; run counters once when in view
const mockup = document.querySelector('.hero-mockup');
if (mockup) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(document.getElementById('mockStat1'), 248,  1200);
          animateCounter(document.getElementById('mockStat2'), 3740, 1500);
          animateCounter(document.getElementById('mockStat3'), 62,   1000);
          counterObserver.unobserve(entry.target);

          // Also animate the progress bars
          animateProgressBars();
        }
      });
    },
    { threshold: 0.3 }
  );
  counterObserver.observe(mockup);
}


/* ────────────────────────────────────────────────────────────
   6. PROGRESS BAR ANIMATION (inside mockup)
   ──────────────────────────────────────────────────────────── */
function animateProgressBars() {
  document.querySelectorAll('.mock-bar-fill').forEach((bar, i) => {
    setTimeout(() => {
      bar.classList.add('animated');
    }, i * 200);
  });
}


/* ────────────────────────────────────────────────────────────
   7. FEATURE CARD SPOTLIGHT EFFECT
   ──────────────────────────────────────────────────────────── */
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
    const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
    card.style.setProperty('--mx', `${x}%`);
    card.style.setProperty('--my', `${y}%`);
  });
});


/* ────────────────────────────────────────────────────────────
   8 & 9. FORM VALIDATION + LOADING STATE
   ──────────────────────────────────────────────────────────── */
const form       = document.getElementById('signupForm');
const nameInput  = document.getElementById('nameInput');
const emailInput = document.getElementById('emailInput');
const nameError  = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const formSuccess = document.getElementById('formSuccess');
const submitBtn  = document.getElementById('submitBtn');

/** Shows an error state for an input */
function showInputError(input, errorEl, message) {
  input.classList.add('input-error');
  errorEl.textContent = message;
  errorEl.classList.add('visible');
}

/** Clears the error state for an input */
function clearInputError(input, errorEl) {
  input.classList.remove('input-error');
  errorEl.classList.remove('visible');
}

/** Basic email format check */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Live validation: clear errors as the user types */
nameInput.addEventListener('input', () => {
  if (nameInput.value.trim().length > 0) {
    clearInputError(nameInput, nameError);
  }
});

emailInput.addEventListener('input', () => {
  if (isValidEmail(emailInput.value)) {
    clearInputError(emailInput, emailError);
  }
});

/** Form submit handler */
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name  = nameInput.value.trim();
  const email = emailInput.value.trim();
  let hasError = false;

  // Validate name
  if (!name) {
    showInputError(nameInput, nameError, 'Please enter your full name.');
    hasError = true;
  } else if (name.length < 2) {
    showInputError(nameInput, nameError, 'Name must be at least 2 characters.');
    hasError = true;
  } else {
    clearInputError(nameInput, nameError);
  }

  // Validate email
  if (!email) {
    showInputError(emailInput, emailError, 'Please enter your email address.');
    hasError = true;
  } else if (!isValidEmail(email)) {
    showInputError(emailInput, emailError, 'Please enter a valid email address.');
    hasError = true;
  } else {
    clearInputError(emailInput, emailError);
  }

  if (hasError) return;

  // ── Loading state ──
  submitBtn.classList.add('btn--loading');
  submitBtn.disabled = true;

  // Simulate an API call (replace with real fetch in production)
  setTimeout(() => {
    submitBtn.classList.remove('btn--loading');
    submitBtn.disabled = false;

    // Hide form, show success
    form.style.display = 'none';
    formSuccess.classList.add('visible');

    // Scroll success message into view
    formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Log for demo (remove in production)
    console.info('Form submitted:', { name, email });
  }, 1800);
});


/* ────────────────────────────────────────────────────────────
   10. BACK-TO-TOP BUTTON
   ──────────────────────────────────────────────────────────── */
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 500) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
}, { passive: true });

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
