// Escenas: pantalla de carga (progreso real + mínimo 3,5 s + dato cultural), logo de inicio y título.
(function () {
  'use strict';
  var J = window.J;
  var MINIMO_CARGA = 3500;   // ms: cada pantalla de carga dura al menos esto
  var ETIQUETA = { doc: ['DATO DOCUMENTADO', 'turquesa'], oral: ['TRADICIÓN ORAL', 'buganvilia'], consejo: ['CONSEJO', 'oro'] };

  J.musicaDe = function (lugar) {
    if (lugar === 'pueblo') return J.partida && J.partida.banderas.final ? 'danza' : 'pueblo';
    return (window.ZONAS[lugar] || {}).musica || 'pueblo';
  };

  // ---------------------------------------------------------------- pantalla de carga
  J.pantallaCarga = function (grupos, titulo, alTerminar) {
    var tarea = J.cargar(J.clavesDeGrupos(grupos));
    var t0 = performance.now(), hecho = false, dato = J.siguienteDato();
    J.cambiarEscena({
      nombre: 'carga', subs: { x: J.W / 2, y: 42 },
      actualizar: function () {
        if (!hecho && tarea.listo && performance.now() - t0 >= MINIMO_CARGA) { hecho = true; alTerminar(); }
      },
      dibujar: function (ctx) {
        var t = (performance.now() - t0) / 1000;
        J.rect(ctx, 0, 0, J.W, J.H, 'noche');
        for (var y = 0; y < J.H; y += 6) J.rect(ctx, 0, y, J.W, 1, 'violeta');
        // tira de papel picado
        var cols = ['buganvilia', 'oro', 'turquesa', 'lila', 'naranja', 'rojo', 'turq_claro'];
        J.rect(ctx, 0, 4, J.W, 1, 'cafe_negro');
        for (var i = 0; i < 40; i++) {
          var px = 4 + i * 12, py = 5 + Math.round(Math.sin(t * 2 + i * 0.7));
          J.rect(ctx, px, py, 9, 11, cols[i % cols.length]); J.rect(ctx, px + 3, py + 4, 3, 2, 'noche');
        }
        J.texto(ctx, titulo, J.W / 2, 26, 'oro_claro', { centro: true, sombra: 'vino' });
        // dato cultural
        var et = ETIQUETA[dato.tipo] || ETIQUETA.consejo;
        var k = J.opciones.textoGrande ? 2 : 1;
        var lineas = J.envolver(dato.t, 372 / k, 1);
        var alto = lineas.length * 13 * k + (dato.f ? 18 : 6) + 26;
        var by = Math.round(118 - alto / 2);
        J.caja(ctx, 40, by, 400, alto);
        var ew = J.anchoTexto(et[0]) + 12;
        J.rect(ctx, 52, by - 6, ew, 14, 'negro'); J.rect(ctx, 53, by - 5, ew - 2, 12, et[1]);
        J.texto(ctx, et[0], 58, by - 5, dato.tipo === 'consejo' ? 'cafe_negro' : 'luna');
        lineas.forEach(function (l, i) { J.texto(ctx, l, 54, by + 14 + i * 13 * k, 'cal', { k: k, sombra: 'negro' }); });
        if (dato.f) J.texto(ctx, 'Fuente: ' + dato.f, 54, by + alto - 20, 'lila_claro');
        // barra de progreso real
        var p = tarea.progreso();
        var bx = 90, bw = 300, bY = 218;
        J.rect(ctx, bx - 3, bY - 3, bw + 6, 16, 'negro'); J.rect(ctx, bx - 2, bY - 2, bw + 4, 14, 'oro');
        J.rect(ctx, bx, bY, bw, 10, 'violeta');
        J.rect(ctx, bx, bY, Math.round(bw * p), 10, 'buganvilia');
        J.rect(ctx, bx, bY, Math.round(bw * p), 2, 'oro_claro');
        var pct = Math.floor(p * 100) + ' %';
        J.texto(ctx, pct, J.W / 2, bY + 15, 'cal', { centro: true });
        var kb = Math.round(tarea.hecho / 1024) + ' de ' + Math.round(tarea.total / 1024) + ' KB · ' + tarea.nHecho + '/' + tarea.n + ' archivos';
        J.texto(ctx, kb, J.W / 2, bY + 29, 'lila', { centro: true });
        // máscara que baila
        if (J.img.icono_tigre) ctx.drawImage(J.img.icono_tigre, bx - 46, bY - 18 + Math.round(Math.sin(t * 6) * 2));
        if (J.img.icono_venado) ctx.drawImage(J.img.icono_venado, bx + bw + 10, bY - 24 + Math.round(Math.cos(t * 6) * 2));
      }
    });
  };

  // Ir a un lugar del mundo (con fundido + pantalla de carga)
  J.irA = function (lugar, spawn, rapido) {
    var Z = window.ZONAS[lugar];
    var grupo = lugar === 'pueblo' ? 'pueblo' : Z.grupo;
    var nombre = lugar === 'pueblo' ? 'San Juan Nonualco' : Z.nombre;
    J.guardar();
    // puertas e interiores: si todo ya está cargado, solo un fundido corto (sin pantalla de carga)
    if (rapido && J.cargar(J.clavesDeGrupos([grupo])).listo) {
      J.transicion(function () {
        J.cambiarEscena(new J.Mundo(lugar, spawn));
        J.audio.musica(J.musicaDe(lugar));
      }, 7);
      return;
    }
    J.transicion(function () {
      J.pantallaCarga([grupo], 'Rumbo a: ' + nombre, function () {
        J.transicion(function () {
          J.cambiarEscena(new J.Mundo(lugar, spawn));
          J.audio.musica(J.musicaDe(lugar));
        });
      });
    });
  };
  J.viajarA = function (v) {
    J.audio.sfx('tambor');
    J.subtitulo('[Tambor: pochín, pochín]', 2);
    J.irA(v.destino, v.spawn || 'defecto');
  };

  // ---------------------------------------------------------------- logo de inicio
  J.escenaLogo = function () {
    var t = 0, listo = false;
    return {
      actualizar: function (dt) {
        t += dt;
        if (!listo && (t > 3.2 || (t > 0.5 && (J.entrada.pulsado('accion') || J.entrada.toque)))) {
          listo = true; J.transicion(function () { J.cambiarEscena(J.escenaDispositivo()); }, 3);
        }
      },
      dibujar: function (ctx) {
        J.rect(ctx, 0, 0, J.W, J.H, 'noche');
        var im = J.img.logo_inicio;
        var a = Math.min(1, t * 1.6) * Math.min(1, Math.max(0, (3.2 - t) * 1.8));
        ctx.globalAlpha = Math.max(0, a);
        if (im) ctx.drawImage(im, Math.round((J.W - im.width) / 2), Math.round((J.H - im.height) / 2) - 6 + (t < 0.6 ? Math.round((0.6 - t) * 10) : 0));
        ctx.globalAlpha = 1;
      }
    };
  };

  // ---------------------------------------------------------------- ¿en qué vas a jugar?
  // Se pregunta cada vez que se abre el juego; queda marcado lo de la vez anterior (o lo detectado).
  J.escenaDispositivo = function () {
    var t = 0, listo = false;
    var sel = (J.opciones.dispositivo || (J.tactilDetectado ? 'tactil' : 'pc')) === 'tactil' ? 1 : 0;
    var CARTAS = [
      { id: 'pc', x: 52, y: 78, w: 178, h: 128, titulo: 'Computadora', l1: 'Teclado: WASD o flechas', l2: 'E: hablar · P: honda' },
      { id: 'tactil', x: 250, y: 78, w: 178, h: 128, titulo: 'Teléfono o tablet', l1: 'Joystick y botones', l2: 'en pantalla' }
    ];
    function elegir(i) {
      if (listo) return;
      listo = true; sel = i;
      J.ponerDispositivo(CARTAS[i].id);
      J.audio.sfx('elegir');
      J.transicion(function () { J.cambiarEscena(J.escenaTitulo()); }, 3);
    }
    function dibujarPC(ctx, x, y) {   // monitor + teclado en píxeles
      J.rect(ctx, x, y, 44, 30, 'negro'); J.rect(ctx, x + 2, y + 2, 40, 26, 'turquesa'); J.rect(ctx, x + 4, y + 4, 36, 22, 'noche');
      J.rect(ctx, x + 8, y + 10, 10, 8, 'oro'); J.rect(ctx, x + 22, y + 14, 12, 3, 'buganvilia');
      J.rect(ctx, x + 18, y + 30, 8, 5, 'negro'); J.rect(ctx, x + 12, y + 35, 20, 3, 'negro');
      J.rect(ctx, x - 4, y + 41, 52, 11, 'negro'); J.rect(ctx, x - 3, y + 42, 50, 9, 'piedra_clara');
      for (var i = 0; i < 8; i++) J.rect(ctx, x - 1 + i * 6, y + 44, 4, 2, 'piedra');
      J.rect(ctx, x + 6, y + 47, 32, 2, 'piedra');
    }
    function dibujarTel(ctx, x, y) {  // teléfono acostado + tablet
      J.rect(ctx, x - 6, y + 2, 34, 46, 'negro'); J.rect(ctx, x - 4, y + 4, 30, 42, 'lila'); J.rect(ctx, x - 2, y + 6, 26, 36, 'noche');
      J.rect(ctx, x + 18, y + 18, 40, 24, 'negro'); J.rect(ctx, x + 20, y + 20, 36, 20, 'oro'); J.rect(ctx, x + 23, y + 22, 30, 16, 'noche');
      J.rect(ctx, x + 25, y + 31, 5, 5, 'turquesa'); J.rect(ctx, x + 47, y + 30, 4, 4, 'buganvilia'); J.rect(ctx, x + 43, y + 34, 3, 3, 'lila_claro');
      J.rect(ctx, x + 2, y + 12, 10, 8, 'oro'); J.rect(ctx, x + 4, y + 26, 14, 2, 'buganvilia');
    }
    return {
      nombre: 'dispositivo', subs: { x: J.W / 2, y: 236 },
      entrar: function () { J.audio.musica('titulo'); },
      actualizar: function (dt) {
        t += dt; if (listo || t < 0.35) return;
        var E = J.entrada;
        if (E.pulsado('izq') && sel !== 0) { sel = 0; J.audio.sfx('mover'); }
        if (E.pulsado('der') && sel !== 1) { sel = 1; J.audio.sfx('mover'); }
        if (E.pulsado('accion')) { elegir(sel); return; }
        if (E.toque) CARTAS.forEach(function (c, i) {
          if (E.toque.x >= c.x && E.toque.x < c.x + c.w && E.toque.y >= c.y && E.toque.y < c.y + c.h) elegir(i);
        });
      },
      dibujar: function (ctx) {
        if (J.img.portada) ctx.drawImage(J.img.portada, 0, 0);
        ctx.globalAlpha = 0.72; J.rect(ctx, 0, 0, J.W, J.H, 'noche'); ctx.globalAlpha = 1;
        J.texto(ctx, '¿En qué vas a jugar?', J.W / 2, 26, 'oro_claro', { centro: true, sombra: 'vino', k: 2 });
        J.texto(ctx, 'Así acomodamos los controles para vos', J.W / 2, 56, 'lila_claro', { centro: true, sombra: 'negro' });
        var b = Math.round(Math.sin(J.t * 5) * 2);
        CARTAS.forEach(function (c, i) {
          var s = i === sel, dy = s ? -2 : 0;
          J.caja(ctx, c.x, c.y + dy, c.w, c.h, { borde: s ? 'buganvilia' : 'oro', fondo: s ? 'violeta' : 'noche', liso: true });
          if (i === 0) dibujarPC(ctx, c.x + c.w / 2 - 22, c.y + 12 + dy); else dibujarTel(ctx, c.x + c.w / 2 - 26, c.y + 8 + dy);
          J.texto(ctx, c.titulo, c.x + c.w / 2, c.y + 70 + dy, s ? 'oro_claro' : 'cal', { centro: true });
          J.texto(ctx, c.l1, c.x + c.w / 2, c.y + 88 + dy, 'lila_claro', { centro: true });
          J.texto(ctx, c.l2, c.x + c.w / 2, c.y + 101 + dy, 'lila_claro', { centro: true });
          if ((c.id === 'tactil') === !!J.tactilDetectado) {
            var et = 'detectado', ew = J.anchoTexto(et) + 8;
            J.rect(ctx, c.x + c.w - ew - 6, c.y + 6 + dy, ew, 12, 'turquesa'); J.texto(ctx, et, c.x + c.w - ew - 2, c.y + 6 + dy, 'negro');
          }
          if (s) J.texto(ctx, '▶', c.x - 10, c.y + 70 + dy + b / 2, 'oro_claro');
        });
        J.texto(ctx, J.tactilDetectado ? 'Tocá una opción' : '← → para cambiar · E o Enter para elegir · también con clic',
          J.W / 2, 216, 'cal', { centro: true, sombra: 'negro' });
        J.texto(ctx, 'Lo podés cambiar después en Opciones', J.W / 2, 232, 'piedra_clara', { centro: true, sombra: 'negro' });
      }
    };
  };

  // ---------------------------------------------------------------- título
  J.escenaTitulo = function () {
    var t = 0, menu = null;
    function empezar(nueva) {
      if (menu) { menu.cerrar(); menu = null; }
      if (nueva) {
        J.borrarPartida(); J.partida = J.partidaNueva(); J.guardar();
        // primero «Cómo se juega» (teclas o botones), después la carga y la cinemática de la víspera
        J.abrirControles(function () { J.transicion(function () {
          J.pantallaCarga(['pueblo', 'cueva', 'quebrada', 'azotea'], 'Había una vez, en San Juan Nonualco...', function () {
            J.transicion(function () {
              J.cambiarEscena({ nombre: 'intro', dibujar: function (ctx) { J.rect(ctx, 0, 0, J.W, J.H, 'negro'); } });
              J.cinematicaIntro(function () { J.irA('pueblo', 'plaza', true); });
            });
          });
        }); });
      }
      else {
        var p = J.cargarPartida();
        if (!p) { empezar(true); return; }
        J.partida = p;
        J.irA(p.lugar || 'pueblo', p.x != null ? [p.x, p.y, p.dir] : 'plaza');
      }
    }
    return {
      subs: { x: 350, y: 226 },
      entrar: function () {
        J.audio.musica('titulo');
        var hay = J.hayPartida();
        var items = [], x = 40, w = 172, h = 22;
        items.push({ x: x, y: 150, w: w, h: h, txt: 'Nueva partida', elegir: function () { empezar(true); } });
        items.push({ x: x, y: 176, w: w, h: h, txt: 'Continuar', apagado: !hay, elegir: function () { empezar(false); },
          alApagado: function () { J.subtitulo('No hay partida guardada todavía.', 2); } });
        items.push({ x: x, y: 202, w: w, h: h, txt: 'Opciones', elegir: function () { J.abrirOpciones(false); } });
        var pf = J.cargarPartida();
        if (pf && pf.banderas && pf.banderas.final) {
          items[2].w = 84;
          items.push({ x: x + 88, y: 202, w: 84, h: h, txt: 'Museo', elegir: function () {
            if (menu) { menu.cerrar(); menu = null; }
            J.partida = pf; J.irA('museo_1', 'defecto');
          } });
        }
        menu = J.abrirMenu({ items: items, sinFondo: true, fijo: true, sel: hay ? 1 : 0 });
      },
      salir: function () { if (menu) { menu.cerrar(); menu = null; } },
      actualizar: function (dt) { t += dt; },
      dibujar: function (ctx) {
        t = J.t;
        if (J.img.portada) ctx.drawImage(J.img.portada, 0, 0);
        ctx.globalAlpha = 0.45; J.rect(ctx, 0, 0, 230, J.H, 'noche'); ctx.globalAlpha = 1;
        if (J.img.logo_titulo) ctx.drawImage(J.img.logo_titulo, 6, 6 + Math.round(Math.sin(t * 1.5)));
        var pie = '♪ Música: recreación chiptune';
        J.texto(ctx, pie, 8, J.H - 30, 'lila_claro', { sombra: 'negro' });
        J.texto(ctx, 'v0.6 · ' + (J.esTactil ? 'táctil' : 'teclado'), 8, J.H - 16, 'piedra_clara', { sombra: 'negro' });
        if (!J.audio.ctx || J.audio.ctx.state !== 'running') {
          if (Math.floor(t * 2) % 2 === 0) J.texto(ctx, J.esTactil ? 'Tocá la pantalla para activar el sonido' : 'Presioná una tecla para activar el sonido', 350, J.H - 16, 'oro_claro', { centro: true, sombra: 'negro' });
        }
      }
    };
  };
  J.irAlTitulo = function () {
    J.overlays.length = 0;
    J.transicion(function () { J.cambiarEscena(J.escenaTitulo()); });
  };
})();
