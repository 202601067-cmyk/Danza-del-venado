// Entrada: teclado (WASD/flechas, E/Espacio), joystick y botones táctiles, clics/toques en el lienzo.
(function () {
  'use strict';
  var J = window.J;
  var MAPA = {
    ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'arr', KeyW: 'arr', ArrowDown: 'aba', KeyS: 'aba',
    KeyE: 'accion', Space: 'accion', Enter: 'accion', NumpadEnter: 'accion',
    Escape: 'atras', Backspace: 'atras', KeyQ: 'atras',
    KeyM: 'mapa', KeyP: 'piezas', Tab: 'piezas', KeyO: 'menu', KeyL: 'logros', KeyH: 'ayuda'
  };
  var E = J.entrada = { tec: {}, virt: {}, latch: {}, antes: {}, ahora: {}, eje: { x: 0, y: 0 }, toque: null, _toque: null, usado: false };

  function desbloquearAudio() { if (J.audio) J.audio.iniciar(); }
  // En celular el navegador solo deja activar el sonido al SOLTAR el dedo (touchend/pointerup/click),
  // no al apoyarlo; por eso se escuchan todos esos gestos (en fase de captura, antes que nadie).
  ['pointerup', 'touchend', 'click', 'mousedown', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, desbloquearAudio, { capture: true, passive: true });
  });

  window.addEventListener('keydown', function (e) {
    var a = MAPA[e.code];
    desbloquearAudio();
    if (a) { if (!e.repeat) E.latch[a] = true; E.tec[a] = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', function (e) { var a = MAPA[e.code]; if (a) E.tec[a] = false; });
  window.addEventListener('blur', function () { E.tec = {}; E.virt = {}; E.eje.x = E.eje.y = 0; });

  E.abajo = function (a) { return !!E.ahora[a]; };
  E.pulsado = function (a) { return !!E.ahora[a] && !E.antes[a]; };
  E.dir = function () {
    var x = 0, y = 0;
    if (E.ahora.izq) x -= 1; if (E.ahora.der) x += 1; if (E.ahora.arr) y -= 1; if (E.ahora.aba) y += 1;
    if (Math.abs(E.eje.x) > 0.25) x = E.eje.x; if (Math.abs(E.eje.y) > 0.25) y = E.eje.y;
    var m = Math.sqrt(x * x + y * y);
    if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y };
  };
  // Se llama una vez por cuadro, antes de actualizar la escena
  E.actualizar = function () {
    E.antes = E.ahora;
    var n = {};
    for (var k in E.tec) if (E.tec[k]) n[k] = true;
    for (var v in E.virt) if (E.virt[v]) n[v] = true;
    // pulsaciones cortas (más breves que un cuadro) no se pierden
    for (var l in E.latch) if (E.latch[l]) { n[l] = true; if (E.antes[l]) E.antes[l] = false; }
    E.latch = {};
    // el joystick también cuenta como flechas (para navegar menús)
    if (E.eje.x < -0.5) n.izq = true; if (E.eje.x > 0.5) n.der = true;
    if (E.eje.y < -0.5) n.arr = true; if (E.eje.y > 0.5) n.aba = true;
    E.ahora = n;
    E.toque = E._toque; E._toque = null;
  };

  // ---------------------------------------------------------------- lienzo: clic / toque
  J.conectarLienzo = function () {
    J.canvas.addEventListener('pointerdown', function (e) {
      desbloquearAudio();
      var p = J.aInterno(e.clientX, e.clientY);
      E._toque = p;
      e.preventDefault();
    });
    J.canvas.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') E.raton = J.aInterno(e.clientX, e.clientY);
    });
  };

  // ---------------------------------------------------------------- dispositivo: 'pc' (teclado) o 'tactil' (teléfono/tablet)
  J.ponerDispositivo = function (d, sinGuardar) {
    J.dispositivo = d === 'tactil' ? 'tactil' : 'pc';
    J.esTactil = J.dispositivo === 'tactil';
    document.body.classList.toggle('tactil', J.esTactil);
    if (!sinGuardar) { J.opciones.dispositivo = J.dispositivo; J.guardarOpciones(); }
    if (J.soltarControles) J.soltarControles();
    if (J.canvas) J.ajustar();
  };

  // ---------------------------------------------------------------- controles táctiles
  J.conectarTactil = function () {
    var detectado = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0 && window.matchMedia && matchMedia('(pointer: coarse)').matches);
    if (/tactil/.test(location.search)) detectado = true;
    J.tactilDetectado = !!detectado;
    // mientras no se elija en la pantalla de inicio, se usa lo detectado (o lo elegido la vez anterior)
    J.ponerDispositivo(J.opciones.dispositivo || (detectado ? 'tactil' : 'pc'), true);

    var stick = document.getElementById('stick'), pomo = document.getElementById('pomo');
    var idStick = null;
    function moverStick(e) {
      var r = stick.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy, rad = r.width / 2;
      var m = Math.sqrt(dx * dx + dy * dy);
      if (m > rad) { dx = dx / m * rad; dy = dy / m * rad; }
      pomo.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var nx = dx / rad, ny = dy / rad;
      var mag = Math.sqrt(nx * nx + ny * ny);
      if (mag < 0.2) { nx = ny = 0; }
      E.eje.x = nx; E.eje.y = ny;
    }
    function soltarStick() {
      idStick = null; E.eje.x = E.eje.y = 0; pomo.style.transform = '';
    }
    J.soltarControles = function () {
      soltarStick(); E.virt = {};
      document.querySelectorAll('.bt.activo').forEach(function (b) { b.classList.remove('activo'); });
    };
    stick.addEventListener('pointerdown', function (e) {
      desbloquearAudio(); idStick = e.pointerId; stick.setPointerCapture(e.pointerId); moverStick(e); e.preventDefault();
    });
    stick.addEventListener('pointermove', function (e) { if (e.pointerId === idStick) moverStick(e); });
    stick.addEventListener('pointerup', soltarStick);
    stick.addEventListener('pointercancel', soltarStick);

    function boton(id, accion) {
      var b = document.getElementById(id);
      b.addEventListener('pointerdown', function (e) {
        desbloquearAudio(); E.virt[accion] = true; E.latch[accion] = true; b.classList.add('activo'); b.setPointerCapture(e.pointerId); e.preventDefault();
      });
      function suelta() { E.virt[accion] = false; b.classList.remove('activo'); }
      b.addEventListener('pointerup', suelta); b.addEventListener('pointercancel', suelta);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    boton('btnA', 'accion'); boton('btnB', 'atras');
    boton('btnMapa', 'mapa'); boton('btnPiezas', 'piezas'); boton('btnMenu', 'menu'); boton('btnLogros', 'logros');
    document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  };
})();
