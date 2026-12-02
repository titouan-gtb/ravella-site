// Thème forcé (bouton de l'en-tête), appliqué avant l'affichage pour éviter un flash.
// Chargé sans « defer » dans <head> : c'est voulu. Fichier à part pour la politique de
// contenu (CSP) : aucun script en ligne dans les pages.
(function () {
  try {
    var t = localStorage.getItem('ravella-theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
      document.documentElement.setAttribute('data-theme-choice', t);
    }
  } catch (e) {}
})();
