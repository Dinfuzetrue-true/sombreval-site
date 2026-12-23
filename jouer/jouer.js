// Page d'attente : le serveur du jeu s'endort quand personne ne joue et met une vingtaine de secondes à revenir.
// Les fenêtres du village s'allument une à une ; à sa réponse, le jour se lève et le jeu s'ouvre. Même écran et mêmes phrases que WakingServer dans l'appli.
// /jouer/?code=ABCD ouvre directement le salon ABCD.
(function () {
  'use strict';
  var C = window.SOMBREVAL, R = window.REVEIL, $ = function (i) { return document.getElementById(i); }, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var code = new URLSearchParams(location.search).get('code') || ''; code = /^[A-Za-z0-9]{4}$/.test(code) ? code.toUpperCase() : '';
  var but = C.jeu + (code ? '/join/' + code : '/');
  var PHRASES = ['On frappe aux volets…', 'Une première chandelle s’allume.', 'Le chasseur cherche ses bottes.', 'La sorcière range ses fioles.', 'Quelqu’un jure avoir entendu hurler.', 'On compte les absents.'];
  var village, arrive = false, montre = false, file = [], minuteries = [], ligne = 0;
  $('encore').href = location.href;

  // ── le serveur : Azure garde la demande ouverte pendant le réveil ; si elle échoue, on redemande ──
  function ecoute(p) {
    p.then(function (r) { if (!r.ok) throw 0; ouvre(); }).catch(function () { if (arrive) return; etat(); setTimeout(demande, navigator.onLine ? 1500 : 3000); });
  }
  function demande() {
    if (arrive) return; var stop = new AbortController(), id = setTimeout(function () { stop.abort(); }, 45000);
    ecoute(fetch(C.jeu + '/api/health', { cache: 'no-store', signal: stop.signal }).finally(function () { clearTimeout(id); }));
  }
  function ouvre() {
    if (arrive) return; arrive = true; minuteries.forEach(clearInterval);
    if (!montre) { location.replace(but); return; } // serveur déjà réveillé : aucune attente, aucun écran
    dire('Tout le monde est levé.'); $('note').hidden = $('encore').hidden = true; $('titre').textContent = 'Le village s’éveille…';
    var reste = village.maisons.map(function (_, i) { return i; }).filter(function (i) { return !village.maisons[i].on; });
    reste.forEach(function (i, k) { setTimeout(function () { village.ouvrir(i, ombre(i)); }, calme ? 0 : k * Math.min(140, 700 / reste.length)); });
    setTimeout(function () { village.jour(); }, calme ? 0 : 260);
    setTimeout(function () { location.replace(but); }, calme ? 300 : 1900);
  }

  // ── l'écran : seulement si la réponse tarde ──
  var ombre = function (i) { return i % 2 ? 'femme' : 'homme'; };
  function dire(t) { var p = $('phrase'); p.classList.remove('dit'); p.textContent = t; void p.offsetWidth; p.classList.add('dit'); }
  function etat() { // réseau coupé, ou réveil bien plus long que prévu
    var coupe = !navigator.onLine, long = performance.now() - R.t > 75000; if (arrive || !(coupe || long || etat.mal)) return; etat.mal = coupe || long;
    $('titre').textContent = etat.mal ? 'Le village ne répond pas' : 'Le village s’éveille…'; $('encore').hidden = !long;
    if (etat.mal) { dire(coupe ? 'Connexion Internet introuvable.' : 'Le serveur met plus de temps que prévu.'); $('note').textContent = 'On réessaie sans arrêt.'; } else $('note').textContent = 'Une vingtaine de secondes\u00a0: le serveur dort quand personne ne joue.';
  }
  function ecran() {
    if (arrive) return; montre = true; var large = innerWidth > innerHeight;
    village = Village($('village'), { n: large ? 10 : 8, jour: true, touche: true, bas: 138, haut: function (W, H) { return large ? H * .42 : H * .47; }, max: function (W, H) { return large ? 128 : 104; } });
    village.maisons.forEach(function (m, i) { m.e.addEventListener('click', function () { if (m.on) return; village.ouvrir(i, ombre(i)); m.e.setAttribute('aria-label', 'Volets ouverts'); }); file.push([Math.random(), i]); });
    file = file.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    requestAnimationFrame(function () { document.body.classList.add('montre'); });
    var suivante = function () { // la dernière fenêtre attend la réponse du serveur
      var fermees = file.filter(function (i) { return !village.maisons[i].on; }); if (navigator.onLine && fermees.length > 1) village.ouvrir(fermees[0], ombre(fermees[0]));
    };
    setTimeout(suivante, 900); minuteries.push(setInterval(suivante, 22000 / village.n));
    minuteries.push(setInterval(function () { if (!etat.mal) dire(PHRASES[++ligne % PHRASES.length]); }, 4200), setInterval(etat, 3000));
    addEventListener('offline', etat); addEventListener('online', function () { etat(); });
  }
  ecoute(R.p); setTimeout(ecran, 450);
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); }); // retour arrière depuis le jeu
})();
