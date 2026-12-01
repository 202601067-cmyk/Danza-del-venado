// Zonas especiales: escenas de una pantalla (480x270) con los fondos pintados originales.
// "caminable": polígonos donde pueden estar los pies del personaje.
// "salidas": rectángulos que llevan a otro lugar. "aparecer": dónde aparece Mar según de dónde viene.
window.ZONAS = {
  taller: {
    nombre: 'Taller del mascarero', fondo: 'fondo_taller', musica: 'pueblo', grupo: 'taller',
    funcion: 'Pistas sobre las máscaras (abuelito exdanzante) y 1 objeto.',
    caminable: [[[150,125],[360,125],[372,142],[470,150],[470,190],[372,192],[372,268],[120,268],[118,230],[100,226],[100,190],[140,182],[145,140]]],
    salidas: [{ a: 'pueblo', spawn: 'desde_taller', x: 170, y: 258, w: 200, h: 12, flecha: 'aba', etiqueta: 'Pueblo' }],
    aparecer: { defecto: [270, 236, 'up'] },
    npcs: []
  },
  funcion: {
    nombre: 'Escenario de la función', fondo: 'fondo_funcion', musica: 'pueblo', grupo: 'funcion',
    funcion: 'El Tigre ensayando y 1 objeto.',
    caminable: [[[8,132],[472,132],[472,268],[8,268]]],
    salidas: [{ a: 'pueblo', spawn: 'desde_funcion', x: 150, y: 258, w: 180, h: 12, flecha: 'aba', etiqueta: 'Pueblo' }],
    aparecer: { defecto: [240, 236, 'up'] },
    npcs: [{ id: 'tigre', x: 300, y: 172, dir: 'down', baila: true }]
  },
  azotea: {
    nombre: 'La azotea', fondo: 'fondo_azotea', musica: 'pueblo', grupo: 'azotea',
    funcion: '1 objeto, vista de los volcanes.',
    caminable: [[[105,125],[400,125],[420,155],[470,170],[470,225],[415,232],[410,268],[65,268],[60,222],[10,210],[10,180],[100,170]]],
    salidas: [{ a: 'pueblo', spawn: 'desde_azotea', x: 150, y: 258, w: 220, h: 12, flecha: 'aba', etiqueta: 'Bajar por la escalera' }],
    aparecer: { defecto: [250, 236, 'up'] },
    npcs: []
  },
  quebrada: {
    nombre: 'La quebrada', fondo: 'fondo_quebrada', musica: 'pueblo', grupo: 'quebrada',
    funcion: '1 objeto + el secreto; conecta con la cueva.',
    caminable: [[[0,166],[40,158],[95,168],[140,205],[240,222],[330,205],[395,170],[430,148],[480,150],[480,268],[0,268]]],
    salidas: [
      { a: 'pueblo', spawn: 'desde_quebrada', x: 468, y: 160, w: 12, h: 108, flecha: 'der', etiqueta: 'Pueblo' },
      { a: 'cueva', spawn: 'quebrada', x: 0, y: 166, w: 12, h: 60, flecha: 'izq', etiqueta: 'Cueva de cristales' }
    ],
    aparecer: { defecto: [440, 220, 'left'], cueva: [34, 200, 'right'] },
    npcs: []
  },
  cueva: {
    nombre: 'Cueva de cristales', fondo: 'fondo_cueva', musica: 'noche', grupo: 'cueva',
    funcion: '1 objeto y cristales que suenan.',
    caminable: [[[90,115],[390,115],[420,160],[470,200],[470,212],[412,220],[408,268],[60,268],[55,212],[10,200],[15,185],[70,170]]],
    salidas: [{ a: 'quebrada', spawn: 'cueva', x: 150, y: 258, w: 220, h: 12, flecha: 'aba', etiqueta: 'Quebrada' }],
    aparecer: { defecto: [250, 236, 'up'] },
    npcs: []
  },
  bosque: {
    nombre: 'Bosque de flores lunares', fondo: 'fondo_bosque', musica: 'noche', grupo: 'bosque',
    funcion: '1 objeto y un guiño a la historia anterior.',
    caminable: [[[90,150],[400,150],[450,175],[455,205],[380,215],[370,268],[140,268],[130,215],[60,200],[70,165]]],
    salidas: [{ a: 'pueblo', spawn: 'desde_bosque', x: 160, y: 258, w: 200, h: 12, flecha: 'aba', etiqueta: 'Pueblo' }],
    aparecer: { defecto: [260, 236, 'up'] },
    npcs: []
  }
};

// Destinos del viaje rápido (botones grandes). "pueblo:x" = punto dentro del mapa del pueblo.
window.VIAJE = [
  { id: 'plaza', nombre: 'Plaza', destino: 'pueblo', spawn: 'plaza', mini: 'fondo_plaza' },
  { id: 'iglesia', nombre: 'Iglesia', destino: 'pueblo', spawn: 'iglesia', mini: 'obj_iglesia' },
  { id: 'taller', nombre: 'Taller', destino: 'taller', mini: 'fondo_taller' },
  { id: 'funcion', nombre: 'Función', destino: 'funcion', mini: 'fondo_funcion' },
  { id: 'azotea', nombre: 'Azotea', destino: 'azotea', mini: 'fondo_azotea' },
  { id: 'quebrada', nombre: 'Quebrada', destino: 'quebrada', mini: 'fondo_quebrada' },
  { id: 'cueva', nombre: 'Cueva', destino: 'cueva', mini: 'fondo_cueva' },
  { id: 'bosque', nombre: 'Bosque', destino: 'bosque', mini: 'fondo_bosque' }
];

// ============================================================ PASO 2: interiores, museo y NPC
(function () {
  var Z = window.ZONAS;
  var PISO = [[[24, 124], [456, 124], [456, 268], [24, 268]]];
  function salidaA(spawn, etiqueta) { return { a: 'pueblo', spawn: spawn, x: 204, y: 258, w: 72, h: 12, flecha: 'aba', etiqueta: etiqueta || 'Salir', rapido: true }; }
  Z.casa_abuela = { nombre: 'Casa de la abuela', fondo: 'int_abuela', interior: true, musica: 'pueblo', grupo: 'pueblo',
    caminable: PISO, aparecer: { defecto: [240, 236, 'up'] },
    solidos: [{ x: 106, y: 158, w: 100, h: 24 }, { x: 82, y: 160, w: 24, h: 14 }, { x: 206, y: 160, w: 24, h: 14 }, { x: 406, y: 128, w: 68, h: 24 },
      { x: 246, y: 110, w: 32, h: 14 }, { x: 292, y: 118, w: 16, h: 10 }, { x: 314, y: 122, w: 12, h: 12 }, { x: 462, y: 122, w: 12, h: 12 }],
    salidas: [salidaA('casa_abuela')], npcs: [],
    extras: [{ tipo: 'foto', x: 116, y: 60, w: 48, h: 66, etiqueta: 'Mirar la foto' }] };
  Z.casa_tamborero = { nombre: 'Casa del tamborero', fondo: 'int_tamborero', interior: true, musica: 'pueblo', grupo: 'pueblo',
    caminable: PISO, aparecer: { defecto: [240, 236, 'up'] },
    solidos: [{ x: 38, y: 144, w: 76, h: 26 }, { x: 396, y: 122, w: 62, h: 22 }, { x: 232, y: 126, w: 12, h: 16 }, { x: 392, y: 126, w: 12, h: 16 }],
    salidas: [salidaA('casa_tamborero')], npcs: [] };
  Z.casa_viejos = { nombre: 'Casa del Viejo y la Vieja', fondo: 'int_viejos', interior: true, musica: 'pueblo', grupo: 'pueblo',
    caminable: PISO, aparecer: { defecto: [240, 236, 'up'] },
    solidos: [{ x: 26, y: 118, w: 112, h: 18 }, { x: 296, y: 142, w: 88, h: 24 }, { x: 408, y: 116, w: 46, h: 24 }],
    salidas: [salidaA('casa_viejos')], npcs: [{ id: 'vieja', x: 236, y: 178, dir: 'down' }],
    extras: [{ tipo: 'texto', x: 296, y: 70, w: 64, h: 70, etiqueta: 'Revisar', lineas: [['nadie', 'Un perchero de pared, vacío. Aquí debería colgar el fusil de palo del Viejo.']] }] };
  Z.iglesia = { nombre: 'Iglesia del Señor de la Caridad', fondo: 'int_iglesia', interior: true, musica: 'pueblo', grupo: 'pueblo',
    caminable: PISO, aparecer: { defecto: [240, 236, 'up'] },
    solidos: [{ x: 66, y: 136, w: 350, h: 26 }, { x: 32, y: 188, w: 170, h: 66 }, { x: 280, y: 188, w: 170, h: 66 }],
    salidas: [salidaA('iglesia')], npcs: [{ id: 'mayordoma', x: 430, y: 180, dir: 'left' }], mesa: true };
  // NPC en las zonas
  Z.taller.npcs = [{ id: 'abuelito', x: 236, y: 150, dir: 'down' }];
  Z.funcion.npcs = [{ id: 'tigre', x: 300, y: 172, dir: 'down', baila: true }];
  // eventos de las zonas (guiños)
  Z.cueva.cristales = [{ x: 12, y: 192, w: 48, h: 28, nota: 659 }, { x: 56, y: 158, w: 36, h: 22, nota: 784 }, { x: 412, y: 212, w: 58, h: 26, nota: 988 }];
  Z.bosque.sombra = { x: 330, y: 166, zona: { x: 250, y: 140, w: 220, h: 60 } };
  Z.quebrada.objetos = [{ img: 'obj2_carrizal', x: 4, y: 116 }];
  // jefes de leyenda (ficción): se derrotan con la honda y sueltan la pieza
  Z.quebrada.jefe = 'siguanaba'; Z.cueva.jefe = 'cipitio'; Z.azotea.jefe = 'cadejo';
  // salas del museo (se abren al terminar la danza)
  var SALA = [[[24, 124], [456, 124], [456, 268], [24, 268]]];
  var BANCAS = [{ x: 98, y: 198, w: 86, h: 20 }, { x: 298, y: 198, w: 86, h: 20 }];
  function marcos(fotos) {
    return [[46, 40], [192, 40], [338, 40]].map(function (p, i) { return { tipo: 'expo', expo: fotos[i], x: p[0] - 4, y: p[1], w: 104, h: 92, mini: fotos[i], mx: p[0], my: p[1] }; });
  }
  Z.museo_1 = { nombre: 'Museo · Sala 1: La danza', fondo: 'fondo_museo', interior: true, musica: 'titulo', grupo: 'museo', museo: true,
    caminable: [[[14, 168], [476, 168], [476, 268], [4, 268]]], aparecer: { defecto: [240, 236, 'up'], izq: [40, 220, 'right'], der: [440, 220, 'left'] },
    solidos: [], npcs: [],
    salidas: [{ a: 'pueblo', spawn: 'museo', x: 180, y: 258, w: 120, h: 12, flecha: 'aba', etiqueta: 'Salir al pueblo', rapido: true },
      { a: 'museo_2', spawn: 'izq', x: 468, y: 180, w: 12, h: 80, flecha: 'der', etiqueta: 'Sala 2', rapido: true }],
    extras: [{ tipo: 'expo', expo: 'danza', x: 150, y: 110, w: 180, h: 64, etiqueta: 'Leer' },
      { tipo: 'expo', expo: 'bien_cultural', x: 8, y: 118, w: 104, h: 56, etiqueta: 'Leer' },
      { tipo: 'expo', expo: 'pueblo', x: 368, y: 118, w: 104, h: 56, etiqueta: 'Leer' }] };
  [2, 3, 4].forEach(function (n) {
    var fotos = { 2: ['personajes', 'mascaras', 'tigre_venado'], 3: ['iglesia', 'calle', 'barrios'], 4: ['reparto', 'chinear', 'mascaras_noche'] }[n];
    var textos = { 2: ['perritos', 'vieja'], 3: ['milagro', 'ermita'], 4: ['pito', 'ficcion'] }[n];
    var sal = [{ a: 'museo_' + (n - 1), spawn: 'der', x: 0, y: 150, w: 14, h: 100, flecha: 'izq', etiqueta: 'Sala ' + (n - 1), rapido: true },
      { a: 'pueblo', spawn: 'museo', x: 204, y: 258, w: 72, h: 12, flecha: 'aba', etiqueta: 'Salir al pueblo', rapido: true }];
    if (n < 4) sal.push({ a: 'museo_' + (n + 1), spawn: 'izq', x: 466, y: 150, w: 14, h: 100, flecha: 'der', etiqueta: 'Sala ' + (n + 1), rapido: true });
    Z['museo_' + n] = { nombre: 'Museo · Sala ' + n, fondo: 'sala_' + n, interior: true, musica: 'titulo', grupo: 'museo', museo: true,
      caminable: [[[4, 124], [476, 124], [476, 268], [4, 268]]], aparecer: { defecto: [240, 236, 'up'], izq: [40, 220, 'right'], der: [440, 220, 'left'] },
      solidos: BANCAS, npcs: [], salidas: sal,
      extras: marcos(fotos).concat([{ tipo: 'expo', expo: textos[0], x: 98, y: 188, w: 86, h: 34, etiqueta: 'Leer cédula' },
        { tipo: 'expo', expo: textos[1], x: 298, y: 188, w: 86, h: 34, etiqueta: 'Leer cédula' }]) };
  });
  // NPC del pueblo (los del paso 1 se reemplazan)
  window.NPCS_PUEBLO = [
    { id: 'abuela', x: 432, y: 352, dir: 'down' },
    { id: 'venado', x: 420, y: 258, dir: 'down' },
    { id: 'viejo', x: 812, y: 334, dir: 'down' },
    { id: 'tamborero', x: 150, y: 334, dir: 'down' },
    { id: 'talaxte', x: 540, y: 300, dir: 'right', pasea: [520, 610] },
    { id: 'maldiorin', x: 450, y: 448, dir: 'left', pasea: [430, 520] }
  ];
  window.DATOS_PUEBLO.spawns.museo = [784, 198];
  // invitados especiales mirando las obras del museo (apariciones de homenaje)
  Z.museo_1.npcs = [{ id: 'cam_driver', x: 118, y: 196, dir: 'up' }, { id: 'cam_nucatron', x: 150, y: 202, dir: 'up' }, { id: 'cam_bukele', x: 352, y: 198, dir: 'up' }];
  Z.museo_2.npcs = [{ id: 'cam_fernanfloo', x: 168, y: 150, dir: 'up' }, { id: 'cam_cocolito', x: 314, y: 152, dir: 'up' }];
  Z.museo_3.npcs = [{ id: 'cam_hno_fausto', x: 168, y: 150, dir: 'up' }, { id: 'cam_rene', x: 314, y: 150, dir: 'up' },
    { id: 'cam_wichito', x: 420, y: 172, dir: 'left' }, { id: 'cam_choli', x: 440, y: 176, dir: 'left' }];
  Z.museo_4.npcs = [{ id: 'cam_yeik', x: 168, y: 150, dir: 'up' }];
  window.CAMEOS_MUSEO = {
    cam_driver: 'Driver se acerca a la vitrina y le toma una foto a la máscara del Tigre.',
    cam_nucatron: 'Nucatron lee con atención la cédula de la declaratoria de 2015.',
    cam_bukele: 'Nayib Bukele está mirando la vitrina de las máscaras.',
    cam_fernanfloo: 'Fernanfloo se queda viendo la foto de los personajes. Parece que le cayó bien el Venado.',
    cam_cocolito: 'Cocolito mira de cerca las máscaras de madera.',
    cam_hno_fausto: 'El Hermano Fausto contempla en silencio la foto de la iglesia.',
    cam_rene: 'René Valdivieso lee sobre el ciclo de la fiesta: la Entrada, la Topa, los paseos...',
    cam_wichito: 'Wichito y la Choli se toman una selfie frente a la foto de la danza en la calle.',
    cam_choli: 'La Choli y Wichito se toman una selfie frente a la foto de la danza en la calle.',
    cam_yeik: 'Yeik lee la cédula del pito de carrizo que se perdió.'
  };
  window.PUERTA_A_ZONA = { casa_abuela: 'casa_abuela', casa_tamborero: 'casa_tamborero', casa_viejos: 'casa_viejos', iglesia: 'iglesia' };
})();
