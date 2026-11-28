// Ponytail: vanilla only — preloader counter, sheet, reveals, quote carousel. No dependencies.
const pct = document.getElementById('pct'), pre = document.getElementById('preloader');
let n = 0;
const tick = setInterval(() => {
  n = Math.min(100, n + Math.ceil(Math.random() * 14));
  pct.textContent = n + '%';
  if (n >= 100) {
    clearInterval(tick);
    setTimeout(() => { pre.classList.add('done'); document.body.classList.add('loaded'); setTimeout(() => pre.remove(), 900); }, 250);
  }
}, 90);
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { pre.remove(); document.body.classList.add('loaded'); clearInterval(tick); }

// Services sheet
const sheet = document.getElementById('sheet'), scrim = document.getElementById('scrim'), caret = document.getElementById('caret');
const toggleSheet = force => {
  const open = force !== undefined ? force : !sheet.classList.contains('is-open');
  sheet.classList.toggle('is-open', open); scrim.classList.toggle('is-open', open); caret.classList.toggle('is-open', open);
  sheet.setAttribute('aria-hidden', String(!open));
};
document.getElementById('servicesBtn').addEventListener('click', () => toggleSheet());
scrim.addEventListener('click', () => toggleSheet(false));
sheet.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleSheet(false)));

// Scroll reveals
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Quote carousel with progress bar (Cuetone quotes)
const quotes = [...document.querySelectorAll('.quotes__quote')], bar = document.getElementById('qBar');
let qi = 0, qStart = performance.now(); const QMS = 5000;
const show = i => { qi = (i + quotes.length) % quotes.length; quotes.forEach((q, k) => q.classList.toggle('is-active', k === qi)); qStart = performance.now(); };
document.getElementById('qNext').addEventListener('click', () => show(qi + 1));
document.getElementById('qPrev').addEventListener('click', () => show(qi - 1));
(function loop(now) {
  const p = Math.min(1, (now - qStart) / QMS); bar.style.width = p * 100 + '%';
  if (p >= 1) show(qi + 1);
  requestAnimationFrame(loop);
})(performance.now());
