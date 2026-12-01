// Cinemáticas: intro de la víspera, leyenda de la carreta (finca) y derrota con «¿Quieres seguir?».
(function () {
  'use strict';
  var J = window.J;
  var FILA = { down: 0, left: 1, right: 2, up: 3 };
  function spr(ctx, clave, x, y, dir, frame, alfa, rot) {
    var im = J.img[clave]; if (!im) return;
    ctx.globalAlpha = alfa == null ? 1 : alfa;
    if (rot) {
      ctx.save(); ctx.translate(Math.round(x), Math.round(y) - 8); ctx.rotate(rot);
      ctx.drawImage(im, 0, FILA[dir || 'down'] * 48, 32, 48, -16, -37, 32, 48); ctx.restore();
    } else ctx.drawImage(im, (frame || 0) * 32, FILA[dir || 'down'] * 48, 32, 48, Math.round(x) - 16, Math.round(y) - 45, 32, 48);
    ctx.globalAlpha = 1;
  }
  function ico(ctx, k, x, y, s) { var im = J.img['pieza_' + k]; if (im) ctx.drawImage(im, 0, 0, 32, 32, Math.round(x - 16 * (s || 1)), Math.round(y - 16 * (s || 1)), 32 * (s || 1), 32 * (s || 1)); }
  function fondo(ctx, k) { if (J.img[k]) ctx.drawImage(J.img[k], 0, 0); else J.rect(ctx, 0, 0, J.W, J.H, 'noche'); }

  // Corre una lista de planos como capa a pantalla completa. Tocar o E pasa al siguiente plano; Esc la salta.
  J.cine = function (planos, alTerminar) {
    var i = 0, t = 0, temblor = 0, listo = false;
    var o = { bloquea: true,
      actualizar: function (dt) {
        t += dt;
        var P = planos[i];
        if (P.al && !P._hecho) { P._hecho = true; P.al(); }
        if (J.entrada.pulsado('atras')) return terminar();
        if (t > P.dur || (t > 0.5 && (J.entrada.pulsado('accion') || J.entrada.toque))) {
          i++; t = 0;
          if (i >= planos.length) return terminar();
        }
      },
      dibujar: function (ctx) {
        var P = planos[i]; if (!P) return;
        var k = Math.min(1, t / P.dur);
        ctx.save();
        if (P.temblor && t < P.temblor) ctx.translate(Math.round((Math.random() - 0.5) * 6), Math.round((Math.random() - 0.5) * 4));
        if (P.fondo) fondo(ctx, P.fondo); else J.rect(ctx, 0, 0, J.W, J.H, P.color || 'negro');
        if (P.dibujar) P.dibujar(ctx, t, k);
        ctx.restore();
        if (P.flash && t < P.flash) { ctx.globalAlpha = 1 - t / P.flash; J.rect(ctx, 0, 0, J.W, J.H, 'cal'); ctx.globalAlpha = 1; }
        J.rect(ctx, 0, 0, J.W, 14, 'negro'); J.rect(ctx, 0, J.H - 50, J.W, 50, 'negro');
        if (P.texto) {
          var n = Math.floor(t * 45);
          var lin = J.envolver(P.texto, J.W - 40, 1), resto = n;
          lin.forEach(function (l, j) { J.texto(ctx, l, 20, J.H - 44 + j * 13, 'cal', { max: Math.max(0, resto) }); resto -= l.length; });
        }
        J.texto(ctx, (J.esTactil ? 'Tocá: seguir' : 'E: seguir · Esc: saltar'), J.W - 6, 2, 'piedra_clara', { derecha: true });
        if (t < 0.35) { ctx.globalAlpha = 1 - t / 0.35; J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1; }
      } };
    function terminar() {
      if (listo) return; listo = true;
      var j = J.overlays.indexOf(o); if (j >= 0) J.overlays.splice(j, 1);
      if (alTerminar) alTerminar();
    }
    J.overlays.push(o);
  };

  // ---------------------------------------------------------------- INTRO: la víspera de la fiesta
  J.cinematicaIntro = function (alTerminar) {
    var danzantes = ['spr_tamborero', 'spr_tigre', 'spr_venado', 'spr_viejo', 'spr_vieja', 'spr_talaxte', 'spr_maldiorin'];
    J.audio.musica('titulo');
    J.cine([
      { fondo: 'fondo_plaza', dur: 5, texto: 'San Juan Nonualco, la víspera de la fiesta del Señor de la Caridad. Los danzantes terminan su último ensayo...',
        dibujar: function (ctx, t) { danzantes.forEach(function (d, i) { spr(ctx, d, 130 + i * 36, 200 - Math.abs(Math.sin(t * 6 + i)) * 4, i % 2 ? 'left' : 'right', Math.floor(t * 6 + i) % 3); }); } },
      { fondo: 'fondo_cueva', dur: 4.2, texto: 'Después, cada quien se fue por su lado. El Tigre se fue a practicar el rugido a una cueva... y ahí dejó su máscara.',
        al: function () { J.audio.sfx('tambor'); J.subtitulo('[¡RAWR!]', 1.2); },
        dibujar: function (ctx, t) { spr(ctx, t < 2 ? 'spr_tigre' : 'spr_tigre_sin', 250 + (t > 2 ? (t - 2) * 30 : 0), 210, t < 2 ? 'down' : 'right', t > 2 ? Math.floor(t * 8) % 3 : 0); if (t > 2) ico(ctx, 'mascara_tigre', 236, 200); } },
      { fondo: 'fondo_quebrada', dur: 4.2, texto: 'El Viejo se fue a pescar a la quebrada y puso su máscara en una piedra seca...',
        dibujar: function (ctx, t) { spr(ctx, 'spr_viejo_sin', 420, 196, 'left', 0); ico(ctx, 'mascara_viejo', 452, 160); J.rect(ctx, 380, 150, 1, 46, 'cafe'); } },
      { fondo: 'fondo_azotea', dur: 4.2, texto: '...y el tamborero dejó su tambor asoleándose en una azotea. Los demás, también, dejaron sus piezas olvidadas por ahí.',
        dibujar: function (ctx, t) { ico(ctx, 'tambor', 314, 136); spr(ctx, 'spr_tamborero_sin', 200 - t * 20, 200, 'left', Math.floor(t * 6) % 3); } },
      { color: 'noche', dur: 5, texto: 'Pero esa noche salieron las leyendas: la Siguanaba, el Cipitío y el Cadejo... y se quedaron con lo que encontraron.',
        al: function () { J.audio.sfx('error'); },
        dibujar: function (ctx, t) {
          var a = Math.min(1, t / 1.5);
          ctx.globalAlpha = a;
          if (J.img.jefe_siguanaba) ctx.drawImage(J.img.jefe_siguanaba, 0, 0, 48, 64, 110, 100, 48, 64);
          spr(ctx, 'spr_cipitio', 240, 168, 'down', 0, a);
          if (J.img.jefe_cadejo) { ctx.globalAlpha = a; ctx.drawImage(J.img.jefe_cadejo, 0, 0, 64, 40, 300, 128, 64, 40); }
          ctx.globalAlpha = 1;
        } },
      { fondo: 'fondo_plaza', dur: 5, texto: 'A la mañana siguiente, Mar llega a visitar a su abuela. Sin piezas no hay danza... y sin danza, no hay fiesta.',
        dibujar: function (ctx, t) { spr(ctx, 'spr_abuela', 250, 210, 'left', 0); spr(ctx, 'spr_mar', 120 + Math.min(1, t / 2.5) * 90, 214, 'right', t < 2.5 ? Math.floor(t * 7) % 3 : 0); } }
    ], alTerminar);
  };

  // ---------------------------------------------------------------- FINCA: la imagen que decidió quedarse (tradición oral)
  J.cinematicaFinca = function (alTerminar) {
    function carreta(ctx, x, y, rueda, sacude) {
      var dx = sacude ? Math.round((Math.random() - 0.5) * 4) : 0;
      if (J.img.obj2_carreta_imagen) ctx.drawImage(J.img.obj2_carreta_imagen, x + dx, y);
      if (J.img.obj2_rueda) {
        ctx.drawImage(J.img.obj2_rueda, x + 12 + dx, y + 30);
        if (rueda) ctx.drawImage(J.img.obj2_rueda, x + 44 + dx, y + 30);
      }
    }
    function bueyes(ctx, x, y, f) { if (J.img.obj2_buey) { ctx.drawImage(J.img.obj2_buey, f * 52, 0, 52, 38, x, y, 52, 38); } }
    var ruedaSuelta = { x: 0, y: 0 };
    J.cine([
      { fondo: 'fondo_finca', dur: 5.5, texto: 'Cuentan los abuelos que, cuando San Juan Nonualco todavía era la finca Escuintla, aquí ya estaba la imagen del Señor de la Caridad.',
        dibujar: function (ctx) { carreta(ctx, 200, 150, true); } },
      { fondo: 'fondo_finca', dur: 4.5, texto: 'Un día quisieron llevársela a otro lugar, en una carreta de bueyes...',
        dibujar: function (ctx, t) { var x = 200 + t * 18; bueyes(ctx, x + 74, 164, Math.floor(t * 6) % 3); carreta(ctx, x, 150, true); } },
      { fondo: 'fondo_finca', dur: 4.5, temblor: 1.2, flash: 0.3, texto: '¡CRAC! Pero cada vez que la carreta arrancaba, se arruinaba.',
        al: function () { J.audio.sfx('golpe'); J.audio.sfx('escopetazo'); },
        dibujar: function (ctx, t) {
          bueyes(ctx, 355, 164, 0); carreta(ctx, 281, 150, false, t < 1.2);
          var k = Math.min(1, t / 1.2); J.rect(ctx, 0, 0, 0, 0, 'negro');
          if (J.img.obj2_rueda) ctx.drawImage(J.img.obj2_rueda, 325 + k * 40, 180 - Math.sin(k * Math.PI) * 30 + k * 10);
        } },
      { fondo: 'fondo_finca', dur: 5, texto: 'Lo intentaron varias veces, y siempre pasaba lo mismo. Al final dijeron: «Dejémosle a San Juan Nonualco».',
        dibujar: function (ctx, t) {
          carreta(ctx, 281, 150, false);
          ['spr_vecino1', 'spr_vecina2', 'spr_vecino4', 'spr_vecina6'].forEach(function (s, i) { spr(ctx, s, 170 + i * 30, 214 + (i % 2) * 6, 'right', 0); });
        } },
      { fondo: 'fondo_finca', dur: 5.5, texto: 'Así, dicen, la imagen decidió quedarse. (Tradición oral, contada por un portador de la danza en la entrevista de la investigación, 2026.)',
        dibujar: function (ctx, t) {
          carreta(ctx, 281, 150, false);
          for (var k = 0; k < 10; k++) J.rect(ctx, 316 + Math.cos(t * 2 + k) * 22, 160 + Math.sin(t * 2 + k) * 14, 2, 2, 'oro_claro');
        } }
    ], function () { J.partida.banderas.leyenda_finca = true; J.logro('memoria'); J.guardar(); if (alTerminar) alTerminar(); });
  };

  // ---------------------------------------------------------------- DERROTA: cinemática + «¿Quieres seguir?»
  J.derrota = function (combate, alSeguir, alSalir) {
    var t = 0, fase = 0, sel = 0, D = combate.D, m = combate.m;
    var RISA = { siguanaba: '¡JIIIIIII!', cipitio: '¡Ji, ji, ji, ji!', cadejo: '¡GRRRR!' }[combate.id];
    var BTN = [{ x: 120, y: 172, w: 240, h: 24, txt: 'Sí, ¡otra vez!' }, { x: 120, y: 202, w: 240, h: 24, txt: 'No, volver al pueblo' }];
    J.audio.pararMusica(); J.audio.sfx('derrota');
    var o = { bloquea: true,
      actualizar: function (dt) {
        t += dt;
        if (fase === 0 && t > 2.6) { fase = 1; t = 0; }
        else if (fase === 1 && t > 2.8) { fase = 2; t = 0; }
        if (fase < 2 && t > 0.6 && (J.entrada.pulsado('accion') || J.entrada.toque)) { fase++; t = 0; return; }
        if (fase !== 2) return;
        if (J.entrada.pulsado('aba') || J.entrada.pulsado('arr')) { sel = 1 - sel; J.audio.sfx('mover'); }
        var e = -1;
        BTN.forEach(function (b, i) { var q = J.entrada.toque; if (q && q.x >= b.x && q.x < b.x + b.w && q.y >= b.y && q.y < b.y + b.h) e = i; });
        if (J.entrada.pulsado('accion') && t > 0.3) e = sel;
        if (e < 0) return;
        var i = J.overlays.indexOf(o); if (i >= 0) J.overlays.splice(i, 1);
        J.audio.sfx('elegir');
        if (e === 0) alSeguir(); else alSalir();
      },
      dibujar: function (ctx) {
        if (J.img[m.def.fondo]) ctx.drawImage(J.img[m.def.fondo], 0, 0);
        ctx.globalAlpha = 0.55 + (fase ? 0.2 : Math.min(0.2, t * 0.1)); J.rect(ctx, 0, 0, J.W, J.H, 'vino'); ctx.globalAlpha = 1;
        ctx.globalAlpha = 0.5; J.rect(ctx, 0, 0, J.W, J.H, 'noche'); ctx.globalAlpha = 1;
        if (fase === 0) {
          spr(ctx, 'spr_mar', 240, 190, 'down', 0, 1, Math.min(Math.PI / 2, t * 2));
          J.texto(ctx, RISA, 240, 70 + Math.sin(t * 8) * 2, 'oro_claro', { centro: true, k: 2, sombra: 'negro' });
          J.texto(ctx, 'Mar quedó rendida...', 240, 226, 'cal', { centro: true, sombra: 'negro' });
        } else if (fase === 1) {
          spr(ctx, 'spr_mar', 240, 190, 'down', 0, 1, Math.PI / 2);
          ctx.globalAlpha = Math.min(1, t * 2);
          J.caja(ctx, 40, 40, 400, 96, { borde: 'turquesa' });
          if (J.img.ret_abuela) ctx.drawImage(J.img.ret_abuela, 52, 56);
          J.envolver('«¡Levantate, mija! Las leyendas se vencen con paciencia... y con buena puntería. Moverte esquiva sus ataques.»', 300, 1)
            .forEach(function (l, i) { J.texto(ctx, l, 126, 58 + i * 13, 'cal'); });
          ctx.globalAlpha = 1;
        } else {
          spr(ctx, 'spr_mar', 240, 140, 'down', 0);
          J.texto(ctx, '¿QUIERES SEGUIR?', 240, 30, 'oro_claro', { centro: true, k: 2, sombra: 'vino' });
          BTN.forEach(function (b, i) {
            var s = i === sel;
            J.caja(ctx, b.x, b.y, b.w, b.h, { borde: s ? 'buganvilia' : 'oro', fondo: s ? 'violeta' : 'noche', liso: true });
            J.texto(ctx, b.txt, b.x + b.w / 2, b.y + 6, s ? 'oro_claro' : 'cal', { centro: true });
          });
        }
      } };
    J.overlays.push(o);
  };
})();
