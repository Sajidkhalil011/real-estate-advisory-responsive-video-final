import './styles.css';
import backgroundVideoUrl from './assets/videos/background-city.mp4';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


function backgroundVideo() {
  const video = qs('.site-bg-video');
  if (!video) return;

  // Webpack-safe video loading for dev server and production builds.
  video.src = backgroundVideoUrl;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.autoplay = true;
  video.playsInline = true;
  video.controls = false;
  video.disablePictureInPicture = true;
  video.setAttribute('muted', '');
  video.setAttribute('loop', '');
  video.setAttribute('autoplay', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');
  video.removeAttribute('controls');

  const markReady = () => document.documentElement.classList.add('video-ready');
  video.addEventListener('loadeddata', markReady, { once: true });

  const playVideo = () => {
    const promise = video.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(() => {
        document.addEventListener('click', () => video.play().catch(() => {}), { once: true });
        document.addEventListener('touchstart', () => video.play().catch(() => {}), { once: true, passive: true });
      });
    }
  };

  if (video.readyState >= 2) {
    markReady();
    playVideo();
  } else {
    video.addEventListener('canplay', playVideo, { once: true });
  }

  if (!prefersReducedMotion) {
    gsap.to(video, {
      scale: 1.08,
      duration: 22,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut'
    });
  }
}

function splitTitle() {
  const title = qs('.split-title');
  if (!title || title.dataset.split === 'true') return;

  const words = title.textContent.trim().split(/\s+/);
  title.innerHTML = words
    .map((word) => `<span class="split-word"><span>${word}</span></span>`)
    .join(' ');
  title.dataset.split = 'true';
}

function preloader() {
  const loader = qs('.preloader');
  const bar = qs('.preloader__bar span');
  const count = qs('.preloader__count');

  if (!loader || prefersReducedMotion) {
    loader?.remove();
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const progress = { value: 0 };
    gsap.to(progress, {
      value: 100,
      duration: 1.15,
      ease: 'power3.inOut',
      onUpdate: () => {
        const rounded = Math.round(progress.value);
        if (bar) bar.style.width = `${rounded}%`;
        if (count) count.textContent = `${rounded}%`;
      },
      onComplete: () => {
        gsap.timeline({ onComplete: () => { loader.remove(); resolve(); } })
          .to('.preloader__inner', { y: -24, opacity: 0, duration: .55, ease: 'power3.inOut' })
          .to(loader, { yPercent: -100, duration: .85, ease: 'expo.inOut' }, '-=.15');
      }
    });
  });
}

function headerBehaviour() {
  const header = qs('.site-header');
  const toggle = qs('.nav-toggle');
  const nav = qs('.site-nav');
  const links = qsa('.site-nav a');

  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  toggle?.addEventListener('click', () => {
    const isOpen = toggle.classList.toggle('is-open');
    nav?.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener('click', () => {
      toggle?.classList.remove('is-open');
      nav?.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  const sections = qsa('main section[id]');
  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => {
        if (!self.isActive) return;
        const id = section.getAttribute('id');
        links.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`));
      }
    });
  });
}

function customCursor() {
  const dot = qs('.cursor-dot');
  const ring = qs('.cursor-ring');
  if (!dot || !ring || window.innerWidth < 1025 || prefersReducedMotion) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  gsap.set([dot, ring], { xPercent: -50, yPercent: -50 });
  gsap.set(dot, { x: mouseX, y: mouseY });
  gsap.set(ring, { x: mouseX, y: mouseY });

  window.addEventListener('mousemove', (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    gsap.to(dot, { x: mouseX, y: mouseY, duration: .08, ease: 'none' });
    gsap.to(ring, { x: mouseX, y: mouseY, duration: .34, ease: 'power3.out' });
  }, { passive: true });

  qsa('a, button, .focus-item, .tilt-card, .image-card, .ribbon-card').forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-active'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
  });
}

function heroIntro() {
  if (prefersReducedMotion) return null;

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, paused: true });

  tl.from('.site-header', { y: -26, opacity: 0, duration: .9 })
    .from('.hero__kicker', { y: 18, opacity: 0, duration: .65 }, '-=.45')
    .from('.split-word span', {
      yPercent: 118,
      rotate: 4,
      duration: 1.15,
      stagger: .026
    }, '-=.25')
    .from('.hero__title--ghost', { y: 90, opacity: 0, duration: 1.2, stagger: .16 }, '-=1.05')
    .from('.hero__text p', { y: 18, opacity: 0, duration: .72, stagger: .08 }, '-=.72')
    .from('.hero__actions > *', { y: 18, opacity: 0, duration: .72, stagger: .08 }, '-=.58')
    .from('.hero__visual .image-card', {
      clipPath: 'inset(100% 0 0 0 round 24px)',
      y: 70,
      opacity: 0,
      duration: 1.08,
      stagger: .13
    }, '-=1.05')
    .from('.scroll-cue i', { scaleY: 0, duration: .75 }, '-=.55');

  return tl;
}

function scrollReveals() {
  if (prefersReducedMotion) {
    qsa('.reveal-image').forEach((el) => { el.style.clipPath = 'none'; });
    return;
  }

  qsa('.reveal-up').forEach((el) => {
    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 86%',
        once: true
      },
      y: 46,
      opacity: 0,
      duration: .88,
      ease: 'power3.out'
    });
  });

  qsa('.reveal-image').forEach((el) => {
    if (el.closest('.hero__visual')) return;
    gsap.fromTo(el,
      { clipPath: 'inset(16% 0 16% 0 round 28px)', y: 34, opacity: .001 },
      {
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        },
        clipPath: 'inset(0% 0 0% 0 round 28px)',
        y: 0,
        opacity: 1,
        duration: 1,
        ease: 'expo.out'
      }
    );
  });

  qsa('.line-map path').forEach((path) => {
    const length = path.getTotalLength();
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
    gsap.to(path, {
      scrollTrigger: {
        trigger: path.closest('section') || document.body,
        start: 'top 75%',
        end: 'bottom top',
        scrub: 1
      },
      strokeDashoffset: 0,
      ease: 'none'
    });
  });
}

function parallaxImages() {
  if (prefersReducedMotion) return;

  qsa('[data-speed]').forEach((el) => {
    const speed = Number(el.dataset.speed || 0.12);
    gsap.to(el, {
      yPercent: speed * -100,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  gsap.to('.hero__backdrop img', {
    scale: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  qsa('.panel--dark img').forEach((img) => {
    if (img.closest('.hero__backdrop')) return;
    gsap.to(img, {
      yPercent: -7,
      ease: 'none',
      scrollTrigger: {
        trigger: img.closest('section') || img,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });
}

function focusPreview() {
  const preview = qs('.hover-preview');
  const previewImg = qs('.hover-preview img');
  const items = qsa('.focus-item');
  if (!preview || !previewImg || window.innerWidth < 1025 || prefersReducedMotion) return;

  const movePreview = (event) => {
    gsap.to(preview, {
      x: event.clientX + 18,
      y: event.clientY + 18,
      duration: .32,
      ease: 'power3.out'
    });
  };

  items.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      const src = item.dataset.preview;
      if (src) previewImg.src = src;
      gsap.to(preview, { opacity: 1, scale: 1, duration: .28, ease: 'power3.out' });
    });

    item.addEventListener('mousemove', movePreview);

    item.addEventListener('mouseleave', () => {
      gsap.to(preview, { opacity: 0, scale: .94, duration: .28, ease: 'power3.out' });
    });
  });
}

function magneticButtons() {
  if (window.innerWidth < 1025 || prefersReducedMotion) return;

  qsa('.magnetic').forEach((button) => {
    button.addEventListener('mousemove', (event) => {
      const bounds = button.getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      gsap.to(button, { x: x * .18, y: y * .28, duration: .35, ease: 'power3.out' });
    });

    button.addEventListener('mouseleave', () => {
      gsap.to(button, { x: 0, y: 0, duration: .55, ease: 'elastic.out(1, .45)' });
    });
  });
}

function cardTilt() {
  if (window.innerWidth < 1025 || prefersReducedMotion) return;

  qsa('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = gsap.utils.mapRange(0, rect.width, -5, 5, x);
      const rotateX = gsap.utils.mapRange(0, rect.height, 5, -5, y);
      gsap.to(card, { rotateX, rotateY, z: 18, duration: .35, ease: 'power3.out' });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, z: 0, duration: .65, ease: 'elastic.out(1, .45)' });
    });
  });
}

function formBehaviour() {
  const form = qs('.review-form');
  if (!form) return;

  // Replace YOUR_FORMSPREE_ID with the ID from formspree.io (e.g. "xabcdefg")
  const FORMSPREE_ID = 'xykoppgp';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = qs('button[type="submit"]', form);
    const original = button.textContent;

    button.textContent = 'Sending…';
    button.disabled = true;

    try {
      const response = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        button.textContent = 'Details Received';
        gsap.fromTo(button, { scale: .98 }, { scale: 1, duration: .35, ease: 'back.out(2)' });
        form.reset();
        window.setTimeout(() => {
          button.textContent = original;
          button.disabled = false;
        }, 3000);
      } else {
        button.textContent = 'Something went wrong — try again';
        window.setTimeout(() => {
          button.textContent = original;
          button.disabled = false;
        }, 3000);
      }
    } catch {
      button.textContent = 'Network error — try again';
      window.setTimeout(() => {
        button.textContent = original;
        button.disabled = false;
      }, 3000);
    }
  });
}

function ambientBackground() {
  if (prefersReducedMotion) return;

  gsap.to('.ambient-bg__orb--red', {
    xPercent: -16,
    yPercent: 24,
    scale: 1.12,
    duration: 12,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  });

  gsap.to('.ambient-bg__orb--gold', {
    xPercent: 22,
    yPercent: -18,
    scale: .92,
    duration: 15,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  });

  gsap.to('.ambient-bg__lines', {
    xPercent: -3,
    yPercent: 2,
    duration: 18,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  });
}

function refreshOnLoad() {
  const images = qsa('img');
  let loaded = 0;
  const refresh = () => {
    loaded += 1;
    if (loaded >= images.length) ScrollTrigger.refresh();
  };

  images.forEach((img) => {
    if (img.complete) refresh();
    else {
      img.addEventListener('load', refresh, { once: true });
      img.addEventListener('error', refresh, { once: true });
    }
  });
}

async function init() {
  backgroundVideo();
  splitTitle();
  headerBehaviour();
  customCursor();
  formBehaviour();
  refreshOnLoad();
  const heroTl = heroIntro();
  await preloader();
  heroTl?.play();
  scrollReveals();
  parallaxImages();
  focusPreview();
  magneticButtons();
  cardTilt();
  ambientBackground();
  ScrollTrigger.refresh();
}

window.addEventListener('DOMContentLoaded', init);
