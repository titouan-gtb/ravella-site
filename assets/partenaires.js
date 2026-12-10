// Page partenaires (proposition A de la DA) : adresse e-mail protégée, apparitions au défilement,
// bouton « Nous écrire » fixé en bas sur téléphone. Le thème et le menu sont dans site.js.
// Sans ce fichier, la page reste lisible (l'adresse s'affiche sous la forme « (arobase) »).
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Adresse protégée contre les robots : écrite à l'envers dans le HTML, remise à l'endroit ici.
  function rev(s) {
    return s.split('').reverse().join('');
  }
  var holder = document.querySelector('[data-u]');
  if (holder) {
    var email = rev(holder.getAttribute('data-u')) + '@' + rev(holder.getAttribute('data-d'));
    var href = 'mailto:' + email + '?subject=' + encodeURIComponent('Partenariat Ravella');
    document.querySelectorAll('[data-mail]').forEach(function (a) {
      a.setAttribute('href', href);
    });
    document.querySelectorAll('[data-mail-text]').forEach(function (el) {
      el.textContent = email;
    });
  }

  // Apparitions au défilement
  var items = document.querySelectorAll('.affiche .reveal');
  if (still || !('IntersectionObserver' in window)) {
    items.forEach(function (el) {
      el.classList.add('in');
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  }
  requestAnimationFrame(function () {
    doc.classList.add('ready');
  });

  // Téléphone : le bouton du bas apparaît une fois passé le bouton de l'accroche,
  // et se cache quand la section contact (ou le formulaire) est à l'écran.
  var dock = document.querySelector('.affiche .dock');
  var watched = [
    document.querySelector('.affiche .hero .btn'),
    document.getElementById('contact'),
    document.getElementById('formulaire'),
  ].filter(Boolean);
  if (dock && watched.length && 'IntersectionObserver' in window) {
    var seen = new Map();
    dock.classList.add('away');
    var dio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        seen.set(e.target, e.isIntersecting);
      });
      var anyVisible = watched.some(function (el) {
        return seen.get(el);
      });
      dock.classList.toggle('away', anyVisible);
    });
    watched.forEach(function (el) {
      dio.observe(el);
    });
  }
})();
