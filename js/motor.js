// Núcleo: lienzo, bucle, escenas, carga de imágenes con progreso real y guardado.
(function () {
  'use strict';
  var J = window.J = {};
  J.W = 480; J.H = 270;
  J.img = {};
  J.t = 0;              // tiempo total en segundos
  J.overlays = [];      // capas modales (diálogo, menús) que bloquean el mundo
  J.depuracion = /depurar/.test(location.search);

  // Paleta del juego (misma que herramientas/pal.py)
  J.C = {
    negro: '#100b11', noche: '#24193d', violeta: '#332052', morado: '#6b2e7a', lila: '#9d67c4',
    lila_claro: '#cbb9db', azul: '#2961ad', lavanda: '#6a74b6', petroleo: '#106372', turquesa: '#2b9da3',
    turq_claro: '#93ced7', verde_osc: '#225737', verde: '#337856', pasto: '#5c8033', magenta: '#a11272',
    buganvilia: '#e12a79', vino: '#9a2033', rojo: '#cc2d2a', cafe_negro: '#261311', cafe: '#582a23',
    madera: '#9c4f37', teja: '#b0561d', naranja: '#df7521', oro: '#f0aa2c', oro_claro: '#f8cc6f',
    piel_sombra: '#8a3f1e', piel: '#c57c5d', piel_clara: '#e59b6b', cal: '#e7c9c2', luna: '#cdd6e1',
    piedra: '#786f71', piedra_clara: '#98898e'
  };

  // ---------------------------------------------------------------- lienzo
  J.iniciarLienzo = function () {
    var c = document.getElementById('juego');
    J.canvas = c; J.ctx = c.getContext('2d');
    J.ctx.imageSmoothingEnabled = false;
    J.ajustar();
    window.addEventListener('resize', J.ajustar);
    window.addEventListener('orientationchange', function () { setTimeout(J.ajustar, 200); });
  };
  // Acomodo de la pantalla.
  //  - Computadora: escala entera (píxeles nítidos), centrado.
  //  - Táctil: se busca dónde caben los controles SIN tapar el juego:
  //      'abajo'  (tablet, o teléfono en vertical): juego arriba y controles en la franja de abajo;
  //      'lados'  (teléfono horizontal alargado): controles en las franjas de los costados;
  //      'encima' (pantallas justas): controles transparentes encima del juego.
  J.ajustar = function () {
    var vw = window.innerWidth, vh = window.innerHeight, b = document.body;
    var s = Math.min(vw / J.W, vh / J.H), modo = 'pc', arriba = null;
    if (J.esTactil) {
      var full = s, estrecho = vw < 620;
      var ABAJO = estrecho ? 220 : 176, LADO = 112;
      var sAbajo = Math.min(vw / J.W, (vh - ABAJO) / J.H);
      var sLados = Math.min(vh / J.H, (vw - 2 * LADO) / J.W);
      if (sAbajo >= full * 0.9) { modo = 'abajo'; s = sAbajo; arriba = Math.max(0, Math.round((vh - ABAJO - J.H * s) / 2)); }
      else if (sLados >= full * 0.76) { modo = 'lados'; s = sLados; }
      else modo = 'encima';
      b.classList.toggle('estrecho', estrecho);
      b.classList.toggle('vertical', vh > vw);
    } else if (s >= 2) s = Math.floor(s);
    ['pc', 'abajo', 'lados', 'encima'].forEach(function (m) { b.classList.toggle('modo-' + m, m === modo); });
    J.modoPantalla = modo;
    J.escala = s;
    var cw = Math.floor(J.W * s), ch = Math.floor(J.H * s);
    J.canvas.style.width = cw + 'px';
    J.canvas.style.height = ch + 'px';
    var marco = document.getElementById('marco');
    if (marco) {
      marco.style.alignItems = arriba != null ? 'flex-start' : 'center';
      marco.style.paddingTop = arriba != null ? arriba + 'px' : '0';
    }
    b.style.setProperty('--lado', Math.max(0, Math.floor((vw - cw) / 2)) + 'px');
    b.style.setProperty('--barra', Math.max(0, vh - ch - (arriba || 0)) + 'px');
  };
  // Coordenadas de pantalla -> coordenadas internas del juego
  J.aInterno = function (cx, cy) {
    var r = J.canvas.getBoundingClientRect();
    return { x: (cx - r.left) / r.width * J.W, y: (cy - r.top) / r.height * J.H };
  };

  // ---------------------------------------------------------------- carga
  J.cargados = {};
  var enCurso = {};
  J.clavesDeGrupos = function (grupos) {
    var M = window.MANIFIESTO.grupos, out = [];
    grupos.forEach(function (g) { (M[g] || [g]).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); }); });
    return out;
  };
  // Devuelve una tarea cuyo progreso se calcula con el peso real (bytes) de cada archivo terminado.
  J.cargar = function (claves) {
    var A = window.MANIFIESTO.archivos;
    var tarea = { total: 0, hecho: 0, listo: false, errores: [], n: claves.length, nHecho: 0 };
    var pendientes = [];
    claves.forEach(function (k) {
      var b = A[k] ? A[k][1] : 1;
      tarea.total += b;
      if (J.cargados[k]) { tarea.hecho += b; tarea.nHecho++; } else pendientes.push(k);
    });
    tarea.progreso = function () { return tarea.total ? Math.min(1, tarea.hecho / tarea.total) : 1; };
    var restan = pendientes.length;
    if (!restan) tarea.listo = true;
    function fin(k, ok) {
      tarea.hecho += A[k] ? A[k][1] : 1; tarea.nHecho++;
      if (!ok) { tarea.errores.push(k); if (window.console) console.warn('No se pudo cargar', k); }
      if (--restan === 0) tarea.listo = true;
    }
    pendientes.forEach(function (k) {
      if (!A[k]) { fin(k, false); return; }
      if (enCurso[k]) { enCurso[k].push(fin); return; }
      enCurso[k] = [fin];
      var im = new Image();
      im.onload = function () {
        J.img[k] = im; J.cargados[k] = true;
        var cbs = enCurso[k]; delete enCurso[k];
        cbs.forEach(function (f) { f(k, true); });
      };
      im.onerror = function () {
        var cbs = enCurso[k]; delete enCurso[k];
        cbs.forEach(function (f) { f(k, false); });
      };
      im.src = A[k][0];
    });
    return tarea;
  };

  // ---------------------------------------------------------------- escenas
  J.escena = null;
  J.fundido = { a: 0, objetivo: 0, vel: 4, alCubrir: null };
  J.cambiarEscena = function (e) {
    if (J.escena && J.escena.salir) J.escena.salir();
    J.escena = e;
    if (e && e.entrar) e.entrar();
  };
  // Fundido a negro, cambia la escena y vuelve a aclarar
  J.transicion = function (hacer, vel) {
    J.fundido.vel = vel || 5;
    J.fundido.objetivo = 1;
    J.fundido.alCubrir = hacer;
  };

  // ---------------------------------------------------------------- guardado
  var CLAVE = 'tigreVenado_partida_v1', CLAVE_OP = 'tigreVenado_opciones_v1';
  J.partidaNueva = function () {
    return { v: 1, lugar: 'pueblo', spawn: 'plaza', x: null, y: null, dir: 'down',
      visitados: { plaza: true }, piezas: {}, entregadas: {}, pistas: {}, guinos: {}, banderas: {}, logros: {}, segundos: 0 };
  };
  J.hayPartida = function () {
    try { return !!localStorage.getItem(CLAVE); } catch (e) { return false; }
  };
  J.guardar = function () {
    if (!J.partida) return false;
    try { localStorage.setItem(CLAVE, JSON.stringify(J.partida)); return true; } catch (e) { return false; }
  };
  J.cargarPartida = function () {
    try {
      var s = localStorage.getItem(CLAVE);
      if (!s) return null;
      var p = JSON.parse(s);
      if (!p || p.v !== 1) return null;
      ['visitados', 'piezas', 'entregadas', 'pistas', 'guinos', 'banderas', 'logros'].forEach(function (k) { if (!p[k]) p[k] = {}; });
      if (p.banderas.intro) p.banderas.honda = true;   // partidas de versiones anteriores
      return p;
    } catch (e) { return null; }
  };
  J.borrarPartida = function () {
    try { localStorage.removeItem(CLAVE); } catch (e) { }
  };
  J.opciones = { volumen: 0.7, silencio: false, subtitulos: true, textoGrande: false, flecha: true, dispositivo: null };
  J.cargarOpciones = function () {
    try {
      var s = localStorage.getItem(CLAVE_OP);
      if (s) { var o = JSON.parse(s); for (var k in J.opciones) if (k in o) J.opciones[k] = o[k]; }
    } catch (e) { }
  };
  J.guardarOpciones = function () {
    try { localStorage.setItem(CLAVE_OP, JSON.stringify(J.opciones)); } catch (e) { }
  };

  // ---------------------------------------------------------------- utilidades
  J.rect = function (ctx, x, y, w, h, c) { ctx.fillStyle = J.C[c] || c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  // Caja retro: borde grueso (negro + oro + café) y fondo noche
  J.caja = function (ctx, x, y, w, h, opts) {
    opts = opts || {};
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    J.rect(ctx, x, y, w, h, 'negro');
    J.rect(ctx, x + 1, y + 1, w - 2, h - 2, opts.borde || 'oro');
    J.rect(ctx, x + 3, y + 3, w - 6, h - 6, opts.borde2 || 'cafe');
    J.rect(ctx, x + 4, y + 4, w - 8, h - 8, opts.fondo || 'noche');
    if (!opts.liso) {
      J.rect(ctx, x + 4, y + 4, w - 8, 1, 'violeta');
      J.rect(ctx, x + 2, y + 1, 1, 1, 'oro_claro'); J.rect(ctx, x + 1, y + 2, 1, 1, 'oro_claro');
    }
  };
  J.dentroPoligono = function (x, y, pts) {
    var dentro = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) dentro = !dentro;
    }
    return dentro;
  };
  J.choca = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };
  J.revolver = function (arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  };

  // Datos de carga sin repetir hasta agotarlos
  var bolsaDatos = [];
  J.siguienteDato = function () {
    if (!bolsaDatos.length) bolsaDatos = J.revolver(window.DATOS_CARGA.slice());
    return bolsaDatos.pop();
  };
})();
