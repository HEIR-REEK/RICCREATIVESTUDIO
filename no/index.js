// ============================================================
//  RIC Creative Studio — page interactions
//  index.js  (no inline handlers: the CSP blocks inline scripts)
// ============================================================
(function () {
  'use strict';

  const EMAILJS_PUBLIC_KEY = 'Juc_jABykXhGr_WPK';
  const CONTACT_EMAIL      = 'ericmuturi23@gmail.com';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer  = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Pointer-driven effects (tilt, magnetic, cursor, parallax) only with a mouse
  // and only when the visitor hasn't asked for reduced motion.
  const fancy = finePointer && !reduceMotion;

  // ── Contact form ──────────────────────────────────────────
  // Clean form input before sending. EmailJS templates already HTML-escape
  // {{variables}}, so escaping here too turned "I'm" into "I&#39;m" in the
  // inbox. Instead: drop angle brackets and control characters, trim, and cap length.
  function cleanInput(value, maxLen) {
    return String(value || '')
      .replace(/[<>]/g, '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim()
      .slice(0, maxLen);
  }

  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const btn     = document.getElementById('submitBtn');
    const success = document.getElementById('formSuccess');
    const error   = document.getElementById('formError');
    const status  = document.getElementById('formStatus');

    function announce(msg) {
      if (status) status.textContent = msg;
    }

    function resetButton() {
      btn.textContent       = 'Send Message ✦';
      btn.style.background  = '';
      btn.style.color       = '';
      btn.style.opacity     = '1';
      btn.disabled          = false;
    }

    function showError(msg) {
      error.style.display = 'block';
      error.textContent   = msg;
      announce(msg);
      resetButton();
    }

    if (window.emailjs) emailjs.init(EMAILJS_PUBLIC_KEY);

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      success.style.display = 'none';
      error.style.display   = 'none';
      announce('');

      // Spam trap: real visitors never see this field. If it's filled in,
      // pretend it worked and send nothing.
      const trap = form.elements.namedItem('website');
      if (trap && trap.value) {
        success.style.display = 'block';
        form.reset();
        return;
      }

      btn.textContent   = 'Sending...';
      btn.style.opacity = '0.7';
      btn.disabled      = true;

      if (!window.emailjs) {
        showError('❌ Email service failed to load. Please contact ' + CONTACT_EMAIL + ' directly.');
        return;
      }

      const data = new FormData(form);
      emailjs.send('service_96b22re', 'template_9bu6bva', {
        from_name:    cleanInput(data.get('name'), 100),
        from_email:   cleanInput(data.get('email'), 254),
        phone_number: cleanInput(data.get('phone'), 30),
        subject:      cleanInput(data.get('subject'), 150),
        message:      cleanInput(data.get('message'), 5000),
        to_email:     CONTACT_EMAIL
      }).then(() => {
        btn.textContent      = 'Sent ✓';
        btn.style.opacity    = '1';
        btn.style.background = '#4caf50';
        btn.style.color      = '#fff';

        success.style.display = 'block';
        announce("Message sent! I'll get back to you within 24 hours.");
        form.reset();

        setTimeout(() => {
          resetButton();
          success.style.display = 'none';
        }, 4000);
      }).catch((err) => {
        console.error('EmailJS error:', err);
        showError('❌ Failed to send. Please try again or email ' + CONTACT_EMAIL + ' directly.');
      });
    });
  }

  // ── Mobile menu ───────────────────────────────────────────
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const menu      = document.getElementById('mobileMenu');
    if (!hamburger || !menu) return;

    const spans = hamburger.querySelectorAll('span');

    function setOpen(open) {
      menu.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', String(open));
      hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      spans[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : '';
      spans[1].style.opacity   = open ? '0' : '';
      spans[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
      document.body.style.overflow = open ? 'hidden' : '';
    }

    const isOpen = () => menu.classList.contains('open');

    hamburger.addEventListener('click', () => setOpen(!isOpen()));
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        hamburger.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && isOpen()) setOpen(false); // matches the CSS hamburger breakpoint
    });
  }

  // ── Hero typing (types the name once, then cycles roles) ──
  function initTyping() {
    const line1 = document.getElementById('typing-text');
    const line2 = document.getElementById('typing-sub');
    if (!line1 || !line2) return;

    const text1 = "Hi, I'm Eric";
    const roles = [
      'Creative Designer & Developer.',
      'UI / UX Designer.',
      'Web Developer.',
      'Flutter App Builder.',
      'Brand Identity Maker.'
    ];

    if (reduceMotion) {
      line1.textContent = text1;
      line2.textContent = roles[0];
      return;
    }

    // Reserve the height of the tallest role so the page doesn't jump
    // up and down as shorter / longer roles are typed.
    function reserveHeight() {
      const current = line2.textContent;
      line2.style.minHeight = '';
      let max = 0;
      roles.forEach((r) => {
        line2.textContent = r;
        max = Math.max(max, line2.offsetHeight);
      });
      line2.textContent = current;
      line2.style.minHeight = max + 'px';
    }
    reserveHeight();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserveHeight);
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(reserveHeight, 200);
    });

    line1.textContent = '';
    line2.textContent = '';

    const TYPE = 55, ERASE = 28, HOLD = 2200;
    let i = 0;

    function typeFirst() {
      if (i < text1.length) {
        line1.textContent += text1.charAt(i++);
        setTimeout(typeFirst, TYPE);
      } else {
        setTimeout(() => cycle(0), 300);
      }
    }

    function cycle(r) {
      const word = roles[r];
      let n = 0;

      (function type() {
        if (n <= word.length) {
          line2.textContent = word.slice(0, n++);
          setTimeout(type, TYPE);
        } else {
          setTimeout(erase, HOLD);
        }
      })();

      function erase() {
        const len = line2.textContent.length;
        if (len > 0) {
          line2.textContent = word.slice(0, len - 1);
          setTimeout(erase, ERASE);
        } else {
          setTimeout(() => cycle((r + 1) % roles.length), 350);
        }
      }
    }

    setTimeout(typeFirst, 400);
  }

  // ── Scroll: navbar state, progress bar, back-to-top ──────
  function initScroll() {
    const navbar = document.getElementById('navbar');
    const toTop  = document.getElementById('toTop');

    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    let ticking = false;
    function update() {
      const y   = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (navbar) navbar.classList.toggle('scrolled', y > 60);
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      if (toTop) toTop.classList.toggle('show', y > window.innerHeight * 0.8);
      ticking = false;
    }

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  // ── Active nav link on scroll ─────────────────────────────
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-a');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => io.observe(s));
  }

  // ── Scroll-reveal (+ hands cards over to the tilt effect) ─
  function initReveal() {
    const cardSel = '.service-card, .work-card';

    document.querySelectorAll('.services-grid, .work-grid').forEach((grid) => {
      grid.querySelectorAll(cardSel).forEach((card, i) => {
        card.style.transitionDelay = (i * 80) + 'ms';
      });
    });

    const els = document.querySelectorAll(cardSel + ', .about-grid, .contact-grid, .skill-pill');
    els.forEach((el) => el.classList.add('reveal'));

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);
        setTimeout(() => el.classList.add('visible'), 80);

        if (el.matches(cardSel)) {
          // Once the reveal animation is done, drop its transform/delay so
          // hover + tilt respond instantly.
          const delay = parseFloat(el.style.transitionDelay) || 0;
          setTimeout(() => {
            el.classList.remove('reveal', 'visible');
            el.style.transitionDelay = '';
            if (fancy) el.classList.add('tilt-ready');
          }, 80 + delay + 700);
        }
      });
    }, { threshold: 0.1 });

    els.forEach((el) => io.observe(el));
  }

  // ── Cards: cursor spotlight + 3D tilt ─────────────────────
  function initCards() {
    if (!finePointer) return;

    document.querySelectorAll('.service-card, .work-card').forEach((card) => {
      let rect = null;
      const maxDeg = card.classList.contains('wide') ? 3 : 7;

      card.addEventListener('pointerenter', () => { rect = card.getBoundingClientRect(); });

      card.addEventListener('pointermove', (e) => {
        if (!rect) rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');

        if (!card.classList.contains('tilt-ready')) return;
        const px = x / rect.width - 0.5;
        const py = y / rect.height - 0.5;
        card.style.setProperty('--rx', (-py * maxDeg * 2).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ( px * maxDeg * 2).toFixed(2) + 'deg');
      });

      card.addEventListener('pointerleave', () => {
        rect = null;
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // ── Magnetic buttons ──────────────────────────────────────
  function initMagnetic() {
    if (!fancy) return;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));

    document.querySelectorAll('.cta-primary, .cta-secondary, .social-btn, .to-top').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.translate = clamp(dx * 0.3, 12) + 'px ' + clamp(dy * 0.4, 8) + 'px';
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  // ── Stat counters ─────────────────────────────────────────
  function initCounters() {
    if (reduceMotion) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        io.unobserve(el);

        const m = el.textContent.trim().match(/^(\d+)(.*)$/);
        if (!m) return;
        const target = parseInt(m[1], 10);
        const suffix = m[2];
        const dur    = 1600;
        const t0     = performance.now();

        (function step(t) {
          const p = Math.min(1, (t - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });

    document.querySelectorAll('.stat-n').forEach((el) => io.observe(el));
  }

  // ── Cursor ring + hero parallax (one rAF loop) ────────────
  function initPointerFx() {
    if (!fancy) return;

    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    const blobs   = document.querySelectorAll('.blob');
    const heroImg = document.querySelector('.hero-img');
    const hero    = document.querySelector('.hero');

    let heroVisible = true;
    if (hero) {
      new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
      }).observe(hero);
    }

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;          // ring position (eased)
    let tx = 0, ty = 0;            // hero target (-0.5 … 0.5)
    let hx = 0, hy = 0;            // hero eased
    let running = false;

    function frame() {
      rx += (mx - rx) * 0.22;
      ry += (my - ry) * 0.22;
      ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';

      hx += (tx - hx) * 0.08;
      hy += (ty - hy) * 0.08;
      if (heroVisible) {
        if (blobs[0]) blobs[0].style.translate = (hx * -70) + 'px ' + (hy * -70) + 'px';
        if (blobs[1]) blobs[1].style.translate = (hx * 90) + 'px ' + (hy * 90) + 'px';
        if (heroImg) {
          heroImg.style.transform =
            'perspective(900px) rotateX(' + (-hy * 12).toFixed(2) + 'deg) rotateY(' + (hx * 12).toFixed(2) + 'deg)';
        }
      }

      const settled =
        Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1 &&
        Math.abs(tx - hx) < 0.001 && Math.abs(ty - hy) < 0.001;

      if (settled) { running = false; return; }
      requestAnimationFrame(frame);
    }

    function start() {
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      tx = mx / window.innerWidth - 0.5;
      ty = my / window.innerHeight - 0.5;
      ring.classList.add('visible');
      start();
    }, { passive: true });

    document.addEventListener('pointerover', (e) => {
      ring.classList.toggle('hovering', !!e.target.closest('a, button, label, .skill-pill'));
    });
    document.addEventListener('pointerdown', () => ring.classList.add('pressed'));
    document.addEventListener('pointerup',   () => ring.classList.remove('pressed'));
    document.documentElement.addEventListener('mouseleave', () => ring.classList.remove('visible'));
  }

  // ── Boot ──────────────────────────────────────────────────
  function boot() {
    initContactForm();
    initMobileMenu();
    initTyping();
    initScroll();
    initActiveNav();
    initReveal();
    initCards();
    initMagnetic();
    initCounters();
    initPointerFx();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
