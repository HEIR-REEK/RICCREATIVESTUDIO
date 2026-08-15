// ── Contact form submit ───────────────────────────────────
function handleSubmit(e) {
  e.preventDefault();

  const btn     = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');
  const error   = document.getElementById('formError');

  // Reset messages
  success.style.display = 'none';
  error.style.display   = 'none';

  // Show sending state
  btn.textContent   = 'Sending...';
  btn.style.opacity = '0.7';
  btn.disabled      = true;

  // Input sanitizer
  function sanitizeInput(value) {
    return String(value || '').replace(/[<>&"'`]/g, (c) => {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' };
      return map[c] || c;
    });
  }

  const formData = new FormData(e.target);
  const name     = sanitizeInput(formData.get('name'));
  const email    = sanitizeInput(formData.get('email'));
  const phone    = sanitizeInput(formData.get('phone'));
  const subject  = sanitizeInput(formData.get('subject'));
  const message  = sanitizeInput(formData.get('message'));

  if (!window.emailjs) {
    error.style.display = 'block';
    error.textContent   = '❌ Email service failed to load. Please contact ericmuturi23@gmail.com directly.';
    btn.textContent     = 'Send Message ✦';
    btn.style.opacity   = '1';
    btn.disabled        = false;
    return;
  }

  emailjs.send("service_96b22re", "template_9bu6bva", {
    from_name:    name,
    from_email:   email,
    phone_number: phone,
    subject:      subject,
    message:      message,
    to_email:     "ericmuturi23@gmail.com"
  }).then(() => {
    btn.textContent      = 'Sent ✓';
    btn.style.opacity    = '1';
    btn.style.background = '#4caf50';
    btn.style.color      = '#fff';
    btn.disabled         = true;

    success.style.display = 'block';
    e.target.reset();

    setTimeout(() => {
      btn.textContent       = 'Send Message ✦';
      btn.style.background  = '';
      btn.style.color       = '';
      btn.style.opacity     = '1';
      btn.disabled          = false;
      success.style.display = 'none';
    }, 4000);

  }).catch((err) => {
    console.error('EmailJS error:', err);
    error.style.display = 'block';
    error.textContent   = '❌ Failed to send. Please try again or email ericmuturi23@gmail.com directly.';
    btn.textContent     = 'Send Message ✦';
    btn.style.opacity   = '1';
    btn.disabled        = false;
  });
}

// ── General page interactions ─────────────────────────────
window.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', handleSubmit);
  }

  // Safe EmailJS init
  if (window.emailjs) {
    emailjs.init("Juc_jABykXhGr_WPK");
  } else {
    window.addEventListener('load', function () {
      if (window.emailjs) emailjs.init("Juc_jABykXhGr_WPK");
    });
  }

  // ... rest of your page interactions unchanged ...
});


// ── General page interactions ─────────────────────────────
window.addEventListener('DOMContentLoaded', function () {

  // Safe EmailJS init
  if (window.emailjs) {
    emailjs.init("Juc_jABykXhGr_WPK");
  } else {
    window.addEventListener('load', function () {
      if (window.emailjs) emailjs.init("Juc_jABykXhGr_WPK");
    });
  }

  // Navbar scroll effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  // Typing animation
  const typingEl = document.getElementById('typing-text');
  const subEl    = document.getElementById('typing-sub');
  const text1    = "Hi, I'm Eric";
  const text2    = "Creative Designer & Developer.";
  typingEl.textContent = '';
  subEl.textContent    = '';

  let i = 0, j = 0;
  const speed = 55;

  function typeFirst() {
    if (i < text1.length) {
      typingEl.textContent += text1.charAt(i++);
      setTimeout(typeFirst, speed);
    } else {
      setTimeout(typeSecond, 300);
    }
  }

  function typeSecond() {
    if (j < text2.length) {
      subEl.textContent += text2.charAt(j++);
      setTimeout(typeSecond, speed);
    }
  }

  setTimeout(typeFirst, 400);

  // Hamburger menu
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      const spans  = hamburger.querySelectorAll('span');
      spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
      spans[1].style.opacity   = isOpen ? '0' : '';
      spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
    });
  }

  function closeMobile() {
    if (!mobileMenu || !hamburger) return;
    mobileMenu.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => {
      s.style.transform = '';
      s.style.opacity   = '';
    });
  }
  window.closeMobile = closeMobile;

  // Active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-a');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => sectionObserver.observe(s));

  // Scroll-reveal
  const revealEls = document.querySelectorAll('.service-card, .work-card, .about-grid, .contact-grid, .skill-pill');
  revealEls.forEach(el => el.classList.add('reveal'));
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), 80);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealEls.forEach(el => revealObserver.observe(el));

  // Staggered card animation
  document.querySelectorAll('.services-grid, .work-grid').forEach(grid => {
    grid.querySelectorAll('.service-card, .work-card').forEach((child, i) => {
      child.style.transitionDelay = `${i * 80}ms`;
    });
  });

});
