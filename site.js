// Commun à toutes les pages : liens réglés dans config.js, et serveur du jeu réveillé pendant qu'on lit la page de présentation.
(function () {
  'use strict';
  var C = window.SOMBREVAL, tous = function (q) { return [].slice.call(document.querySelectorAll(q)); };
  if (C.playStore) tous('[data-play]').forEach(function (e) {
    var a = document.createElement('a'); a.className = 'plaque papier'; a.href = C.playStore; a.textContent = 'Télécharger sur Google Play'; e.replaceWith(a);
  });
  tous('[data-contact]').forEach(function (e) { if (C.contact) { e.href = 'mailto:' + C.contact; e.hidden = false; if (e.closest('.texte')) e.textContent = C.contact; } });
  var dernier = 0;
  function reveille() { if (Date.now() - dernier < 5e4) return; dernier = Date.now(); fetch(C.jeu + '/api/health', { cache: 'no-store' }).catch(function () {}); }
  var jouer = tous('[data-jouer]');
  jouer.forEach(function (e) { ['pointerenter', 'touchstart', 'focus'].forEach(function (ev) { e.addEventListener(ev, reveille, { passive: true }); }); });
  // réveil dès l'ouverture, entretenu tant qu'on parcourt la page ; un onglet oublié laisse le serveur se rendormir
  if (jouer.length) { reveille(); ['scroll', 'pointerdown', 'keydown'].forEach(function (ev) { addEventListener(ev, reveille, { passive: true }); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) reveille(); }); }
})();
