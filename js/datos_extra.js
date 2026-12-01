// Expansión: 2 piezas nuevas, finca Escuintla, semillero, logros, trivia, reparto en rima y escondite.
(function () {
  'use strict';
  // ---------------------------------------------------------------- piezas nuevas
  var O = window.ORDEN_PIEZAS;
  O.splice(O.indexOf('pito'), 0, 'cuchillo', 'cola');
  window.PIEZAS.cuchillo = { nombre: 'el cuchillo de palo del Viejo', corto: 'Cuchillo del Viejo', dueno: 'viejo', lugar: 'finca',
    x: 82, y: 128, area: { x: 72, y: 126, w: 50, h: 48 },
    pista: 'El Viejo fue a la finca Escuintla (al oeste, por la vereda de tierra) a cortar varas, y ahí dejó el cuchillo.',
    hallazgo: 'Estaba clavado en una raíz de la ceiba. En la danza, el Viejo anda con fusil y cuchillo, como un cazador.' };
  window.PIEZAS.cola = { nombre: 'la cola del Tigre', corto: 'Cola del Tigre', dueno: 'tigre', lugar: 'semillero', oculta: true,
    x: 90, y: 120, area: { x: 54, y: 120, w: 72, h: 48 },
    pista: 'Al Tigre se le zafó la cola. Los cipotes del semillero (en la escuela) la guardaron en el baúl de las réplicas.',
    hallazgo: 'Estaba en el baúl de las réplicas. Antes, al niño que le jalaba la cola al Tigre le tocaba aguantar la corrida.' };
  window.NPCS.viejo.piezas.push('cuchillo');
  window.NPCS.tigre.piezas.push('cola');
  var C = window.CHARLAS;
  C.viejo.a.push(['viejo', '¡Ah! Y mi cuchillo de palo: lo dejé en la finca Escuintla, cuando fui a cortar varas. Se llega por la vereda de tierra, al oeste.']);
  C.viejo.c.cuchillo = [['viejo', '¡Mi cuchillo! Fusil y cuchillo: así anda el Viejo en la danza, como buen cazador. ¡Ahora sí estoy completo!']];
  C.tigre.a.push(['tigre', 'Y para colmo se me zafó la cola. Los cipotes del semillero, en la escuela, dicen que la guardaron en un baúl.']);
  C.tigre.c.cola = [['tigre', '¡Mi cola! Antes, si un cipote me la jalaba, le tocaba aguantar la corrida. Ahora mejor les doy el «chócala».']];

  window.NPCS.caporal = { nombre: 'Caporal de la finca', ret: null, spr: 'spr_vecino1' };
  window.NPCS.nino1 = { nombre: 'Cipote del semillero', ret: null, spr: 'spr_vecino4' };
  window.NPCS.nina2 = { nombre: 'Cipota del semillero', ret: null, spr: 'spr_vecina3' };
  window.NPCS.pupusera = { nombre: 'Pupusera', ret: null, spr: 'spr_vecina2' };

  // ---------------------------------------------------------------- lugares nuevos
  var Z = window.ZONAS;
  Z.finca = { nombre: 'Finca Escuintla', fondo: 'fondo_finca', musica: 'finca', grupo: 'finca',
    caminable: [[[0, 146], [480, 146], [480, 268], [0, 268]]], aparecer: { defecto: [440, 210, 'left'] },
    solidos: [{ x: 40, y: 140, w: 48, h: 14 }, { x: 184, y: 172, w: 52, h: 18 }],
    salidas: [{ a: 'pueblo', spawn: 'desde_finca', x: 468, y: 150, w: 12, h: 118, flecha: 'der', etiqueta: 'Pueblo' }],
    npcs: [{ id: 'caporal', x: 260, y: 176, dir: 'down' }],
    objetos: [{ img: 'obj_carreta', x: 182, y: 150 }],
    extras: [{ tipo: 'leyenda', x: 178, y: 150, w: 64, h: 44, etiqueta: 'Ver la carreta vieja' }] };
  Z.semillero = { nombre: 'Escuela · Semillero de la danza', fondo: 'int_semillero', interior: true, viaje: true, musica: 'finca', grupo: 'pueblo',
    caminable: [[[24, 124], [456, 124], [456, 268], [24, 268]]], aparecer: { defecto: [240, 236, 'up'] },
    solidos: [{ x: 56, y: 132, w: 68, h: 32 }, { x: 338, y: 134, w: 106, h: 28 }],
    salidas: [{ a: 'pueblo', spawn: 'semillero', x: 204, y: 258, w: 72, h: 12, flecha: 'aba', etiqueta: 'Salir', rapido: true }],
    npcs: [{ id: 'nino1', x: 214, y: 168, dir: 'down' }, { id: 'nina2', x: 276, y: 172, dir: 'down' }] };
  window.PUERTA_A_ZONA.semillero = 'semillero';
  Z.museo_1.objetos = [{ img: 'obj2_kiosko', x: 26, y: 186 }];
  Z.museo_1.extras.push({ tipo: 'trivia', x: 16, y: 190, w: 48, h: 56, etiqueta: 'Trivia del museo' });
  // viaje rápido: 10 destinos
  window.VIAJE.push({ id: 'semillero', nombre: 'Escuela', destino: 'semillero', mini: 'int_semillero' });
  window.VIAJE.push({ id: 'finca', nombre: 'Finca', destino: 'finca', mini: 'fondo_finca' });
  window.REVISAR.rotulo_finca = [['nadie', '← Finca Escuintla. Por esta vereda se va a la finca.']];
  window.REVISAR.pupuseria_abierta = [['pupusera', '¡Pase adelante, niña! Hoy sí está abierto: de queso con loroco, revueltas y de frijol con queso.'],
    ['pupusera', 'Para la fiesta viene gente de todos los cantones, y los que viven lejos regresan para estas fechas. ¡Se llena!'],
    ['mar', '(Huele riquísimo... pero primero la danza. Bueno, la danza ya pasó. ¡Una de queso, por favor!)']];

  // ---------------------------------------------------------------- charlas nuevas
  window.CHARLAS_EXTRA = {
    caporal: [['caporal', 'Buenas, niña. Esta finca es vieja, viejísima. Dicen que antes de que San Juan Nonualco fuera pueblo, todo esto era la finca Escuintla.'],
      ['caporal', 'Esa carreta vieja de ahí tiene su historia. Si querés, acercate a verla.']],
    caporal_otra: [['caporal', 'Por aquí pasó el Viejo ayer, cortando varas. Lo vi muy entretenido junto a la ceiba.']],
    nino_pasos: [['nino1', '¡Hola! Aquí en el semillero practicamos la danza con las réplicas de las máscaras. Las originales son para las presentaciones.'],
      ['nina2', '¿Querés aprender unos pasos? Yo te los marco y vos los repetís. ¡Sin pena!']],
    nino_otra: [['nina2', '¿Otra vez? ¡Dale! Así se aprende: viendo y repitiendo.']],
    nino_hecho: [['nino1', '¡Bien bailado! Ya casi sos del semillero.'], ['nina2', 'Por cierto: la cola del Tigre está en el baúl de las réplicas. La guardamos para que no se perdiera.']],
    viejo_reparto: [['viejo', '¿Practicamos el reparto? Yo digo el pedazo y vos le buscás la rima. ¡A comer tigre!']],
    tambor_ritmo: [['tamborero', '¿Me acompañás? Cuando el tambor pase por el círculo, tocá: ¡pochín, pochín!']],
    escondite: [['talaxte', '¡Guau! Ya que terminó la danza... ¿jugamos escondite? Maldiorín y yo nos escondemos.'],
      ['maldiorin', '¡Contá hasta diez! Y no hagás trampa, que te estamos viendo. Bueno, no: nos vamos a esconder.']],
    escondite_hallado: [['talaxte', '¡Guau! ¡Me encontraste!']],
    escondite_fin: [['maldiorin', '¡Nos encontraste a los dos! Tenés nariz de perrito.']]
  };

  // ---------------------------------------------------------------- logros
  window.LOGROS = [
    { id: 'primer_paso', n: 'Primer paso', d: 'Hablar con la abuela y recibir la honda.' },
    { id: 'cazadora', n: 'Cazadora de leyendas', d: 'Vencer a la Siguanaba, al Cipitío y al Cadejo.' },
    { id: 'intacta', n: 'Sin un rasguño', d: 'Vencer a una leyenda sin perder corazones.' },
    { id: 'secreto', n: 'El secreto del carrizo', d: 'Encontrar el pito de carrizo.' },
    { id: 'ojo', n: 'Ojo de águila', d: 'Descubrir los 5 guiños.' },
    { id: 'repartidor', n: 'Repartidor oficial', d: 'Atinarle a 4 rimas del reparto.' },
    { id: 'tamborero', n: 'Tamborero honorario', d: 'Tocar bien 12 golpes de pochín.' },
    { id: 'pasos', n: 'Pasos firmes', d: 'Completar los pasos del semillero.' },
    { id: 'memoria', n: 'Buena memoria', d: 'Ver la leyenda de la carreta en la finca.' },
    { id: 'guardian', n: 'Guardián de la tradición', d: 'Ganar la medalla de la trivia del museo.' },
    { id: 'curiosa', n: 'Curiosa', d: 'Leer 10 fichas del museo.' },
    { id: 'escondite', n: '¡Te encontré!', d: 'Encontrar a Talaxte y Maldiorín en el escondite.' },
    { id: 'fiesta', n: 'Fiesta completa', d: 'Terminar la danza y ver los créditos.' }
  ];

  // ---------------------------------------------------------------- trivia (datos de la investigación)
  window.TRIVIA = [
    { p: '¿Qué instrumento abre la danza?', r: ['El tambor', 'El pito de carrizo', 'La guitarra'] },
    { p: '¿En qué fiestas se presenta la danza?', r: ['Señor de la Caridad y Día de la Cruz', 'Navidad y Año Nuevo', 'Semana Santa'] },
    { p: '¿De qué están hechas las máscaras?', r: ['De madera tallada a mano', 'De plástico', 'De papel maché'] },
    { p: '¿Quién guarda las máscaras durante el año?', r: ['La iglesia', 'La alcaldía', 'Cada danzante'] },
    { p: 'En la versión declarada, ¿quién le da muerte al Tigre?', r: ['La Vieja', 'El Venado', 'El tamborero'] },
    { p: '¿Por qué se deja vivo al Venado?', r: ['Representa el milagro cumplido', 'Siempre se escapa', 'No hay versos para él'] },
    { p: '¿Qué parte de la música ya nadie recuerda?', r: ['El son del pito', 'El ritmo del tambor', 'El canto del Viejo'] },
    { p: '¿Cómo se llamaban los perritos de la danza?', r: ['Talaxte y Maldiorín', 'Tigrillo y Venadito', 'Canelo y Firuláis'] },
    { p: '¿En qué año fue declarada Bien Cultural?', r: ['2015', '1932', '2020'] },
    { p: '¿Qué es el reparto del Tigre?', r: ['Versos jocosos al repartir al Tigre', 'Una comida para el pueblo', 'El último baile'] }
  ];
  // reparto en rima (versos inventados para el juego, con personajes del juego)
  window.REPARTO = [
    { a: 'La cabeza... ¡pa\' la mayordoma,', r: ['que nos cuida la loma!', 'que nos cuida la iglesia!', 'que barre la plaza!'] },
    { a: 'Las orejas pa\' la abuela,', r: ['que todo lo oye desde la candela!', 'que todo lo oye desde la cocina!', 'que todo lo oye desde el patio!'] },
    { a: 'La cola pa\' Maldiorín,', r: ['que la menea hasta el fin!', 'que la menea todo el día!', 'que la menea cuando come!'] },
    { a: 'La panza pa\'l tamborero,', r: ['que suena como su cuero!', 'que suena como su tambor!', 'que suena bien bonito!'] },
    { a: 'Las patas pa\' Talaxte,', r: ['pa\' que corra y no se gaste!', 'pa\' que corra mucho!', 'pa\' que baile en la fiesta!'] },
    { a: 'Los bigotes pa\' Mar,', r: ['que todo lo supo encontrar!', 'que buscó por todo el pueblo!', 'que es bien valiente!'] },
    { a: 'El ombligo pa\' la pupusera,', r: ['que la hace de primera!', 'que la hace muy rica!', 'que vende en la feria!'] }
  ];
  // escondites de los perritos (detrás de árboles del pueblo)
  window.ESCONDITES = [[560, 556], [400, 556], [304, 556], [208, 556], [720, 556], [848, 540], [320, 412], [240, 396], [912, 252], [848, 220], [32, 412]];

  // ---------------------------------------------------------------- consejos de carga nuevos
  window.DATOS_CARGA.push({ tipo: 'consejo', t: 'Con L ves tus logros. Hay minijuegos con el Viejo, el tamborero, el semillero y en el museo.' });
  window.DATOS_CARGA.push({ tipo: 'consejo', t: 'La flecha dorada te señala el siguiente objetivo. Podés apagarla en Opciones.' });
  window.DATOS_CARGA.push({ tipo: 'oral', t: 'Cuentan que la imagen del Señor de la Caridad «decidió quedarse»: la carreta de bueyes que debía llevársela se arruinaba.', f: 'Entrevista a un portador, 2026' });
})();
