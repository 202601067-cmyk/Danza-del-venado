// Jefes de leyenda (ficción del juego): la Siguanaba en la quebrada, el Cipitío en la cueva y el
// Cadejo negro en la azotea. Se derrotan con la honda de la abuela; la pieza aparece como recompensa.
(function () {
  'use strict';
  var J = window.J;
  var E = function () { return J.entrada; };

  window.JEFES = {
    siguanaba: { nombre: 'La Siguanaba', vida: 20, img: 'jefe_siguanaba', w: 48, h: 64, cuadros: 2,
      intro: [['nadie', 'Junto a la orilla, una mujer de pelo largo lava ropa, de espaldas...'],
        ['mar', 'Buenas noches... ¿no ha visto una máscara con bigote?'],
        ['siguanaba', '¡JIIIIIII! (Se voltea: ¡tiene cara de caballo!)'],
        ['mar', '¡La Siguanaba! Y tiene la máscara del Viejo... A ver qué tal la honda de mi abuela.'],
        ['nadie', 'Esquivá el agua que te tira y disparale con la honda (P, o A en el celular). Cuando se vuelve neblina, no le hacés nada.']],
      gana: [['siguanaba', 'Ay... ya me voy a otra quebrada a asustar trasnochados...'],
        ['nadie', 'La Siguanaba se deshace en neblina. Sobre una piedra quedó la máscara del Viejo.'],
        ['nadie', '(La Siguanaba es una leyenda popular salvadoreña. Que aparezca aquí es ficción del juego.)']] },
    cipitio: { nombre: 'El Cipitío', vida: 16, img: 'spr_cipitio', w: 32, h: 48,
      intro: [['cipitio', '¡Ji, ji, ji! ¿Buscás esto? ¡Una cara de tigre! Con ella voy a asustar a las muchachas.'],
        ['mar', '¡El Cipitío! Devolveme esa máscara, cipote.'],
        ['cipitio', 'Si me agarrás... ¡Ji, ji! Soy rapidísimo, aunque tenga los pies al revés.'],
        ['nadie', 'Tira piedritas y flores. Esquivalas y dale con la honda (P, o A en el celular) cuando aparezca.']],
      gana: [['cipitio', '¡Ay, ya, ya! Te la devuelvo. Me voy a comer ceniza a otra cocina.'],
        ['nadie', 'El Cipitío se escapa riendo. Entre los cristales quedó la máscara del Tigre.'],
        ['nadie', '(El Cipitío es una leyenda popular salvadoreña. Que aparezca aquí es ficción del juego.)']] },
    cadejo: { nombre: 'El Cadejo negro', vida: 26, img: 'jefe_cadejo', w: 64, h: 40, cuadros: 3,
      intro: [['nadie', 'Sobre la azotea, algo negro está echado junto al tambor. Unos ojos rojos brillan...'],
        ['cadejo', '¡GRRRRRR!'],
        ['mar', '¡El Cadejo negro! Y está cuidando el tambor como si fuera suyo...'],
        ['nadie', 'Cuando le brillen los ojos, va a embestir: hacete a un lado. Después de chocar queda mareado: ¡ahí la honda le duele el doble!']],
      gana: [['cadejo', '¡Auuuuuu!'],
        ['nadie', 'El Cadejo negro se va aullando por los tejados. A lo lejos, un cadejo blanco mueve la cola: dicen que ese cuida a los caminantes.'],
        ['nadie', '(El Cadejo es una leyenda popular salvadoreña. Que aparezca aquí es ficción del juego.)']] }
  };

  function Combate(mundo, id) {
    this.m = mundo; this.id = id; this.D = window.JEFES[id];
    this.estado = 'espera'; this.t = 0; this.vidas = 5; this.inv = 0; this.cd = 0;
    this.balas = []; this.piedras = []; this.brillo = 0;
    this.reiniciar();
  }
  var C = Combate.prototype;
  C.reiniciar = function () {
    var D = this.D;
    this.vida = D.vida; this.balas = []; this.piedras = []; this.t = 0; this.fase = 0; this.alfa = 1;
    if (this.id === 'siguanaba') { this.x = 260; this.y = 180; }
    if (this.id === 'cipitio') { this.x = 300; this.y = 170; this.dir = 'down'; this.tSalto = 1.2; this.visible = true; this.disparos = 0; }
    if (this.id === 'cadejo') { this.x = 340; this.y = 160; this.est = 'acecha'; this.te = 0; this.mira = -1; this.vx = 0; this.vy = 0; }
  };
  C.caja = function () {
    if (this.id === 'siguanaba') return { x: this.x - 13, y: this.y - 54, w: 26, h: 54 };
    if (this.id === 'cipitio') return { x: this.x - 10, y: this.y - 40, w: 20, h: 40 };
    return { x: this.x - 26, y: this.y - 30, w: 52, h: 30 };
  };
  C.vulnerable = function () {
    if (this.id === 'siguanaba') return this.alfa > 0.8;
    if (this.id === 'cipitio') return this.visible;
    return this.est !== 'embiste';
  };
  C.empezar = function () {
    var self = this;
    J.audio.musica('jefe');
    J.decir(this.D.intro, function () { self.estado = 'lucha'; self.t = 0; });
    this.estado = 'intro';
  };
  C.actualizar = function (dt) {
    var j = this.m.jug, self = this;
    if (this.estado === 'espera') { if (this.m.tiempo > 0.6) this.empezar(); return; }
    if (this.estado === 'sale') {
      this.alfa -= dt * 1.2;
      if (this.alfa <= 0) { this.estado = 'fin'; this.alfa = 0; }
      return;
    }
    if (this.estado !== 'lucha') return;
    this.t += dt; this.inv = Math.max(0, this.inv - dt); this.cd = Math.max(0, this.cd - dt); this.brillo = Math.max(0, this.brillo - dt);
    // disparar la honda (auto-apunta al jefe)
    if ((E().pulsado('piezas') || E().pulsado('accion') || E().toque) && this.cd <= 0) {
      this.cd = 0.45;
      var c = this.caja(), tx = c.x + c.w / 2, ty = c.y + c.h / 2;
      var dx = tx - j.x, dy = ty - (j.y - 24), dd = Math.sqrt(dx * dx + dy * dy) || 1;
      this.piedras.push({ x: j.x, y: j.y - 24, vx: dx / dd * 270, vy: dy / dd * 270, t: 0 });
      J.audio.sfx('honda');
    }
    this['mover_' + this.id](dt, j);
    // piedras de Mar
    this.piedras.forEach(function (p) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.t += dt;
      var c = self.caja();
      if (!p.fin && p.x > c.x && p.x < c.x + c.w && p.y > c.y && p.y < c.y + c.h) {
        p.fin = true;
        if (self.vulnerable()) {
          var dano = (self.id === 'cadejo' && self.est === 'mareado') ? 2 : 1;
          self.vida -= dano; self.brillo = 0.2; J.audio.sfx('golpe');
          if (self.vida <= 0) self.ganar();
        } else J.audio.sfx('mover');
      }
    });
    this.piedras = this.piedras.filter(function (p) { return !p.fin && p.t < 1.4; });
    // proyectiles del jefe
    this.balas.forEach(function (b) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt;
      if (self.inv <= 0 && Math.abs(b.x - j.x) < 8 && Math.abs(b.y - (j.y - 16)) < 14) { b.fin = true; self.herir(); }
    });
    this.balas = this.balas.filter(function (b) { return !b.fin && b.t < 4 && b.x > -10 && b.x < J.W + 10 && b.y > -10 && b.y < J.H + 10; });
  };
  C.lanzar = function (tipo, ang, vel) {
    var c = this.caja();
    this.balas.push({ tipo: tipo, x: c.x + c.w / 2, y: c.y + c.h * 0.4, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, t: 0 });
  };
  C.anguloA = function (j) { var c = this.caja(); return Math.atan2((j.y - 16) - (c.y + c.h * 0.4), j.x - (c.x + c.w / 2)); };
  C.mover_siguanaba = function (dt, j) {
    this.x = 260 + Math.sin(this.t * 0.75) * 150;
    this.y = 180 + Math.sin(this.t * 1.7) * 7;   // flota sobre el agua honda, lejos de la orilla
    var ciclo = this.t % 6.5;
    this.alfa = (ciclo > 4.8 && ciclo < 6.2) ? 0.35 : 1;
    if (Math.floor(this.t / 2.4) !== Math.floor((this.t - dt) / 2.4) && this.alfa > 0.8) {
      var a = this.anguloA(j);
      [-0.36, 0, 0.36].forEach(function (d) { this.lanzar('gota', a + d, 64); }, this);
      J.audio.sfx('chapoteo');
    }
  };
  var PUNTOS_CUEVA = [[150, 150], [330, 150], [240, 136], [120, 214], [360, 220], [240, 206], [420, 206], [190, 236]];
  C.mover_cipitio = function (dt, j) {
    this.tSalto -= dt;
    if (this.tSalto <= 0) {
      if (this.visible) { this.visible = false; this.tSalto = 0.45; J.audio.sfx('pasar'); }
      else {
        // aparece siempre lejos de Mar, para que dé tiempo de esquivar
        var lejos = PUNTOS_CUEVA.filter(function (q) { return Math.abs(q[0] - j.x) + Math.abs(q[1] - j.y) > 120; });
        var lista = lejos.length ? lejos : PUNTOS_CUEVA;
        var p = lista[Math.floor(Math.random() * lista.length)];
        this.x = p[0]; this.y = p[1]; this.visible = true; this.tSalto = 2.6; this.disparos = 0; this.tDisp = 0.75;
        J.subtitulo('[¡Ji, ji, ji!]', 1);
      }
    }
    if (this.visible) {
      this.tDisp -= dt;
      if (this.tDisp <= 0 && this.disparos < 2) {
        this.disparos++; this.tDisp = 0.6;
        this.lanzar(this.disparos === 1 ? 'piedra' : 'flor', this.anguloA(j), 78);
      }
      var dx = j.x - this.x, dy = j.y - this.y;
      this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
  };
  C.dentro = function (x, y) {
    var pol = this.m.def.caminable;
    for (var i = 0; i < pol.length; i++) if (J.dentroPoligono(x, y, pol[i])) return true;
    return false;
  };
  C.mover_cadejo = function (dt, j) {
    this.te += dt;
    if (this.est === 'acecha') {
      var obj = this.objetivo || (this.objetivo = [130 + Math.random() * 280, 140 + Math.random() * 30]);
      var dx = obj[0] - this.x, dy = obj[1] - this.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 2) { this.x += dx / d * 60 * dt; this.y += dy / d * 60 * dt; this.mira = dx < 0 ? -1 : 1; }
      if (this.te > 1.5) { this.est = 'carga'; this.te = 0; this.objetivo = null; J.audio.sfx('error'); }
    } else if (this.est === 'carga') {
      this.mira = j.x < this.x ? -1 : 1;
      if (this.te > 0.7) {
        var ax = j.x - this.x, ay = j.y - this.y, ad = Math.sqrt(ax * ax + ay * ay) || 1;
        this.vx = ax / ad * 240; this.vy = ay / ad * 240; this.est = 'embiste'; this.te = 0;
        J.audio.sfx('tambor');
      }
    } else if (this.est === 'embiste') {
      var nx = this.x + this.vx * dt, ny = this.y + this.vy * dt;
      if (!this.dentro(nx, ny) || this.te > 1.1) { this.est = 'mareado'; this.te = 0; J.audio.sfx('golpe'); J.subtitulo('[El Cadejo queda mareado]', 1.2); }
      else { this.x = nx; this.y = ny; }
      if (this.inv <= 0 && Math.abs(j.x - this.x) < 22 && Math.abs(j.y - this.y) < 14) this.herir();
    } else if (this.est === 'mareado') {
      if (this.te > 1.4) { this.est = 'acecha'; this.te = 0; }
    }
  };
  C.herir = function () {
    var j = this.m.jug, self = this;
    this.vidas--; this.inv = 1.3; J.audio.sfx('dano');
    J.subtitulo('[¡Ay!]', 0.8);
    if (this.vidas <= 0) {
      this.estado = 'intro'; this.balas = []; this.piedras = [];
      J.derrota(this, function () {
        self.vidas = 5; self.reiniciar(); self.estado = 'lucha'; self.inv = 1;
        var sp = self.m.def.aparecer.defecto; j.x = sp[0]; j.y = sp[1];
        J.audio.musica('jefe');
      }, function () {
        self.m.irA('pueblo', 'plaza', true);
      });
    }
  };
  C.ganar = function () {
    var self = this, P = J.partida;
    this.estado = 'sale'; this.balas = []; this.piedras = []; this.inv = 0;
    P.banderas['jefe_' + this.id] = true; J.guardar();
    if (this.vidas >= 5) J.logro('intacta');
    if (P.banderas.jefe_siguanaba && P.banderas.jefe_cipitio && P.banderas.jefe_cadejo) J.logro('cazadora');
    J.audio.sfx('jefeCae'); J.audio.musica(J.musicaDe(this.m.lugar));
    setTimeout(function () {
      J.decir(self.D.gana, function () { self.m.agregarPiezasDeJefe(self.id); });
    }, 900);
  };
  C.dibujar = function (ctx) {
    var D = this.D, im = J.img[D.img];
    if (this.estado === 'fin' || !im) return;
    ctx.globalAlpha = Math.max(0, Math.min(1, this.alfa)) * (this.inv > 0 && false ? 0.5 : 1);
    var x = Math.round(this.x), y = Math.round(this.y);
    if (this.id === 'cipitio') {
      if (this.visible || this.estado !== 'lucha') J.dibujarPersonaje(ctx, im, x, y, this.dir || 'down', Math.floor(this.t * 6) % 3, ctx.globalAlpha);
      else { for (var i = 0; i < 6; i++) J.rect(ctx, x - 8 + (i * 5) % 16, y - 20 + (i * 7) % 18, 3, 3, 'piedra_clara'); }
    } else if (this.id === 'siguanaba') {
      var f = Math.floor(this.t * 3) % 2;
      ctx.drawImage(im, f * 48, 0, 48, 64, x - 24, y - 60, 48, 64);
    } else {
      var fr = this.est === 'embiste' ? 1 + Math.floor(this.t * 12) % 2 : (this.est === 'acecha' ? Math.floor(this.t * 6) % 3 : 0);
      ctx.save(); ctx.translate(x, y);
      if (this.mira > 0) ctx.scale(-1, 1);
      ctx.drawImage(im, fr * 64, 0, 64, 40, -32, -38, 64, 40);
      ctx.restore();
      if (this.est === 'carga' && Math.floor(this.te * 10) % 2) { J.rect(ctx, x - 22 * -this.mira - 2, y - 28, 4, 3, 'oro_claro'); }
      if (this.est === 'mareado') for (var k = 0; k < 3; k++) J.texto(ctx, '★', x - 10 + Math.cos(this.t * 6 + k * 2) * 14, y - 46 + Math.sin(this.t * 6 + k * 2) * 4, 'oro_claro');
    }
    if (this.brillo > 0) { ctx.globalAlpha = 0.6; var c = this.caja(); J.rect(ctx, c.x, c.y, c.w, c.h, 'cal'); }
    ctx.globalAlpha = 1;
  };
  C.dibujarProyectiles = function (ctx) {
    this.piedras.forEach(function (p) { J.rect(ctx, p.x - 1, p.y - 1, 3, 3, 'piedra_clara'); J.rect(ctx, p.x, p.y, 1, 1, 'cal'); });
    this.balas.forEach(function (b) {
      if (b.tipo === 'gota') { J.rect(ctx, b.x - 2, b.y - 3, 4, 6, 'turquesa'); J.rect(ctx, b.x - 1, b.y - 2, 2, 2, 'turq_claro'); }
      else if (b.tipo === 'flor') { J.rect(ctx, b.x - 2, b.y - 1, 5, 3, 'buganvilia'); J.rect(ctx, b.x - 1, b.y - 2, 3, 5, 'buganvilia'); J.rect(ctx, b.x, b.y, 1, 1, 'oro'); }
      else { J.rect(ctx, b.x - 2, b.y - 2, 4, 4, 'piedra'); J.rect(ctx, b.x - 1, b.y - 2, 2, 1, 'piedra_clara'); }
    });
  };
  C.dibujarHUD = function (ctx) {
    if (this.estado !== 'lucha' && this.estado !== 'intro') return;
    var w = 150, x = J.W / 2 - w / 2, y = 6;
    J.caja(ctx, x - 6, y - 2, w + 12, 26, { borde: 'buganvilia', fondo: 'noche', liso: true });
    J.texto(ctx, this.D.nombre, J.W / 2, y + 1, 'oro_claro', { centro: true });
    J.rect(ctx, x, y + 15, w, 5, 'violeta');
    J.rect(ctx, x, y + 15, Math.round(w * Math.max(0, this.vida) / this.D.vida), 5, 'rojo');
    var s = '';
    for (var i = 0; i < 5; i++) s += i < this.vidas ? '♥' : '·';
    J.caja(ctx, 4, 28, 88, 22, { liso: true });
    J.texto(ctx, s, 48, 32, this.inv > 0 && Math.floor(this.inv * 10) % 2 ? 'cal' : 'rojo', { centro: true });
    if (this.estado === 'lucha' && this.t < 6) J.texto(ctx, J.esTactil ? 'A: disparar la honda' : 'P: disparar la honda', J.W / 2, J.H - 16, 'oro_claro', { centro: true, sombra: 'negro' });
  };
  J.Combate = Combate;
})();
