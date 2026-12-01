// Textos del juego. Los datos culturales vienen de la investigación «La danza del Tigre y el
// Venado de San Juan Nonualco...» (Sociología 4.0, 2026) y de las fuentes que ella cita.
// tipo: 'doc' = dato documentado, 'oral' = tradición oral, 'consejo' = ayuda de juego.
window.DATOS_CARGA = [
  { tipo: 'doc', t: 'La danza se presenta en las fiestas del Señor de la Caridad y del Día de la Cruz, entre el 30 de abril y el 3 de mayo.', f: 'Moncada, 2020' },
  { tipo: 'doc', t: 'Fue declarada Bien Cultural de El Salvador por la Resolución Interna n.° 007/2015, publicada en el Diario Oficial n.° 163 (8 de septiembre de 2015).', f: 'Ministerio de Cultura, 2022' },
  { tipo: 'doc', t: 'La representación inicia con el tambor y una escena de caza: el Tigre persigue al Venado.', f: 'Secretaría de Cultura, 2015' },
  { tipo: 'doc', t: 'El Viejo lleva fusil y la Vieja arco y flecha. En la versión declarada, la Vieja le da muerte al Tigre.', f: 'Secretaría de Cultura, 2015' },
  { tipo: 'doc', t: 'Al Venado se le deja vivo porque representa el milagro cumplido.', f: 'Secretaría de Cultura, 2015' },
  { tipo: 'doc', t: 'Después de la caza viene el reparto: el Tigre se «descuartiza» con versos jocosos que nombran a vecinos y autoridades.', f: 'Ramírez y Pérez, 2020' },
  { tipo: 'doc', t: 'Las máscaras son de madera tallada a mano. La iglesia administra la danza y guarda las máscaras.', f: 'Moncada, 2020; entrevista a un portador, 2026' },
  { tipo: 'doc', t: 'La música de la danza se hace con tambor y pito de carrizo.', f: 'Moncada, 2020' },
  { tipo: 'oral', t: 'El pito dejó de sonar en la danza. Los mayores consultados ya no recuerdan cómo era su melodía.', f: 'Entrevista a un portador, 2026' },
  { tipo: 'oral', t: 'Antes salían seis máscaras: además de los cuatro danzantes, dos perritos llamados Talaxte y Maldiorín. Sus máscaras se perdieron.', f: 'Entrevista a un portador, 2026' },
  { tipo: 'oral', t: 'Una pareja que salió a cazar fue acechada por un tigre, subió a un árbol y le pidió ayuda al Señor de la Caridad.', f: 'Ramírez y Pérez, 2020' },
  { tipo: 'doc', t: 'En El Salvador no hay tigres: el felino de la danza correspondería a un jaguar u ocelote.', f: 'Moncada, 2020' },
  { tipo: 'doc', t: 'Antes el traje del Tigre se hacía con pieles; hoy se usa tela con estampado de felino.', f: 'García de Castro y Vásquez, 2018' },
  { tipo: 'oral', t: 'Los tigres de antes asustaban a los niños. Hoy los danzantes buscan ser sus amigos: les ofrecen el «chócala» y los chinean.', f: 'Entrevista a un portador, 2026' },
  { tipo: 'oral', t: 'Las réplicas de las máscaras se usan para enseñar en el semillero de jóvenes; las originales, en las presentaciones.', f: 'Entrevista a un portador, 2026' },
  { tipo: 'doc', t: 'En la encuesta de este proyecto, el 54 % de 50 universitarios nunca había visto ni oído hablar de la danza.', f: 'Encuesta propia, 2026' },
  { tipo: 'oral', t: '«Pochín, pochín»: así recuerda un danzante el sonido del tambor que anunciaba que ya venían las fiestas.', f: 'Entrevista a un portador, 2026' },
  { tipo: 'oral', t: 'El reparto no está escrito: quien reparte improvisa rimas con los nombres y apodos de la gente que ve en el público.', f: 'Entrevista a un portador, 2026' },
  { tipo: 'consejo', t: 'Un brillo sutil en el suelo, en un mueble o en un cántaro indica que ahí hay algo.' },
  { tipo: 'consejo', t: 'El botón MAPA te lleva rápido a los lugares que ya visitaste. Los que no conocés aparecen con «?».' },
  { tipo: 'consejo', t: 'Hablá con todo el mundo: cada danzante se acuerda, a medias, de dónde dejó lo suyo.' },
  { tipo: 'consejo', t: 'Tu avance se guarda solo. Podés borrar la partida en Opciones.' },
  { tipo: 'consejo', t: 'Contra las leyendas: moverte esquiva sus ataques y P (o A en el celular) dispara la honda. Si perdés tus 5 corazones, volvés a intentarlo sin perder nada.' }
];

window.PERSONAJES = {
  mar:    { nombre: 'Mar', retrato: 'ret_mar' },
  abuela: { nombre: 'Abuela', retrato: 'ret_abuela' },
  tigre:  { nombre: 'Tigre (Juanchi)', retrato: 'ret_tigre' },
  nadie:  { nombre: '', retrato: null }
};

// Diálogos del paso 1 (en el paso 2 se completan los 4 momentos de cada NPC).
window.DIALOGOS = {
  intro: [
    ['abuela', '¡Mar, mija! Qué bueno que llegaste. Mañana es la fiesta del Señor de la Caridad y... ¡ay, Dios mío!'],
    ['mar', '¿Qué pasó, abuela? Tiene cara de que se le quemaron los tamales.'],
    ['abuela', 'Peor. Anoche, después del ensayo, a los danzantes se les perdieron las máscaras y las piezas de la danza. ¡Todas!'],
    ['abuela', 'Las máscaras son de madera y la iglesia las cuida como oro. Sin ellas no hay danza... y sin danza, no hay fiesta.'],
    ['mar', 'Tranquila. Yo las busco. ¿Por dónde empiezo?'],
    ['abuela', 'Preguntale a cada danzante qué perdió. Todos se acuerdan de algo... a medias, como siempre.'],
    ['abuela', 'Empezá por el Viejo: anda en la calle del este, frente a su casa. Después buscá al Tigre, que ensaya en el escenario, al sur.'],
    ['abuela', 'Y llevate esta honda, que era de tu abuelo. Dicen que esta noche andan sueltos la Siguanaba, el Cipitío y hasta el Cadejo. ¡Por si acaso!'],
    ['nadie', 'Recibiste la honda. Cuando te enfrentés a una leyenda, presioná P para disparar (en el celular, el botón A).'],
    ['nadie', 'Consejo: con MAPA (tecla M) viajás rápido a los lugares que ya visitaste. Los nuevos se descubren caminando.']
  ],
  abuela_otra: [
    ['abuela', '¿Ya fuiste a ver al Viejo? Está en la calle del este, frente a su casa. Y no te me desvelés, que mañana hay que madrugar.']
  ],
  tigre_a: [
    ['tigre', '¡RRRAAAWR! ...Ah, sos vos. Perdoná, estoy ensayando el rugido. Sin máscara solo parezco un señor gritando.'],
    ['tigre', 'Soy el Tigre, pero en el pueblo todos me dicen Juanchi. Anoche me fui a practicar a un lugar donde el rugido hace eco... y ahí dejé la máscara.'],
    ['mar', '¿Un lugar con eco?'],
    ['tigre', 'Oscuro, con piedras que brillan moradas. Se llega por la quebrada, al oeste del pueblo. ¡Ahí adentro hasta los pasos suenan!']
  ],
  tigre_otra: [
    ['tigre', 'Si ves algo amarillo con manchas que no sea yo, es mi máscara. ¡Traémela antes de que el tambor diga «pochín, pochín»!']
  ]
};

// Textos al revisar cosas del pueblo.
window.REVISAR = {
  casa_abuela: [['nadie', 'La casa de la abuela. Huele a café y a tamales recién hechos. [El interior llega en el paso 2.]']],
  casa_tamborero: [['nadie', 'Casa del tamborero. Adentro se oye un «pochín... pochín...» desganado. [El interior llega en el paso 2.]']],
  casa_viejos: [['nadie', 'Casa del Viejo y la Vieja. Se oyen dos voces discutiendo de quién tuvo la culpa. [El interior llega en el paso 2.]']],
  iglesia: [['nadie', 'Iglesia del Señor de la Caridad. La mayordoma está adentro preparando todo para la fiesta. [El interior llega en el paso 2.]']],
  museo: [['nadie', 'Museo de la danza: CERRADO. Un papelito dice: «Abrimos después de la función».']],
  pupuseria: [['nadie', 'Cerrado. «Andamos en la fiesta. Regresamos cuando se acabe la pólvora.»']],
  carreta: [['nadie', 'Una carreta de bueyes con la rueda quebrada. (Tradición oral) Dicen los abuelos que la imagen del Señor de la Caridad no quiso irse del pueblo: cada vez que la querían llevar, la carreta se arruinaba.']],
  rotulo_quebrada: [['nadie', '← Hacia la quebrada.']],
  rotulo_taller: [['nadie', 'Taller del mascarero →']],
  rotulo_bosque: [['nadie', '↑ Bosque de flores lunares.']],
  rotulo_funcion: [['nadie', '↓ Escenario de la función.']]
};
