/* =========================================================
   VISHAL SHARMA PORTFOLIO - script.js
   ---------------------------------------------------------
   01. Setup & helpers       06. Mobile menu
   02. Typing effect         07. Copy email & contact form
   03. Scroll & active nav   08. Cursor (desktop)
   04. Reveal & count-up     
   05. Filters
   ========================================================= */

'use strict';

/* 01. Setup & helpers
   ========================================================= */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

$('#year').textContent = new Date().getFullYear();


/* 02. Typing effect in the hero
   ========================================================= */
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


/* 03. Scroll: top bar state, polaroid parallax, active nav link
   ========================================================= */
const topbar = $('#topbar');
const navLinks = $$('#nav a');
const navSections = navLinks
  .map(link => $(link.getAttribute('href')))
  .filter(Boolean);
const parallaxEls = reduceMotion ? [] : $$('.polaroid[data-speed]');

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

  topbar.classList.toggle('scrolled', y > 20);

  parallaxEls.forEach(el => {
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
  const duration = 1400;
  const start = performance.now();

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


/* 06. Mobile menu
   ========================================================= */
const menuBtn = $('#menu-btn');
const nav = $('#nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Close' : 'Menu';
}

menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });


/* 07. Copy email & contact form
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


/* 08. Custom cursor (desktop with a mouse only)
   ========================================================= */
if (finePointer && !reduceMotion) {
  const root = document.documentElement;
  root.classList.add('has-cursor');

  const ring = Object.assign(document.createElement('div'), { className: 'cursor-ring' });
  const dot = Object.assign(document.createElement('div'), { className: 'cursor-dot' });
  document.body.append(ring, dot);

  const HOVER_TARGETS = 'a, button, .work, .note, .tag, .polaroid, .chip';

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', e => {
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
}