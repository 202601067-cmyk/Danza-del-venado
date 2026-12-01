// Paso 3: museo por salas. Cada exhibición distingue DATO DOCUMENTADO, TRADICIÓN ORAL y FICCIÓN DEL JUEGO.
// Las fotos reales se muestran en un visor HTML a resolución completa (solo aquí se usan fotos reales).
// Los nombres de personas reales aparecen solo en el museo y siempre con su fuente.
(function () {
  'use strict';
  var J = window.J;
  var PIE = 'Fotografía: archivo del proyecto de investigación.';
  window.EXPOS = {
    danza: { titulo: 'La Danza del Tigre y el Venado', et: ['doc'],
      texto: ['Se representa en San Juan Nonualco (La Paz) durante las fiestas del Señor de la Caridad y el Día de la Cruz, entre el 30 de abril y el 3 de mayo.',
        'Participan cuatro danzantes (el Viejo, la Vieja, el Tigre y el Venado) y un tamborero.',
        'Según la resolución de 2015: inicia con el tambor y una escena de caza; el Tigre persigue al Venado; el Viejo, con fusil, y la Vieja, con arco y flecha, persiguen al Tigre y la Vieja le da muerte; al Venado se le deja vivo porque representa el milagro cumplido; después viene el reparto del Tigre en versos, que recita el Viejo y repite la Vieja.'],
      fuente: 'Secretaría de Cultura de la Presidencia (2015, p. 144); Moncada (2020).' },
    bien_cultural: { titulo: 'Bien Cultural de El Salvador', et: ['doc'],
      texto: ['Fue declarada Bien Cultural mediante la Resolución Interna n.° 007/2015, publicada en el Diario Oficial n.° 163, tomo 408, del 8 de septiembre de 2015. La petición la hizo en 2014 el Movimiento Pro Rescate de la Cultura y Tradiciones Sanjuanenses.',
        'La resolución dispuso un comité local, charlas, divulgación y un plan didáctico con las escuelas.',
        'La declaratoria reconoce el valor de la danza, pero no asegura por sí sola que se siga transmitiendo: ese saber está en las personas que la practican.'],
      fuente: 'Ministerio de Cultura (2022); elsalvador.com (2015); Secretaría de Cultura (2015, p. 147).' },
    pueblo: { titulo: 'San Juan Nonualco y el origen de la danza', foto: '4', pie: 'Vista nocturna del pueblo. ' + PIE, et: ['doc'],
      texto: ['Las fuentes describen la región nonualca como territorio de pueblos pipiles, donde el venado era un animal sagrado junto con el jaguar.',
        'La fecha de origen es imprecisa: algunos pobladores la sitúan en las primeras décadas del siglo XIX y otra fuente inicia el relato hacia 1868. Lo prudente es decir que la forma devocional actual es del siglo XIX; un posible origen precolombino es una interpretación, no un registro.'],
      fuente: 'Ramírez y Pérez (2020); Ministerio de Cultura (2022); Moncada (2020).' },
    personajes: { titulo: 'Los personajes', foto: '18', pie: 'La Vieja, el Venado, el Tigre y el Viejo. ' + PIE, et: ['doc'],
      texto: ['La Vieja caza con arco y flecha; el Viejo, con fusil. Hoy el traje del Tigre se hace con tela estampada; antes se usaban pieles, y la piel del Venado se ha conservado con los años.',
        'El personaje que algunos textos llaman «cazador» es en realidad el Viejo, que porta fusil y cuchillo, según aclara William Rodolfo Alvarado Guzmán, coordinador del grupo de danzantes.'],
      fuente: 'García de Castro y Vásquez (2018); Moncada (2020); entrevista del 19/11/2026 (Anexo 13, p. 22).' },
    mascaras: { titulo: 'Máscaras de madera', foto: '21', pie: 'Máscaras de la Vieja, el Viejo, el Tigre y el Venado. ' + PIE, et: ['doc'],
      texto: ['Las máscaras son de madera tallada a mano; las del Viejo y la Vieja tienen rasgos ladinos y bigote marcado.',
        'Las que se usan son las mismas «de generación en generación»: la iglesia las guarda y su mantenimiento lo hace un artesano de fuera, porque en el pueblo ya no hay mascarero. Las réplicas no han logrado igualarlas, así que se usan en el semillero de jóvenes y las originales en las presentaciones.'],
      fuente: 'Moncada (2020, pp. 132-133); entrevista del 19/11/2026 (Anexo 13, pp. 18 y 28).' },
    tigre_venado: { titulo: '¿Tigre o jaguar?', foto: '20', pie: 'El Venado y el Tigre de cerca. ' + PIE, et: ['doc', 'oral', 'ficcion'],
      texto: ['En El Salvador no hay tigres: el felino de la danza correspondería a un felino americano como el ocelote (Moncada, 2020).',
        'El portador entrevistado explica que el nombre vendría de que los españoles del relato solo conocían el tigre (tradición oral).',
        'En este juego al Tigre le decimos «Juanchi»: es el apodo que usa el juego.'],
      fuente: 'Moncada (2020, p. 136); entrevista del 19/11/2026 (Anexo 13, p. 20).' },
    iglesia: { titulo: 'El Señor de la Caridad', foto: '30', pie: 'La iglesia del pueblo. ' + PIE, et: ['doc', 'oral'],
      texto: ['La forma actual de la danza está ligada al calendario católico y a la mayordomía.',
        'Según la tradición oral, la imagen del Señor de la Caridad ya estaba en la finca Escuintla antes de que existiera el pueblo, y «decidió quedarse»: la carreta de bueyes que debía llevarla se arruinaba.'],
      fuente: 'Secretaría de Cultura (2015); entrevista del 19/11/2026 (Anexo 13).' },
    calle: { titulo: 'En todo paseo tiene que ir la danza', foto: '13', pie: 'La danza en la calle durante las fiestas. ' + PIE, et: ['doc'],
      texto: ['La danza forma parte de un ciclo de celebraciones: la Entrada, la Pedida de las Luces, la Topa, el Paseo de la Flor y el Paseo de las Palancas, con la mayordoma, los mayordomos, los tenanses y los comités de barrio.',
        '«En todo paseo tiene que ir la danza», resume Edwin Serrano, secretario municipal de Cultura.'],
      fuente: 'Secretaría de Cultura (2015, pp. 144-146); La Prensa Gráfica (2021).' },
    barrios: { titulo: 'Barrios, rezos y mayordomía', foto: '5', pie: 'Recorrido por los barrios. ' + PIE, et: ['doc'],
      texto: ['En 2017 la imagen del Señor de la Caridad pasó 29 noches por hogares de distintos cantones, con rezo del rosario, tamales y café.',
        'En 2017 la mayordoma Margarita García llevaba más de veinte años custodiando los trajes y las máscaras. Cada 4 de mayo, los cargos de los barrios pasan a nuevos encargados.'],
      fuente: 'García de Castro y Vásquez (2018); Flores y Guevara (2020).' },
    reparto: { titulo: 'El reparto del Tigre', foto: '22', pie: 'El Tigre abatido, antes del reparto. ' + PIE, et: ['doc', 'oral', 'ficcion'],
      texto: ['Cuando muere el Tigre, se «descuartiza» y se reparte en versos humorísticos que aluden a autoridades y vecinos (dato documentado).',
        'No hay texto escrito: quien reparte improvisa rimas con nombres y apodos del público, como «la cabeza para la Niateresa» o «el ombligo para Don Rigo» (tradición oral).',
        'Los versos que escuchaste en este juego son inventados con los personajes del juego (ficción).'],
      fuente: 'Ramírez y Pérez (2020, pp. 20-21); Secretaría de Cultura (2015); entrevista del 19/11/2026 (Anexo 13, pp. 21 y 24).' },
    chinear: { titulo: 'El Tigre y los niños', foto: '26', pie: 'El Tigre carga a un niño. ' + PIE, et: ['oral'],
      texto: ['Antes, los tigres asustaban a los niños: si alguien les jalaba la cola, tenía que aguantar la corrida.',
        'Hoy los danzantes buscan ser sus amigos: les ofrecen el «chócala» y los chinean. Muchos sanjuanenses tienen una foto de bebés en brazos del tigre.'],
      fuente: 'Entrevista del 19/11/2026 (Anexo 13, pp. 17 y 33).' },
    mascaras_noche: { titulo: 'Quienes la mantienen viva', foto: '29', pie: 'Máscaras de la danza. ' + PIE, et: ['doc'],
      texto: ['El grupo lo coordina William Rodolfo Alvarado Guzmán, que aprendió «viendo», detrás de la danza desde pequeño.',
        'Antonio Ramírez, «el venado legendario», interpreta al Venado desde hace más de 40 años. Eduardo García heredó el papel del Tigre, que antes hacía su padre. Las decisiones se consultan con el mayordomo, Mario Coca.',
        'Buena parte de la memoria de la danza depende de pocas personas: por eso documentarla importa.'],
      fuente: 'Entrevista del 19/11/2026 (Anexo 13, pp. 18-26).' },
    perritos: { titulo: 'Las máscaras perdidas de los perritos', et: ['oral', 'ficcion'],
      texto: ['Antonio Ramírez recuerda que, cuando él empezó, «salían seis máscaras»: además de los cuatro danzantes, dos perritos llamados Talaxte y Maldiorín.',
        'Esas máscaras se perdieron en una salida al carnaval de San Miguel y no se sabe su paradero. EN LA REALIDAD SIGUEN PERDIDAS.',
        'En este juego los perritos «vuelven» solo como ficción, para imaginar la danza completa.'],
      fuente: 'Entrevista del 19/11/2026 (Anexo 13, p. 22).' },
    vieja: { titulo: 'La Vieja, sin pena', et: ['doc', 'oral'],
      texto: ['A la Vieja la interpreta un hombre vestido de mujer. Un danzante mayor, Rafael, «Perla», aconsejaba al actual: «a vos que no te dé pena, vos disfrutar».',
        'En la versión declarada de la danza, es la Vieja quien da muerte al Tigre.'],
      fuente: 'Entrevista del 19/11/2026 (Anexo 13, p. 19); Secretaría de Cultura (2015, p. 144).' },
    milagro: { titulo: 'El milagro', et: ['oral'],
      texto: ['En tiempo de hambruna, una pareja salió a cazar. Los emboscó un tigre, subieron a un árbol y rezaron al Señor de la Caridad, que actuó en forma de venado: el tigre se distrajo y la pareja lo cazó con arco, flecha y fusil.',
        'En otra versión, la pareja había cazado un venado que el tigre devora. La comunidad no reclama una versión «oficial»: las variantes son parte de la tradición.'],
      fuente: 'Entrevista del 19/11/2026 (Anexo 13, pp. 20-21); Ramírez y Pérez (2020, pp. 19-20).' },
    ermita: { titulo: 'La danza sale del pueblo', foto: '6', pie: 'Presentación frente a una ermita. ' + PIE, et: ['doc'],
      texto: ['El grupo también es invitado fuera del municipio. En eventos del Ministerio de Cultura en San Miguel y en el Centro Histórico ha compartido con otros danzantes, como los historiantes.',
        'Cuando actúan fuera, el reparto se hace con nombres «del pueblo».'],
      fuente: 'Entrevista del 19/11/2026 (Anexo 13, pp. 21 y 29).' },
    pito: { titulo: 'El son que se perdió', et: ['doc', 'oral', 'ficcion'],
      texto: ['La música de la danza es de tambor y pito de carrizo (dato documentado).',
        'Hoy el pito ya no sale: se ha preguntado a los mayores y, por su edad, ya no recuerdan cómo era el pitido (tradición oral). Sin un registro, ese sonido se perdió.',
        'Por eso la música de este juego es una recreación chiptune: NO es la música tradicional.'],
      fuente: 'Moncada (2020, p. 127); entrevista del 19/11/2026 (Anexo 13, p. 23).' },
    ficcion: { titulo: 'Lo que es ficción en este juego', et: ['ficcion'],
      texto: ['• Que las piezas se perdieran antes de la fiesta, y sus escondites.', '• Los diálogos y el humor de los personajes.',
        '• Que los perritos Talaxte y Maldiorín vuelvan a salir.', '• Los versos del reparto y el apodo «Juanchi».', '• La música chiptune.',
        '• La Siguanaba, el Cipitío y el Cadejo: son leyendas populares salvadoreñas y aquí aparecen como jefes de ficción. No tienen relación con la danza.',
        '• Los invitados especiales (Driver, Nucatron, el Hermano Fausto, René Valdivieso, Yeik, Fernanfloo, Cocolito, Wichito y la Choli, Nayib Bukele, Techis y Komanche) son apariciones de homenaje creadas para este juego, sin relación oficial con ellos.',
        'Lo documentado lleva su fuente. La tradición oral viene de la entrevista y de los relatos recogidos en la investigación.'],
      fuente: 'Investigación «La danza del Tigre y el Venado de San Juan Nonualco» (Sociología 4.0, 2026).' }
  };
  J.EXPOS_FOTO = function (id) { var e = window.EXPOS[id]; return e && e.foto; };
  var ET = { doc: ['DATO DOCUMENTADO', '#2b9da3'], oral: ['TRADICIÓN ORAL', '#e12a79'], ficcion: ['FICCIÓN DEL JUEGO', '#f0aa2c'] };

  J.abrirExpo = function (id) {
    var e = window.EXPOS[id]; if (!e) return;
    var v = document.getElementById('visor');
    v.querySelector('h2').textContent = e.titulo;
    var et = v.querySelector('.etiquetas'); et.innerHTML = '';
    e.et.forEach(function (k) { var s = document.createElement('span'); s.textContent = ET[k][0]; s.style.background = ET[k][1]; et.appendChild(s); });
    var img = v.querySelector('img'), pie = v.querySelector('.pie');
    if (e.foto) { img.src = (window.FOTOS_MUSEO && window.FOTOS_MUSEO[e.foto]) || ('assets/museo/foto_' + e.foto + '.jpg'); img.alt = e.pie || e.titulo; img.hidden = false; pie.textContent = e.pie || ''; pie.hidden = false; }
    else { img.hidden = true; img.removeAttribute('src'); pie.hidden = true; }
    var tx = v.querySelector('.texto'); tx.innerHTML = '';
    e.texto.forEach(function (p) { var el = document.createElement('p'); el.textContent = p; tx.appendChild(el); });
    v.querySelector('.fuente').textContent = 'Fuente: ' + e.fuente;
    v.hidden = false; v.scrollTop = 0; v.querySelector('.visor-caja').scrollTop = 0;
    J.audio.sfx('abrir');
    var o = { bloquea: true, t: 0,
      cerrar: function () { v.hidden = true; var i = J.overlays.indexOf(o); if (i >= 0) J.overlays.splice(i, 1); J.audio.sfx('cerrar'); },
      actualizar: function (dt) { o.t += dt; if (o.t > 0.3 && (J.entrada.pulsado('accion') || J.entrada.pulsado('atras'))) o.cerrar(); },
      dibujar: function (ctx) { ctx.globalAlpha = 0.6; J.rect(ctx, 0, 0, J.W, J.H, 'negro'); ctx.globalAlpha = 1; } };
    J.visorActual = o;
    J.overlays.push(o);
    if (!J.partida.banderas['expo_' + id]) { J.partida.banderas['expo_' + id] = true; J.guardar(); }
    var leidas = Object.keys(J.partida.banderas).filter(function (q) { return q.indexOf('expo_') === 0; }).length;
    if (leidas >= 10) J.logro('curiosa');
  };
  document.addEventListener('DOMContentLoaded', function () { });
  var btn = document.getElementById('visorCerrar');
  if (btn) btn.addEventListener('click', function () { if (J.visorActual) J.visorActual.cerrar(); });
})();
