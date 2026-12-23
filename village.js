// Le village de Sombreval : mêmes images, mêmes places et mêmes proportions que l'écran de réveil du jeu (web/src/RollCall.tsx), sans dépendance.
// Village(boîte, { n, bas, haut, max }) dessine n maisons endormies ; .ouvrir(i, ombre) allume une fenêtre, .jour() lève le soleil, .condamner(i) cloue des volets.
(function () {
  'use strict';
  var V = {"ratio": 1.3366, "base": 0.9407, "winW": 0.2921, "winH": 0.2593, "win": [[0.4653, 0.6056], [0.3663, 0.7185], [0.4653, 0.5667], [0.3812, 0.737], [0.4837, 0.5963]], "smoke": [[0.6807, 0.1222], [0.3188, 0.2444], null, [0.7005, 0.2481], [0.7257, 0.137]], "high": [0.76, 0.66, 0.875, 0.665, 0.75], "ledgeRatio": 0.28, "ledgeTop": 0.13392857142857142, "ground": ["#0F1318", "#312519", "#170605"]};
  var IMG = new URL('img/', document.currentScript.src).href;
  // ombres chinoises derrière les fenêtres : celles de la lune de l'accueil du jeu
  var OMBRES = {
    homme: "M20 512C40 452 92 424 150 406L172 336L212 352C194 326 180 292 182 256C168 240 172 220 186 210C174 196 180 176 196 170C190 150 208 134 228 138C236 118 262 110 280 122C296 106 326 110 338 130C358 130 374 148 370 168C382 178 388 192 390 204C394 214 396 222 400 232L424 268C426 274 420 278 412 278L404 280C408 290 410 296 405 302C402 308 406 314 402 320C412 336 406 350 402 362C396 376 386 386 372 390C360 398 342 398 332 390C330 400 336 408 348 412L380 376L390 422C440 436 478 466 492 512Z",
    femme: "M14 512C28 462 70 432 120 416C134 404 116 386 128 366C114 344 132 322 120 300C108 276 126 250 122 226C130 160 194 106 270 104C336 100 384 136 392 192C394 210 392 224 396 238L414 266C416 272 410 276 402 276L398 278C402 288 404 292 400 298C396 304 400 310 396 316C392 330 386 340 374 344C362 348 350 346 342 342C338 362 344 380 358 394C412 416 470 448 490 512Z",
    loup: "M512,471.582c-33.902-104.319-88.716-156.464-88.716-156.464l38.712-14.546l-70.444-44.997l50.892-31.279l-80.188-46.944l37.155-19.561l-75.662-36.524c1.298-41.726-24.78-80.847-24.78-80.847L232.464,88.67c0,0-46.456,4.757-63.838,16.315c-10.954,7.274-34.008,32.817-42.651,35.405c-8.642,2.587-64.282-1.752-102.274-24.192C4.32,92.556-10.457,130.814,9.486,149.948l2.668,45.007l10.216,4.588c-0.125,8.731,0.888,30.381,12.376,48.625l8.18-39.397l16.19,7.264c0.329,8.268,2.276,18.36,8.34,27.589l10.474-19.143l43.256,19.418c3.512,1.583,5.957,4.882,6.455,8.705l1.413,10.989c0.72,5.593-2.854,10.83-8.322,12.181l-23.544,5.86L84.295,265.55c-2.293,6.277-2.249,13.247-1.263,19.605L71.5,288.026L53.87,263.815c-3.92,9.203-2.543,20.361-0.444,28.701l-8.731,2.178c0,0,2.17,7.309,6.313,19.382c5.424,15.826,12.269,24.442,17.239,31.145c9.914,13.364,15.132,15.106,15.132,15.106l9.558-25.215l11.746,6.526l4.774-10.002c70.418,0,146.96,59.099,97.41,139.944H512z"
  };
  var art = function (n) { return IMG + n + '.webp'; };

  /** places des maisons (px), en rangs sur la colline : calcul de villageLayout dans RollCall.tsx */
  function plan(W, H, n, bas, haut, max, rangs) {
    var large = W > H, front = H - bas, best = -1e9, rows = 1, slot = 0;
    for (var r = rangs || 1; r <= (rangs || Math.min(6, n)); r++) {
      var per = Math.ceil(n / r), s = Math.min((W - 6) / Math.max(per, 2), (front - haut - 18 * (r - 1)) / (1.22 + 1.26 * (r - 1)), max || (large ? 190 : 110)), score = Math.min(s, 78) + s * .05 - r * 1.5;
      if (score > best) { best = score; rows = r; slot = s; }
    }
    per = Math.ceil(n / rows); var count = [], extra = rows * per - n, at = [], pitch = slot * 1.26 + 18;
    for (r = 0; r < rows; r++) count.push(per);
    for (r = 0; extra > 0; r = (r + 1) % rows) if (count[r] > 1) { count[r]--; extra--; }
    count.forEach(function (k, r) {
      var f = rows > 1 && rows < 4 ? 1 - .07 * (rows - 1 - r) : 1;
      for (var c = 0; c < k; c++) at.push({ rang: r, w: slot * 1.22 * f, x: W / 2 + (c - (k - 1) / 2) * slot * f, base: front - (rows - 1 - r) * pitch + ((at.length * 37) % 7 - 3) * slot * .01 });
    });
    return { at: at, rows: rows, slot: slot, pitch: pitch, front: front };
  }

  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function img(src, cls, parent) { var i = el('img', cls, parent); i.alt = ''; i.decoding = 'async'; i.draggable = false; i.src = src; return i; }

  window.Village = function (box, o) {
    o = o || {}; var n = o.n || 8, maisons = [], rangs = [], calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.classList.add('v');
    if (o.ciel !== false) ['nuit', 'matin'].forEach(function (q, k) {
      if (k && !o.jour) return;
      var p = el('picture', 'v-ciel ' + q, box), s = el('source', '', p); s.media = '(orientation: landscape)'; s.srcset = art('wide_' + k); img(art('sky_' + k), '', p);
    });
    var sol = el('div', 'v-sol', box);
    if (o.branches !== false) { img(art('branches'), 'v-branche', box); img(art('branches'), 'v-branche d', box); }

    function talus(r) {
      var t = el('div', 'v-talus', null); img(art('ledge_0'), 'nuit', t); if (o.jour) img(art('ledge_1'), 'matin', t); return t;
    }
    function maison(i) {
      var mo = o.modeles || [0, 1, 2, 3, 4], m = mo[i % mo.length], wx = V.win[m][0], wy = V.win[m][1], e = el(o.touche ? 'button' : 'div', 'v-maison');
      if (o.touche) { e.type = 'button'; e.setAttribute('aria-label', 'Ouvrir les volets'); }
      e.style.setProperty('--wx', wx * 100 + '%'); e.style.setProperty('--wy', wy * 100 + '%');
      if (V.smoke[m]) { var f = el('i', 'v-fumee', e); f.style.left = V.smoke[m][0] * 100 + '%'; f.style.top = V.smoke[m][1] * 100 + '%'; }
      var d = el('span', 'v-dedans', e); d.style.cssText = 'left:' + (wx - V.winW / 2) * 100 + '%;top:' + (wy - V.winH / 2) * 100 + '%;width:' + V.winW * 100 + '%;height:' + V.winH * 100 + '%';
      img(art('house_' + m + '_1_0'), 'ouvert', e); if (o.jour) img(art('house_' + m + '_1_1'), 'plein', e); img(art('house_' + m + '_0_0'), 'clos', e);
      el('i', 'v-halo', e);
      return { e: e, d: d, m: m };
    }
    for (var i = 0; i < n; i++) maisons.push(maison(i));

    function place() {
      var W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
      var p = plan(W, H, n, typeof o.bas === 'function' ? o.bas(W, H) : o.bas || 118, typeof o.haut === 'function' ? o.haut(W, H) : o.haut || Math.max(96, H * .165), typeof o.max === 'function' ? o.max(W, H) : o.max, o.rangs);
      if (rangs.length !== p.rows) { // un talus et une nappe de brume par rang
        sol.textContent = ''; rangs = [];
        for (var r = 0; r < p.rows; r++) { var t = talus(r); sol.appendChild(t); var g = el('div', 'v-rang', sol), b = el('div', 'v-brume', sol); rangs.push({ t: t, g: g, b: b }); }
      }
      p.at.forEach(function (q, i) {
        var h = q.w * V.ratio, s = maisons[i].e.style; if (maisons[i].e.parentNode !== rangs[q.rang].g) rangs[q.rang].g.appendChild(maisons[i].e);
        s.left = q.x - q.w / 2 + 'px'; s.top = q.base - h * V.base + 'px'; s.width = q.w + 'px'; s.height = h + 'px'; s.fontSize = q.w * .1 + 'px';
      });
      rangs.forEach(function (R, r) {
        var base = p.front - (p.rows - 1 - r) * p.pitch, s = p.slot, reach = r === p.rows - 1 ? H - base : p.pitch, lw = Math.max(W, 780 * s / 95, (reach + s * .34) * 1.1 / V.ledgeRatio);
        R.t.style.cssText = 'left:' + (W - lw) / 2 + 'px;width:' + lw + 'px;top:' + (base - s * .34 - V.ledgeTop * lw * V.ledgeRatio) + 'px' + ((p.rows - r) % 2 ? ';transform:scaleX(-1)' : '');
        R.b.style.cssText = 'top:' + (base - s * .55) + 'px;height:' + (s * 1.1 + 20) + 'px;opacity:' + Math.min(.8, .30 + .22 * (p.rows - 1 - r));
      });
    }
    place(); new ResizeObserver(place).observe(box);

    var api = {
      n: n, maisons: maisons,
      ouvrir: function (i, ombre) {
        var m = maisons[i]; if (m.on) return; m.on = true; m.ombre = ombre; m.e.classList.add('on');
        if (ombre) m.d.innerHTML = '<svg viewBox="0 0 512 512" class="v-ombre ' + ombre + '" aria-hidden="true"><path d="' + OMBRES[ombre] + '"/></svg>';
        if (ombre === 'loup') m.e.classList.add('loup');
      },
      fermer: function (i) { var m = maisons[i]; m.on = false; m.e.classList.remove('on', 'loup'); m.d.textContent = ''; },
      // au matin, la maison du mort : volets cloués (images house_*_2_1)
      condamner: function (i) { var m = maisons[i]; img(art('house_' + m.m + '_2_1'), 'cloue', m.e); m.e.classList.add('mort'); },
      jour: function () { box.classList.add('jour'); }
    };
    return api;
  };
})();
