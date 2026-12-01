// Menús retro navegables con teclado, joystick, clic y toque: viaje rápido y opciones.
(function () {
  'use strict';
  var J = window.J;

  // Menú genérico. items: [{x,y,w,h, txt|dibujar, elegir(), izq(), der(), apagado}]
  function Menu(o) {
    this.o = o; this.items = o.items; this.sel = o.sel || 0; this.cols = o.cols || 1; this.bloquea = true; this.t = 0;
  }
  Menu.prototype.cerrar = function () {
    var i = J.overlays.indexOf(this); if (i >= 0) J.overlays.splice(i, 1);
    if (this.o.alCerrar) this.o.alCerrar();
  };
  Menu.prototype.actualizar = function (dt) {
    var E = J.entrada, n = this.items.length, s = this.sel;
    this.t += dt;
    if (E.pulsado('der')) { if (this.items[s].der) { this.items[s].der(); J.audio.sfx('mover'); } else if (this.cols > 1) s = Math.min(n - 1, s + 1); }
    if (E.pulsado('izq')) { if (this.items[s].izq) { this.items[s].izq(); J.audio.sfx('mover'); } else if (this.cols > 1) s = Math.max(0, s - 1); }
    if (E.pulsado('aba')) s = Math.min(n - 1, s + this.cols);
    if (E.pulsado('arr')) s = Math.max(0, s - this.cols);
    if (s !== this.sel) { this.sel = s; J.audio.sfx('mover'); }
    var cx = this.botonCerrar();
    if (E.toque && cx && E.toque.x >= cx.x && E.toque.x < cx.x + cx.w && E.toque.y >= cx.y && E.toque.y < cx.y + cx.h) {
      J.audio.sfx('cerrar'); this.cerrar(); return;
    }
    if (E.toque) {
      var p = E.toque;
      for (var i = 0; i < n; i++) {
        var it = this.items[i];
        if (p.x >= it.x && p.x < it.x + it.w && p.y >= it.y && p.y < it.y + it.h) {
          this.sel = i;
          if (it.izq && p.x < it.x + it.w * 0.35) { it.izq(); J.audio.sfx('mover'); }
          else if (it.der && p.x > it.x + it.w * 0.65) { it.der(); J.audio.sfx('mover'); }
          else this.activar(it);
          return;
        }
      }
    }
    if (E.pulsado('accion')) this.activar(this.items[this.sel]);
    else if (!this.o.fijo && (E.pulsado('atras') || (this.o.teclaCierre && E.pulsado(this.o.teclaCierre)))) { J.audio.sfx('cerrar'); this.cerrar(); }
  };
  Menu.prototype.botonCerrar = function () {
    var c = this.o.caja; if (this.o.fijo || !c) return null;
    return { x: c[0] + c[2] - 24, y: c[1] + 5, w: 19, h: 17 };
  };
  Menu.prototype.activar = function (it) {
    if (it.apagado) { J.audio.sfx('error'); if (it.aviso) this.aviso = { txt: it.aviso, t: 2.5 }; if (it.alApagado) it.alApagado(); return; }
    if (it.elegir) { J.audio.sfx('elegir'); it.elegir(); }
  };
  Menu.prototype.dibujar = function (ctx) {
    var o = this.o;
    if (!o.sinFondo) { ctx.globalAlpha = 0.72; J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1; }
    if (o.caja) J.caja(ctx, o.caja[0], o.caja[1], o.caja[2], o.caja[3]);
    if (o.titulo) J.texto(ctx, o.titulo, J.W / 2, o.caja ? o.caja[1] + 10 : 10, 'oro_claro', { centro: true, k: 1, sombra: 'vino' });
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i], sel = i === this.sel;
      if (it.dibujar) { it.dibujar(ctx, it, sel, this.t); continue; }
      J.caja(ctx, it.x, it.y, it.w, it.h, { borde: sel ? 'buganvilia' : 'oro', fondo: sel ? 'violeta' : 'noche', liso: true });
      var txt = typeof it.txt === 'function' ? it.txt() : it.txt;
      J.texto(ctx, txt, it.x + it.w / 2, it.y + Math.round(it.h / 2) - 6, it.apagado ? 'piedra' : (sel ? 'oro_claro' : 'cal'), { centro: true });
      if (sel && (it.izq || it.der)) {
        J.texto(ctx, '←', it.x + 8, it.y + Math.round(it.h / 2) - 6, 'oro');
        J.texto(ctx, '→', it.x + it.w - 14, it.y + Math.round(it.h / 2) - 6, 'oro');
      }
    }
    var bc = this.botonCerrar();
    if (bc) { J.caja(ctx, bc.x, bc.y, bc.w, bc.h, { borde: 'buganvilia', fondo: 'vino', liso: true }); J.texto(ctx, '×', bc.x + bc.w / 2, bc.y + 2, 'oro_claro', { centro: true }); }
    if (this.aviso && this.aviso.t > 0) {
      this.aviso.t -= 1 / 60;
      var aw = J.anchoTexto(this.aviso.txt) + 12;
      J.rect(ctx, J.W / 2 - aw / 2, J.H - 19, aw, 16, 'vino');
      J.texto(ctx, this.aviso.txt, J.W / 2, J.H - 18, 'oro_claro', { centro: true });
    } else if (o.pie) J.texto(ctx, o.pie, J.W / 2, J.H - 16, 'lila_claro', { centro: true });
    if (o.extra) o.extra(ctx, this);
  };
  J.abrirMenu = function (o) {
    var m = new Menu(o); J.overlays.push(m); J.audio.sfx('abrir'); return m;
  };

  // ---------------------------------------------------------------- viaje rápido
  J.abrirViajeRapido = function (lugarActual) {
    var P = J.partida, items = [];
    // cargar en segundo plano las miniaturas de los lugares ya conocidos
    J.cargar(window.VIAJE.filter(function (v) { return P.visitados[v.id]; }).map(function (v) { return v.mini; }));
    var COLS = 5, bw = 86, bh = 86, gx = 5, x0 = Math.round((J.W - (bw * COLS + gx * (COLS - 1))) / 2), y0 = 40;
    window.VIAJE.forEach(function (v, i) {
      var conocido = !!P.visitados[v.id];
      items.push({
        x: x0 + (i % COLS) * (bw + gx), y: y0 + Math.floor(i / COLS) * (bh + gx), w: bw, h: bh,
        apagado: !conocido,
        aviso: 'Todavía no conocés ese lugar. ¡Explorá caminando!',
        elegir: function () { m.cerrar(); J.viajarA(v); },
        dibujar: function (ctx, it, sel, t) {
          J.caja(ctx, it.x, it.y, it.w, it.h, { borde: sel ? 'buganvilia' : (conocido ? 'oro' : 'piedra'), fondo: 'negro', liso: true });
          var ix = it.x + 6, iy = it.y + 6, iw = it.w - 12, ih = 52;
          if (conocido && J.img[v.mini]) {
            var im = J.img[v.mini];
            ctx.drawImage(im, 0, 0, im.width, im.height, ix, iy, iw, ih);
          } else if (conocido) {
            J.rect(ctx, ix, iy, iw, ih, 'violeta');
            J.texto(ctx, '...', ix + iw / 2, iy + 20, 'lila_claro', { centro: true });
          } else {
            J.rect(ctx, ix, iy, iw, ih, 'violeta');
            for (var k = 0; k < 6; k++) J.rect(ctx, ix + 6 + k * 15, iy + 6 + (k % 2) * 30, 3, 3, 'noche');
            J.texto(ctx, '?', ix + iw / 2, iy + 14, 'lila', { k: 2, centro: true });
          }
          if (lugarActual === v.id) { J.rect(ctx, ix, iy, 30, 12, 'vino'); J.texto(ctx, 'AQUÍ', ix + 3, iy, 'oro_claro'); }
          J.texto(ctx, conocido ? v.nombre : '???', it.x + it.w / 2, it.y + it.h - 22, sel ? 'oro_claro' : (conocido ? 'cal' : 'piedra'), { centro: true });
        }
      });
    });
    var m = J.abrirMenu({ titulo: 'VIAJE RÁPIDO', items: items, cols: COLS, caja: [x0 - 8, 8, bw * COLS + gx * (COLS - 1) + 16, 2 * bh + gx + 62], teclaCierre: 'mapa',
      pie: J.esTactil ? 'Tocá un lugar para viajar · × para cerrar' : 'Flechas + E para viajar · Esc o M para cerrar',
      sel: Math.max(0, window.VIAJE.findIndex(function (v) { return v.id === lugarActual; })) });
    return m;
  };

  // ---------------------------------------------------------------- opciones
  J.abrirOpciones = function (enJuego) {
    var O = J.opciones, confirmar = false;
    function si(b) { return b ? 'Sí' : 'No'; }
    var w = 260, x = (J.W - w) / 2, y = 26, h = 18, g = 2, items = [];
    function item(txt, extra) { var it = { x: x, y: y + items.length * (h + g), w: w, h: h, txt: txt }; for (var k in extra) it[k] = extra[k]; items.push(it); return it; }
    function cambiaVol(d) { O.volumen = Math.max(0, Math.min(1, Math.round((O.volumen + d) * 10) / 10)); J.audio.aplicarVolumen(); J.guardarOpciones(); }
    item(function () { var b = ''; for (var i = 1; i <= 10; i++) b += (i <= Math.round(O.volumen * 10) ? '■' : '·'); return 'Volumen ' + b; },
      { izq: function () { cambiaVol(-0.1); }, der: function () { cambiaVol(0.1); }, elegir: function () { cambiaVol(O.volumen >= 1 ? -1 : 0.1); } });
    item(function () { return 'Silencio: ' + si(O.silencio); }, { elegir: function () { O.silencio = !O.silencio; J.audio.aplicarVolumen(); J.guardarOpciones(); } });
    item(function () { return 'Subtítulos de sonido: ' + si(O.subtitulos); }, { elegir: function () { O.subtitulos = !O.subtitulos; J.guardarOpciones(); } });
    item(function () { return 'Texto grande: ' + si(O.textoGrande); }, { elegir: function () { O.textoGrande = !O.textoGrande; J.guardarOpciones(); } });
    item(function () { return 'Flecha de objetivo: ' + si(O.flecha); }, { elegir: function () { O.flecha = !O.flecha; J.guardarOpciones(); } });
    item(function () { return 'Controles: ' + (J.esTactil ? 'teléfono o tablet' : 'computadora'); }, { elegir: function () { J.ponerDispositivo(J.esTactil ? 'pc' : 'tactil'); } });
    if (enJuego) item(function () { return 'Logros (' + J.contarLogros() + '/' + window.LOGROS.length + ')'; }, { elegir: function () { m.cerrar(); J.abrirLogros(); } });
    item('Ver controles', { elegir: function () { m.cerrar(); J.abrirControles(); } });
    item('Pantalla completa', { elegir: function () { J.pantallaCompleta(); } });
    item(function () { return confirmar ? '¿Seguro? Elegí otra vez para borrar' : 'Borrar partida guardada'; }, {
      elegir: function () {
        if (!confirmar) { confirmar = true; return; }
        J.borrarPartida(); confirmar = false; m.cerrar();
        J.subtitulo('Partida borrada.', 2.5);
        J.irAlTitulo();
      }
    });
    if (enJuego) item('Volver al título', { elegir: function () { J.guardar(); m.cerrar(); J.irAlTitulo(); } });
    item('Cerrar', { elegir: function () { m.cerrar(); } });
    var m = J.abrirMenu({ titulo: 'OPCIONES', items: items, caja: [x - 14, 8, w + 28, items.length * (h + g) + 52], teclaCierre: 'menu',
      pie: '♪ Música y sonidos: recreación chiptune original (no es la música tradicional)' });
    return m;
  };
  // ---------------------------------------------------------------- cómo se juega (controles)
  // Se muestra antes de empezar una partida nueva; también desde Opciones → Ver controles y con la tecla H.
  J.abrirControles = function (alCerrar) {
    var t = 0, cerrado = false, empezar = !!alCerrar;
    var FILAS_PC = [
      [['W', 'A', 'S', 'D'], 'o flechas', 'Caminar'],
      [['E'], 'Espacio o Enter', 'Hablar, revisar y avanzar'],
      [['P'], '', 'En una pelea: disparar la honda'],
      [['P'], '', 'Caminando: panel de piezas y pistas'],
      [['M'], '', 'Mapa y viaje rápido'],
      [['L'], '', 'Logros'],
      [['Esc'], '', 'Opciones (volumen, subtítulos...)'],
      [['H'], '', 'Ver esta ayuda otra vez']
    ];
    var FILAS_TACTIL = [
      [['◉'], 'joystick', 'Caminar'],
      [['A'], '', 'Hablar, revisar, avanzar y disparar la honda'],
      [['B'], '', 'Volver y cerrar'],
      [['MAPA'], '', 'Mapa y viaje rápido'],
      [['PIEZAS'], '', 'Panel de piezas y pistas'],
      [['LOGROS'], '', 'Ver tus logros'],
      [['☰'], '', 'Opciones, volumen y esta ayuda'],
      [['toque'], '', 'Tocar la pantalla también avanza los diálogos']
    ];
    function tecla(ctx, x, y, txt) {
      var icono = txt === '☰' || txt === '◉';   // la fuente no trae esos signos: se dibujan
      var w = icono ? 15 : Math.max(13, J.anchoTexto(txt) + 8);
      J.rect(ctx, x, y, w, 14, 'negro'); J.rect(ctx, x + 1, y + 1, w - 2, 12, 'cal'); J.rect(ctx, x + 1, y + 11, w - 2, 2, 'piedra_clara');
      if (txt === '☰') { for (var i = 0; i < 3; i++) J.rect(ctx, x + 4, y + 3 + i * 3, 7, 2, 'negro'); }
      else if (txt === '◉') { J.rect(ctx, x + 4, y + 3, 7, 7, 'naranja'); J.rect(ctx, x + 5, y + 4, 3, 2, 'oro_claro'); }
      else J.texto(ctx, txt, x + 4, y + 1, 'negro');
      return w;
    }
    function cerrar() {
      if (cerrado) return; cerrado = true;
      var i = J.overlays.indexOf(o); if (i >= 0) J.overlays.splice(i, 1);
      J.audio.sfx(empezar ? 'elegir' : 'cerrar');
      if (alCerrar) alCerrar();
    }
    var o = { nombre: 'controles', bloquea: true, o: {},   // «o» hace que los subtítulos no se dibujen encima
      actualizar: function (dt) {
        t += dt; if (t < 0.3) return;
        var E = J.entrada;
        if (E.pulsado('accion') || E.pulsado('atras') || E.pulsado('ayuda') || E.toque) cerrar();
      },
      dibujar: function (ctx) {
        ctx.globalAlpha = 0.75; J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1;
        J.caja(ctx, 28, 8, 424, 254, { borde: 'oro', fondo: 'noche' });
        J.texto(ctx, 'CÓMO SE JUEGA', J.W / 2, 16, 'oro_claro', { centro: true, sombra: 'vino' });
        J.texto(ctx, J.esTactil ? 'Teléfono o tablet' : 'Computadora (teclado)', J.W / 2, 30, 'lila_claro', { centro: true });
        var filas = J.esTactil ? FILAS_TACTIL : FILAS_PC, y = 46;
        filas.forEach(function (f) {
          var x = 44;
          f[0].forEach(function (k) { x += tecla(ctx, x, y, k) + 3; });
          if (f[1]) { J.texto(ctx, f[1], x + 2, y + 1, 'piedra_clara'); }
          J.texto(ctx, f[2], 196, y + 1, 'cal');
          y += J.esTactil ? 18 : 17;
        });
        // cuadro de objetivo
        var by = 192;
        J.rect(ctx, 40, by, 400, 34, 'negro'); J.rect(ctx, 40, by, 2, 34, 'oro');
        J.texto(ctx, '★ Arriba a la izquierda siempre dice qué hacer', 48, by + 3, 'oro_claro');
        J.texto(ctx, '» y cómo llegar. La flecha amarilla te guía.', 48, by + 18, 'cal');
        if (Math.floor(t * 2) % 2 === 0 || t < 0.3) {
          var pie = empezar ? (J.esTactil ? 'Tocá la pantalla para empezar' : 'E o Enter para empezar') : (J.esTactil ? 'Tocá para cerrar' : 'E o Esc para cerrar');
          J.texto(ctx, pie, J.W / 2, 238, 'oro_claro', { centro: true });
        }
      } };
    J.overlays.push(o); J.audio.sfx('abrir');
    return o;
  };

  J.pantallaCompleta = function () {
    var el = document.documentElement;
    try {
      if (!document.fullscreenElement) {
        var p = el.requestFullscreen ? el.requestFullscreen() : (el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null);
        if (p && p.then) p.then(function () {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () { });
        }).catch(function () { });
      } else if (document.exitFullscreen) document.exitFullscreen();
    } catch (e) { }
  };
})();
