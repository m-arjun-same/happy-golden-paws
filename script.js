// Preloader counter
const pct = document.getElementById('pct'), pre = document.getElementById('preloader');
let n = 0;
const tick = setInterval(() => {
  n = Math.min(100, n + Math.ceil(Math.random() * 14));
  pct.textContent = n + '%';
  if (n >= 100) { clearInterval(tick); setTimeout(() => pre.classList.add('done'), 250); }
}, 110);

// Services sheet
const sheet = document.getElementById('sheet'), scrim = document.getElementById('scrim'),
      btn = document.getElementById('servicesBtn'), caret = document.getElementById('caret');
let open = false;
function setSheet(v) {
  open = v;
  sheet.classList.toggle('is-open', v); scrim.classList.toggle('is-open', v);
  caret.classList.toggle('is-open', v);
  sheet.setAttribute('aria-hidden', String(!v));
  document.body.style.overflow = v ? 'hidden' : '';
}
btn.addEventListener('click', () => setSheet(!open));
scrim.addEventListener('click', () => setSheet(false));
sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setSheet(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setSheet(false); });

// Nav hide on scroll down / show on scroll up + Follow pill
const nav = document.getElementById('nav'), follow = document.getElementById('follow');
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  nav.classList.toggle('is-hidden', y > 140 && y > lastY);
  follow.classList.toggle('is-on', y > innerHeight * 0.7);
  lastY = y;
}, { passive: true });

// Videos: hero autoplays; both have play/pause buttons
function wireVideo(vidId, btnId) {
  const v = document.getElementById(vidId), b = document.getElementById(btnId);
  if (!v || !b) return;
  const sync = () => { b.textContent = v.paused ? '▶' : '❚❚'; b.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); };
  b.addEventListener('click', () => { v.paused ? v.play() : v.pause(); });
  v.addEventListener('click', () => { v.paused ? v.play() : v.pause(); });
  v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
}
wireVideo('heroVideo', 'heroVidBtn');
wireVideo('reelVideo', 'reelVidBtn');
// Pause videos off-screen so decoding never fights the scroll
const vio = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) { if (v.dataset.wantPlay) v.play().catch(() => {}); }
  else v.pause();
}), { threshold: .05 });
document.querySelectorAll('video').forEach(v => { v.dataset.wantPlay = '1'; vio.observe(v); });

// Stills gallery: tap a thumbnail to switch the big photo (auto-advances too)
const sBig = document.getElementById('stillsBig'), sThumbs = [...document.querySelectorAll('.stills__thumb')];
let sIdx = 0, sTimer;
function setStill(i) {
  sIdx = (i + sThumbs.length) % sThumbs.length;
  const src = sThumbs[sIdx].getAttribute('src');
  if (sBig.getAttribute('src') !== src) {
    sBig.classList.add('is-fading');
    setTimeout(() => { sBig.src = src; sBig.onload = () => sBig.classList.remove('is-fading'); setTimeout(() => sBig.classList.remove('is-fading'), 350); }, 180);
  }
  sThumbs.forEach((t, k) => t.classList.toggle('is-active', k === sIdx));
  clearInterval(sTimer); sTimer = setInterval(() => setStill(sIdx + 1), 4500);
}
sThumbs.forEach((t, k) => t.addEventListener('click', () => setStill(k)));
if (sThumbs.length) setStill(0);

// Quote carousel
const quotes = [...document.querySelectorAll('.quotes__quote')], bar = document.getElementById('qBar');
let qi = 0, timer;
function show(i) {
  qi = (i + quotes.length) % quotes.length;
  quotes.forEach((q, k) => q.classList.toggle('is-active', k === qi));
  bar.style.transition = 'none'; bar.style.width = '0%';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    bar.style.transition = 'width 6s linear'; bar.style.width = '100%';
  }));
  clearInterval(timer); timer = setInterval(() => show(qi + 1), 6000);
}
document.getElementById('qPrev').addEventListener('click', () => show(qi - 1));
document.getElementById('qNext').addEventListener('click', () => show(qi + 1));
show(0);

document.getElementById('toTop').addEventListener('click', () =>
  window.__lenis ? window.__lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }));

// Motion: Lenis smooth scroll + GSAP ScrollTrigger section transitions.
// If the CDN is unreachable the page still works — nothing is hidden by CSS.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.5 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    addEventListener('load', () => ScrollTrigger.refresh());
  }
  // Anchor links ride Lenis
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target && lenis) { e.preventDefault(); lenis.scrollTo(target, { offset: -70 }); }
  }));
  // Hero entrance: stickers pop, word rises
  gsap.from('.stk', { scale: .4, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .07, delay: .9 });
  gsap.from('.hw', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, delay: .8 });
  gsap.from('.hero__thumb', { scaleX: 0, duration: 1.1, ease: 'expo.out', delay: 1 });
  // Sticker parallax while scrolling away
  document.querySelectorAll('.stk').forEach(el => {
    gsap.to(el, { y: Number(el.dataset.depth || 20), ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  // Section-to-section reveals
  gsap.utils.toArray('.reveal').forEach(el => {
    gsap.from(el, { y: 56, opacity: 0, duration: 1.05, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  // Services rows sweep in one by one
  gsap.from('.services__list li', { x: -60, opacity: 0, duration: .9, ease: 'expo.out', stagger: .09,
    scrollTrigger: { trigger: '.services__list', start: 'top 80%' } });
  // Work cards rise with a stagger
  gsap.from('.work__item', { y: 90, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .12,
    scrollTrigger: { trigger: '.work__grid', start: 'top 85%' } });
  // Moments fan opens
  gsap.from('.fan--l', { rotate: 0, x: 60, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.moments', start: 'top 75%' } });
  gsap.from('.fan--r', { rotate: 0, x: -60, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.moments', start: 'top 75%' } });
  // Stills strip drifts sideways with scroll
  gsap.to('.stills__strip', { xPercent: -6, ease: 'none',
    scrollTrigger: { trigger: '.stills', start: 'top bottom', end: 'bottom top', scrub: true } });
}
