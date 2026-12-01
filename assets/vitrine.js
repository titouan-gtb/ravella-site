// Pages vitrine : apparitions au défilement et carrousel des écrans de l'appli.
// Sans bibliothèque, sans traceur. La page reste lisible sans ce fichier.
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Apparition au défilement
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || still) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // Carrousel
  var box = document.querySelector('[data-carousel]');
  if (!box) return;
  var slides = box.querySelectorAll('.slide');
  var fig = box.closest('figure');
  var dots = fig.querySelectorAll('.dot');
  var caption = fig.querySelector('.slide-caption');
  var i = 0;
  var timer = null;
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
    dots.forEach(function (d, k) {
      d.classList.toggle('is-on', k === i);
      d.setAttribute('aria-pressed', String(k === i));
    });
    if (caption && dots[i]) caption.textContent = dots[i].getAttribute('aria-label');
  }
  function play() { if (!still && !timer) timer = setInterval(function () { show(i + 1); }, 3800); }
  function pause() { clearInterval(timer); timer = null; }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { pause(); show(k); }); });
  fig.addEventListener('mouseenter', pause);
  fig.addEventListener('mouseleave', play);
  fig.addEventListener('focusin', pause);
  box.addEventListener('click', function () { pause(); show(i + 1); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else play(); });
  play();
})();
