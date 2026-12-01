// Paso 3: la danza en la plaza (cinemática), felicitación en 4 tonos y créditos que se desplazan.
(function () {
  'use strict';
  var J = window.J;
  var FILA = { down: 0, left: 1, right: 2, up: 3 };

  J.lanzarFinal = function () {
    var P = J.partida;
    window.ORDEN_PIEZAS.forEach(function (k) { if (k !== 'pito' && P.piezas[k]) P.entregadas[k] = true; });
    P.banderas.final_visto = true;
    J.guardar();
    J.overlays.length = 0;
    J.transicion(function () {
      J.pantallaCarga(['final'], 'Rumbo a: la danza frente a la iglesia', function () {
        J.transicion(function () { J.cambiarEscena(J.escenaFinal()); });
      });
    });
  };

  // ---------------------------------------------------------------- cinemática
  J.escenaFinal = function () {
    var ents = [], tl = [], paso = 0, tPaso = 0, leyenda = '', flash = 0, flecha = null, confeti = [], fin = false;
    // la danza ocurre sobre el mosaico; todos se paran sobre el piso libre (no sobre la carpa ni la iglesia)
    var C = { x: 282, y: 196 };
    function ent(spr, x, y, dir) { var e = { spr: spr, x: x, y: y, dir: dir || 'down', frame: 0, rot: 0, salto: 0, baila: false }; ents.push(e); return e; }
    var vec = ['vecino1', 'vecina2', 'vecina3', 'vecino4', 'vecina5', 'vecina6'];
    [[168, 146], [198, 142], [304, 144], [334, 140], [364, 146], [394, 142], [426, 150], [178, 172], [420, 176]].forEach(function (q, i) {
      ent('spr_' + vec[i % vec.length], q[0], q[1], 'down').publico = true;
    });
    var abuela = ent('spr_abuela', 184, 238, 'up'); abuela.publico = true;
    var abuelito = ent('spr_abuelito', 312, 240, 'up'); abuelito.publico = true;
    var mar = ent('spr_mar', 216, 242, 'up'); mar.publico = true;
    var mayordoma = ent('spr_mayordoma', 240, 128, 'down');
    var tambor = ent('spr_tamborero', 206, 168, 'right');
    var viejo = ent('spr_viejo', -20, 212, 'right');
    var vieja = ent('spr_vieja', 500, 212, 'left');
    var venado = ent('spr_venado', 500, 168, 'left');
    var tigre = ent('spr_tigre', 520, 178, 'left');
    var perros = [ent('spr_talaxte', -20, 220, 'right'), ent('spr_maldiorin', -44, 232, 'right')];
    // invitados especiales (apariciones de homenaje, ficción del juego): frente a la carpa y al otro lado
    var CAM = ['driver', 'nucatron', 'hno_fausto', 'rene', 'yeik', 'fernanfloo', 'cocolito', 'techis', 'komanche', 'wichito', 'choli', 'bukele'];
    var camPos = [[86, 198], [116, 202], [146, 196], [80, 226], [110, 230], [140, 224], [394, 198], [422, 202], [450, 196], [388, 220], [416, 224], [444, 218]];
    var cameos = CAM.map(function (k, i) {
      var e = ent('spr_cam_' + k, i < 6 ? -30 - i * 14 : 510 + (i - 6) * 14, camPos[i][1], i < 6 ? 'right' : 'left');
      e.publico = true; e.destino = camPos[i]; return e;
    });

    function mover(e, x, y, dur, t) {
      if (!e._o) e._o = { x: e.x, y: e.y };
      var k = Math.min(1, t / dur);
      e.x = e._o.x + (x - e._o.x) * k; e.y = e._o.y + (y - e._o.y) * k;
      if (Math.abs(x - e._o.x) > Math.abs(y - e._o.y)) e.dir = x > e._o.x ? 'right' : 'left';
      e.frame = k < 1 ? [1, 0, 2, 0][Math.floor(t * 8) % 4] : 0;
      if (k >= 1) e._o = null;
    }
    function decir(l) { tl.push({ decir: l }); }
    function accion(dur, upd, ley) { tl.push({ dur: dur, upd: upd, ley: ley }); }

    accion(1.4, function () { }, 'Todo el pueblo se reúne frente a la iglesia.');
    decir([['mayordoma', '¡Gracias a Mar ya están todas las piezas! Que empiece la danza del Tigre y el Venado.']]);
    accion(3.0, function (t) {
      cameos.forEach(function (e) { mover(e, e.destino[0], e.destino[1], 2.5, t); });
      if (t > 2.6) cameos.forEach(function (e) { e.dir = 'up'; });
    }, '¡Llegan invitados especiales: Driver, Nucatron, el Hermano Fausto, René Valdivieso, Yeik, Fernanfloo, Cocolito, Wichito y la Choli, Nayib Bukele... y con sus alitas, Techis y Komanche!');
    accion(2.6, function (t) {
      if (Math.floor(t / 0.55) !== Math.floor((t - 1 / 60) / 0.55)) J.audio.sfx('tambor');
      tambor.salto = Math.abs(Math.sin(t * 9)) * 2;
      if (t < 0.05) { J.subtitulo('[Tambor: pochín, pochín]', 2.5); J.audio.musica('danza'); }
    }, 'El tambor abre la danza.');
    accion(2.6, function (t) {
      mover(viejo, 212, 200, 2.2, t); mover(vieja, 352, 200, 2.2, t);
      mover(perros[0], 178, 214, 2.4, t); mover(perros[1], 166, 230, 2.4, t);
    }, 'El Viejo, la Vieja y los perritos simulan una escena de caza.');
    accion(4.2, function (t) {
      var a = t * 2.6;
      venado.x = C.x + Math.cos(a) * 92; venado.y = C.y - 6 + Math.sin(a) * 30;
      venado.dir = Math.sin(a) > 0 ? 'left' : 'right'; venado.frame = [1, 0, 2, 0][Math.floor(t * 10) % 4];
      if (t < 0.6) { venado.x += (C.x + Math.cos(a) * 92 - venado.x) * 0; }
      var b = a - 0.9;
      var tx = C.x + Math.cos(b) * 92, ty = C.y - 6 + Math.sin(b) * 30;
      if (t < 0.6) { tigre.x += (tx - tigre.x) * 0.15; tigre.y += (ty - tigre.y) * 0.15; } else { tigre.x = tx; tigre.y = ty; }
      tigre.dir = venado.dir; tigre.frame = venado.frame;
    }, 'El Tigre persigue al Venado.');
    accion(1.4, function (t) {
      mover(venado, C.x - 20, C.y - 2, 0.5, t); mover(tigre, C.x - 36, C.y, 0.6, t);
      if (t > 0.6) { venado.rot = Math.min(Math.PI / 2, (t - 0.6) * 5); }
    }, 'El Tigre alcanza al Venado...');
    accion(2.4, function (t) {
      viejo.dir = 'right'; vieja.dir = 'left';
      if (t > 0.3 && !viejo.disparo) { viejo.disparo = true; flash = 0.25; J.audio.sfx('escopetazo'); J.subtitulo('[¡Escopetazo!]', 1.5); }
      if (t > 1.0 && !flecha) { flecha = { x: vieja.x - 10, y: vieja.y - 26, t: 0 }; J.audio.sfx('flecha'); }
      if (flecha) { flecha.t += 1 / 60; flecha.x -= 3.2; if (flecha.x < tigre.x + 6) { flecha = null; tigre.cae = true; } }
      if (tigre.cae) tigre.rot = Math.min(Math.PI / 2, tigre.rot + 0.12);
    }, 'Los cazadores abaten al Tigre: el Viejo con su fusil, la Vieja con su arco.');
    accion(1.8, function (t) {
      if (venado.rot > 0) venado.rot = Math.max(0, venado.rot - 0.1);
      else mover(venado, C.x + 50, C.y - 30, 1.0, t);
      if (t > 1.2) venado.dir = 'left';
    }, 'El Venado se levanta, se hace a un lado... y se queda viendo.');
    decir([
      ['viejo', '¡Ahora sí, a comer tigre! Va el reparto: la cabeza... ¡pa\' la mayordoma, que nos cuida la loma!'],
      ['vieja', '¡Pa\' la mayordoma, que nos cuida la loma!'],
      ['viejo', 'Las orejas pa\' la abuela, que todo lo oye desde la candela.'],
      ['vieja', '¡Desde la candela!'],
      ['viejo', 'La cola pa\' Maldiorín, que la menea hasta el fin.'],
      ['vieja', '¡Hasta el fin!'],
      ['viejo', 'La panza pa\'l tamborero, que suena como su cuero.'],
      ['vieja', '¡Como su cuero!'],
      ['viejo', 'Y los bigotes pa\' Mar, que todo lo supo encontrar.'],
      ['vieja', '¡Que todo lo supo encontrar!'],
      ['nadie', '(En la danza real, el reparto no está escrito: se improvisa con los nombres y apodos de la gente que está mirando.)']
    ]);
    accion(1.0, function (t) { if (t < 0.05) J.audio.sfx('risas'); }, 'La gente se ríe con el reparto.');
    accion(1.6, function (t) {
      tigre.rot = Math.max(0, Math.PI / 2 - t * 3); tigre.cae = false;
      if (t > 0.5) tigre.salto = Math.abs(Math.sin((t - 0.5) * 8)) * 6;
    }, 'El Tigre se levanta y el Venado sigue vivo, como en la representación actual.');
    decir([['tigre', '¡Ey, ey! ¡Que todavía no me han pagado el pedazo!'], ['venado', '(El Venado se ríe: es el milagro, y sigue vivo.)']]);
    accion(4.0, function (t) {
      ents.forEach(function (e, i) { e.baila = true; e.salto = Math.abs(Math.sin(t * 6 + i)) * 3; if (!e.publico) e.frame = [1, 0, 2, 0][Math.floor(t * 6 + i) % 4]; });
      if (Math.random() < 0.6) confeti.push({ x: Math.random() * J.W, y: -4, v: 30 + Math.random() * 40, c: ['buganvilia', 'oro', 'turquesa', 'lila', 'naranja', 'rojo'][Math.floor(Math.random() * 6)] });
    }, '¡Viva la fiesta del Señor de la Caridad!');

    function siguiente() {
      paso++; tPaso = 0;
      if (paso >= tl.length) { terminar(); return; }
      var s = tl[paso];
      if (s.decir) J.decir(s.decir, siguiente);
      else leyenda = s.ley || '';
    }
    function terminar() {
      if (fin) return; fin = true;
      J.audio.pararMusica();
      J.transicion(function () { J.cambiarEscena(J.escenaVictoria()); }, 2);
    }
    return {
      nombre: 'final', subs: { x: J.W / 2, y: 60 },
      entrar: function () { J.audio.pararMusica(); paso = -1; siguiente(); },
      actualizar: function (dt) {
        var s = tl[paso];
        flash = Math.max(0, flash - dt);
        confeti.forEach(function (c) { c.y += c.v * dt; });
        confeti = confeti.filter(function (c) { return c.y < J.H; });
        if (!s || s.decir) return;
        tPaso += dt;
        s.upd(tPaso, dt);
        if (tPaso >= s.dur) siguiente();
        if (J.entrada.pulsado('atras')) { terminar(); }
      },
      dibujar: function (ctx) {
        if (J.img.fondo_plaza) ctx.drawImage(J.img.fondo_plaza, 0, 0);
        var lista = ents.slice().sort(function (a, b) { return a.y - b.y; });
        lista.forEach(function (e) {
          var im = J.img[e.spr]; if (!im) return;
          ctx.globalAlpha = 0.3; ctx.fillStyle = J.C.negro; ctx.fillRect(Math.round(e.x) - 7, Math.round(e.y) - 1, 14, 3); ctx.globalAlpha = 1;
          if (e.rot) {
            ctx.save(); ctx.translate(Math.round(e.x), Math.round(e.y) - 8); ctx.rotate(e.rot);
            ctx.drawImage(im, 0, FILA[e.dir] * 48, 32, 48, -16, -37, 32, 48); ctx.restore();
          } else ctx.drawImage(im, e.frame * 32, FILA[e.dir] * 48, 32, 48, Math.round(e.x) - 16, Math.round(e.y) - 45 - Math.round(e.salto || 0), 32, 48);
        });
        if (flecha) { J.rect(ctx, flecha.x, flecha.y, 12, 1, 'madera'); J.rect(ctx, flecha.x - 2, flecha.y - 1, 2, 3, 'piedra_clara'); }
        confeti.forEach(function (c) { J.rect(ctx, c.x, c.y, 2, 3, c.c); });
        if (flash > 0) { ctx.globalAlpha = flash * 3; J.rect(ctx, 0, 0, J.W, J.H, 'cal'); ctx.globalAlpha = 1; }
        if (leyenda && !J.overlays.length) {
          var lin = J.envolver(leyenda, J.W - 40, 1), h = lin.length * 13 + 10;
          J.caja(ctx, 10, 6, J.W - 20, h, { liso: true });
          lin.forEach(function (l, i) { J.texto(ctx, l, J.W / 2, 11 + i * 13, 'oro_claro', { centro: true }); });
        }
        if (!J.overlays.length) J.texto(ctx, J.esTactil ? '' : 'Esc: saltar', J.W - 6, J.H - 15, 'lila_claro', { derecha: true, sombra: 'negro' });
      }
    };
  };

  // ---------------------------------------------------------------- felicitación (4 tonos)
  J.escenaVictoria = function () {
    var P = J.partida, t = 0, letras = 0, listo = false;
    var seg = Math.round(P.segundos || 0), mm = Math.floor(seg / 60), ss = seg % 60;
    var lineas = ['¡FELICIDADES, MAR!',
      'Recuperaste las ' + J.total() + ' piezas y la danza salió a la plaza.',
      'Tiempo: ' + mm + ':' + (ss < 10 ? '0' : '') + ss + '   Secreto: ' + (P.piezas.pito ? '★ encontrado' : 'sin encontrar') + '   Guiños: ' + J.contarGuinos() + '/5',
      'El museo del pueblo ya está abierto.'];
    var total = lineas.join('').length;
    // solo 4 tonos: noche, morado, lila, lila_claro
    return {
      nombre: 'victoria',
      entrar: function () { J.audio.pararMusica(); setTimeout(function () { J.audio.sfx('victoria'); }, 300); },
      actualizar: function (dt) {
        t += dt;
        if (letras < total) {
          var a = Math.floor(letras); letras += dt * 40;
          if (Math.floor(letras) !== a && Math.floor(letras) % 3 === 0) J.audio.sfx('bipSuave');
        }
        if (J.entrada.pulsado('accion') || J.entrada.toque) {
          if (letras < total) letras = total;
          else if (!listo) { listo = true; J.transicion(function () { J.cambiarEscena(J.escenaCreditos()); }, 2); }
        }
      },
      dibujar: function (ctx) {
        J.rect(ctx, 0, 0, J.W, J.H, 'noche');
        if (J.img.victoria_4tonos) ctx.drawImage(J.img.victoria_4tonos, 0, 0);
        // caja con borde de 4 tonos
        var x = 8, y = 188, w = J.W - 16, h = 76;
        J.rect(ctx, x, y, w, h, 'lila_claro'); J.rect(ctx, x + 2, y + 2, w - 4, h - 4, 'morado');
        J.rect(ctx, x + 4, y + 4, w - 8, h - 8, 'lila'); J.rect(ctx, x + 6, y + 6, w - 12, h - 12, 'noche');
        var resto = Math.floor(letras);
        lineas.forEach(function (l, i) {
          J.texto(ctx, l, x + 14, y + 9 + i * 14, i === 0 ? 'lila_claro' : (i === 2 ? 'lila' : 'lila_claro'), { max: Math.max(0, resto) });
          resto -= l.length;
        });
        if (letras >= total && Math.floor(t * 3) % 2) J.texto(ctx, '▶', x + w - 18, y + h - 18, 'lila_claro');
      }
    };
  };

  // ---------------------------------------------------------------- créditos
  window.CREDITOS = [
    ['t', 'TIGRE Y VENADO'], ['s', '¡Las máscaras perdidas!'], ['', ''],
    ['', 'Un videojuego sobre la Danza del Tigre y el Venado'], ['', 'de San Juan Nonualco, La Paz, El Salvador.'], ['', ''],
    ['h', 'PROYECTO'], ['', 'Digitalización en Contexto · 2026'], ['', 'Universidad Dr. José Matías Delgado'], ['', ''],
    ['h', 'CÓDIGO'], ['', 'HTML5, JavaScript y Canvas 2D, sin librerías ni motores'], ['', 'Arte con Python + Pillow · sonido con Web Audio API'], ['', ''],
    ['h', 'INVESTIGACIÓN BASE'], ['', '«La danza del Tigre y el Venado de San Juan Nonualco»'], ['', 'Sociología 4.0 · Universidad Dr. José Matías Delgado'], ['', ''],
    ['', 'Mancia Rivera, Henry Salomon'], ['', 'Palma Mancia, Melanie Stacy'], ['', 'Pérez Menjívar, Kelvin Daniel'],
    ['', 'Umanzor Guzmán, Mirian'], ['', 'Vargas Deras, Daniel Edgardo'], ['', 'Velásquez Ponce, Carlos Roberto'], ['', ''],
    ['h', 'ARTE'], ['', 'Fondos y portada: ilustraciones originales del proyecto'], ['', 'Sprites, retratos, tiles y logos: pixel art hecho con código'],
    ['', 'Fuente «Nonualco 8»: dibujada para este juego'], ['', 'Paleta: 32 colores extraídos del arte original'], ['', ''],
    ['h', 'MÚSICA'], ['', 'Las 6 canciones que suenan en el juego:'], ['', ''],
    ['', '«Tema principal» · título, cinemáticas y museo'],
    ['', '«Cumbia del pueblo» · el pueblo y sus alrededores'],
    ['', '«Cumbia de la feria» · la danza y la fiesta'],
    ['', '«Cumbia de la finca» · la finca y el semillero'],
    ['', '«Noche en el monte» · el bosque y la cueva'],
    ['', '«Enfrentamiento con una leyenda» · los jefes'], ['', ''],
    ['', 'Composiciones originales para este juego,'], ['', 'en chiptune (Web Audio API), al estilo de la cumbia'],
    ['', 'salvadoreña. No copian canciones de otros autores'], ['', 'ni son la música tradicional de la danza:'],
    ['', 'el son del pito de carrizo no se ha recuperado.'], ['', ''],
    ['h', 'FOTOGRAFÍAS DEL MUSEO'], ['', 'Archivo del proyecto de investigación'], ['', ''],
    ['h', 'LEYENDAS'], ['', 'La Siguanaba, el Cipitío y el Cadejo son leyendas'], ['', 'populares salvadoreñas; aquí aparecen como ficción.'], ['', ''],
    ['h', 'AGRADECIMIENTOS'], ['', 'A la comunidad de San Juan Nonualco,'], ['', 'a sus danzantes, al tamborero, a la mayordomía'], ['', 'y a la iglesia que cuida las máscaras.'],
    ['', 'Al portador de la tradición que compartió su memoria.'], ['', 'A quienes respondieron la encuesta.'], ['', ''], ['', ''],
    ['h', 'EN MEMORIA'], ['', 'En memoria de Techis y Komanche.'], ['', ''], ['', ''],
    ['s', 'Lo que no se cuenta, se olvida.'], ['', ''], ['', ''], ['t', '¡Gracias por jugar!']
  ];
  J.escenaCreditos = function () {
    var y = J.H + 10, listo = false, t = 0;
    function altoDe(c) { return c[0] === 't' ? 26 : 15; }
    var alto = 100 + window.CREDITOS.reduce(function (a, c) { return a + altoDe(c); }, 0);
    function salir() {
      if (listo) return; listo = true;
      J.partida.banderas.final = true; J.guardar(); J.logro('fiesta');
      J.transicion(function () {
        J.irA('pueblo', 'plaza');
        setTimeout(function () { J.subtitulo('¡El museo ya está abierto! (al noreste de la plaza)', 4); }, 5200);
      }, 2);
    }
    return {
      nombre: 'creditos',
      entrar: function () { J.audio.musica('titulo'); },
      actualizar: function (dt) {
        t += dt;
        if (J.entrada.toque) this.rapido = !this.rapido;
        var v = (J.entrada.abajo('accion') || this.rapido ? 70 : 20);
        y -= v * dt;
        if (y < -alto || J.entrada.pulsado('atras')) salir();
      },
      dibujar: function (ctx) {
        J.rect(ctx, 0, 0, J.W, J.H, 'noche');
        for (var i = 0; i < 40; i++) {
          var px = (i * 53 + t * 8) % J.W, py = (i * 37) % J.H;
          J.rect(ctx, px, py, 1, 1, i % 3 ? 'violeta' : 'lila');
        }
        var yy = Math.round(y);
        if (J.img.logo_creditos) ctx.drawImage(J.img.logo_creditos, Math.round((J.W - 300) / 2), yy);
        yy += 96;
        window.CREDITOS.forEach(function (c) {
          var col = c[0] === 'h' ? 'oro' : (c[0] === 't' ? 'oro_claro' : (c[0] === 's' ? 'buganvilia' : 'cal'));
          if (yy > -20 && yy < J.H + 10) J.texto(ctx, c[1], J.W / 2, yy, col, { centro: true, k: c[0] === 't' ? 2 : 1, sombra: 'negro' });
          yy += altoDe(c);
        });
        J.texto(ctx, J.esTactil ? 'Tocá para adelantar' : 'Mantené E para adelantar · Esc: saltar', J.W - 6, J.H - 14, 'lila', { derecha: true });
      }
    };
  };
})();
