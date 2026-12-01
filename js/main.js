// Arranque y bucle principal.
(function () {
  'use strict';
  var J = window.J;
  J.cargarOpciones();
  J.canvas = document.getElementById('juego');
  J.conectarTactil();          // decide el dispositivo antes de acomodar la pantalla
  J.iniciarLienzo();
  J.conectarLienzo();
  J.partida = J.partidaNueva();

  var ultimo = performance.now();
  function cuadro(ahora) {
    var dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000));
    ultimo = ahora;
    J.t += dt;
    J.entrada.actualizar();
    var f = J.fundido;
    if (f.objetivo !== 1) {
      var arriba = J.overlays[J.overlays.length - 1];
      if (arriba) arriba.actualizar(dt);
      else if (J.escena && J.escena.actualizar) J.escena.actualizar(dt);
    }
    if (f.objetivo === 1) {
      f.a = Math.min(1, f.a + dt * f.vel);
      if (f.a >= 1) { var cb = f.alCubrir; f.alCubrir = null; f.objetivo = 0; if (cb) cb(); }
    } else f.a = Math.max(0, f.a - dt * f.vel);

    // los controles táctiles solo se muestran mientras se camina por el mundo
    var jugando = !!(J.escena && J.escena instanceof J.Mundo) && !J.overlays.length && f.a < 0.5;
    // cuando los controles van fuera del juego (franjas), el joystick y A/B sirven también en menús y diálogos
    var conControles = jugando || (J.modoPantalla !== 'encima' && J.escena && J.escena.nombre !== 'carga' && J.escena.nombre !== 'dispositivo');
    if (conControles !== J._conControles) { J._conControles = conControles; document.body.classList.toggle('con-controles', !!conControles); }
    if (jugando !== J._jugando) {
      J._jugando = jugando;
      document.body.classList.toggle('jugando', jugando);
      if (!jugando && J.soltarControles) J.soltarControles();
    }
    // el visor HTML del museo nunca queda abierto si su capa ya no existe
    if (J.visorActual && J.overlays.indexOf(J.visorActual) < 0) { var vv = document.getElementById('visor'); if (vv && !vv.hidden) vv.hidden = true; J.visorActual = null; }
    var ctx = J.ctx;
    ctx.fillStyle = J.C.negro; ctx.fillRect(0, 0, J.W, J.H);
    if (J.escena && J.escena.dibujar) J.escena.dibujar(ctx);
    for (var i = 0; i < J.overlays.length; i++) J.overlays[i].dibujar(ctx);
    J.dibujarSubtitulos(ctx, dt);
    if (J.dibujarToasts) J.dibujarToasts(ctx, dt);
    if (f.a > 0) { ctx.globalAlpha = f.a; ctx.fillStyle = J.C.negro; ctx.fillRect(0, 0, J.W, J.H); ctx.globalAlpha = 1; }
    requestAnimationFrame(cuadro);
  }
  // Primera pantalla de carga: núcleo (logos, portada, íconos)
  J.pantallaCarga(['nucleo'], 'Preparando la fiesta...', function () {
    J.transicion(function () { J.cambiarEscena(J.escenaLogo()); }, 3);
  });
  requestAnimationFrame(cuadro);
  // Para pruebas automáticas
  window.J_PRUEBAS = { J: J };
})();
