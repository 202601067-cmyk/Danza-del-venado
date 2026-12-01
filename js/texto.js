// Fuente bitmap propia ("Nonualco 8"), caja de diálogo con retrato y subtítulos.
(function () {
  'use strict';
  var J = window.J;
  var G = {};            // glifo -> {w, filas}
  var ALTO = 12;
  Object.keys(window.FUENTE_GLIFOS).forEach(function (ch) {
    var filas = window.FUENTE_GLIFOS[ch].split('|');
    G[ch] = { w: filas[0].length, filas: filas };
  });
  var orden = Object.keys(G);
  var posX = {}, anchoAtlas = 0;
  orden.forEach(function (ch) { posX[ch] = anchoAtlas; anchoAtlas += G[ch].w + 1; });
  var atlas = {};        // color -> canvas
  function atlasDe(color) {
    if (atlas[color]) return atlas[color];
    var c = document.createElement('canvas');
    c.width = anchoAtlas; c.height = ALTO;
    var x = c.getContext('2d');
    x.fillStyle = J.C[color] || color;
    orden.forEach(function (ch) {
      var g = G[ch], ox = posX[ch];
      for (var fy = 0; fy < ALTO; fy++) {
        var f = g.filas[fy];
        for (var fx = 0; fx < g.w; fx++) if (f.charAt(fx) === '#') x.fillRect(ox + fx, fy, 1, 1);
      }
    });
    atlas[color] = c;
    return c;
  }
  function glifo(ch) {
    if (G[ch]) return ch;
    var n = ch.normalize ? ch.normalize('NFD').charAt(0) : ch;
    return G[n] ? n : '?';
  }

  J.ALTO_LINEA = 13;
  J.anchoTexto = function (s, k) {
    k = k || 1; var w = 0;
    for (var i = 0; i < s.length; i++) { var ch = s.charAt(i); if (ch === '\n') continue; w += (G[glifo(ch)].w + 1) * k; }
    return Math.max(0, w - k);
  };
  // Dibuja texto. opts: {k: escala, sombra: color, centro: bool, max: n caracteres}
  J.texto = function (ctx, s, x, y, color, opts) {
    opts = opts || {};
    var k = opts.k || 1;
    if (opts.centro) x = Math.round(x - J.anchoTexto(s, k) / 2);
    if (opts.derecha) x = Math.round(x - J.anchoTexto(s, k));
    if (opts.sombra) J.texto(ctx, s, x + k, y + k, opts.sombra, { k: k, max: opts.max });
    var a = atlasDe(color || 'cal');
    var n = opts.max == null ? s.length : Math.min(s.length, opts.max);
    var cx = Math.round(x);
    for (var i = 0; i < n; i++) {
      var ch = glifo(s.charAt(i)); var g = G[ch];
      ctx.drawImage(a, posX[ch], 0, g.w, ALTO, cx, Math.round(y), g.w * k, ALTO * k);
      cx += (g.w + 1) * k;
    }
    return cx;
  };
  // Parte el texto en líneas que caben en "ancho" pixeles
  J.envolver = function (s, ancho, k) {
    k = k || 1;
    var out = [];
    s.split('\n').forEach(function (parrafo) {
      var palabras = parrafo.split(' '), linea = '';
      palabras.forEach(function (p) {
        var prueba = linea ? linea + ' ' + p : p;
        if (J.anchoTexto(prueba, k) > ancho && linea) { out.push(linea); linea = p; }
        else linea = prueba;
      });
      out.push(linea);
    });
    return out;
  };

  // ---------------------------------------------------------------- diálogo
  // J.decir([[quien, texto], ...], alTerminar)
  var D = J.dialogo = { activo: false, paginas: [], i: 0, letras: 0, fin: null, bip: 0 };
  function medidas() {
    var k = J.opciones.textoGrande ? 2 : 1;
    var h = k === 2 ? 112 : 80;
    return { k: k, x: 6, y: J.H - h - 6, w: J.W - 12, h: h, lineas: k === 2 ? 3 : 4, anchoTxt: J.W - 12 - 92 - 10 };
  }
  J.decir = function (lista, alTerminar) {
    var m = medidas();
    var paginas = [];
    lista.forEach(function (it) {
      var quien = it[0], txt = it[1];
      var lineas = J.envolver(txt, m.anchoTxt / m.k, 1);
      for (var i = 0; i < lineas.length; i += m.lineas) {
        paginas.push({ quien: quien, lineas: lineas.slice(i, i + m.lineas) });
      }
    });
    D.paginas = paginas; D.i = 0; D.letras = 0; D.fin = alTerminar || null; D.activo = true; D.m = m;
    if (J.overlays.indexOf(D) < 0) J.overlays.push(D);
  };
  function totalLetras(p) { return p.lineas.join('').length; }
  D.actualizar = function (dt) {
    var p = D.paginas[D.i]; if (!p) return;
    var antes = Math.floor(D.letras);
    if (D.letras < totalLetras(p)) {
      D.letras += dt * 48;
      var ahora = Math.floor(D.letras);
      if (ahora !== antes && ahora % 3 === 0 && J.audio) J.audio.sfx(p.quien === 'nadie' ? 'bipSuave' : 'bip');
    }
    if (J.entrada.pulsado('accion') || J.entrada.pulsado('atras') || J.entrada.toque) {
      if (D.letras < totalLetras(p)) D.letras = 9999;
      else {
        D.i++; D.letras = 0;
        if (D.i >= D.paginas.length) {
          D.activo = false;
          J.overlays.splice(J.overlays.indexOf(D), 1);
          if (J.audio) J.audio.sfx('cerrar');
          var f = D.fin; D.fin = null; if (f) f();
        } else if (J.audio) J.audio.sfx('pasar');
      }
    }
  };
  D.dibujar = function (ctx) {
    var p = D.paginas[D.i]; if (!p) return;
    var m = D.m, per = J.personaje ? J.personaje(p.quien) : (window.PERSONAJES[p.quien] || window.PERSONAJES.nadie);
    J.caja(ctx, m.x, m.y, m.w, m.h);
    var tx = m.x + 12;
    if (per.retrato && J.img[per.retrato]) {
      var ry = m.y + Math.round((m.h - 72) / 2);
      J.caja(ctx, m.x + 8, ry, 72, 72, { borde: 'turquesa', liso: true, fondo: 'negro' });
      ctx.drawImage(J.img[per.retrato], m.x + 12, ry + 4);
      tx = m.x + 92;
    }
    if (per.nombre) {
      var nw = J.anchoTexto(per.nombre) + 16;
      J.caja(ctx, tx - 4, m.y - 13, nw, 18, { borde: 'buganvilia', liso: true, fondo: 'vino' });
      J.texto(ctx, per.nombre, tx + 4, m.y - 10, 'oro_claro');
    }
    var restan = Math.floor(D.letras), y = m.y + 10;
    var lh = J.ALTO_LINEA * m.k;
    for (var i = 0; i < p.lineas.length; i++) {
      var l = p.lineas[i];
      J.texto(ctx, l, tx, y, p.quien === 'nadie' ? 'turq_claro' : 'cal', { k: m.k, max: Math.max(0, restan), sombra: 'negro' });
      restan -= l.length; y += lh;
    }
    if (D.letras >= totalLetras(p) && Math.floor(J.t * 3) % 2 === 0) {
      J.texto(ctx, '▶', m.x + m.w - 16, m.y + m.h - 17, 'oro');
    }
  };
  D.bloquea = true;

  // ---------------------------------------------------------------- subtítulos
  var subs = [];
  J.subtitulo = function (txt, seg) {
    if (!J.opciones.subtitulos) return;
    subs = subs.filter(function (s) { return s.txt !== txt; });
    subs.push({ txt: txt, t: seg || 2.5 });
    if (subs.length > 2) subs.shift();
  };
  J.dibujarSubtitulos = function (ctx, dt) {
    var ancla = (J.escena && J.escena.subs) || { x: J.W / 2, y: 48 };
    var arriba = J.overlays[J.overlays.length - 1];
    if (arriba && arriba.o && !arriba.o.sinFondo) { subs.forEach(function (s) { s.t -= dt; }); subs = subs.filter(function (s) { return s.t > 0; }); return; }
    var y = ancla.y;
    subs.forEach(function (s) {
      s.t -= dt;
      var w = J.anchoTexto(s.txt) + 12;
      ctx.globalAlpha = Math.min(1, s.t * 2) * 0.85;
      J.rect(ctx, ancla.x - w / 2, y, w, 16, 'negro');
      ctx.globalAlpha = Math.min(1, s.t * 2);
      J.texto(ctx, s.txt, ancla.x, y + 1, 'lila_claro', { centro: true });
      ctx.globalAlpha = 1;
      y += 18;
    });
    subs = subs.filter(function (s) { return s.t > 0; });
  };
})();
