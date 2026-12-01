// Escena de mundo: el pueblo (mapa de tiles con cámara), las zonas pintadas, los interiores y el museo.
(function () {
  'use strict';
  var J = window.J;
  var FILA = { down: 0, left: 1, right: 2, up: 3 };
  var VEC = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
  var CICLO = [1, 0, 2, 0];

  function dibujarPersonaje(ctx, img, x, y, dir, frame, alfa) {
    if (!img) return;
    ctx.globalAlpha = 0.32 * (alfa == null ? 1 : alfa); ctx.fillStyle = J.C.negro;
    ctx.fillRect(Math.round(x) - 7, Math.round(y) - 1, 14, 3); ctx.fillRect(Math.round(x) - 5, Math.round(y) - 2, 10, 5);
    ctx.globalAlpha = alfa == null ? 1 : alfa;
    ctx.drawImage(img, frame * 32, FILA[dir] * 48, 32, 48, Math.round(x) - 16, Math.round(y) - 45, 32, 48);
    ctx.globalAlpha = 1;
  }
  J.dibujarPersonaje = dibujarPersonaje;
  // Brillo sutil (estrella de 4 puntas que respira)
  J.brillo = function (ctx, x, y, fase) {
    var t = (J.t * 2.2 + (fase || 0)) % 2.2;
    if (t > 1.4) return;
    var s = t < 0.7 ? Math.floor(t * 5) : Math.floor((1.4 - t) * 5);
    x = Math.round(x); y = Math.round(y);
    ctx.globalAlpha = 0.9;
    J.rect(ctx, x - s, y, s * 2 + 1, 1, 'oro_claro'); J.rect(ctx, x, y - s, 1, s * 2 + 1, 'oro_claro');
    J.rect(ctx, x, y, 1, 1, 'cal');
    ctx.globalAlpha = 1;
  };

  function Mundo(lugar, spawn) {
    this.lugar = lugar;
    this.esPueblo = lugar === 'pueblo';
    this.def = this.esPueblo ? window.DATOS_PUEBLO : window.ZONAS[lugar];
    this.cam = { x: 0, y: 0 };
    this.anchoMundo = this.esPueblo ? this.def.w * this.def.tile : J.W;
    this.altoMundo = this.esPueblo ? this.def.h * this.def.tile : J.H;
    this.jug = { x: 0, y: 0, dir: 'down', t: 0, frame: 0, mueve: false };
    this.npcs = []; this.solidos = []; this.inter = []; this.salidas = []; this.piezas = []; this.sueltos = [];
    this.saliendo = false; this.tGuardar = 0; this.banner = 2.8; this.tiempo = 0; this.tSilbido = 2;
    this.subs = { x: J.W / 2, y: 64 };   // subtítulos debajo del cuadro de objetivo
    this.cristales = {};
    this.preparar(spawn);
  }
  var M = Mundo.prototype;

  M.preparar = function (spawn) {
    var self = this, d = this.def, P = J.partida;
    var sp = null;
    if (Array.isArray(spawn)) sp = spawn;
    else if (this.esPueblo) { var s = d.spawns[spawn] || d.spawns.plaza; sp = [s[0], s[1], spawn && spawn.indexOf('desde_') === 0 ? null : 'down']; }
    else sp = d.aparecer[spawn] || d.aparecer.defecto;
    this.jug.x = sp[0]; this.jug.y = sp[1];
    this.jug.dir = sp[2] || this.dirDeSpawn(spawn) || 'down';

    if (this.esPueblo) {
      d.objetos.forEach(function (o) {
        if (o.foot) self.solidos.push({ x: o.foot[0], y: o.foot[1], w: o.foot[2], h: o.foot[3] });
        if (o.id === 'mototaxi') self.inter.push({ x: o.x, y: o.y + 10, w: o.w, h: o.h - 6, etiqueta: 'Viaje rápido', accion: function () {
          J.decir([['nadie', 'Mototaxi: «¿Pa\' dónde va, niña? La llevo a cualquier lugar que ya conozca.»']], function () { J.abrirViajeRapido(self.lugarActual()); });
        } });
        else if (o.id === 'carreta') self.inter.push({ x: o.x - 2, y: o.y + 4, w: o.w + 4, h: o.h, etiqueta: 'Revisar', accion: function () { J.guino('carreta', window.REVISAR.carreta); } });
        else if (o.id && o.id.indexOf('rotulo_') === 0) self.inter.push({ x: o.x - 2, y: o.y + 4, w: o.w + 4, h: o.h, etiqueta: 'Leer', accion: function () { J.decir(window.REVISAR[o.id]); } });
      });
      d.puertas.forEach(function (p) {
        self.inter.push({ x: p.x, y: p.y - 6, w: p.w, h: p.h + 8, etiqueta: p.id === 'escalera' ? 'Subir' : 'Entrar', accion: function () { self.usarPuerta(p); } });
      });
      d.salidas.forEach(function (s) { self.salidas.push({ x: s.x, y: s.y, w: s.w, h: s.h, a: s.a, spawn: 'defecto', flecha: s.dir, etiqueta: window.ZONAS[s.a].nombre }); });
      (window.NPCS_PUEBLO || d.npcs || []).forEach(function (n) { self.agregarNpc(n); });
      if (P.banderas.final) this.polvora = new J.Polvora();
      this.aplicarEscondite();
    } else {
      d.salidas.forEach(function (s) { self.salidas.push(s); });
      (d.solidos || []).forEach(function (s) { self.solidos.push(s); });
      (d.npcs || []).forEach(function (n) { self.agregarNpc(n); });
      (d.objetos || []).forEach(function (o) { self.sueltos.push(o); });
      (d.extras || []).forEach(function (e) { self.agregarExtra(e); });
      (d.cristales || []).forEach(function (c, i) {
        self.inter.push({ x: c.x, y: c.y, w: c.w, h: c.h, etiqueta: 'Tocar el cristal', cristal: c, accion: function () { self.tocarCristal(i, c); } });
      });
      if (!d.interior || d.museo || d.viaje) P.visitados[this.lugar] = true;
    }
    // piezas que todavía están en este lugar (las de un jefe solo aparecen al derrotarlo)
    window.ORDEN_PIEZAS.forEach(function (k) {
      var D = window.PIEZAS[k];
      if (D.lugar !== self.lugar || P.piezas[k]) return;
      if (D.jefe && !P.banderas['jefe_' + D.jefe]) return;
      self.agregarPieza(k);
    });
    if (d.jefe && !P.banderas['jefe_' + d.jefe]) this.combate = new J.Combate(this, d.jefe);
    J.guardar();
  };
  M.aplicarEscondite = function () {
    var P = J.partida, jug = P.banderas.escondite === 'jugando';
    this.npcs.forEach(function (n) {
      if (n.id !== 'talaxte' && n.id !== 'maldiorin') return;
      if (!n.origen) n.origen = { x: n.x, y: n.y, pasea: n.pasea };
      if (jug && P.escondite && !P.escondite.hallados[n.id]) {
        var s = P.escondite[n.id]; n.x = s[0]; n.y = s[1]; n.pasea = null; n.dir = 'down'; n.escondido = true;
      } else { n.x = n.origen.x; n.y = n.origen.y; n.pasea = n.origen.pasea; n.escondido = false; }
      n.caja.x = n.x - 8; n.caja.y = n.y - 6;
    });
  };
  M.agregarPieza = function (k) {
    var self = this, D = window.PIEZAS[k];
    this.piezas.push({ k: k, D: D });
    var a = D.area;
    this.inter.push({ x: a.x, y: a.y, w: a.w, h: a.h, etiqueta: 'Revisar', pieza: k, accion: function () {
      J.encontrar(k);
      self.piezas = self.piezas.filter(function (p) { return p.k !== k; });
      self.inter = self.inter.filter(function (o) { return o.pieza !== k; });
    } });
  };
  M.agregarPiezasDeJefe = function (id) {
    var self = this, P = J.partida;
    window.ORDEN_PIEZAS.forEach(function (k) {
      var D = window.PIEZAS[k];
      if (D.jefe === id && !P.piezas[k] && !self.piezas.some(function (p) { return p.k === k; })) self.agregarPieza(k);
    });
  };
  M.dirDeSpawn = function (spawn) {
    return { desde_quebrada: 'right', desde_taller: 'left', desde_bosque: 'down', desde_funcion: 'up', desde_azotea: 'down' }[spawn];
  };
  M.lugarActual = function () {
    if (!this.esPueblo) return this.def.interior ? null : this.lugar;
    var j = this.jug, ig = this.def.spawns.iglesia;
    return (Math.abs(j.x - ig[0]) < 120 && j.y < ig[1] + 60) ? 'iglesia' : 'plaza';
  };
  M.agregarNpc = function (n) {
    var self = this;
    var npc = { id: n.id, x: n.x, y: n.y, dir: n.dir || 'down', dir0: n.dir || 'down', frame: 0, baila: n.baila, pasea: n.pasea,
      t: Math.random() * 3, hablando: false, vel: n.pasea ? 22 : 0 };
    npc.caja = { x: n.x - 8, y: n.y - 6, w: 16, h: 8 };
    this.npcs.push(npc);
    this.inter.push({ npc: npc, x: n.x - 12, y: n.y - 26, w: 24, h: 30, etiqueta: 'Hablar', accion: function () { self.hablar(npc); } });
  };
  M.agregarExtra = function (e) {
    var self = this;
    this.inter.push({ x: e.x, y: e.y, w: e.w, h: e.h, etiqueta: e.etiqueta || 'Ver', accion: function () {
      if (e.tipo === 'foto') J.verImagen('obj2_foto_antigua', function () { J.guino('foto', window.CHARLAS_ESPECIALES.foto); });
      else if (e.tipo === 'texto') J.decir(e.lineas);
      else if (e.tipo === 'expo') J.abrirExpo(e.expo);
      else if (e.tipo === 'trivia') J.minijuegoTrivia();
      else if (e.tipo === 'leyenda') J.cinematicaFinca();
    } });
  };

  // ---------------------------------------------------------------- acciones
  M.hablar = function (npc) {
    var j = this.jug;
    var dx = j.x - npc.x, dy = j.y - npc.y;
    npc.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    npc.hablando = true;
    var P = J.partida, self = this;
    if (npc.escondido) {
      // escondite: ¡encontrado!
      npc.escondido = false; P.escondite.hallados[npc.id] = true;
      var lin = window.CHARLAS_EXTRA.escondite_hallado.map(function (l) { return [npc.id, l[1]]; });
      var todos = P.escondite.hallados.talaxte && P.escondite.hallados.maldiorin;
      if (todos) { lin = lin.concat(window.CHARLAS_EXTRA.escondite_fin); P.banderas.escondite = 'hecho'; J.logro('escondite'); }
      J.audio.sfx('elegir'); J.guardar();
      J.decir(lin, function () { npc.hablando = false; if (todos) self.aplicarEscondite(); });
      return;
    }
    J._tras = null;
    var lineas = J.charla(npc.id), tras = J._tras; J._tras = null;
    J.decir(lineas, function () { npc.hablando = false; if (!npc.pasea) npc.dir = npc.dir0; J.guardar(); if (tras) tras(); });
  };
  M.usarPuerta = function (p) {
    var P = J.partida;
    J.audio.sfx('puerta');
    if (p.id === 'escalera') { this.irA('azotea', 'defecto'); return; }
    if (window.PUERTA_A_ZONA[p.id]) { this.irA(window.PUERTA_A_ZONA[p.id], 'defecto', true); return; }
    if (p.id === 'museo') {
      if (P.banderas.final) { this.irA('museo_1', 'defecto'); return; }
      J.decir(window.REVISAR.museo); return;
    }
    if (p.id === 'pupuseria') { J.guino('pupuseria', P.banderas.final ? window.REVISAR.pupuseria_abierta : window.REVISAR.pupuseria); return; }
    J.decir(window.REVISAR[p.id] || [['nadie', p.nombre]]);
  };
  M.irA = function (lugar, spawn, rapido) {
    if (this.saliendo) return;
    this.saliendo = true;
    J.irA(lugar, spawn, rapido);
  };
  M.tocarCristal = function (i, c) {
    J.audio.nota(c.nota);
    J.subtitulo('[♪ Cristal: tiiin]', 1.5);
    this.cristales[i] = true;
    if (Object.keys(this.cristales).length >= 3 && !J.partida.guinos.cristales) J.guino('cristales', window.CHARLAS_ESPECIALES.cristales);
  };

  // ---------------------------------------------------------------- colisiones
  M.libre = function (x, y, ignorar) {
    var c = { x: x - 5, y: y - 3, w: 10, h: 4 };
    var i;
    if (this.esPueblo) {
      if (x < 3 || x > this.anchoMundo - 3 || y < 3 || y > this.altoMundo - 1) return false;
    } else {
      var pol = this.def.caminable, esq = [[c.x, c.y], [c.x + c.w, c.y], [c.x, c.y + c.h], [c.x + c.w, c.y + c.h]];
      for (var k = 0; k < 4; k++) {
        var ok = false;
        for (var p = 0; p < pol.length; p++) if (J.dentroPoligono(esq[k][0], esq[k][1], pol[p])) { ok = true; break; }
        if (!ok) return false;
      }
    }
    for (i = 0; i < this.solidos.length; i++) if (J.choca(c, this.solidos[i])) return false;
    for (i = 0; i < this.npcs.length; i++) if (this.npcs[i] !== ignorar && J.choca(c, this.npcs[i].caja)) return false;
    return true;
  };

  // ---------------------------------------------------------------- bucle
  M.actualizar = function (dt) {
    var E = J.entrada, j = this.jug, P = J.partida, self = this;
    this.tiempo += dt; P.segundos += dt;
    if (this.banner > 0) this.banner -= dt;
    this.npcs.forEach(function (n) {
      n.t += dt;
      if (n.hablando) { n.frame = 0; return; }
      if (n.baila) {
        var ciclo = Math.floor(n.t * 2.2) % 8;
        n.dir = ['down', 'down', 'left', 'left', 'down', 'down', 'right', 'right'][ciclo];
        n.frame = CICLO[Math.floor(n.t * 7) % 4];
      } else if (n.pasea) {
        var cerca = Math.abs(j.x - n.x) + Math.abs(j.y - n.y) < 56;
        if (cerca) { n.frame = 0; return; }
        var sx = n.dir === 'left' ? -1 : 1;
        var nx = n.x + sx * n.vel * dt;
        if (nx < n.pasea[0] || nx > n.pasea[1]) { n.dir = sx > 0 ? 'left' : 'right'; }
        else { n.x = nx; n.caja.x = n.x - 8; }
        n.frame = CICLO[Math.floor(n.t * 6) % 4];
      } else n.frame = 0;
    });
    if (this.saliendo) return;
    if (this.esPueblo && !P.banderas.intro && this.tiempo > 0.6 && !this.introLanzada) {
      this.introLanzada = true;
      var ab = this.npcs.filter(function (n) { return n.id === 'abuela'; })[0];
      if (ab) { this.jug.dir = 'left'; this.hablar(ab); return; }
    }
    if (E.pulsado('mapa')) { J.abrirViajeRapido(this.lugarActual()); return; }
    if (E.pulsado('menu') || E.pulsado('atras')) { J.abrirOpciones(true); return; }
    var peleando = this.combate && this.combate.estado === 'lucha';
    if (E.pulsado('piezas') && !peleando) { J.abrirPanelPiezas(); return; }
    if (E.pulsado('logros')) { J.abrirLogros(); return; }
    if (E.pulsado('ayuda') && !peleando) { J.abrirControles(); return; }
    if (this.polvora) { this.polvora.actualizar(dt); if (!this.avisoNoche) { this.avisoNoche = true; J.subtitulo('[Pólvora del 3 de mayo: ¡viva la fiesta!]', 3); } }
    if (P.banderas.escondite === 'jugando') {
      this.tLadra = (this.tLadra || 0) - dt;
      var cerca = this.npcs.some(function (n) { return n.escondido && Math.abs(n.x - j.x) + Math.abs(n.y - j.y) < 140; });
      if (cerca && this.tLadra <= 0) { this.tLadra = 4; J.subtitulo('[¡Guau! Se oye cerquita...]', 2); J.audio.sfx('mover'); }
    }
    // movimiento
    var d = E.dir(), v = 92;
    j.mueve = Math.abs(d.x) > 0.01 || Math.abs(d.y) > 0.01;
    if (j.mueve) {
      if (Math.abs(d.x) > Math.abs(d.y) + 0.05) j.dir = d.x > 0 ? 'right' : 'left';
      else if (Math.abs(d.y) > 0.01) j.dir = d.y > 0 ? 'down' : 'up';
      var nx = j.x + d.x * v * dt, ny = j.y + d.y * v * dt;
      if (this.libre(nx, j.y)) j.x = nx;
      if (this.libre(j.x, ny)) j.y = ny;
      j.t += dt;
      j.frame = CICLO[Math.floor(j.t * 7.5) % 4];
    } else { j.frame = 0; j.t = 0; }
    for (var i = 0; i < this.salidas.length; i++) {
      var s = this.salidas[i];
      if (j.x >= s.x && j.x <= s.x + s.w && j.y >= s.y && j.y <= s.y + s.h + 2) { this.irA(s.a, s.spawn, s.rapido); return; }
    }
    if (this.esPueblo && !P.visitados.iglesia && this.lugarActual() === 'iglesia') {
      P.visitados.iglesia = true; J.subtitulo('Descubriste: Iglesia del Señor de la Caridad', 2.5); J.guardar();
    }
    // guiño: la sombra del bosque
    var so = this.def.sombra;
    if (so && !P.guinos.sombra && !this.sombra) {
      var z = so.zona;
      if (j.x > z.x && j.x < z.x + z.w && j.y > z.y && j.y < z.y + z.h) {
        this.sombra = { x: so.x, y: so.y, alfa: 0, sale: false };
        J.subtitulo('[Un susurro entre los árboles]', 2);
      }
    }
    if (this.sombra) {
      var sm = this.sombra;
      if (!sm.sale) {
        sm.alfa = Math.min(1, sm.alfa + dt * 1.5);
        if (sm.alfa >= 1 && !sm.hablo) {
          sm.hablo = true;
          J.guino('sombra', window.CHARLAS_ESPECIALES.sombra, function () { sm.sale = true; });
          return;
        }
      } else { sm.alfa -= dt; if (sm.alfa <= 0) this.sombra = null; }
    }
    // pista del secreto: silbido entre los carrizos
    if (this.lugar === 'quebrada' && !P.piezas.pito && j.x < 130 && j.y < 220) {
      this.tSilbido -= dt;
      if (this.tSilbido <= 0) { this.tSilbido = 5; J.audio.sfx('silbido'); J.subtitulo('[Se oye un silbido suave entre los carrizos]', 2.5); }
    }
    var lucha = this.combate && this.combate.estado !== 'fin';
    if (lucha) { this.combate.actualizar(dt); }
    this.objetivo = (lucha && this.combate.estado === 'lucha') ? null : this.buscarObjetivo();
    if (lucha && this.combate.estado === 'lucha') { }
    else if (E.pulsado('accion') && this.objetivo) this.objetivo.accion();
    else if (E.toque && this.objetivo) {
      var t = E.toque, o = this.objetivo, cx = o.x - this.cam.x, cy = o.y - this.cam.y;
      if (t.x > cx - 16 && t.x < cx + o.w + 16 && t.y > cy - 24 && t.y < cy + o.h + 16) o.accion();
    }
    if (this.esPueblo) {
      this.cam.x = Math.round(Math.max(0, Math.min(this.anchoMundo - J.W, j.x - J.W / 2)));
      this.cam.y = Math.round(Math.max(0, Math.min(this.altoMundo - J.H, j.y - J.H / 2 - 8)));
    }
    P.lugar = this.lugar; P.x = Math.round(j.x); P.y = Math.round(j.y); P.dir = j.dir;
    this.tGuardar += dt;
    if (this.tGuardar > 5) { this.tGuardar = 0; J.guardar(); }
  };
  M.buscarObjetivo = function () {
    var j = this.jug, v = VEC[j.dir];
    var px = j.x + v[0] * 12, py = j.y - 4 + v[1] * 12;
    var sonda = { x: px - 9, y: py - 9, w: 18, h: 18 };
    var mejor = null, md = 1e9;
    this.inter.forEach(function (o) {
      if (o.npc) { o.x = o.npc.x - 12; o.y = o.npc.y - 26; }
      if (J.choca(sonda, o)) {
        var dd = Math.abs(o.x + o.w / 2 - px) + Math.abs(o.y + o.h / 2 - py);
        if (o.npc) dd -= 20;
        if (dd < md) { md = dd; mejor = o; }
      }
    });
    return mejor;
  };

  // ---------------------------------------------------------------- dibujo
  M.dibujar = function (ctx) {
    var cam = this.cam, self = this, P = J.partida;
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    var lista = [];
    if (this.esPueblo) {
      var d = this.def, T = d.tile, ts = J.img.tiles_pueblo;
      var x0 = Math.floor(cam.x / T), y0 = Math.floor(cam.y / T), x1 = Math.min(d.w - 1, x0 + Math.ceil(J.W / T)), y1 = Math.min(d.h - 1, y0 + Math.ceil(J.H / T));
      for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
        var id = d.map[ty * d.w + tx];
        ctx.drawImage(ts, (id % d.cols) * T, Math.floor(id / d.cols) * T, T, T, tx * T, ty * T, T, T);
      }
      var vis = function (o) { return o.x + o.w > cam.x - 4 && o.x < cam.x + J.W + 4 && o.y + o.h > cam.y - 4 && o.y < cam.y + J.H + 4; };
      d.objetos.forEach(function (o) { if (o.layer === 'suelo' && vis(o)) ctx.drawImage(J.img['obj_' + o.img], o.x, o.y); });
      d.objetos.forEach(function (o) { if (o.layer === 'obj' && vis(o)) lista.push({ b: o.base, o: o }); });
    } else {
      ctx.drawImage(J.img[this.def.fondo], 0, 0);
      (this.def.extras || []).forEach(function (e) {
        if (e.mini && J.img['mini_' + J.EXPOS_FOTO(e.mini)]) ctx.drawImage(J.img['mini_' + J.EXPOS_FOTO(e.mini)], e.mx, e.my);
      });
      if (this.def.mesa) this.dibujarMesa(ctx);
    }
    this.sueltos.forEach(function (o) { var im = J.img[o.img]; if (im) lista.push({ b: o.y + im.height, s: o, im: im }); });
    this.piezas.forEach(function (p) { lista.push({ b: p.D.y + 40, p: p }); });
    this.npcs.forEach(function (n) { lista.push({ b: n.y, n: n }); });
    if (this.sombra) lista.push({ b: this.sombra.y, sm: this.sombra });
    if (this.combate && this.combate.estado !== 'fin') lista.push({ b: this.combate.y, jefe: true });
    lista.push({ b: this.jug.y, j: true });
    lista.sort(function (a, b) { return a.b - b.b; });
    lista.forEach(function (e) {
      if (e.o) {
        // al terminar el juego, el museo ya no tiene el cartel de CERRADO
        var clave = (e.o.img === 'museo' && P.banderas.final && J.img.obj_museo_abierto) ? 'obj_museo_abierto' : 'obj_' + e.o.img;
        ctx.drawImage(J.img[clave], e.o.x, e.o.y);
      }
      else if (e.s) ctx.drawImage(e.im, e.s.x, e.s.y);
      else if (e.p) self.dibujarPieza(ctx, e.p);
      else if (e.n) dibujarPersonaje(ctx, J.img[J.spriteDe(e.n.id)], e.n.x, e.n.y, e.n.dir, e.n.frame);
      else if (e.sm) dibujarPersonaje(ctx, J.img.spr_sombra, e.sm.x, e.sm.y, 'left', 0, Math.max(0, e.sm.alfa));
      else if (e.jefe) self.combate.dibujar(ctx);
      else {
        var parp = self.combate && self.combate.estado === 'lucha' && self.combate.inv > 0 && Math.floor(self.combate.inv * 12) % 2;
        if (!parp) dibujarPersonaje(ctx, J.img.spr_mar, self.jug.x, self.jug.y, self.jug.dir, self.jug.frame);
      }
    });
    if (this.combate && this.combate.estado !== 'fin') this.combate.dibujarProyectiles(ctx);
    if (this.esPueblo) this.def.objetos.forEach(function (o) { if (o.layer === 'arriba') ctx.drawImage(J.img['obj_' + o.img], o.x, o.y); });
    // brillos de los cristales que suenan
    (this.def.cristales || []).forEach(function (c, i) { if (!self.cristales[i]) J.brillo(ctx, c.x + c.w / 2, c.y + 4, i * 0.7); });
    if (!J.overlays.length) this.dibujarSalidas(ctx);
    if (J.depuracion) this.dibujarDepuracion(ctx);
    if (this.objetivo && !J.overlays.length) {
      var j = this.jug, et = (J.esTactil ? 'A: ' : 'E: ') + this.objetivo.etiqueta;
      var w = J.anchoTexto(et) + 10, bx = Math.round(Math.max(cam.x + 2, Math.min(cam.x + J.W - w - 2, j.x - w / 2))), by = Math.round(j.y - 66 + Math.sin(J.t * 5) * 1.5);
      J.rect(ctx, bx, by, w, 15, 'negro'); J.rect(ctx, bx + 1, by + 1, w - 2, 13, 'vino');
      J.rect(ctx, Math.round(j.x) - 2, by + 15, 5, 2, 'negro'); J.rect(ctx, Math.round(j.x) - 1, by + 17, 3, 1, 'negro');
      J.texto(ctx, et, bx + 5, by + 1, 'oro_claro');
    }
    ctx.restore();
    if (this.polvora) {
      ctx.globalAlpha = 0.52; J.rect(ctx, 0, 0, J.W, J.H, 'noche'); ctx.globalAlpha = 1;
      var cam = this.cam;
      this.def.objetos.forEach(function (o) {
        if (o.img !== 'farol') return;
        var x = o.x + 6 - cam.x, y = o.y + 7 - cam.y;
        if (x < -20 || x > J.W + 20 || y < -20 || y > J.H + 20) return;
        ctx.globalAlpha = 0.25; J.rect(ctx, x - 9, y - 9, 18, 18, 'oro_claro'); ctx.globalAlpha = 0.35; J.rect(ctx, x - 5, y - 5, 10, 10, 'oro_claro'); ctx.globalAlpha = 1;
      });
      this.polvora.dibujar(ctx);
    }
    this.dibujarHUD(ctx);
    if (J.dibujarObjetivo) J.dibujarObjetivo(ctx, this);
    if (this.combate && this.combate.estado !== 'fin') this.combate.dibujarHUD(ctx);
  };
  M.dibujarPieza = function (ctx, p) {
    var D = p.D, k = p.k;
    if (!D.oculta) {
      var im = J.img[D.sprite || ('pieza_' + k)];
      if (im) {
        if (D.colgada) { J.rect(ctx, D.x + 15, D.y - 12, 1, 14, 'cafe_negro'); J.rect(ctx, D.x + 13, D.y - 13, 5, 2, 'cafe'); }
        if (D.medio) ctx.drawImage(im, 0, 0, 14, 32, D.x, D.y, 14, 32);
        else ctx.drawImage(im, D.x, D.y);
      }
      if (!D.secreto) J.brillo(ctx, D.x + (D.sprite ? 6 : 24), D.y + 6, 0.3);
    } else if (!D.secreto) J.brillo(ctx, D.x, D.y, 0.5);
  };
  M.dibujarMesa = function (ctx) {
    var P = J.partida, i = 0, n = J.contarEntregadas(), tot = J.total();
    var et = n >= tot ? 'Mesa de la danza: ¡completa!' : 'Mesa de la danza: ' + n + ' de ' + tot, ew = J.anchoTexto(et) + 10;
    // reemplaza el rótulo pintado «Mesa de las piezas» por el contador
    J.rect(ctx, 104, 140, Math.max(ew, 118), 14, 'cafe_negro');
    J.texto(ctx, et, 109, 141, n >= tot ? 'oro_claro' : 'cal');
    window.ORDEN_PIEZAS.forEach(function (k, idx) {
      var x = 72 + idx * 29, y = 98;
      var im = (P.entregadas[k] || (k === 'pito' && P.piezas.pito)) ? J.img['pieza_' + k] : J.img['sil_' + k];
      if (im) { ctx.globalAlpha = P.entregadas[k] || (k === 'pito' && P.piezas.pito) ? 1 : 0.5; ctx.drawImage(im, x, y); ctx.globalAlpha = 1; }
    });
  };
  M.dibujarSalidas = function (ctx) {
    var self = this, j = this.jug, parpadeo = Math.floor(J.t * 2.5) % 2;
    this.salidas.forEach(function (s) {
      var cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      var dist = Math.abs(j.x - cx) + Math.abs(j.y - cy);
      var fl = { izq: '←', der: '→', arr: '↑', aba: '↓' }[s.flecha] || '→';
      var ax = cx, ay = cy;
      if (s.flecha === 'aba') ay = s.y - 10; if (s.flecha === 'arr') ay = s.y + 8;
      if (s.flecha === 'izq') ax = s.x + 10; if (s.flecha === 'der') ax = s.x - 6;
      var et = (s.etiqueta || '');
      if (dist < 90) {
        var txt = fl + ' ' + et, w = J.anchoTexto(txt) + 8, lx, ly;
        if (s.flecha === 'aba') { lx = cx - w / 2; ly = Math.min(s.y + s.h, J.H + (self.esPueblo ? self.cam.y : 0)) - 15; }
        else if (s.flecha === 'arr') { lx = cx - w / 2; ly = s.y + 2; }
        else if (s.flecha === 'izq') { lx = s.x + 2; ly = s.y - 16; }
        else { lx = s.x + s.w - w - 2; ly = s.y - 16; }
        J.rect(ctx, Math.round(lx), Math.round(ly), w, 14, 'negro');
        J.texto(ctx, txt, lx + 4, ly + 1, 'oro_claro');
      } else if (parpadeo) J.texto(ctx, fl, ax - 3, ay - 6, 'oro_claro', { sombra: 'negro' });
    });
  };
  M.dibujarDepuracion = function (ctx) {
    ctx.globalAlpha = 0.5; ctx.strokeStyle = '#00ff66'; ctx.lineWidth = 1;
    if (!this.esPueblo) this.def.caminable.forEach(function (pol) {
      ctx.beginPath(); pol.forEach(function (p, i) { if (i) ctx.lineTo(p[0] + .5, p[1] + .5); else ctx.moveTo(p[0] + .5, p[1] + .5); }); ctx.closePath(); ctx.stroke();
    });
    ctx.fillStyle = '#ff0040'; this.solidos.forEach(function (s) { ctx.fillRect(s.x, s.y, s.w, s.h); });
    ctx.fillStyle = '#00a0ff'; this.salidas.forEach(function (s) { ctx.fillRect(s.x, s.y, s.w, s.h); });
    ctx.fillStyle = '#ffff00'; this.inter.forEach(function (s) { ctx.fillRect(s.x, s.y, s.w, 2); ctx.fillRect(s.x, s.y + s.h - 2, s.w, 2); });
    ctx.globalAlpha = 1;
  };
  M.dibujarHUD = function (ctx) {
    var P = J.partida, n = J.contarPiezas(), sec = !!P.piezas.pito;
    var txt = 'Piezas ' + n + '/' + J.total() + (sec ? ' + secreto ★' : ' + secreto');
    var w = J.anchoTexto(txt) + 30;
    J.caja(ctx, 4, 4, w, 22, { liso: true });
    if (J.img.icono_tigre) ctx.drawImage(J.img.icono_tigre, 0, 0, 36, 34, 8, 7, 16, 15);
    J.texto(ctx, txt, 26, 8, 'cal');
    if (this.banner > 0) {
      var nom = this.esPueblo ? 'San Juan Nonualco' : this.def.nombre;
      var a = Math.min(1, this.banner * 1.5), bw = J.anchoTexto(nom, 1) + 30;
      ctx.globalAlpha = a;
      J.caja(ctx, J.W / 2 - bw / 2, 80, bw, 24, { borde: 'buganvilia', fondo: 'vino', liso: true });
      J.texto(ctx, nom, J.W / 2, 86, 'oro_claro', { centro: true });
      ctx.globalAlpha = 1;
    }
    if (!J.esTactil && this.tiempo < 15 && !J.overlays.length && !(this.combate && this.combate.estado !== 'fin')) {
      ctx.globalAlpha = Math.min(1, (15 - this.tiempo) / 2);
      var ayuda = 'E: hablar · P: piezas/honda · M: mapa · L: logros · Esc: opciones · H: ayuda';
      var aw = J.anchoTexto(ayuda) + 10;
      J.rect(ctx, J.W - aw - 4, J.H - 18, aw, 14, 'negro');
      J.texto(ctx, ayuda, J.W - aw + 1, J.H - 17, 'lila_claro');
      ctx.globalAlpha = 1;
    }
  };
  J.Mundo = Mundo;
})();
