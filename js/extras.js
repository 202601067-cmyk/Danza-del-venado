// Expansión: flecha de objetivo, logros, minijuegos (reparto, ritmo, pasos, trivia), escondite y noche.
(function () {
  'use strict';
  var J = window.J;
  var E = function () { return J.entrada; };
  function cerrarOverlay(o) { var i = J.overlays.indexOf(o); if (i >= 0) J.overlays.splice(i, 1); }
  function revolver(a) { return J.revolver(a.slice()); }
  function tocoEn(r) { var t = E().toque; return t && t.x >= r.x && t.x < r.x + r.w && t.y >= r.y && t.y < r.y + r.h; }
  function fondoOscuro(ctx, a) { ctx.globalAlpha = a == null ? 0.82 : a; J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1; }

  // ================================================================ LOGROS
  var toasts = [];
  J.logro = function (id) {
    var P = J.partida; if (!P) return;
    if (!P.logros) P.logros = {};
    if (P.logros[id]) return;
    var L = window.LOGROS.filter(function (l) { return l.id === id; })[0]; if (!L) return;
    P.logros[id] = true; J.guardar();
    toasts.push({ txt: L.n, t: 3.6 });
    J.audio.sfx('elegir');
  };
  J.contarLogros = function () { var P = J.partida, n = 0; for (var k in (P.logros || {})) if (P.logros[k]) n++; return n; };
  J.dibujarToasts = function (ctx, dt) {
    var y = J.H - 34;
    toasts.forEach(function (t) {
      t.t -= dt;
      var w = J.anchoTexto('¡Logro! ' + t.txt) + 36;
      ctx.globalAlpha = Math.max(0, Math.min(1, t.t * 2));
      J.caja(ctx, 6, y, w, 26, { borde: 'oro', fondo: 'vino', liso: true });
      if (J.img.obj2_medalla) ctx.drawImage(J.img.obj2_medalla, 0, 0, 48, 56, 11, y + 4, 16, 18);
      J.texto(ctx, '¡Logro! ' + t.txt, 30, y + 7, 'oro_claro');
      ctx.globalAlpha = 1; y -= 30;
    });
    toasts = toasts.filter(function (t) { return t.t > 0; });
  };
  J.abrirLogros = function () {
    var P = J.partida, items = [];
    window.LOGROS.forEach(function (L, i) {
      var tiene = P.logros && P.logros[L.id];
      items.push({ x: 20 + (i % 2) * 222, y: 30 + Math.floor(i / 2) * 22, w: 216, h: 20,
        dibujar: function (ctx, it, sel) {
          J.caja(ctx, it.x, it.y, it.w, it.h, { borde: sel ? 'buganvilia' : (tiene ? 'oro' : 'piedra'), fondo: tiene ? 'violeta' : 'negro', liso: true });
          J.texto(ctx, (tiene ? '★ ' : '· ') + L.n, it.x + 8, it.y + 4, tiene ? 'oro_claro' : 'piedra_clara');
        } });
    });
    return J.abrirMenu({ titulo: 'LOGROS ' + J.contarLogros() + '/' + window.LOGROS.length, items: items, cols: 2, caja: [10, 6, J.W - 20, J.H - 12], teclaCierre: 'logros',
      extra: function (ctx, m) {
        var L = window.LOGROS[m.sel];
        J.texto(ctx, L.d, J.W / 2, 186, 'cal', { centro: true, sombra: 'negro' });
      }, pie: J.esTactil ? '× para cerrar' : 'L o Esc: cerrar' });
  };

  // ================================================================ PREGUNTA (Sí / No)
  J.preguntar = function (texto, ops, cb) {
    var sel = 0, t = 0;
    var BT = ops.map(function (op, i) { return { x: 140 + i * 104, y: 150, w: 96, h: 26, txt: op }; });
    var o = { bloquea: true,
      actualizar: function (dt) {
        t += dt;
        if (E().pulsado('izq') || E().pulsado('der')) { sel = 1 - sel; J.audio.sfx('mover'); }
        var e = -1;
        BT.forEach(function (b, i) { if (tocoEn(b)) e = i; });
        if (t > 0.25 && E().pulsado('accion')) e = sel;
        if (E().pulsado('atras')) e = ops.length - 1;
        if (e < 0) return;
        cerrarOverlay(o); J.audio.sfx('elegir'); cb(e);
      },
      dibujar: function (ctx) {
        fondoOscuro(ctx, 0.55);
        J.caja(ctx, 120, 104, 240, 84);
        J.texto(ctx, texto, J.W / 2, 118, 'oro_claro', { centro: true });
        BT.forEach(function (b, i) {
          var s = i === sel;
          J.caja(ctx, b.x, b.y, b.w, b.h, { borde: s ? 'buganvilia' : 'oro', fondo: s ? 'violeta' : 'noche', liso: true });
          J.texto(ctx, b.txt, b.x + b.w / 2, b.y + 7, s ? 'oro_claro' : 'cal', { centro: true });
        });
      } };
    J.overlays.push(o); J.audio.sfx('abrir');
  };

  // ================================================================ OBJETIVO (flecha)
  var NPC_LUGAR = function (id) {
    var r = null;
    (window.NPCS_PUEBLO || []).forEach(function (n) { if (n.id === id) r = { lugar: 'pueblo', x: n.x, y: n.y - 20 }; });
    if (r) return r;
    for (var z in window.ZONAS) (window.ZONAS[z].npcs || []).forEach(function (n) { if (n.id === id) r = { lugar: z, x: n.x, y: n.y - 20 }; });
    return r;
  };
  // a quién: con artículo, para armar frases como «Hablá con la abuela» o «Llevale ... al Tigre»
  var QUIEN = { abuela: 'la abuela', tigre: 'el Tigre (Juanchi)', venado: 'el Venado', viejo: 'el Viejo', vieja: 'la Vieja',
    talaxte: 'Talaxte', maldiorin: 'Maldiorín', tamborero: 'el tamborero', abuelito: 'el abuelito', mayordoma: 'la mayordoma' };
  var CORTO = { abuela: 'Abuela', tigre: 'Tigre', venado: 'Venado', viejo: 'Viejo', vieja: 'Vieja', talaxte: 'Talaxte',
    maldiorin: 'Maldiorín', tamborero: 'Tamborero', abuelito: 'Abuelito', mayordoma: 'Mayordoma' };
  function conQuien(id) { return QUIEN[id] || window.NPCS[id].nombre; }
  function aQuien(id) { var q = conQuien(id); return q.indexOf('el ') === 0 ? 'al ' + q.slice(3) : 'a ' + q; }
  var JEFE_NOMBRE = { siguanaba: 'la Siguanaba', cipitio: 'el Cipitío', cadejo: 'el Cadejo negro' };
  var LUGAR_EN = { quebrada: 'en la quebrada', cueva: 'en la cueva', azotea: 'en la azotea', bosque: 'en el bosque',
    funcion: 'en el escenario', taller: 'en el taller', finca: 'en la finca', semillero: 'en la escuela',
    casa_abuela: 'en la casa de la abuela', casa_tamborero: 'en la casa del tamborero', casa_viejos: 'en la casa de los viejos', iglesia: 'en la iglesia' };

  // Objetivo actual: meta (qué hay que hacer) + dónde. La guía (paso concreto) la arma J.guiaHacia.
  J.objetivo = function () {
    var P = J.partida, PZ = window.PIEZAS, o;
    var npc = function (id, texto) { o = NPC_LUGAR(id); return o && { lugar: o.lugar, x: o.x, y: o.y, texto: texto, npc: id }; };
    if (!P.banderas.intro) return npc('abuela', 'Hablá con la abuela, en la plaza');
    if (P.banderas.final) {
      if (!P.visitados.museo_1) return { lugar: 'museo_1', x: 240, y: 200, texto: 'Visitá el museo: ¡ya abrió!' };
      return null;
    }
    // con todas las piezas, la danza empieza en la iglesia
    if (J.contarPiezas() >= J.total()) return npc('mayordoma', 'Llevá todo a la iglesia: la mayordoma empieza la danza');
    // orden de la guía: primero lo del Viejo (la Siguanaba está en la quebrada) y después la cueva del Cipitío, que se entra pasando la quebrada
    var PRIMERO = ['mascara_viejo', 'fusil', 'mascara_tigre'];
    var orden = PRIMERO.concat(window.ORDEN_PIEZAS.filter(function (k) { return !PZ[k].secreto && PRIMERO.indexOf(k) < 0; }));
    for (var i = 0; i < orden.length; i++) {
      var k = orden[i];
      if (P.piezas[k] && !P.entregadas[k] && PZ[k].dueno) { var r = npc(PZ[k].dueno, 'Llevale ' + PZ[k].nombre + ' ' + aQuien(PZ[k].dueno)); if (r) return r; }
    }
    for (i = 0; i < orden.length; i++) {
      k = orden[i];
      if (!P.piezas[k] && P.pistas[k]) {
        var a = PZ[k].area, en = LUGAR_EN[PZ[k].lugar] || '';
        var jefe = PZ[k].jefe && !P.banderas['jefe_' + PZ[k].jefe];
        return { lugar: PZ[k].lugar, x: a.x + a.w / 2, y: a.y + a.h / 2, pieza: k, jefe: jefe ? PZ[k].jefe : null,
          texto: jefe ? 'Vencé a ' + JEFE_NOMBRE[PZ[k].jefe] + ' ' + en + ' (tiene ' + PZ[k].nombre + ')' : 'Buscá ' + PZ[k].nombre + ' ' + en };
      }
    }
    var gente = ['viejo', 'tigre', 'tamborero', 'venado', 'vieja', 'talaxte', 'maldiorin', 'abuelito', 'mayordoma'];
    for (i = 0; i < gente.length; i++) {
      if (!P.banderas['a_' + gente[i]]) { var g = npc(gente[i], 'Hablá con ' + conQuien(gente[i])); if (g) return g; }
    }
    return npc('abuela', 'Preguntale a la abuela qué falta');
  };

  var POR = { izq: 'por la izquierda', der: 'por la derecha', arr: 'por arriba', aba: 'por abajo' };
  var RUMBO = { izq: 'por el oeste (izquierda)', der: 'por el este (derecha)', arr: 'por el norte (arriba)', aba: 'por el sur (abajo)' };
  var HACIA = { quebrada: 'la quebrada', taller: 'el taller del mascarero', bosque: 'el bosque', funcion: 'el escenario', finca: 'la finca',
    cueva: 'la cueva de cristales', museo_1: 'la Sala 1', museo_2: 'la Sala 2', museo_3: 'la Sala 3', museo_4: 'la Sala 4' };
  function aLugar(z) { var n = HACIA[z] || nombreLugar(z); return n.indexOf('el ') === 0 ? 'al ' + n.slice(3) : 'a ' + n; }
  var PUERTA = { casa_abuela: ['Entrá a la casa de la abuela', 'Casa'], casa_tamborero: ['Entrá a la casa del tamborero', 'Casa'],
    casa_viejos: ['Entrá a la casa del Viejo y la Vieja', 'Casa'], iglesia: ['Entrá a la iglesia', 'Iglesia'], museo: ['Entrá al museo', 'Museo'],
    pupuseria: ['Entrá a la pupusería', 'Pupusería'], escalera: ['Subí por la escalera a la azotea', 'Escalera'], semillero: ['Entrá a la escuela (semillero)', 'Escuela'] };
  function nombreLugar(z) { return z === 'pueblo' ? 'el pueblo' : (window.ZONAS[z] ? window.ZONAS[z].nombre : z); }

  // Paso concreto desde el lugar actual: punto al que apunta la flecha, texto y etiqueta corta
  J.guiaHacia = function (m, obj) {
    if (!obj) return null;
    var cur = m.lugar, dest = obj.lugar, tecla = J.esTactil ? 'A' : 'E';
    var cen = function (s) { return { x: s.x + s.w / 2, y: s.y + s.h / 2 }; };
    if (cur === dest) {
      var g = { x: obj.x, y: obj.y };
      if (obj.npc) { g.paso = 'Está aquí: seguí la flecha y presioná ' + tecla + ' para hablar'; g.etiq = CORTO[obj.npc]; }
      else if (obj.pieza) { g.paso = 'Está por aquí: buscá el brillo y presioná ' + tecla; g.etiq = '?'; }
      else g.paso = 'Ya llegaste';
      return g;
    }
    if (cur === 'pueblo') {
      var D = window.DATOS_PUEBLO;
      var salida = function (a) {
        var s = D.salidas.filter(function (q) { return q.a === a; })[0]; if (!s) return null;
        var c = cen(s); c.paso = 'Salí ' + RUMBO[s.dir] + ' hacia ' + (HACIA[a] || nombreLugar(a)); c.etiq = 'Salida'; return c;
      };
      var puerta = function (id) {
        var p = D.puertas.filter(function (q) { return q.id === id; })[0]; if (!p) return null;
        var c = cen(p), t = PUERTA[id] || ['Entrá a ' + (p.etiqueta || id), 'Puerta']; c.paso = t[0]; c.etiq = t[1]; return c;
      };
      if (dest === 'cueva') { var q = salida('quebrada'); if (q) q.paso += ' (la cueva está al fondo)'; return q; }
      if (dest === 'azotea') return puerta('escalera');
      if (dest.indexOf('museo') === 0) return puerta('museo');
      var inv = null; for (var k in window.PUERTA_A_ZONA) if (window.PUERTA_A_ZONA[k] === dest) inv = k;
      if (inv) return puerta(inv);
      return salida(dest);
    }
    var S = m.salidas;
    var pick = function (a) {
      var s = S.filter(function (q) { return q.a === a; })[0]; if (!s) return null;
      var c = cen(s), por = POR[s.flecha] || '';
      if (a === 'pueblo') { c.paso = (window.ZONAS[cur] && window.ZONAS[cur].interior ? 'Salí ' + por + ' al pueblo' : 'Volvé al pueblo ' + por); c.etiq = 'Pueblo'; }
      else { c.paso = 'Andá ' + por + ' ' + aLugar(a); c.etiq = s.etiqueta || nombreLugar(a); }
      return c;
    };
    if (cur === 'quebrada' && dest === 'cueva') return pick('cueva');
    if (cur === 'cueva') return pick('quebrada');
    if (cur.indexOf('museo_') === 0 && dest.indexOf('museo_') === 0) return pick(dest);
    return pick('pueblo');
  };
  // compatibilidad: solo el punto
  J.rutaHacia = function (m, obj) { return J.guiaHacia(m, obj); };

  // aviso «NUEVO OBJETIVO» cuando cambia la meta
  var metaPrev = null, avisoHasta = 0, avisoTxt = '', avisoNuevo = false;
  J.reiniciarObjetivo = function () { metaPrev = null; avisoHasta = 0; };

  J.dibujarObjetivo = function (ctx, m) {
    if (!J.opciones.flecha || J.overlays.length) return;
    if (m.combate && m.combate.estado !== 'fin') return;
    if (J.partida.banderas.escondite === 'jugando') return;
    var obj = J.objetivo(); if (!obj) return;
    var p = J.guiaHacia(m, obj); if (!p) return;
    // ¿cambió la meta?
    if (obj.texto !== metaPrev) {
      // solo se anuncia cuando la meta CAMBIA (al cargar ya se ve en el cuadro)
      avisoNuevo = metaPrev !== null; metaPrev = obj.texto; avisoTxt = obj.texto; avisoHasta = avisoNuevo ? J.t + 4 : 0;
      if (avisoNuevo) J.audio.sfx('elegir');
    }
    var sx = p.x - m.cam.x, sy = p.y - m.cam.y, b = Math.round(Math.sin(J.t * 6) * 2);
    var dentro = sx > 12 && sx < J.W - 12 && sy > 30 && sy < J.H - 12;
    if (dentro) {
      J.texto(ctx, '↓', sx - 3, sy - 34 + b, 'oro_claro', { sombra: 'negro' });
      if (p.etiq) J.texto(ctx, p.etiq, Math.max(4 + J.anchoTexto(p.etiq) / 2, Math.min(J.W - 4 - J.anchoTexto(p.etiq) / 2, sx)), sy - 47 + b, 'cal', { centro: true, sombra: 'negro' });
    } else {
      var cx = Math.max(14, Math.min(J.W - 18, sx)), cy = Math.max(62, Math.min(J.H - 18, sy));
      var dx = sx - (m.jug.x - m.cam.x), dy = sy - (m.jug.y - m.cam.y);
      var gl = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? '→' : '←') : (dy > 0 ? '↓' : '↑');
      J.rect(ctx, cx - 7, cy - 3, 15, 15, 'negro'); J.rect(ctx, cx - 6, cy - 2, 13, 13, 'vino');
      J.texto(ctx, gl, cx - 3, cy - 1 + (gl === '↑' || gl === '↓' ? b / 2 : 0), 'oro_claro');
      if (p.etiq) {
        var ew = J.anchoTexto(p.etiq), ex = Math.max(4 + ew / 2, Math.min(J.W - 4 - ew / 2, cx)), ey = cy > J.H - 40 ? cy - 16 : cy + 14;
        J.texto(ctx, p.etiq, ex, ey, 'cal', { centro: true, sombra: 'negro' });
      }
    }
    // cuadro: meta y paso
    var l1 = '★ ' + obj.texto, l2 = p.paso ? '» ' + p.paso : '';
    var lineas2 = l2 ? J.envolver(l2, 440, 1) : [];
    var w = Math.min(J.W - 8, Math.max(J.anchoTexto(l1), lineas2.reduce(function (a, l) { return Math.max(a, J.anchoTexto(l)); }, 0)) + 10);
    var h = 14 + lineas2.length * 12;
    ctx.globalAlpha = 0.9; J.rect(ctx, 4, 29, w, h, 'negro'); ctx.globalAlpha = 1;
    J.rect(ctx, 4, 29, 2, h, 'oro');
    J.texto(ctx, l1, 9, 30, 'oro_claro');
    lineas2.forEach(function (l, i) { J.texto(ctx, l, 9, 42 + i * 12, 'cal'); });
    // aviso grande al cambiar
    var aviso = avisoHasta - J.t;
    if (aviso > 0) {
      var al = Math.min(1, aviso / 0.5), tw = Math.min(J.W - 40, J.anchoTexto(avisoTxt) + 24), bx = Math.round((J.W - tw) / 2), by = 112;
      ctx.globalAlpha = al;
      J.caja(ctx, bx, by, tw, 40, { borde: 'oro', fondo: 'vino', liso: true });
      J.texto(ctx, avisoNuevo ? '¡NUEVO OBJETIVO!' : 'OBJETIVO', J.W / 2, by + 6, 'oro_claro', { centro: true, sombra: 'negro' });
      J.texto(ctx, avisoTxt, J.W / 2, by + 22, 'cal', { centro: true, sombra: 'negro' });
      ctx.globalAlpha = 1;
    }
  };

  // ================================================================ MINIJUEGO: REPARTO EN RIMA
  J.minijuegoReparto = function (alTerminar) {
    var rondas = revolver(window.REPARTO).slice(0, 5).map(function (q) { return { a: q.a, ok: q.r[0], ops: revolver(q.r) }; });
    var i = 0, sel = 0, aciertos = 0, fb = null, tfb = 0, fin = false;
    var o = { bloquea: true,
      actualizar: function (dt) {
        if (fin) { if (E().pulsado('accion') || E().pulsado('atras') || E().toque) { cerrarOverlay(o); terminar(); } return; }
        if (fb) { tfb -= dt; if (tfb <= 0 || E().pulsado('accion') || E().toque) { fb = null; i++; sel = 0; if (i >= rondas.length) { fin = true; J.audio.sfx(aciertos >= 4 ? 'victoria' : 'cerrar'); } } return; }
        var R = rondas[i];
        if (E().pulsado('aba')) { sel = (sel + 1) % 3; J.audio.sfx('mover'); }
        if (E().pulsado('arr')) { sel = (sel + 2) % 3; J.audio.sfx('mover'); }
        var elegido = -1;
        for (var k = 0; k < 3; k++) if (tocoEn({ x: 40, y: 122 + k * 34, w: 400, h: 30 })) elegido = k;
        if (E().pulsado('accion')) elegido = sel;
        if (elegido >= 0) {
          sel = elegido;
          var bien = R.ops[elegido] === R.ok;
          if (bien) { aciertos++; J.audio.sfx('risas'); fb = '¡Eso! Rima: «' + R.a + ' ' + R.ok + '»'; }
          else { J.audio.sfx('error'); fb = 'Mmm... no rima. Era: «' + R.ok + '»'; }
          tfb = 2.2;
        }
      },
      dibujar: function (ctx) {
        fondoOscuro(ctx);
        J.caja(ctx, 14, 10, J.W - 28, J.H - 20);
        J.texto(ctx, 'EL REPARTO DEL TIGRE · ronda ' + Math.min(i + 1, rondas.length) + '/' + rondas.length, J.W / 2, 18, 'oro_claro', { centro: true, sombra: 'vino' });
        if (J.img.ret_viejo) ctx.drawImage(J.img.ret_viejo, 30, 36);
        if (fin) {
          J.texto(ctx, 'Le atinaste a ' + aciertos + ' de ' + rondas.length + ' rimas.', 260, 60, 'cal', { centro: true });
          J.texto(ctx, aciertos >= 4 ? '¡Repartidor oficial!' : '¡Casi! Practicá otra vez con el Viejo.', 260, 80, aciertos >= 4 ? 'oro' : 'lila_claro', { centro: true });
          J.texto(ctx, '(En la danza real los versos se improvisan con la gente del público.)', J.W / 2, 140, 'lila_claro', { centro: true });
          return;
        }
        var R = rondas[i];
        J.envolver('El Viejo dice: «' + R.a + '...»', 330, 1).forEach(function (l, k) { J.texto(ctx, l, 106, 50 + k * 13, 'cal', { sombra: 'negro' }); });
        J.texto(ctx, '¿Qué sigue para que rime?', 106, 82, 'lila_claro');
        R.ops.forEach(function (op, k) {
          var s = k === sel && !fb;
          J.caja(ctx, 40, 122 + k * 34, 400, 30, { borde: s ? 'buganvilia' : 'oro', fondo: s ? 'violeta' : 'noche', liso: true });
          J.texto(ctx, op, 52, 130 + k * 34, s ? 'oro_claro' : 'cal');
        });
        if (fb) { J.rect(ctx, 30, 228, J.W - 60, 18, 'negro'); J.texto(ctx, fb, J.W / 2, 231, fb.charAt(0) === '¡' ? 'oro_claro' : 'lila_claro', { centro: true }); }
      } };
    function terminar() {
      J.partida.banderas.reparto_mejor = Math.max(J.partida.banderas.reparto_mejor || 0, aciertos);
      if (aciertos >= 4) J.logro('repartidor');
      J.guardar();
      J.decir([['viejo', aciertos >= 4 ? '¡Ja! Ya podés repartir al Tigre conmigo. Bueno, la Vieja te va a tener celos.' : '¡No te agüités! El reparto se aprende viendo a la gente y riéndose con ella.']], alTerminar);
    }
    J.overlays.push(o); J.audio.sfx('abrir');
  };

  // ================================================================ MINIJUEGO: RITMO DEL TAMBOR
  J.minijuegoRitmo = function (alTerminar) {
    var BPM = 96, beat = 60 / BPM;
    var patron = [0, 1, 2, 3, 4, 4.5, 5, 6, 7, 8, 8.5, 9, 10, 11, 12, 13];  // pochín, pochín...
    var notas = patron.map(function (b) { return { t: 2 + b * beat, estado: 0 }; });
    var t = 0, puntos = 0, fb = '', tfb = 0, fin = false, VEL = 120, HX = 110;
    var o = { bloquea: true,
      actualizar: function (dt) {
        if (fin) { if (t > 0.6 && (E().pulsado('accion') || E().pulsado('atras') || E().toque)) { cerrarOverlay(o); terminar(); } t += dt; return; }
        t += dt; tfb = Math.max(0, tfb - dt);
        if (Math.floor(t / beat) !== Math.floor((t - dt) / beat) && t < notas[notas.length - 1].t + 1) J.audio.sfx('tic');
        if (E().pulsado('accion') || E().toque) {
          var mejor = null, md = 9;
          notas.forEach(function (n) { if (n.estado === 0) { var d = Math.abs(n.t - t); if (d < md) { md = d; mejor = n; } } });
          if (mejor && md < 0.2) {
            mejor.estado = 1; puntos++; J.audio.sfx('pochin');
            fb = md < 0.09 ? '¡POCHÍN!' : 'Bien'; tfb = 0.5;
          } else { fb = '...'; tfb = 0.3; J.audio.sfx('mover'); }
        }
        notas.forEach(function (n) { if (n.estado === 0 && t - n.t > 0.2) { n.estado = 2; fb = 'Fallo'; tfb = 0.4; } });
        if (t > notas[notas.length - 1].t + 1.2) { fin = true; t = 0; J.audio.sfx(puntos >= 12 ? 'victoria' : 'cerrar'); }
      },
      dibujar: function (ctx) {
        fondoOscuro(ctx, 0.88);
        J.caja(ctx, 14, 10, J.W - 28, J.H - 20);
        J.texto(ctx, 'POCHÍN, POCHÍN · el tambor abre la danza', J.W / 2, 18, 'oro_claro', { centro: true, sombra: 'vino' });
        if (J.img.ret_tamborero) ctx.drawImage(J.img.ret_tamborero, 30, 40);
        if (fin) {
          J.texto(ctx, 'Tocaste bien ' + puntos + ' de ' + notas.length + ' golpes.', 270, 70, 'cal', { centro: true });
          J.texto(ctx, puntos >= 12 ? '¡Tamborero honorario!' : 'Hay que practicar más, pero vas bien.', 270, 92, puntos >= 12 ? 'oro' : 'lila_claro', { centro: true });
          return;
        }
        var y = 150;
        J.rect(ctx, 30, y - 2, J.W - 60, 36, 'violeta'); J.rect(ctx, 30, y - 2, J.W - 60, 1, 'lila');
        for (var k = 0; k < 3; k++) J.rect(ctx, HX - 15 + k, y - 4 + k, 30 - k * 2, 40 - k * 2, k === 2 ? 'oro_claro' : 'oro');
        J.rect(ctx, HX - 12, y - 1, 24, 34, 'violeta');
        notas.forEach(function (n) {
          var x = HX + (n.t - t) * VEL;
          if (x < 20 || x > J.W - 20 || n.estado === 1) return;
          var im = J.img.pieza_tambor;
          ctx.globalAlpha = n.estado === 2 ? 0.35 : 1;
          if (im) ctx.drawImage(im, 0, 0, 32, 32, Math.round(x - 14), y + 2, 28, 28);
          ctx.globalAlpha = 1;
        });
        if (tfb > 0) J.texto(ctx, fb, HX, y + 44, fb === 'Fallo' || fb === '...' ? 'lila' : 'oro_claro', { centro: true, k: 2, sombra: 'negro' });
        J.texto(ctx, J.esTactil ? 'Tocá la pantalla cuando el tambor llegue al círculo' : 'Presioná E cuando el tambor llegue al círculo', J.W / 2, 226, 'lila_claro', { centro: true });
        J.texto(ctx, 'Golpes: ' + puntos, 270, 60, 'cal');
      } };
    o.prueba = function () { return { t: t, notas: notas.map(function (n) { return n.t; }), fin: fin, puntos: puntos }; };
    function terminar() {
      J.partida.banderas.ritmo_mejor = Math.max(J.partida.banderas.ritmo_mejor || 0, puntos);
      if (puntos >= 12) J.logro('tamborero');
      J.guardar();
      J.decir([['tamborero', puntos >= 12 ? '¡Eso es! Cuando yo era cipote, ese pochín pochín era saber que venían las fiestas.' : 'Va, va. Se aprende viendo y oyendo, como aprendimos todos.']], alTerminar);
    }
    J.overlays.push(o); J.audio.sfx('abrir');
  };

  // ================================================================ MINIJUEGO: PASOS DEL SEMILLERO
  J.minijuegoPasos = function (alTerminar) {
    var DIRS = ['izq', 'arr', 'der', 'aba'], FL = { izq: '←', arr: '↑', der: '→', aba: '↓' }, NOTA = { izq: 523, arr: 659, der: 784, aba: 440 };
    var largos = [3, 4, 5, 6], ronda = 0, seq = [], idx = 0, fase = 'mostrar', t = 0, fb = '', fin = false;
    var BTN = { izq: { x: 150, y: 196, w: 44, h: 36 }, arr: { x: 200, y: 176, w: 44, h: 36 }, aba: { x: 200, y: 214, w: 44, h: 36 }, der: { x: 250, y: 196, w: 44, h: 36 } };
    function nueva() { seq = []; for (var k = 0; k < largos[ronda]; k++) seq.push(DIRS[Math.floor(Math.random() * 4)]); idx = 0; fase = 'mostrar'; t = 0; }
    nueva();
    var o = { bloquea: true,
      actualizar: function (dt) {
        t += dt;
        if (fin) { if (t > 0.5 && (E().pulsado('accion') || E().pulsado('atras') || E().toque)) { cerrarOverlay(o); terminar(); } return; }
        if (fase === 'mostrar') {
          var k = Math.floor(t / 0.6);
          if (k !== Math.floor((t - dt) / 0.6) && k < seq.length) J.audio.nota(NOTA[seq[k]]);
          if (t > seq.length * 0.6 + 0.3) { fase = 'turno'; t = 0; idx = 0; }
          return;
        }
        if (fase === 'pausa') { if (t > 1.1) { if (fb === 'ok') { ronda++; if (ronda >= largos.length) { fin = true; t = 0; J.audio.sfx('victoria'); return; } } nueva(); } return; }
        var d = null;
        DIRS.forEach(function (q) { if (E().pulsado(q) || tocoEn(BTN[q])) d = q; });
        if (!d) return;
        J.audio.nota(NOTA[d]);
        if (d === seq[idx]) { idx++; if (idx >= seq.length) { fb = 'ok'; fase = 'pausa'; t = 0; J.audio.sfx('elegir'); } }
        else { fb = 'mal'; fase = 'pausa'; t = 0; J.audio.sfx('error'); }
      },
      dibujar: function (ctx) {
        fondoOscuro(ctx, 0.86);
        J.caja(ctx, 14, 10, J.W - 28, J.H - 20);
        J.texto(ctx, 'PASOS DEL SEMILLERO · ronda ' + Math.min(ronda + 1, largos.length) + '/' + largos.length, J.W / 2, 18, 'oro_claro', { centro: true, sombra: 'vino' });
        var im = J.img.spr_vecina3;
        if (fin) {
          J.texto(ctx, '¡Aprendiste los pasos!', J.W / 2, 90, 'oro', { centro: true, k: 2 });
          J.texto(ctx, 'Así se aprende la danza: viendo y repitiendo.', J.W / 2, 130, 'cal', { centro: true });
          return;
        }
        if (fase === 'mostrar') {
          var k = Math.floor(t / 0.6), d = seq[k];
          J.texto(ctx, 'Mirá los pasos de la cipota...', J.W / 2, 40, 'cal', { centro: true });
          if (im) J.dibujarPersonaje(ctx, im, J.W / 2, 132 - (d ? 6 : 0), d === 'izq' ? 'left' : (d === 'der' ? 'right' : (d === 'arr' ? 'up' : 'down')), d ? 1 : 0);
          if (d && (t % 0.6) < 0.45) J.texto(ctx, FL[d], J.W / 2, 140, 'oro_claro', { centro: true, k: 3, sombra: 'negro' });
        } else {
          J.texto(ctx, fase === 'pausa' ? (fb === 'ok' ? '¡Bien bailado!' : '¡Casi! Otra vez...') : '¡Tu turno! Repetí los pasos (' + idx + '/' + seq.length + ')', J.W / 2, 40, fase === 'pausa' && fb !== 'ok' ? 'lila_claro' : 'oro_claro', { centro: true });
          if (J.img.spr_mar) J.dibujarPersonaje(ctx, J.img.spr_mar, J.W / 2, 132, 'down', 0);
          for (var q in BTN) {
            var b = BTN[q];
            J.caja(ctx, b.x, b.y, b.w, b.h, { borde: 'oro', fondo: 'violeta', liso: true });
            J.texto(ctx, FL[q], b.x + b.w / 2, b.y + 8, 'oro_claro', { centro: true, k: 2 });
          }
        }
      } };
    o.prueba = function () { return { seq: seq, fase: fase, ronda: ronda, fin: fin, idx: idx }; };
    function terminar() {
      J.partida.pistas.cola = true;
      J.logro('pasos'); J.partida.banderas.pasos = true; J.guardar();
      J.decir(window.CHARLAS_EXTRA.nino_hecho, alTerminar);
    }
    J.overlays.push(o); J.audio.sfx('abrir');
  };

  // ================================================================ MINIJUEGO: TRIVIA DEL MUSEO (con medalla)
  J.minijuegoTrivia = function () {
    var preguntas = revolver(window.TRIVIA).slice(0, 8).map(function (q) { return { p: q.p, ok: q.r[0], ops: revolver(q.r) }; });
    var i = 0, sel = 0, aciertos = 0, fb = null, tfb = 0, fin = false, t = 0;
    var o = { bloquea: true,
      actualizar: function (dt) {
        t += dt;
        if (fin) { if (t > 0.8 && (E().pulsado('accion') || E().pulsado('atras') || E().toque)) { cerrarOverlay(o); terminar(); } return; }
        if (fb) { tfb -= dt; if (tfb <= 0 || (tfb < 1.6 && (E().pulsado('accion') || E().toque))) { fb = null; i++; sel = 0; if (i >= preguntas.length) { fin = true; t = 0; J.audio.sfx(aciertos >= 6 ? 'victoria' : 'cerrar'); } } return; }
        var Q = preguntas[i];
        if (E().pulsado('aba')) { sel = (sel + 1) % 3; J.audio.sfx('mover'); }
        if (E().pulsado('arr')) { sel = (sel + 2) % 3; J.audio.sfx('mover'); }
        var e = -1;
        for (var k = 0; k < 3; k++) if (tocoEn({ x: 40, y: 104 + k * 34, w: 400, h: 30 })) e = k;
        if (E().pulsado('accion')) e = sel;
        if (e >= 0) { sel = e; if (Q.ops[e] === Q.ok) { aciertos++; fb = '¡Correcto!'; J.audio.sfx('elegir'); } else { fb = 'Era: ' + Q.ok; J.audio.sfx('error'); } tfb = 2.2; }
      },
      dibujar: function (ctx) {
        fondoOscuro(ctx, 0.86);
        J.caja(ctx, 14, 10, J.W - 28, J.H - 20, { borde: 'turquesa' });
        J.texto(ctx, 'TRIVIA DEL MUSEO · pregunta ' + Math.min(i + 1, preguntas.length) + '/' + preguntas.length, J.W / 2, 18, 'oro_claro', { centro: true, sombra: 'vino' });
        if (fin) {
          var gana = aciertos >= 6;
          J.texto(ctx, 'Acertaste ' + aciertos + ' de ' + preguntas.length + '.', J.W / 2, 44, 'cal', { centro: true });
          if (gana && J.img.obj2_medalla) {
            var m = J.img.obj2_medalla, s = 2 + Math.min(1, t) * 0;
            ctx.drawImage(m, 0, 0, 48, 56, J.W / 2 - 48, 66, 96, 112);
            J.texto(ctx, 'MEDALLA: Guardián de la tradición', J.W / 2, 190, 'oro', { centro: true });
          } else J.texto(ctx, 'Necesitás 6 para la medalla. ¡Leé las fichas y volvé a intentarlo!', J.W / 2, 100, 'lila_claro', { centro: true });
          return;
        }
        var Q = preguntas[i];
        J.envolver(Q.p, 400, 1).forEach(function (l, k) { J.texto(ctx, l, J.W / 2, 50 + k * 14, 'cal', { centro: true, sombra: 'negro' }); });
        Q.ops.forEach(function (op, k) {
          var s = k === sel && !fb, ok = fb && op === Q.ok;
          J.caja(ctx, 40, 104 + k * 34, 400, 30, { borde: ok ? 'pasto' : (s ? 'buganvilia' : 'oro'), fondo: ok ? 'verde_osc' : (s ? 'violeta' : 'noche'), liso: true });
          J.texto(ctx, op, 52, 112 + k * 34, s || ok ? 'oro_claro' : 'cal');
        });
        if (fb) J.texto(ctx, fb, J.W / 2, 216, fb === '¡Correcto!' ? 'oro_claro' : 'lila_claro', { centro: true, sombra: 'negro' });
      } };
    function terminar() {
      J.partida.banderas.trivia_mejor = Math.max(J.partida.banderas.trivia_mejor || 0, aciertos);
      if (aciertos >= 6) J.logro('guardian');
      J.guardar();
    }
    J.overlays.push(o); J.audio.sfx('abrir');
  };

  // ================================================================ ESCONDITE CON LOS PERRITOS
  J.empezarEscondite = function () {
    var P = J.partida, s = revolver(window.ESCONDITES);
    P.banderas.escondite = 'jugando';
    P.escondite = { talaxte: s[0], maldiorin: s[1], hallados: {} };
    J.guardar();
    J.subtitulo('Contando: uno, dos, tres... ¡diez! ¡A buscar!', 3);
    if (J.escena && J.escena.esPueblo) J.escena.aplicarEscondite();
  };

  // ================================================================ NOCHE DEL 3 DE MAYO (pólvora)
  J.Polvora = function () { this.cohetes = []; this.chispas = []; this.t = 1; };
  J.Polvora.prototype.actualizar = function (dt) {
    var self = this;
    this.t -= dt;
    if (this.t <= 0) {
      this.t = 0.8 + Math.random() * 1.3;
      this.cohetes.push({ x: 40 + Math.random() * (J.W - 80), y: J.H, vy: -170 - Math.random() * 60, alto: 30 + Math.random() * 70 });
    }
    this.cohetes.forEach(function (c) {
      c.y += c.vy * dt;
      if (c.y < c.alto && !c.fin) {
        c.fin = true;
        var cols = ['buganvilia', 'oro_claro', 'turq_claro', 'lila', 'naranja', 'cal'], col = cols[Math.floor(Math.random() * cols.length)];
        for (var k = 0; k < 26; k++) { var a = k / 26 * Math.PI * 2, v = 40 + Math.random() * 40; self.chispas.push({ x: c.x, y: c.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1.3, c: col }); }
        if (Math.random() < 0.6) J.audio.sfx('polvora');
      }
    });
    this.cohetes = this.cohetes.filter(function (c) { return !c.fin; });
    this.chispas.forEach(function (s) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; s.t -= dt; });
    this.chispas = this.chispas.filter(function (s) { return s.t > 0; });
  };
  J.Polvora.prototype.dibujar = function (ctx) {
    this.cohetes.forEach(function (c) { J.rect(ctx, c.x, c.y, 1, 4, 'oro_claro'); });
    this.chispas.forEach(function (s) { ctx.globalAlpha = Math.min(1, s.t); J.rect(ctx, s.x, s.y, 2, 2, s.c); });
    ctx.globalAlpha = 1;
  };
})();
