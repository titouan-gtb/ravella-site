// 404.html : les liens de partage de l'appli (/sortie/…, /invite/…) affichent une page
// d'invitation, sans aucune donnée ; les autres chemins gardent la page introuvable.
(function () {
  var m = location.pathname.match(/^\/(sortie|invite)\//);
  if (!m) return;
  document.getElementById('introuvable').hidden = true;
  var inv = document.getElementById('invitation');
  inv.hidden = false;
  var kicker = inv.querySelector('.eyebrow-inv');
  kicker.textContent = kicker.getAttribute('data-' + m[1]);
  document.title = 'Invitation · Ravella';
})();
