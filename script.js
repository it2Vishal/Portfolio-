/* =========================================================
   VISHAL SHARMA PORTFOLIO - script.js
   ---------------------------------------------------------
   01. Setup & helpers        07. Mobile menu
   02. Hero letters & typing  08. Copy email & contact form
   03. Scroll effects         09. Cursor, trail & sparks
   04. Reveal & count-up      10. Smiley eyes & magnetic buttons
   05. Filters                11. Active nav highlight
   06. (see 03)
   ========================================================= */

'use strict';

/* 01. Setup & helpers
   ========================================================= */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const COLORS = ['#ffd24a', '#ff8fb1', '#9fe6a8', '#3d63e0'];

$('#year').textContent = new Date().getFullYear();


/* 02. Hero: split name into letters, then typing effect
   ========================================================= */
const heroName = $('.hero-name');
if (heroName && !reduceMotion) {
  const text = heroName.textContent.trim();
  heroName.textContent = '';
  heroName.setAttribute('aria-label', text);

  [...text].forEach((char, i) => {
    const span = document.createElement('span');
    span.className = 'ch';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', i);
    span.textContent = char === ' ' ? '\u00A0' : char;
    heroName.append(span);
  });
}

const roles = ['Frontend developer', 'AI/ML learner', 'Full stack builder', 'Content creator'];
const typedEl = $('#typed');

if (typedEl) {
  if (reduceMotion) {
    typedEl.textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const typeLoop = () => {
      const word = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      typedEl.textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 110;
      if (!deleting && charIndex === word.length) {
        delay = 1600;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 300;
      }
      setTimeout(typeLoop, delay);
    };
    typeLoop();
  }
}


/* 03. Scroll effects: scroll bar, top bar hide, header state,
       polaroid parallax, active nav
   ========================================================= */
const topbar = $('#topbar');
const scrollBar = $('#scroll-bar');
const polaroids = reduceMotion ? [] : $$('.polaroid[data-speed]');
const navLinks = $$('#nav a');
const navSections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);

let lastY = window.scrollY;
let scrollQueued = false;

function updateActiveNav() {
  let current = '';
  navSections.forEach(section => {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.4) current = section.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

function updateScroll() {
  scrollQueued = false;
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;

  scrollBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  topbar.classList.toggle('scrolled', y > 20);

  const menuOpen = document.body.classList.contains('menu-open');
  const goingDown = y > lastY && y > 200;
  topbar.classList.toggle('hide', goingDown && !menuOpen);
  lastY = y;

  polaroids.forEach(el => {
    el.style.transform = `translateY(${(y * parseFloat(el.dataset.speed)).toFixed(1)}px)`;
  });

  updateActiveNav();
}

function queueScroll() {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(updateScroll);
  }
}

window.addEventListener('scroll', queueScroll, { passive: true });
window.addEventListener('resize', queueScroll);
updateScroll();


/* 04. Reveal on scroll & count-up numbers
   ========================================================= */
const revealEls = $$('.reveal');
const countEls = $$('[data-target]');

const formatNumber = (el, value) =>
  Number(value).toFixed(parseInt(el.dataset.decimals || '0', 10)) + (el.dataset.suffix || '');

function countUp(el) {
  const target = parseFloat(el.dataset.target);
  const start = performance.now();
  const duration = 1400;

  const step = now => {
    const t = Math.min((now - start) / duration, 1);
    el.textContent = formatNumber(el, target * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

if (!('IntersectionObserver' in window) || reduceMotion) {
  revealEls.forEach(el => el.classList.add('in'));
  countEls.forEach(el => { el.textContent = formatNumber(el, el.dataset.target); });
} else {
  countEls.forEach(el => { el.textContent = formatNumber(el, 0); });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      if (target.hasAttribute('data-target')) countUp(target);
      observer.unobserve(target);
    });
  }, { threshold: 0.15 });

  new Set([...revealEls, ...countEls]).forEach(el => revealObserver.observe(el));
}


/* 05. Filters (projects & skills)
   ========================================================= */
function setupFilter(container, items, emptyEl) {
  if (!container) return;

  container.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;

    $$('button', container).forEach(b => {
      const isActive = b === btn;
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-pressed', String(isActive));
    });

    const filter = btn.dataset.filter;
    let visible = 0;

    items.forEach(item => {
      const cats = (item.dataset.cat || '').split(' ');
      const show = filter === 'all' || cats.includes(filter);
      item.hidden = !show;
      if (show) visible++;
    });

    if (emptyEl) emptyEl.hidden = visible > 0;
  });
}

setupFilter($('#project-filters'), $$('.work'), $('#empty'));
setupFilter($('#skill-filters'), $$('#skill-list li'));


/* 07. Mobile menu
   ========================================================= */
const menuBtn = $('#menu-btn');
const nav = $('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
  if (open) topbar.classList.remove('hide');
}

menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });


/* 08. Copy email & contact form
   ========================================================= */
const toastEl = $('#toast');
let toastTimer;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

$('#copy-email').addEventListener('click', async () => {
  const email = $('#email').textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    showToast('Email copied to clipboard');
  } catch {
    showToast('Could not copy. Please copy it manually.');
  }
});

// Front-end only. Connect a service such as Formspree to deliver messages.
$('#contact-form').addEventListener('submit', e => {
  e.preventDefault();
  showToast('Thanks! Your message has been noted.');
  e.target.reset();
});


/* 09. Cursor, trail & click sparks (desktop with a mouse only)
   ========================================================= */
if (finePointer && !reduceMotion) {
  const root = document.documentElement;
  root.classList.add('has-cursor');

  const ring = Object.assign(document.createElement('div'), { className: 'cursor-ring' });
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  document.body.append(ring, dot);

  const HOVER_TARGETS = 'a, button, .work, .note, .tag, .polaroid, .chip, .smiley, .sticker';

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('pointermove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    root.classList.remove('cursor-off');
  }, { passive: true });

  root.addEventListener('mouseleave', () => root.classList.add('cursor-off'));
  root.addEventListener('mouseenter', () => root.classList.remove('cursor-off'));

  document.addEventListener('mouseover', e => {
    if (e.target.closest(HOVER_TARGETS)) root.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(HOVER_TARGETS)) root.classList.remove('cursor-hover');
  });

  const animateCursor = () => {
    ringX += (mouseX - ringX) * 0.2;
    ringY += (mouseY - ringY) * 0.2;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  };
  animateCursor();

  // Trail squares
  let lastTrail = 0;
  window.addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - lastTrail < 45) return;
    lastTrail = now;

    const square = document.createElement('span');
    square.className = 'trail';
    square.style.left = `${e.clientX}px`;
    square.style.top = `${e.clientY}px`;
    square.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
    document.body.append(square);
    setTimeout(() => square.remove(), 700);
  }, { passive: true });
}

// Click sparks (any device)
if (!reduceMotion) {
  window.addEventListener('pointerdown', e => {
    const count = 10;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'spark';
      const angle = (i / count) * Math.PI * 2;
      const distance = 40 + Math.random() * 30;
      spark.style.left = `${e.clientX}px`;
      spark.style.top = `${e.clientY}px`;
      spark.style.setProperty('--dx', `${(Math.cos(angle) * distance).toFixed(1)}px`);
      spark.style.setProperty('--dy', `${(Math.sin(angle) * distance).toFixed(1)}px`);
      spark.style.background = COLORS[i % COLORS.length];
      document.body.append(spark);
      setTimeout(() => spark.remove(), 650);
    }
  });
}


/* 10. Smiley eyes follow the mouse, magnetic buttons
   ========================================================= */
if (!reduceMotion && finePointer) {
  const smiley = $('.smiley');

  if (smiley) {
    window.addEventListener('pointermove', e => {
      const rect = smiley.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
      const dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
      const clampTo = (v, max) => Math.max(-max, Math.min(max, v));
      smiley.style.setProperty('--ex', `${clampTo(dx * 10, 4).toFixed(1)}px`);
      smiley.style.setProperty('--ey', `${clampTo(dy * 10, 4).toFixed(1)}px`);
    }, { passive: true });
  }

  $$('.magnet').forEach(el => {
    el.addEventListener('pointermove', e => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.3;
      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--mx', '0px');
      el.style.setProperty('--my', '0px');
    });
  });
}