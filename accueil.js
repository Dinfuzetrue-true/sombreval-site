// Page de présentation : volets de l'ouverture, téléphone qui suit la lecture, main de cartes, lever du jour.
(function () {
  'use strict';
  var typo = function (t) { return t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); };
  var $ = function (i) { return document.getElementById(i); }, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasard = function (n) { return Math.floor(Math.random() * n); }, melange = function (t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = hasard(i + 1), x = t[i]; t[i] = t[j]; t[j] = x; } return t; };

  // images du bas de page : seulement quand on s'en approche
  var approche = function (e, fait) { new IntersectionObserver(function (x, o) { if (x[0].isIntersecting) { o.disconnect(); fait(); } }, { rootMargin: '1400px 0px' }).observe(e); };

  // ── titre : gouttes sous de vraies lettres ──
  (function () {
    var svg = document.querySelector('.nom svg'), txt = svg.querySelector('.sang'), g = $('coulures'), forme = [[20, 9, -1], [28, 7, 0], [14, 11, -6], [22, 13, -3]];
    (document.fonts ? document.fonts.load('64px Creepster').then(function () { return document.fonts.ready; }) : Promise.resolve()).then(function () {
      var n = txt.getNumberOfChars(), h = '';
      [1, 3, 5, 7].forEach(function (c, i) {
        if (c >= n) return; var e = txt.getExtentOfChar(c), x = (e.x + e.width / 2).toFixed(1), f = forme[i], y = 57, w = 3.1, l = f[0];
        h += '<g style="--d:' + f[1] + 's;--o:' + f[2] + 's"><path class="coule" d="M' + x + ' ' + y + 'c1 8 ' + w + ' ' + (l - 6) + ' ' + w + ' ' + l + 'a' + w + ' ' + w + ' 0 0 1 ' + -2 * w + ' 0c0-6 ' + (w - 1) + ' ' + -(l - 8) + ' ' + w + ' ' + -l + 'z"/><path class="goutte" d="M' + x + ' ' + (y + l + 1) + 'c1.2 2.4 3.2 4.2 3.2 6.6a3.2 3.2 0 0 1-6.4 0c0-2.4 2-4.2 3.2-6.6z"/></g>';
      });
      g.innerHTML = h;
    });
  })();

  // ── volets : on frappe, quelqu'un répond ──
  var portrait = innerHeight > innerWidth, nb = portrait ? 5 : 9, mot = $('volets'), dodo;
  var village = Village($('village'), {
    n: nb, rangs: 1, touche: true, modeles: portrait ? [0, 3, 2, 1, 4] : null,
    bas: function (W, H) { return W > H ? 74 : 66; }, haut: function (W, H) { return H * .5; }, max: function (W, H) { return W > H ? Math.min(136, H * .15) : 118; }
  });
  var ALIBI = ['« Je dormais. »', '« Rien entendu. Demandez au voisin. »', '« À cette heure-ci ? Vous êtes fous. »', '« Moi, un loup ? Regardez mes mains. »', '« J’ai tout vu. Revenez demain. »', '« C’est la Sorcière. Je dis ça, je ne dis rien. »', '« J’étais avec Cupidon toute la nuit. »', '« Des poils ? C’est le chat. »'], alibis, loup, frappe = false;
  var dire = function (t, trouve) { mot.classList.remove('dit'); mot.classList.toggle('trouve', !!trouve); mot.textContent = typo(t); void mot.offsetWidth; mot.classList.add('dit'); };
  function nuit() { alibis = melange(ALIBI); loup = hasard(nb); }
  nuit();
  village.maisons.forEach(function (m, i) {
    m.e.addEventListener('click', function () {
      if (dodo) return; frappe = true;
      if (m.on) { village.fermer(i); m.e.setAttribute('aria-label', 'Ouvrir les volets'); return; }
      m.e.setAttribute('aria-label', 'Fermer les volets');
      if (i !== loup) { village.ouvrir(i, i % 2 ? 'femme' : 'homme'); dire(alibis[i % alibis.length]); return; }
      village.ouvrir(i, 'loup'); dire('Trouvé. Au vote, il accusera quelqu’un d’autre.', true);
      dodo = setTimeout(function () { village.maisons.forEach(function (_, k) { village.fermer(k); }); nuit(); dodo = 0; dire('Les volets se referment. Un autre loup rôde.'); }, 5200);
    });
  });
  // deux fenêtres s'allument d'elles-mêmes, jamais celle du loup
  if (!calme) melange(village.maisons.map(function (_, i) { return i; }).filter(function (i) { return i !== loup; })).slice(0, 2).forEach(function (i, k) { setTimeout(function () { if (!frappe) village.ouvrir(i, i % 2 ? 'femme' : 'homme'); }, 1500 + k * 1900); });

  // ── barre du haut : dès que l'ouverture est passée ──
  new IntersectionObserver(function (e) { $('barre').classList.toggle('vue', !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }, { rootMargin: '-90px 0px 0px' }).observe($('haut'));

  // ── le téléphone suit la lecture, la lune puis le soleil avec ──
  var scene = $('scene'), ecrans = scene.querySelectorAll('img'), etapes = document.querySelectorAll('.etapes > li');
  var suit = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; var n = [].indexOf.call(etapes, e.target); scene.dataset.n = n; ecrans.forEach(function (im, i) { im.classList.toggle('vue', i === n); }); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  etapes.forEach(function (e) { suit.observe(e); });

  // ── main de cartes : distribuée face cachée, retournée à l'écran ──
  var CARTES = { seer: 'Voyante', cupid: 'Cupidon', witch: 'Sorcière', werewolf: 'Loup-Garou', little_girl: 'Curieuse', hunter: 'Chasseur', white_wolf: 'Loup des Neiges', angel: 'Ange', pied_piper: 'Ménestrel', village_idiot: 'Bouffon', big_bad_wolf: 'Loup Vorace', guardian: 'Protecteur', raven: 'Oiseau de Malheur', pyromaniac: 'Pyromane' };
  var ids = Object.keys(CARTES), main = $('main'), etroit = matchMedia('(max-width: 860px)'), paquet = 0, vue = false;
  function pose() {
    var liste = etroit.matches ? ids : ids.slice(paquet, paquet + 7); main.textContent = '';
    liste.forEach(function (r, k) {
      var c = document.createElement('button'); c.type = 'button'; c.className = 'carte'; c.style.cssText = '--i:' + (k - (liste.length - 1) / 2) + ';--k:' + (etroit.matches ? Math.min(k, 3) : k) + ';--z:' + (k + 1);
      c.innerHTML = '<img src="img/carte_' + r + '.webp" width="560" height="941" alt="Carte ' + CARTES[r] + '" decoding="async"' + (k > 6 ? ' loading="lazy"' : '') + '><img class="dos" src="img/dos.webp" width="560" height="941" alt="" decoding="async">';
      c.addEventListener('click', function () { var deja = c.classList.contains('choisie'); main.querySelectorAll('.choisie').forEach(function (x) { x.classList.remove('choisie'); }); if (!deja && !etroit.matches) c.classList.add('choisie'); });
      main.appendChild(c);
    });
  }
  function donne() { main.classList.remove('ramasse'); void main.offsetWidth; main.classList.add('donne'); }
  approche(main, function () {
    pose(); etroit.addEventListener('change', pose);
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { vue = true; donne(); o.disconnect(); } }, { threshold: .35 }).observe(main);
  });
  $('redonner').addEventListener('click', function () {
    if (!vue || main.classList.contains('ramasse')) return;
    main.classList.remove('donne'); main.classList.add('ramasse');
    setTimeout(function () { if (etroit.matches) { ids = melange(ids); main.scrollTo({ left: 0 }); } else { paquet = paquet ? 0 : 7; if (!paquet) ids = melange(ids); } pose(); setTimeout(donne, 60); }, calme ? 0 : 640);
  });

  // ── l'aube : le village entier s'éveille, sauf un ──
  var matin = null;
  // le texte se pose juste au-dessus des toits
  function toits() {
    [[village, 'haut', '--toits'], [matin, 'aube', '--toits-matin']].forEach(function (x) {
      if (!x[0]) return; var y = Math.min.apply(null, x[0].maisons.map(function (m) { return m.e.offsetTop; })); document.documentElement.style.setProperty(x[2], Math.round($(x[1]).clientHeight - y) + 'px');
    });
  }
  toits(); addEventListener('resize', function () { requestAnimationFrame(toits); });
  approche($('aube'), function () {
    matin = Village($('matin'), { n: nb, rangs: 1, jour: true, branches: false, modeles: portrait ? [0, 1, 4, 3, 2] : [2, 0, 1, 3, 0, 4, 1, 2, 3], bas: function (W, H) { return W > H ? 66 : 54; }, haut: function (W, H) { return H * .5; }, max: function (W, H) { return W > H ? 138 : 110; } });
    toits();
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting) return; o.disconnect(); var absent = matin.maisons.findIndex(function (m) { return m.m === 4; }); matin.condamner(absent);
      melange(matin.maisons.map(function (_, i) { return i; }).filter(function (i) { return i !== absent; })).forEach(function (i, k) { setTimeout(function () { matin.ouvrir(i, i % 2 ? 'femme' : 'homme'); }, calme ? 0 : 500 + k * 230); });
      setTimeout(function () { matin.jour(); }, calme ? 0 : 900);
    }, { threshold: .45 }).observe($('aube'));
  });
})();
