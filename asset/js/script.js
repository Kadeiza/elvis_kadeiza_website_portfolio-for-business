// ── Theme ──
const root      = document.documentElement;
const toggleBtn = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const DARK = 'dark', LIGHT = 'light';

function getSavedTheme() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // The site still works when browser storage is unavailable.
  }
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  saveTheme(theme);
  if (themeIcon) themeIcon.textContent = theme === LIGHT ? '☀️' : '🌙';
}

const saved  = getSavedTheme();
const system = window.matchMedia('(prefers-color-scheme: light)').matches ? LIGHT : DARK;
applyTheme(saved || system);

window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
  if (!getSavedTheme()) applyTheme(e.matches ? LIGHT : DARK);
});

toggleBtn?.addEventListener('click', () => {
  applyTheme(root.getAttribute('data-theme') === LIGHT ? DARK : LIGHT);
});

// ── Hamburger ──
const hamburger = document.querySelector('.hamburger');
const navLinks  = document.querySelector('.nav-links');

hamburger?.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', String(navLinks.classList.contains('open')));
});

navLinks?.querySelectorAll('li:not(.nav-dropdown) a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger?.classList.remove('open');
    navLinks.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
  });
});

// ── Nav Dropdown ──
document.querySelectorAll('.nav-dropdown').forEach(dropdown => {
  const toggle = dropdown.querySelector('.nav-dropdown-toggle');

  toggle?.addEventListener('click', e => {
    if (window.innerWidth <= 768) {
      e.preventDefault();
      dropdown.classList.toggle('open');
    }
  });

  dropdown.querySelectorAll('.dropdown-menu a').forEach(link => {
    link.addEventListener('click', () => {
      dropdown.classList.remove('open');
      hamburger?.classList.remove('open');
      navLinks?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    });
  });
});

document.addEventListener('click', e => {
  if (!e.target.closest('.nav-dropdown')) {
    document.querySelectorAll('.nav-dropdown').forEach(d => d.classList.remove('open'));
  }
});

// ── Service Category Filter ──
function applyServiceFilter(category) {
  const tabs = document.querySelectorAll('#service-filters .filter-btn');
  const cards = document.querySelectorAll('#services-grid .service-card');
  if (!tabs.length || !cards.length) return;

  tabs.forEach(tab => {
    const selected = tab.dataset.svc === category;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-pressed', String(selected));
  });

  let visibleCount = 0;
  cards.forEach(card => {
    const show = category === 'all' || card.dataset.svc === category;
    card.hidden = !show;
    if (show) visibleCount++;
  });
  document.getElementById('no-services-msg')?.toggleAttribute('hidden', visibleCount > 0);
}

document.querySelectorAll('#service-filters .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => applyServiceFilter(btn.dataset.svc));
});

const serviceCategory = new URLSearchParams(location.search).get('service');
const availableServiceCategories = [...document.querySelectorAll('#service-filters .filter-btn')]
  .map(btn => btn.dataset.svc);
if (serviceCategory && availableServiceCategories.includes(serviceCategory)) {
  applyServiceFilter(serviceCategory);
}

// ── Project Filter ──
function applyFilter(filter) {
  document.querySelectorAll('#projects .filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });

  let visibleCount = 0;
  document.querySelectorAll('.project-card').forEach(card => {
    const show = filter === 'all' || card.dataset.status === filter;
    card.hidden = !show;
    if (show) visibleCount++;
  });

  const emptyMsg = document.getElementById('no-pending-msg');
  if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
}

document.querySelectorAll('#projects .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
});

// ── On-load: read ?filter= from URL ──
const urlFilter = new URLSearchParams(location.search).get('filter');
if (urlFilter && ['all', 'delivered', 'pending'].includes(urlFilter)) {
  window.addEventListener('DOMContentLoaded', () => {
    applyFilter(urlFilter);
    document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// ── Homepage dropdown anchor filter ──
document.querySelectorAll('.dropdown-menu a[data-filter]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    applyFilter(link.dataset.filter);
    document.querySelector('#projects')?.scrollIntoView({ behavior: 'smooth' });
  });
});

// ── Active nav highlight ──
const isHomePage = !!document.querySelector('a[href="#hero"]');

if (isHomePage) {
  const sections = document.querySelectorAll('section[id]');
  const links    = navLinks?.querySelectorAll('a');

  sections.forEach(section => {
    new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links?.forEach(l => l.classList.remove('active'));
          navLinks?.querySelector(`a[href="#${entry.target.id}"]`)?.classList.add('active');
        }
      });
    }, { threshold: 0.35 }).observe(section);
  });
} else {
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  navLinks?.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href')?.split('?')[0];
    if (href === currentPage) link.classList.add('active');
  });
}

// ── Background Slideshows (Hero + Service Cards + Project Thumbs) ──
function initSlider(slides, interval, fadeMs) {
  if (!slides.length) return;
  slides[0].classList.add('active');
  if (slides.length === 1) return;
  let current = 0;
  setInterval(() => {
    const prev = current;
    current = (current + 1) % slides.length;
    slides[current].classList.add('active');
    setTimeout(() => slides[prev].classList.remove('active'), Math.round(fadeMs * 0.4));
  }, interval);
}

initSlider(document.querySelectorAll('.hero-slide'), 5000, 1800);

document.querySelectorAll('.service-card').forEach(card => {
  initSlider(card.querySelectorAll('.svc-slide'), 4000, 1400);
});

document.querySelectorAll('.project-thumb').forEach(thumb => {
  initSlider(thumb.querySelectorAll('.proj-slide'), 4000, 1400);
});

// ── Contact Form Email Button ──
const emailBtn = document.getElementById('email-btn');
const form     = document.getElementById('contact-form');

if (emailBtn && form) {
  const fields = {
    name:    form.querySelector('[name="name"]'),
    email:   form.querySelector('[name="email"]'),
    subject: form.querySelector('[name="subject"]'),
    message: form.querySelector('[name="message"]'),
  };

  emailBtn.setAttribute('aria-disabled', 'true');
  emailBtn.style.pointerEvents = 'none';
  emailBtn.style.opacity = '0.45';

  const isValidEmail = val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  function getError(name, val) {
    if (!val) return 'This field is required.';
    if (name === 'email' && !isValidEmail(val)) return 'Enter a valid email address.';
    return '';
  }

  function showError(input, msg) {
    let hint = input.parentElement.querySelector('.field-error');
    if (!hint) {
      hint = document.createElement('span');
      hint.className = 'field-error';
      input.parentElement.appendChild(hint);
    }
    hint.textContent = msg;
    hint.hidden = !msg;
    input.classList.toggle('input-error', !!msg);
  }

  function validate() {
    let allValid = true;
    for (const [name, input] of Object.entries(fields)) {
      if (!input) continue;
      if (getError(name, input.value.trim())) allValid = false;
    }

    if (allValid) {
      const name    = fields.name?.value.trim()    || '';
      const email   = fields.email?.value.trim()   || '';
      const subject = fields.subject?.value.trim() || '';
      const message = fields.message?.value.trim() || '';
      const body    = `Name: ${name}\nEmail: ${email}\n\n${message}`;
      emailBtn.href = `mailto:elviskadeiza427@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      emailBtn.removeAttribute('aria-disabled');
      emailBtn.style.pointerEvents = '';
      emailBtn.style.opacity = '';
    } else {
      emailBtn.setAttribute('aria-disabled', 'true');
      emailBtn.style.pointerEvents = 'none';
      emailBtn.style.opacity = '0.45';
    }
  }

  for (const [name, input] of Object.entries(fields)) {
    if (!input) continue;
    input.addEventListener('blur',  () => showError(input, getError(name, input.value.trim())));
    input.addEventListener('input', () => {
      if (input.classList.contains('input-error')) showError(input, getError(name, input.value.trim()));
      validate();
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const [name, input] of Object.entries(fields)) {
      if (input) showError(input, getError(name, input.value.trim()));
    }
    validate();
  });
}

// ── Modals ──
function openModal(id) {
  document.getElementById(`modal-${id}`)?.classList.add('open');
}

document.querySelectorAll('[data-modal]').forEach(trigger => {
  trigger.addEventListener('click',   () => openModal(trigger.dataset.modal));
  trigger.addEventListener('keydown', e => { if (e.key === 'Enter') openModal(trigger.dataset.modal); });
});

document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => btn.closest('.modal-overlay').classList.remove('open'));
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  }
});

// ── Scroll Progress Bar + Scroll-to-Top ──
const progressBar  = document.getElementById('scrollProgress');
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  const scrolled = window.scrollY;
  const total    = document.documentElement.scrollHeight - window.innerHeight;
  if (progressBar)  progressBar.style.width = (total > 0 ? (scrolled / total) * 100 : 0) + '%';
  if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', scrolled > 400);
});

scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
