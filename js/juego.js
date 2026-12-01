// Lógica del juego: piezas, entregas, charlas con los 4 momentos, guiños y disparo del final.
(function () {
  'use strict';
  var J = window.J;

  // total de piezas obligatorias (sin el secreto)
  J.total = function () { return window.ORDEN_PIEZAS.filter(function (k) { return !window.PIEZAS[k].secreto; }).length; };
  J.contarPiezas = function () {
    var P = J.partida, n = 0;
    window.ORDEN_PIEZAS.forEach(function (k) { if (k !== 'pito' && P.piezas[k]) n++; });
    return n;
  };
  J.contarEntregadas = function () {
    var P = J.partida, n = 0;
    window.ORDEN_PIEZAS.forEach(function (k) { if (k !== 'pito' && P.entregadas[k]) n++; });
    return n;
  };

  // Retrato/sprite según si ya recuperó su máscara y su utilería
  function etapa(N) {
    var P = J.partida;
    if (N.mascara) {
      if (!P.entregadas[N.mascara]) return 0;
      if (N.prop && !P.entregadas[N.prop]) return 1;
      return 2;
    }
    if (N.prop) return P.entregadas[N.prop] ? 1 : 0;
    return 0;
  }
  function elegir(v, i) { return Array.isArray(v) ? v[Math.min(i, v.length - 1)] : v; }
  J.spriteDe = function (id) { var N = window.NPCS[id]; return N && N.spr ? elegir(N.spr, etapa(N)) : 'spr_' + id; };
  J.personaje = function (id) {
    var N = window.NPCS[id] || window.NPCS.nadie;
    var e = etapa(N); if (N.mascara && e === 2) e = 1;
    return { nombre: N.nombre, retrato: elegir(N.ret, e) };
  };

  function marcarPistas(id) {
    var N = window.NPCS[id], P = J.partida;
    (N.piezas || []).forEach(function (k) { P.pistas[k] = true; });
  }
  function turno(id, lista) {
    var P = J.partida, k = 'turno_' + id;
    P.banderas[k] = (P.banderas[k] || 0) + 1;
    return lista[(P.banderas[k] - 1) % lista.length];
  }

  // Pista de la abuela: el próximo danzante que Mar todavía no conoce
  function pistaAbuela() {
    var P = J.partida, orden = ['viejo', 'tigre', 'tamborero', 'venado', 'vieja', 'talaxte', 'maldiorin'];
    for (var i = 0; i < orden.length; i++) {
      if (!P.banderas['a_' + orden[i]]) return 'Buscá a ' + window.NPCS[orden[i]].nombre.replace(' (Juanchi)', '') + ': anda ' + window.NPCS[orden[i]].donde + '.';
    }
    if (!P.banderas.a_abuelito) return 'El abuelito que bailaba antes pasa en el taller del mascarero. Él sabe mucho de máscaras.';
    if (!P.banderas.a_mayordoma) return 'Pasá a la iglesia a saludar a la mayordoma: ella guarda las piezas.';
    var falta = window.ORDEN_PIEZAS.filter(function (k) { return k !== 'pito' && !P.piezas[k]; })[0];
    return falta ? 'Revisá el panel de PIEZAS: ahí anotaste lo que te dijeron de ' + window.PIEZAS[falta].nombre + '.' : '¡Ya casi! Andá a la iglesia.';
  }
  function plantilla(lista, vars) {
    return lista.map(function (l) {
      return [l[0], l[1].replace('{n}', vars.n).replace('{total}', J.total()).replace('{pista}', vars.pista)];
    });
  }

  // Devuelve la lista de líneas para hablar con un NPC y aplica los cambios de estado
  J.charla = function (id) {
    var P = J.partida, C = window.CHARLAS[id], E = window.CHARLAS_ESPECIALES, N = window.NPCS[id];
    if (id.indexOf('cam_') === 0) return [['nadie', (window.CAMEOS_MUSEO || {})[id] || '...'], ['nadie', '(Aparición de homenaje creada para este juego.)']];
    var X = window.CHARLAS_EXTRA;
    // personajes de la expansión
    if (id === 'caporal') { if (!P.banderas.a_caporal) { P.banderas.a_caporal = true; return X.caporal; } return X.caporal_otra; }
    if (id === 'nino1' || id === 'nina2') {
      J._tras = function () { J.preguntar('¿Practicar los pasos?', ['¡Sí!', 'Ahora no'], function (i) { if (i === 0) J.minijuegoPasos(); }); };
      if (!P.banderas.a_semillero) { P.banderas.a_semillero = true; return X.nino_pasos; }
      return X.nino_otra;
    }
    if (P.banderas.final && (id === 'talaxte' || id === 'maldiorin') && P.banderas.escondite !== 'jugando' && P.banderas.escondite !== 'hecho') {
      J._tras = function () { J.preguntar('¿Jugar escondite?', ['¡Sí!', 'Ahora no'], function (i) { if (i === 0) J.empezarEscondite(); }); }; return X.escondite;
    }
    if (P.banderas.final) return finalCharla(id);
    if (id === 'abuela') {
      if (!P.banderas.intro) { P.banderas.intro = true; P.banderas.honda = true; J._tras = function () { J.logro('primer_paso'); }; return window.DIALOGOS.intro; }
      if (P.piezas.arco && !P.banderas.abuela_arco) { P.banderas.abuela_arco = true; return E.abuela_c; }
      if (J.contarPiezas() >= 5 && !P.banderas.abuela_d) { P.banderas.abuela_d = true; return turno('abuela_d', E.abuela_d); }
      return plantilla(turno('abuela', E.abuela_b), { n: J.contarPiezas(), pista: pistaAbuela() });
    }
    if (id === 'abuelito') {
      if (!P.banderas.a_abuelito) { P.banderas.a_abuelito = true; P.pistas.mascara_maldiorin = true; return E.abuelito_a; }
      if (P.piezas.pito && !P.banderas.abuelito_c) { P.banderas.abuelito_c = true; return E.abuelito_c; }
      if (!P.banderas.abuelito_pito) { P.banderas.abuelito_pito = true; P.pistas.pito = true; return E.abuelito_pito; }
      if (!P.piezas.mascara_maldiorin) return turno('abuelito', E.abuelito_b);
      return turno('abuelito_d', E.abuelito_d);
    }
    if (id === 'mayordoma') {
      var completas = J.contarPiezas() >= J.total();
      var prev = [];
      if (!P.banderas.a_mayordoma) { P.banderas.a_mayordoma = true; prev = E.mayordoma_a.slice(); }
      var nuevas = entregarEnMesa();
      // con todas las piezas, la danza empieza aquí, en la iglesia
      if (completas) { J._tras = function () { J.lanzarFinal(); }; return prev.concat(nuevas, E.mayordoma_danza); }
      if (prev.length || nuevas.length) return prev.concat(nuevas);
      if (J.contarEntregadas() >= 6) return turno('mayordoma_d', E.mayordoma_d).concat(plantilla(E.mayordoma_pista[0], { n: J.contarPiezas(), pista: pistaAbuela() }));
      return turno('mayordoma', E.mayordoma_b).concat(plantilla(E.mayordoma_pista[0], { n: J.contarPiezas(), pista: pistaAbuela() }));
    }
    if (id === 'sombra') return E.sombra;
    if (!C) return [['nadie', '...']];
    if (!P.banderas['a_' + id]) { P.banderas['a_' + id] = true; marcarPistas(id); return C.a; }
    var porEntregar = N.piezas.filter(function (k) { return P.piezas[k] && !P.entregadas[k]; });
    if (porEntregar.length) {
      var out = [];
      porEntregar.forEach(function (k) { out = out.concat(C.c[k]); P.entregadas[k] = true; });
      J.audio.sfx('hallazgo');
      if (id === 'viejo' && P.entregadas.mascara_viejo) { out = out.concat(X.viejo_reparto); J._tras = function () { J.preguntar('¿Jugar al reparto en rima?', ['¡Sí!', 'Ahora no'], function (i) { if (i === 0) J.minijuegoReparto(); }); }; }
      if (id === 'tamborero' && P.entregadas.tambor) { out = out.concat(X.tambor_ritmo); J._tras = function () { J.preguntar('¿Tocar el tambor?', ['¡Sí!', 'Ahora no'], function (i) { if (i === 0) J.minijuegoRitmo(); }); }; }
      return out;
    }
    // minijuegos al recuperar su pieza
    var faltan = N.piezas.some(function (k) { return !P.piezas[k]; });
    if (id === 'viejo' && P.entregadas.mascara_viejo) { J._tras = function () { J.preguntar('¿Jugar al reparto en rima?', ['¡Sí!', 'Ahora no'], function (i) { if (i === 0) J.minijuegoReparto(); }); }; if (faltan) marcarPistas(id); return (faltan ? turno(id, C.b) : []).concat(X.viejo_reparto); }
    if (id === 'tamborero' && P.entregadas.tambor) { J._tras = function () { J.preguntar('¿Tocar el tambor?', ['¡Sí!', 'Ahora no'], function (i) { if (i === 0) J.minijuegoRitmo(); }); }; return X.tambor_ritmo; }
    if (faltan) { marcarPistas(id); return turno(id, C.b); }
    return turno(id + '_d', C.d);
  };
  function entregarEnMesa() {
    var P = J.partida, out = [];
    window.ORDEN_PIEZAS.forEach(function (k) {
      if (k !== 'pito' && P.piezas[k] && !P.entregadas[k]) {
        P.entregadas[k] = true;
        out.push(['mayordoma', '¡' + cap(window.PIEZAS[k].nombre) + '! La pongo en la mesa, junto a las demás. Gracias, mija.']);
      }
    });
    if (out.length) { J.audio.sfx('hallazgo'); out.push(['mayordoma', 'Ya van ' + J.contarEntregadas() + ' de ' + J.total() + ' en la mesa.']); }
    return out;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function finalCharla(id) {
    var D = {
      abuela: [['abuela', '¡Qué bonita salió la danza! Ahora andá al museo, que ya lo abrieron. Ahí está toda la historia.']],
      tigre: [['tigre', 'Me repartieron enterito... ¡y aquí sigo! Así es cada año.']],
      venado: [['venado', 'El Venado sigue vivo: es el milagro. Gracias, Mar.']],
      viejo: [['viejo', '¿Viste cómo improvisé los versos? Puro talento natural.']],
      vieja: [['vieja', 'Mija, la próxima vez escondo la máscara en un lugar que me acuerde. Prometido.']],
      talaxte: [['talaxte', '¡Guau! Fue la mejor función de mi vida de perrito.']],
      maldiorin: [['maldiorin', 'En la vida real nuestras máscaras siguen perdidas. Andá a leer al museo, ahí lo explican.']],
      tamborero: [['tamborero', 'Pochín, pochín... todavía me tiemblan las manos de la emoción.']],
      abuelito: [['abuelito', 'Pasá al museo. Lo que no se cuenta, se olvida.']],
      mayordoma: [['mayordoma', 'Las máscaras ya están guardadas otra vez. Hasta el próximo año, si Dios quiere.']]
    };
    return D[id] || [['nadie', '...']];
  }

  // ---------------------------------------------------------------- encontrar una pieza
  J.encontrar = function (k) {
    var P = J.partida, D = window.PIEZAS[k];
    if (P.piezas[k]) return;
    P.piezas[k] = true; P.pistas[k] = true;
    if (k === 'pito') J.logro('secreto');
    J.audio.sfx('hallazgo');
    J.subtitulo('[♪ Sonido de hallazgo]', 2);
    J.guardar();
    J.overlays.push(new Hallazgo(k, function () {
      var lineas = [['nadie', (D.secreto ? '¡Encontraste el SECRETO: ' : '¡Encontraste ') + D.nombre + '!' + (D.secreto ? '' : ' (' + J.contarPiezas() + '/' + J.total() + ')')],
        ['nadie', D.hallazgo]];
      if (D.dueno) lineas.push(['nadie', 'Devolvésela a su dueño (' + window.NPCS[D.dueno].nombre.replace(' (Juanchi)', '') + ') o llevala a la mayordoma, en la iglesia: allá se juntan todas las piezas en la mesa.']);
      J.decir(lineas, function () {
        if (!D.secreto && J.contarPiezas() >= J.total() && !P.banderas.final) {
          J.decir(window.CHARLAS_ESPECIALES.final_listo);
        }
      });
    }));
  };

  // Animación corta al encontrar algo: la pieza sube con destellos
  function Hallazgo(k, fin) { this.k = k; this.t = 0; this.fin = fin; this.bloquea = true; }
  Hallazgo.prototype.actualizar = function (dt) {
    this.t += dt;
    if (this.t > 1.5 || (this.t > 0.5 && (J.entrada.pulsado('accion') || J.entrada.toque))) {
      J.overlays.splice(J.overlays.indexOf(this), 1);
      this.fin();
    }
  };
  Hallazgo.prototype.dibujar = function (ctx) {
    var t = this.t, cx = J.W / 2, cy = 110 - Math.min(1, t * 2) * 16;
    ctx.globalAlpha = Math.min(0.6, t * 1.5); J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1;
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6 + t * 2, r1 = 30 + Math.sin(t * 8 + i) * 4, r2 = 52 + t * 20;
      for (var s = r1; s < r2; s += 4) J.rect(ctx, cx + Math.cos(a) * s - 1, cy + Math.sin(a) * s - 1, 2, 2, i % 2 ? 'oro_claro' : 'oro');
    }
    var im = J.img['pieza_' + this.k];
    if (im) ctx.drawImage(im, 0, 0, 32, 32, Math.round(cx - 32), Math.round(cy - 32), 64, 64);
    J.texto(ctx, '¡' + window.PIEZAS[this.k].corto + '!', cx, cy + 40, 'oro_claro', { centro: true, sombra: 'vino' });
  };

  // ---------------------------------------------------------------- guiños
  J.guino = function (k, lineas, fin) {
    var P = J.partida;
    var nuevo = !P.guinos[k];
    P.guinos[k] = true; J.guardar();
    if (nuevo) { J.audio.sfx('elegir'); J.subtitulo('Guiño descubierto (' + J.contarGuinos() + '/5)', 2.5); if (J.contarGuinos() >= 5) J.logro('ojo'); }
    if (lineas) J.decir(lineas, fin);
  };
  J.contarGuinos = function () { var n = 0; for (var k in J.partida.guinos) if (J.partida.guinos[k]) n++; return n; };

  // ---------------------------------------------------------------- panel de piezas
  J.abrirPanelPiezas = function () {
    var P = J.partida, items = [], sel = 0;
    var cw = 72, ch = 54, x0 = 21, y0 = 40;
    window.ORDEN_PIEZAS.forEach(function (k, i) {
      var D = window.PIEZAS[k];
      items.push({ x: x0 + (i % 6) * (cw + 2), y: y0 + Math.floor(i / 6) * (ch + 2), w: cw, h: ch, k: k,
        elegir: function () { },
        dibujar: function (ctx, it, s) {
          var tiene = P.piezas[k], ent = P.entregadas[k];
          J.caja(ctx, it.x, it.y, it.w, it.h, { borde: s ? 'buganvilia' : (tiene ? 'oro' : 'piedra'), fondo: tiene ? 'violeta' : 'negro', liso: true });
          var im = J.img[(tiene ? 'pieza_' : 'sil_') + k];
          if (im) ctx.drawImage(im, it.x + it.w / 2 - 16, it.y + 5);
          if (D.secreto) J.texto(ctx, '★', it.x + 6, it.y + 4, tiene ? 'oro' : 'lila');
          if (ent) J.texto(ctx, '✓', it.x + it.w - 13, it.y + 4, 'pasto');
          var nom = tiene || P.pistas[k] ? D.corto.replace('Máscara del ', '').replace('Máscara de la ', '').replace('Máscara de ', '').replace(' de la Vieja', '') : (D.secreto ? 'Secreto' : '???');
          var lin = J.envolver(nom, it.w - 6, 1);
          lin.slice(0, 1).forEach(function (l) { J.texto(ctx, l, it.x + it.w / 2, it.y + it.h - 17, tiene ? 'oro_claro' : 'piedra_clara', { centro: true }); });
        }
      });
    });
    var m = J.abrirMenu({ titulo: 'PIEZAS ' + J.contarPiezas() + '/' + J.total() + (P.piezas.pito ? ' + secreto ★' : ' + secreto'), items: items, cols: 6,
      caja: [12, 8, J.W - 24, J.H - 16], teclaCierre: 'piezas',
      extra: function (ctx, menu) {
        var k = menu.items[menu.sel].k, D = window.PIEZAS[k];
        var txt;
        if (P.piezas[k]) txt = (P.entregadas[k] ? 'Entregada. ' : 'En tu morral. ') + D.hallazgo;
        else if (P.pistas[k]) txt = 'Pista: ' + D.pista;
        else txt = D.secreto ? 'Algo que ya no suena en la danza... ¿Quién sabrá de esto?' : 'Todavía no sabés nada de esta pieza. Hablá con los danzantes.';
        J.caja(ctx, 22, 158, J.W - 44, 72, { borde: 'turquesa', liso: true });
        J.envolver(txt, J.W - 64, 1).slice(0, 4).forEach(function (l, i) { J.texto(ctx, l, 32, 164 + i * 13, 'cal', { sombra: 'negro' }); });
        J.texto(ctx, 'Entregadas en la mesa: ' + J.contarEntregadas() + '/' + J.total() + '  ·  Guiños: ' + J.contarGuinos() + '/5', J.W / 2, 236, 'lila_claro', { centro: true });
      },
      pie: J.esTactil ? 'Tocá una pieza para ver su pista · × para cerrar' : 'Flechas: ver pistas · P o Esc: cerrar' });
    return m;
  };

  // ---------------------------------------------------------------- visor de imagen (foto antigua)
  J.verImagen = function (clave, alCerrar) {
    var o = { bloquea: true, t: 0,
      actualizar: function (dt) {
        o.t += dt;
        if (o.t > 0.3 && (J.entrada.pulsado('accion') || J.entrada.pulsado('atras') || J.entrada.toque)) {
          J.overlays.splice(J.overlays.indexOf(o), 1); if (alCerrar) alCerrar();
        }
      },
      dibujar: function (ctx) {
        ctx.globalAlpha = 0.75; J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1;
        var im = J.img[clave]; if (!im) return;
        var w = im.width * 2, h = im.height * 2;
        ctx.drawImage(im, Math.round((J.W - w) / 2), Math.round((J.H - h) / 2) - 8, w, h);
        J.texto(ctx, J.esTactil ? 'Tocá para seguir' : 'E para seguir', J.W / 2, J.H - 16, 'lila_claro', { centro: true });
      } };
    J.overlays.push(o);
  };
})();
