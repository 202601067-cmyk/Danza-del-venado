// Audio chiptune con Web Audio API. TODA la música es una RECREACIÓN ORIGINAL hecha para el juego:
// no es la música tradicional de la danza (la melodía del pito no se ha recuperado).
(function () {
  'use strict';
  var J = window.J;

  function frec(nombre) {
    var m = /^([A-G])(#?)(\d)$/.exec(nombre);
    var base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
    var midi = 12 * (parseInt(m[3], 10) + 1) + base;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  // "D5 B4 - . G4" -> eventos cada "paso" pasos; "-" alarga la nota anterior; "." silencio
  function pista(txt, paso) {
    var tk = txt.trim().split(/\s+/), ev = [], ult = null;
    tk.forEach(function (t, i) {
      var pos = i * paso;
      if (t === '-') { if (ult) ult.d += paso; }
      else if (t === '.') ult = null;
      else { ult = { f: frec(t), d: paso }; ev[pos] = ult; }
    });
    return { ev: ev, largo: tk.length * paso };
  }
  function bateria(txt) {
    var ev = []; txt.replace(/\s+/g, '').split('').forEach(function (c, i) { if (c !== '.') ev[i] = c; });
    return ev;
  }
  var CANCIONES = {
    // Cumbias ORIGINALES compuestas para el juego, al estilo de la cumbia salvadoreña
    // (bajo tónica-quinta, güiro y acordeón con vibrato). No copian canciones existentes.
    pueblo: (function () {
      var mel = pista(
        'D5 . B4 D5 . B4 G4 .  A4 B4 C5 . B4 A4 G4 .  E5 . C5 E5 . C5 A4 .  G4 A4 B4 . A4 G4 F#4 .' +
        ' D5 . B4 D5 . G5 F#5 E5  D5 C5 B4 . A4 B4 C5 .  B4 . G4 B4 . D5 C5 A4  G4 . . . G4 . D4 .', 2);
      var G = 'G2 . . D3 G2 . D3 . ', D = 'D3 . . A2 D3 . A2 . ', Cc = 'C3 . . G2 C3 . G2 . ';
      var baj = pista(G + D + Cc + D + G + Cc + G + G, 2);
      var bat = bateria(new Array(9).join('P.hhp.hhP.hhp.hh'));
      return { bpm: 100, pasos: 128, sub: 'Cumbia del pueblo (original)', canales: [
        { onda: 'square', vol: 0.05, ev: mel.ev, vib: true }, { onda: 'triangle', vol: 0.17, ev: baj.ev }], bat: bat };
    })(),
    noche: (function () {
      var arp = pista(
        'E4 G4 B4 G4 E4 G4 B4 G4  C4 E4 G4 E4 C4 E4 G4 E4  D4 F#4 A4 F#4 D4 F#4 A4 F#4  E4 G4 B4 E5 B4 G4 E4 .', 2);
      var mel = pista(
        'B4 - - - . . A4 G4  E4 - - - . . . .  F#4 - - A4 - - G4 F#4  E4 - - - - - . .', 2);
      var bat = bateria(new Array(5).join('P....... ..p.....'));
      return { bpm: 84, pasos: 64, sub: 'Noche en el monte', canales: [
        { onda: 'triangle', vol: 0.12, ev: arp.ev }, { onda: 'square', vol: 0.035, ev: mel.ev }], bat: bat };
    })(),
    titulo: (function () {
      var mel = pista(
        'G4 - B4 - D5 - - .  E5 - D5 - B4 - - .  C5 - E5 - G5 - E5 -  D5 - - - - - . .', 2);
      var baj = pista('G2 - G2 -  C3 - C3 -  A2 - C3 -  D3 - D2 -', 4);
      var bat = bateria(new Array(5).join('P...p...P...pp..'));
      return { bpm: 96, pasos: 64, sub: 'Tema principal', canales: [
        { onda: 'square', vol: 0.05, ev: mel.ev }, { onda: 'triangle', vol: 0.15, ev: baj.ev }], bat: bat };
    })()
  };

  CANCIONES.danza = (function () {
    var mel = pista(
      'A4 . F#4 A4 . D5 . A4  B4 A4 G4 . F#4 E4 D4 .  F#4 . A4 F#4 . B4 . G4  A4 . . E4 F#4 G4 A4 .' +
      ' D5 . C#5 D5 . E5 . D5  B4 A4 G4 . B4 A4 G4 .  F#4 G4 A4 . G4 F#4 E4 .  D4 . F#4 . A4 . D5 .', 2);
    var D = 'D3 . . A2 D3 . A2 . ', G = 'G2 . . D3 G2 . D3 . ', A = 'A2 . . E3 A2 . E3 . ';
    var baj = pista(D + G + D + A + D + G + A + D, 2);
    var bat = bateria(new Array(9).join('P.hhp.hpP.hhp.hh'));
    return { bpm: 110, pasos: 128, sub: 'Cumbia de la feria (original)', canales: [
      { onda: 'square', vol: 0.05, ev: mel.ev, vib: true }, { onda: 'triangle', vol: 0.17, ev: baj.ev }], bat: bat };
  })();
  CANCIONES.finca = (function () {
    var mel = pista(
      'E5 . D5 C5 . A4 . .  C5 . B4 A4 . E4 . .  F4 . A4 C5 . B4 A4 .  G#4 . B4 . E5 . . .' +
      ' E5 . D5 C5 . A4 C5 E5  D5 . C5 B4 . G4 . .  C5 B4 A4 . B4 C5 D5 .  A4 . . . E4 . A4 .', 2);
    var Am = 'A2 . . E3 A2 . E3 . ', F = 'F2 . . C3 F2 . C3 . ', E = 'E2 . . B2 E2 . B2 . ', G = 'G2 . . D3 G2 . D3 . ';
    var baj = pista(Am + Am + F + E + Am + G + 'F2 . . C3 E2 . B2 . ' + Am, 2);
    var bat = bateria(new Array(9).join('P..hp.h.P..hp.hh'));
    return { bpm: 90, pasos: 128, sub: 'Cumbia de la finca (original)', canales: [
      { onda: 'square', vol: 0.045, ev: mel.ev, vib: true }, { onda: 'triangle', vol: 0.16, ev: baj.ev }], bat: bat };
  })();
  CANCIONES.jefe = (function () {
    var mel = pista('E5 . E5 D5 E5 . G5 . F#5 . E5 . D5 . B4 .  C5 . C5 B4 C5 . E5 . D5 . C5 . B4 . A4 .', 2);
    var baj = pista('E2 E2 E3 E2 E2 E2 E3 E2  A2 A2 A3 A2 B2 B2 B3 B2', 4);
    var bat = bateria(new Array(5).join('P.p.P.ppP.p.PPp.'));
    return { bpm: 150, pasos: 64, sub: 'Enfrentamiento con una leyenda', canales: [
      { onda: 'square', vol: 0.05, ev: mel.ev }, { onda: 'triangle', vol: 0.17, ev: baj.ev }], bat: bat };
  })();

  var A = J.audio = { ctx: null, nombre: null, pendiente: null };
  // Silencio en WAV (hecho en memoria, sin archivos): en iPhone, sonar un <audio> dentro del toque
  // cambia la sesión a «reproducción» y así el interruptor de silencio no apaga la música del juego.
  function wavSilencio() {
    var n = 4000, b = new ArrayBuffer(44 + n), v = new DataView(b), i;
    function s(o, t) { for (var k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); }
    s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true);
    for (i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return new Blob([b], { type: 'audio/wav' });
  }
  var esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function sesionReproduccion() {
    try { if (navigator.audioSession) { navigator.audioSession.type = 'playback'; return; } } catch (e) { }
    if (!esIOS) return;
    try {
      if (!A.htmlAudio) {
        var a = new Audio(); a.src = URL.createObjectURL(wavSilencio()); a.loop = true;
        a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); A.htmlAudio = a;
      }
      if (A.htmlAudio.paused) { var p = A.htmlAudio.play(); if (p && p.catch) p.catch(function () { }); }
    } catch (e) { }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && A.htmlAudio) A.htmlAudio.pause();
  });

  // Se llama en cada gesto (tecla, clic, soltar el dedo). Crea el audio la primera vez y lo
  // «despierta» si el navegador lo dejó suspendido o interrumpido (celulares).
  A.iniciar = function () {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!A.ctx) {
      try { A.ctx = new AC(); } catch (e) { return; }
      crearMezcla();
    }
    var c = A.ctx;
    if (c.state !== 'running') {
      try { var r = c.resume(); if (r && r.catch) r.catch(function () { }); } catch (e) { }
      // buffer vacío dentro del gesto: desbloquea el audio en iOS/Safari viejos
      try { var src = c.createBufferSource(); src.buffer = c.createBuffer(1, 1, 22050); src.connect(c.destination); src.start(0); } catch (e) { }
    }
    sesionReproduccion();
  };
  function crearMezcla() {
    var c = A.ctx;
    A.maestro = c.createGain(); A.maestro.connect(c.destination);
    A.gMus = c.createGain(); A.gMus.gain.value = 0.8; A.gMus.connect(A.maestro);
    A.gSfx = c.createGain(); A.gSfx.gain.value = 1; A.gSfx.connect(A.maestro);
    var n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    A.ruido = b;
    A.aplicarVolumen();
    if (A.pendiente) { var p = A.pendiente; A.pendiente = null; A.musica(p); }
  }
  A.aplicarVolumen = function () {
    if (!A.ctx) return;
    A.maestro.gain.setTargetAtTime(J.opciones.silencio ? 0 : J.opciones.volumen, A.ctx.currentTime, 0.02);
  };
  function nota(onda, f, t, dur, vol, destino, vib) {
    var c = A.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = onda; o.frequency.setValueAtTime(f, t);
    if (vib && dur > 0.18) {
      var l = c.createOscillator(), lg = c.createGain();
      l.frequency.value = 5.5; lg.gain.value = f * 0.007; l.connect(lg); lg.connect(o.frequency);
      l.start(t + 0.08); l.stop(t + dur + 0.15);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.setTargetAtTime(vol * 0.6, t + 0.03, 0.08);
    g.gain.setTargetAtTime(0, t + Math.max(0.03, dur - 0.03), 0.02);
    o.connect(g); g.connect(destino || A.gMus);
    o.start(t); o.stop(t + dur + 0.15);
  }
  function golpe(tipo, t, destino) {
    var c = A.ctx, dst = destino || A.gMus;
    if (tipo === 'P') {               // «pochín»: tambor grave con caída de tono
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16);
      g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g); g.connect(dst); o.start(t); o.stop(t + 0.25);
    } else {                          // golpe de aro / parche (ruido filtrado)
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g2 = c.createGain();
      s.buffer = A.ruido; f.type = 'bandpass'; f.frequency.value = tipo === 'p' ? 1700 : 6000;
      g2.gain.setValueAtTime(tipo === 'p' ? 0.22 : 0.08, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
      s.connect(f); f.connect(g2); g2.connect(dst); s.start(t, Math.random() * 0.5); s.stop(t + 0.08);
    }
  }
  A.musica = function (nombre) {
    if (!A.ctx) { A.pendiente = nombre; return; }
    if (A.nombre === nombre) return;
    A.nombre = nombre; A.cancion = CANCIONES[nombre] || null; A.paso = 0;
    A.siguiente = A.ctx.currentTime + 0.08;
    if (A.cancion) J.subtitulo('[♪ ' + A.cancion.sub + ': recreación chiptune]', 3.2);
    if (!A.reloj) A.reloj = setInterval(programar, 40);
  };
  A.pararMusica = function () { A.nombre = null; A.cancion = null; };
  function programar() {
    var c = A.cancion; if (!c || !A.ctx || A.ctx.state !== 'running') return;
    var dur = 60 / c.bpm / 4;
    while (A.siguiente < A.ctx.currentTime + 0.18) {
      var i = A.paso, t = A.siguiente;
      c.canales.forEach(function (ch) {
        var e = ch.ev[i];
        if (e) nota(ch.onda, e.f, t, e.d * dur, ch.vol, null, ch.vib);
      });
      var b = c.bat[i];
      if (b) golpe(b, t);
      A.paso = (A.paso + 1) % c.pasos;
      A.siguiente += dur;
    }
  }
  function ruido(t, dur, frec, vol, dst) {
    var s = A.ctx.createBufferSource(), f = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
    s.buffer = A.ruido; f.type = 'lowpass'; f.frequency.value = frec;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dst); s.start(t); s.stop(t + dur + 0.05);
  }
  // nota suelta (cristales de la cueva)
  A.nota = function (f) {
    if (!A.ctx || A.ctx.state !== 'running') return;
    var t = A.ctx.currentTime;
    nota('triangle', f, t, 0.9, 0.12, A.gSfx); nota('sine', f * 2, t, 0.6, 0.04, A.gSfx);
  };
  // Efectos de sonido 8 bits
  A.sfx = function (n) {
    if (!A.ctx || A.ctx.state !== 'running') return;
    var t = A.ctx.currentTime, S = A.gSfx;
    switch (n) {
      case 'bip': nota('square', 760 + Math.random() * 120, t, 0.03, 0.035, S); break;
      case 'bipSuave': nota('triangle', 620, t, 0.03, 0.06, S); break;
      case 'pasar': nota('square', 660, t, 0.04, 0.05, S); nota('square', 990, t + 0.04, 0.05, 0.05, S); break;
      case 'cerrar': nota('square', 990, t, 0.04, 0.05, S); nota('square', 495, t + 0.04, 0.06, 0.05, S); break;
      case 'abrir': [523, 659, 784].forEach(function (f, i) { nota('square', f, t + i * 0.045, 0.05, 0.05, S); }); break;
      case 'mover': nota('square', 880, t, 0.025, 0.04, S); break;
      case 'elegir': nota('square', 784, t, 0.05, 0.06, S); nota('square', 1175, t + 0.05, 0.08, 0.06, S); break;
      case 'error': nota('square', 180, t, 0.14, 0.06, S); break;
      case 'puerta': golpe('P', t, S); golpe('p', t + 0.06, S); break;
      case 'tambor': golpe('P', t, S); golpe('P', t + 0.24, S); break;
      case 'hallazgo': [523, 659, 784, 1046, 1318].forEach(function (f, i) { nota('square', f, t + i * 0.07, 0.09, 0.06, S); }); break;
      case 'chapoteo': golpe('h', t, S); golpe('p', t + 0.03, S); break;
      case 'tic': golpe('h', t, S); break;
      case 'pochin': golpe('P', t, S); golpe('p', t + 0.02, S); break;
      case 'polvora': ruido(t, 0.5, 700, 0.16, S); for (var q = 0; q < 5; q++) golpe('h', t + 0.08 + q * 0.06, S); break;
      case 'derrota': [392, 349, 311, 262].forEach(function (f, i) { nota('square', f, t + i * 0.28, 0.26, 0.06, S); }); break;
      case 'honda': (function () { var o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'square';
        o.frequency.setValueAtTime(900, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.08); g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        o.connect(g); g.connect(S); o.start(t); o.stop(t + 0.12); })(); break;
      case 'golpe': ruido(t, 0.12, 2400, 0.35, S); nota('square', 220, t, 0.05, 0.05, S); break;
      case 'dano': nota('square', 330, t, 0.08, 0.07, S); nota('square', 165, t + 0.08, 0.16, 0.07, S); break;
      case 'jefeCae': [784, 659, 523, 392, 330, 262].forEach(function (f, i) { nota('square', f, t + i * 0.09, 0.1, 0.06, S); }); break;
      case 'escopetazo': ruido(t, 0.25, 900, 0.5, S); golpe('P', t, S); break;
      case 'flecha': (function () { var o = A.ctx.createOscillator(), g = A.ctx.createGain(); o.type = 'square';
        o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(300, t + 0.18); g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        o.connect(g); g.connect(S); o.start(t); o.stop(t + 0.22); })(); break;
      case 'risas': for (var i = 0; i < 6; i++) nota('square', 300 + Math.random() * 200, t + i * 0.09, 0.06, 0.025, S); break;
      case 'silbido': (function () { var o = A.ctx.createOscillator(), g = A.ctx.createGain(), l = A.ctx.createOscillator(), lg = A.ctx.createGain();
        o.type = 'sine'; o.frequency.value = 1180; l.frequency.value = 6; lg.gain.value = 18; l.connect(lg); lg.connect(o.frequency);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.2); g.gain.linearRampToValueAtTime(0, t + 0.9);
        o.connect(g); g.connect(S); o.start(t); l.start(t); o.stop(t + 1); l.stop(t + 1); })(); break;
      case 'victoria': [523, 659, 784, 659, 784, 1046].forEach(function (f, i) { nota('square', f, t + i * 0.12, i === 5 ? 0.5 : 0.1, 0.06, S); });
        [131, 196, 262].forEach(function (f, i) { nota('triangle', f, t + i * 0.24, 0.24, 0.12, S); }); break;
    }
  };
})();
