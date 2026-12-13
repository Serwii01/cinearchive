import type { Lang } from '../i18n/ui';
import type { Leccion } from '../lib/aprendizaje';

interface Tema {
  titulo: string;
  texto: string;
  ampliacion?: string;
  pregunta: string;
  opciones: [string, string, string];
  explicacion: string;
}

interface Unidad {
  objetivo: string;
  temas: [Tema, Tema, Tema];
  practica: string;
  ejemplo: string;
  guia: string;
}

// Cada pregunta se vincula a la explicación del mismo tema en los cinco idiomas.
export const fundamentos: Record<Lang, Record<Leccion, Unidad>> = {
  es: {
    meaning: {
      objetivo:
        'Descubre cómo un corte cambia la lectura de un rostro y cómo dos imágenes juntas pueden formular una crítica del trabajo en la fábrica.',
      temas: [
        {
          titulo: 'El efecto Kuleshov',
          texto:
            'Vemos a Ana, un reloj y de nuevo a Ana. Quizá su mirada nos parezca impaciente. Si sustituimos el reloj por la fila, podemos leer preocupación por sus compañeras. El efecto Kuleshov describe cómo el contexto del montaje puede orientar la emoción que atribuimos a un rostro. No todas las personas leen lo mismo. Para probarlo, conserva exactamente la misma toma del rostro y la misma duración en ambas versiones.',
          pregunta: '¿Cómo aislarías el efecto del contexto sobre la expresión de Ana?',
          opciones: [
            'Cambiaría solo el plano intermedio.',
            'Pediría a Ana que sonriera en la segunda toma.',
            'Cambiaría el plano intermedio y aceleraría el final.',
          ],
          explicacion:
            'Al mantener el rostro y el ritmo, el único cambio entre versiones es la imagen que asociamos con la mirada.',
        },
        {
          titulo: 'Eisenstein y el montaje intelectual',
          texto:
            'En el final de La huelga, Serguéi Eisenstein alterna la represión de los huelguistas con imágenes de un matadero. El corte invita a relacionar la violencia contra los trabajadores con la matanza de animales. En el montaje intelectual, la confrontación de dos imágenes propone una idea que ninguna presenta por separado. Pregunta qué comparación las une y a quién señala.',
          pregunta: '¿Qué operación construye una comparación mediante montaje intelectual?',
          opciones: [
            'Continuar el movimiento de una mano en un plano más cercano.',
            'Mostrar la puerta desde dos ángulos para situarnos.',
            'Alternar la fila de trabajadores con dientes de engranaje.',
          ],
          explicacion:
            'Al poner en relación la fila y los dientes repetidos, el montaje permite pensar en personas tratadas como piezas de una máquina.',
        },
        {
          titulo: 'De la imagen al argumento',
          texto:
            'Describe primero lo visible. En la fila se repiten cuerpos y en la rueda se repiten dientes. Después formula una lectura. El montaje puede sugerir que el ritmo de producción se impone al de las personas. También cabe ver fuerza colectiva en esa coordinación. Para defender una interpretación, nombra el rasgo compartido y explica cómo lo subraya el corte. El plano de la fila por sí solo no demuestra qué piensan quienes esperan.',
          ampliacion:
            'Prueba un contramontaje. Mantén la fila y sustituye la máquina por unas manos que se pasan una lista de firmas. La primera pareja de imágenes invita a pensar en la disciplina del trabajo. La segunda puede convertir la misma fila en un grupo que se organiza. Al cambiar una sola imagen has cambiado la pregunta política de la escena.',
          pregunta: '¿Qué lectura se apoya en una relación visible entre los planos?',
          opciones: [
            '«Toda la plantilla ha decidido parar».',
            '«La repetición de cuerpos y dientes sugiere un ritmo impuesto por la fábrica».',
            '«Ana sabe que la máquina está averiada».',
          ],
          explicacion:
            'La segunda lectura identifica una repetición visible y explica la idea que sugiere. Las otras atribuyen decisiones o conocimientos que no vemos.',
        },
      ],
      practica:
        'Mira A y B y elige un verbo para Ana en cada versión. En C, gira el engranaje antes de reproducir. ¿Qué rasgo de la máquina relacionas con la fila?',
      ejemplo:
        'En A diría «calcula» al ver el reloj. En B diría «busca» al ver la fila. El rostro es idéntico. En C la regularidad de los dientes me hace pensar en quién controla el tiempo de las obreras. Otra lectura vale si puedes señalar qué corte la sostiene.',
      guia: 'Monta dos veces el mismo rostro con un único plano distinto. Recoge las impresiones antes de explicar tu intención. Para construir un argumento, anota las dos imágenes, su relación visual y la idea que propones.',
    },
    staging: {
      objetivo:
        'Convierte una intención en una acción que se pueda ensayar. Después, usa la distancia y las miradas para contar si Ana consigue detener a Rosa.',
      temas: [
        {
          titulo: 'Dirigir con verbos',
          texto:
            'Ana necesita que Rosa lea el aviso antes de fichar. «Estás nerviosa» nombra un estado y deja abierta la tarea. Prueba con «Consigue que Rosa pare sin levantar la voz». La actriz puede cortarle el paso, enseñarle la hoja o esperar a que la mire. Ensaya dos tácticas con el mismo objetivo. Pide a la otra actriz que siga hacia la puerta hasta que algo le haga cambiar de idea.',
          pregunta: '¿Qué indicación permite ensayar un objetivo y deja margen para elegir el gesto?',
          opciones: [
            '«Hazlo con más intensidad».',
            '«Consigue que Rosa se detenga antes de entrar».',
            '«Frunce el ceño dos veces».',
          ],
          explicacion:
            'Detener a Rosa es una tarea con un resultado visible. La actriz decide cómo intentarlo. Fruncir el ceño ya fija el gesto.',
        },
        {
          titulo: 'La puesta en escena',
          texto:
            'Marca dos posiciones en el suelo. En la primera, Rosa aún está al alcance de Ana. En la segunda, ya casi ha llegado a la puerta. Ensaya el mismo gesto de ofrecer la hoja desde ambos lugares. Con la cámara fija, el espacio que hay que recorrer indica cuánto esfuerzo exige el encuentro. Mantén constantes el gesto y la mirada para aislar el efecto de la distancia.',
          ampliacion:
            'Para pasar del ensayo al rodaje, apunta en qué mano lleva Ana la hoja, cuándo la levanta y dónde se detiene Rosa. Si después ruedas un plano cercano, repite esas referencias. La continuidad entre tomas permitirá cortar de un tamaño de plano a otro sin que el papel cambie de mano en mitad del gesto.',
          pregunta: '¿Cómo comprobarías qué aporta la separación entre las actrices?',
          opciones: [
            'Movería solo la marca de Rosa y repetiría la acción.',
            'Acercaría la cámara y cambiaría el gesto.',
            'Rodaría el segundo ensayo con otra luz y otro diálogo.',
          ],
          explicacion: 'Al variar una sola marca puedes atribuir el cambio de lectura a la posición de Rosa.',
        },
        {
          titulo: 'Componer con la mirada',
          texto:
            'La mirada dibuja una dirección en el plano. Si Rosa mira a Ana, el hueco entre ambas puede leerse como un espacio de intercambio. Si mira a la puerta, nos invita a buscar allí lo que reclama su atención. El espacio que queda delante de los ojos se llama aire de mirada. Reducirlo junto al borde puede sugerir urgencia. La interpretación depende de la acción y del contexto.',
          pregunta:
            'Rosa está junto a la puerta. Quieres que el público vuelva a fijarse en el aviso sin cortar. ¿Qué cambio probarías?',
          opciones: [
            'Que Rosa siga mirando la puerta.',
            'Que Ana esconda la hoja.',
            'Que Rosa vuelva la mirada hacia la hoja de Ana.',
          ],
          explicacion:
            'Al seguir la mirada de Rosa volvemos al aviso. La atención puede cambiar de lugar dentro de un mismo plano.',
        },
      ],
      practica:
        'Compara A y B. Acerca a Rosa en B sin cambiar su mirada. Después gira solo su mirada hacia Ana. ¿En qué momento parece posible entregar el aviso?',
      ejemplo:
        'En A, Rosa mira la puerta desde lejos de Ana. En B puede estar al lado de Ana y seguir pendiente de entrar. Al volverse hacia la hoja, la cercanía se convierte en una oportunidad para hablar. Para ensayarlo, pide a Ana que logre que Rosa lea la primera línea.',
      guia: 'Anota un objetivo por personaje y dibuja sus marcas. Repite la toma cambiando solo una distancia o una mirada. Pregunta a quien la vea qué quería cada persona y qué gesto le dio la pista.',
    },
    sound: {
      objetivo: 'Distingue quién oye cada sonido, dónde está su fuente y cuándo entra respecto al corte.',
      temas: [
        {
          titulo: '¿Quién lo oye?',
          texto:
            'Ana se vuelve al oír la sirena del turno. La sirena pertenece al mundo de la historia y por eso es diegética. Una música que solo oye el público es extradiegética. Si esa misma música sale de la radio que Ana apaga, cambia de categoría. La pista decisiva es qué pueden oír los personajes.',
          pregunta: 'Una canción se interrumpe cuando Ana desenchufa la radio. ¿Qué indica ese gesto?',
          opciones: [
            'La canción es extradiegética.',
            'La canción empieza después del corte.',
            'La canción pertenece al mundo de Ana.',
          ],
          explicacion: 'Al apagar la radio, Ana interviene en la fuente de la música. Es diegética.',
        },
        {
          titulo: 'Más allá del encuadre',
          texto:
            'Vemos el rostro de Ana y oímos una verja que se cierra a su espalda. La fuente existe en la escena pero queda fuera del encuadre. Este sonido fuera de campo permite imaginar el espacio que la rodea. Si mostramos la verja en el siguiente plano, el mismo ruido pasa a estar en campo.',
          ampliacion:
            'Al preparar la banda sonora, escucha por capas. Primero el ambiente continuo del patio. Después el golpe puntual de la verja. Por último, la voz que llama a Ana. Si las tres capas compiten, baja una y vuelve a escuchar. El sonido que destaca puede dirigir la atención hacia algo que aún no entra en plano.',
          pregunta: '¿Cómo sugerirías que llegan más obreras sin dejar el primer plano de Ana?',
          opciones: [
            'Con pasos que se acercan desde fuera del encuadre.',
            'Con un plano general de la entrada.',
            'Con música que solo oye el público.',
          ],
          explicacion: 'Los pasos hacen presente al grupo sin tener que mostrarlo.',
        },
        {
          titulo: 'El corte en J',
          texto:
            'En el segundo dos pasamos del rostro a la fila. Si el sonido de la fila empieza en el segundo uno, oímos el nuevo plano antes de verlo. Es un corte en J. Si el audio anterior continúa sobre la imagen nueva, hablamos de corte en L. La diferencia está en qué pista atraviesa el corte.',
          pregunta: 'Oímos las voces del siguiente plano mientras aún vemos a Ana. ¿Qué corte es?',
          opciones: ['En L.', 'En J.', 'Imagen y sonido cambian juntos.'],
          explicacion: 'Las voces anticipan la imagen a la que pertenecen. El sonido entrante se adelanta.',
        },
      ],
      practica:
        'Compara A y B. El corte de imagen llega a los dos segundos. ¿Cuándo empiezas a pensar en el cambio de turno en cada versión?',
      ejemplo:
        'En A la sirena de la fábrica entra un segundo antes del corte. Podemos leer la mirada de Ana como reacción al aviso. En B la sirena coincide con la aparición de la fila y pone el acento en el grupo.',
      guia: 'Traza dos líneas, imagen y sonido. Marca el corte verticalmente. Anota la fuente de cada sonido y prueba a adelantar una entrada sin mover la imagen.',
    },
    camera: {
      objetivo:
        'Elige un plano según lo que necesitas contar y distingue entre cambiar la óptica y mover la cámara.',
      temas: [
        {
          titulo: 'El tamaño del plano',
          texto:
            'La fábrica cierra en diez minutos. En un plano general vemos a la trabajadora de cuerpo entero, la puerta y la distancia que la separa de la salida. Un plano medio corta aproximadamente por la cintura y permite seguir sus manos. El primer plano concentra la atención en la cara. Pregúntate qué dato se perdería al cerrar el encuadre.',
          pregunta:
            'Necesitas que se entienda de un vistazo lo lejos que queda la salida. ¿Qué plano elegirías?',
          opciones: [
            'Un primer plano de los ojos',
            'Un general con la figura y la puerta',
            'Un plano medio de la trabajadora',
          ],
          explicacion: 'La distancia se lee al ver los dos extremos del recorrido en la misma imagen.',
        },
        {
          titulo: 'La distancia focal',
          texto:
            'La focal se mide en milímetros. Con el mismo sensor y la cámara quieta, pasar de 35 a 70 mm estrecha el campo de visión. El rostro y el cartel del fondo crecen juntos. Puedes comprobarlo formando un marco con los dedos y estrechándolo sin mover la cabeza.',
          pregunta: 'Desde el mismo sitio pasas de 35 a 70 mm. ¿Qué cambia?',
          opciones: [
            'Entra más fábrica por los lados',
            'Cambia la posición del cartel respecto a la cara',
            'Se ve una porción menor de la escena',
          ],
          explicacion:
            'Una focal más larga recoge un ángulo menor. El punto de vista sigue en el mismo sitio.',
        },
        {
          titulo: 'La perspectiva',
          texto:
            'Ahora acércate. Lo que está cerca aumenta de tamaño más deprisa que lo lejano. Compara 35 mm a 2 m con 70 mm a 4 m. La trabajadora conserva casi el mismo tamaño, pero en la segunda toma el portón parece mayor en relación con ella. La posición de cámara determina la perspectiva.',
          ampliacion:
            'Hay una forma de comprobarlo sin medir. Fíjate en qué parte de la puerta oculta la cabeza de Ana. Al hacer zoom desde un punto fijo se conserva esa superposición. En un travelling cambias de posición y puedes descubrir detalles antes tapados. Si compensas el avance abriendo el zoom, mantienes el tamaño de Ana mientras cambia el fondo. Ese movimiento combinado es el dolly zoom.',
          pregunta:
            'Quieres mantener el tamaño del rostro y agrandar el portón en relación con él. ¿Qué haces?',
          opciones: [
            'Retrocedo y alargo la focal',
            'Me acerco y acorto la focal',
            'Dejo la cámara fija y recorto la foto',
          ],
          explicacion:
            'Al retroceder se reduce la diferencia proporcional entre las dos distancias. Alargar la focal recupera el tamaño del rostro.',
        },
      ],
      practica:
        'Dibuja o prepara dos tomas. En la primera debe leerse que la fábrica está cerrada. En la segunda, que la trabajadora reconoce a alguien detrás de la verja. Decide qué dejas fuera en cada caso.',
      ejemplo:
        'Un general reúne el candado y la cola. Después, un primer plano permite ver cómo ella levanta la mirada y sonríe. Si solo enseñas la sonrisa, el público aún desconoce el obstáculo.',
      guia: 'Antes de rodar, anota el dato imprescindible, el tamaño del plano y la posición. Prueba primero dónde colocar la cámara. Ajusta la focal al final.',
    },
    script: {
      objetivo:
        'Convierte una idea en acciones que puedan verse u oírse. Construye una escena con un objetivo, un obstáculo y una decisión.',
      temas: [
        {
          titulo: 'Escribir para la cámara',
          texto:
            '«Ana teme perder el empleo» ayuda a dirigir a la actriz. Para el guion hace falta una pista visible o audible. Al oír las botas del encargado, Ana mete la octavilla en la manga. El ruido anuncia a alguien fuera de campo y el gesto permite inferir el miedo.',
          ampliacion:
            'En una página de guion, el encabezado «EXT. FÁBRICA — DÍA» sitúa al equipo en un exterior, en la fábrica y con luz diurna. Debajo, escribe en presente. Separa en párrafos los cambios de acción. Al leer cada párrafo en voz alta, comprueba qué tendría que hacer la actriz y qué tendría que registrar el micrófono.',
          pregunta: '¿Qué frase da al equipo una acción concreta que rodar?',
          opciones: [
            'Ana esconde la octavilla al oír pasos',
            'Ana siente que algo va mal',
            'Ana recuerda que necesita el sueldo',
          ],
          explicacion: 'El sonido y el gesto se pueden registrar. El público deduce lo que siente Ana.',
        },
        {
          titulo: 'Objetivo y obstáculo',
          texto:
            'El objetivo es lo que alguien intenta conseguir en la escena. El obstáculo es la fuerza que se lo impide. Ana quiere entregar un aviso antes del cambio de turno. El encargado registra las bolsas. La hora límite aumenta la presión porque esperar tiene un coste.',
          pregunta: 'Una compañera intenta avisar al turno de noche. ¿Qué introduce un obstáculo directo?',
          opciones: [
            'El turno empieza a las diez',
            'El encargado le retiene el teléfono',
            'La compañera lleva uniforme',
          ],
          explicacion: 'Retener el teléfono bloquea un medio de avisar y obliga a buscar otro.',
        },
        {
          titulo: 'Decisión y consecuencia',
          texto:
            'Un giro cambia las opciones del personaje. Si Ana sale sin entregar el papel, ha elegido protegerse. Si lee el mensaje en voz alta, todo el turno lo oye y el encargado también. Escribe la consecuencia para que el público pueda juzgar el precio de la decisión.',
          pregunta: '¿Qué final muestra que Ana asume un riesgo para informar al grupo?',
          opciones: [
            'Se pregunta si merece la pena',
            'Observa el reloj de la entrada',
            'Lee el aviso ante el encargado y la fila se detiene',
          ],
          explicacion: 'El acto es público y la reacción de la fila hace visible su efecto.',
        },
      ],
      practica:
        'Escribe tres acciones sin diálogo. Alguien intenta compartir un aviso, aparece un obstáculo y la persona cambia de estrategia. Comprueba que cada frase se pueda filmar.',
      ejemplo:
        'Ana acerca el papel a la verja. El encargado cierra la ventanilla. Ana pega el mensaje al cristal, de cara al patio. La última acción cambia quién puede leerlo.',
      guia: 'Subraya los verbos de acción. Rodea el objetivo y tacha las palabras que solo describen emociones. Comprueba qué gesto, sonido o consecuencia queda en su lugar.',
    },
    edit: {
      objetivo:
        'Construye dos lecturas distintas con los mismos planos y explica qué aporta el orden de los cortes.',
      temas: [
        {
          titulo: 'La asociación',
          texto:
            'Un corte une dos planos. Si al rostro neutro de Ana le sigue un reloj, podemos leer impaciencia. Si le sigue una fila ante la puerta, podemos leer preocupación por el grupo. Esta asociación, conocida como efecto Kuleshov, es una hipótesis del espectador. La expresión grabada sigue siendo la misma.',
          ampliacion:
            'También decides en qué instante cortar. Detén la imagen justo antes de que Ana mire el reloj. Si cortas aquí, el público puede ver el reloj antes que ella. Si esperas a que gire los ojos, el reloj parece responder a su mirada. Prueba después a sostener el plano del reloj un segundo más. ¿Te da tiempo a leer la hora o empiezas a esperar que ocurra algo?',
          pregunta:
            'Cambias el reloj por una fila de personas y mantienes el rostro. ¿Por qué cambia su lectura?',
          opciones: [
            'La actriz ha cambiado de gesto',
            'Ha cambiado la focal del rostro',
            'El plano siguiente aporta otro contexto',
          ],
          explicacion: 'El sentido surge de la relación que construimos entre las dos imágenes.',
        },
        {
          titulo: 'La dirección de la mirada',
          texto:
            'Ana mira hacia la derecha del encuadre. Cortamos al candado. El público puede suponer que lo mira, aunque ambos planos se rodaran en días distintos. Este enlace se llama raccord de mirada. Un general previo ayuda a situar la puerta y a hacer creíble la relación.',
          pregunta:
            'Tras un general, quieres que el público descubra qué mira Ana. ¿Qué pareja de planos lo sugiere?',
          opciones: [
            'Ana mira fuera de campo y vemos el candado',
            'El candado y una vista aérea de otra ciudad',
            'Dos planos del mismo reloj',
          ],
          explicacion: 'La mirada plantea una pregunta y el plano del objeto ofrece una respuesta espacial.',
        },
        {
          titulo: 'El conflicto entre imágenes',
          texto:
            'El montaje también permite discutir una idea. Un cartel anuncia «Somos una familia». El corte muestra a la plantilla esperando bajo la lluvia mientras un coche entra por una puerta privada. El contraste invita a pensar quién disfruta de los privilegios de esa familia.',
          pregunta: '¿Qué corte pone en duda un anuncio de igualdad en la fábrica?',
          opciones: [
            'Del anuncio a su logotipo',
            'Del anuncio a las dos entradas separadas por categoría laboral',
            'Del anuncio a otra copia del anuncio',
          ],
          explicacion:
            'El segundo plano aporta una evidencia que entra en tensión con el mensaje del primero.',
        },
      ],
      practica:
        'Escribe «cara», «reloj» y «fila» en tres papeles. Ordénalos dos veces. Decide en qué versión pesa más la espera individual y en cuál el tiempo de todos.',
      ejemplo:
        'Fila, reloj, cara termina en una reacción individual. Cara, reloj, fila amplía la espera al colectivo. Son lecturas posibles. Explica qué imagen sostiene la tuya.',
      guia: 'Escribe qué pregunta deja abierta cada plano y qué responde el siguiente. Prueba a cambiar solo el último y describe la diferencia.',
    },
    lighting: {
      objetivo:
        'Coloca la luz principal según el detalle que quieras revelar y controla el contraste con el relleno.',
      temas: [
        {
          titulo: 'La luz frontal',
          texto:
            'La dirección se mide desde la cámara. A 0°, la luz principal llega desde delante, cerca del eje del objetivo. Ilumina ambas mejillas de forma parecida. Las sombras laterales se acortan y el relieve del rostro resulta menos evidente.',
          pregunta: '¿Qué posición ayuda a iluminar ambas mejillas por igual en un retrato de frente?',
          opciones: ['90° a la derecha', '0° junto a la cámara', '180° detrás de la persona'],
          explicacion: 'Una luz cerca del eje de cámara reparte la iluminación entre ambos lados de la cara.',
        },
        {
          titulo: 'Lateral y contraluz',
          texto:
            'Alrededor de 90°, un lado del rostro recibe más luz y el otro queda en sombra. El volumen se aprecia por esa diferencia. A 180°, la fuente queda detrás de la persona. El contraluz destaca el contorno y puede ocultar la expresión si falta luz frontal.',
          ampliacion:
            'Distingue la posición del foco de la dureza de la luz. La posición decide hacia dónde cae la sombra. La dureza se aprecia en el borde de esa sombra. Una ventana grande y cercana puede iluminar de lado y dejar una transición suave en la mejilla. Una fuente pequeña desde ese mismo lado puede dibujar un límite brusco. Observa la sombra de la nariz.',
          pregunta:
            'Quieres reconocer la silueta de Ana sin distinguir bien sus ojos. ¿Qué disposición probarías?',
          opciones: [
            'Luz frontal con mucho relleno',
            'Luz lateral con ambos lados igualados',
            'Contraluz con poco relleno',
          ],
          explicacion: 'La fuente trasera dibuja el borde. Con poco relleno la cara permanece oscura.',
        },
        {
          titulo: 'La luz de relleno',
          texto:
            'El relleno aclara las sombras. Si lo aumentas, disminuye la diferencia de luminosidad entre el lado claro y el oscuro. En el plató se expresa como porcentaje de una luz ambiental simulada. Puedes imaginar el mismo efecto con una cartulina blanca que devuelve luz a la mejilla oscura.',
          pregunta:
            'Te gusta la luz lateral, pero se ha perdido el ojo en sombra. ¿Qué ajuste conserva la dirección principal?',
          opciones: [
            'Subir poco a poco el relleno',
            'Girar el foco principal hacia la cámara',
            'Reducir el relleno a cero',
          ],
          explicacion: 'El relleno recupera detalle sin mover la fuente que modela el rostro.',
        },
      ],
      practica:
        'Compara dos retratos con la luz a 90°. Imagina o prueba un relleno del 0 % y otro del 70 %. Elige uno para ocultar una reacción y otro para mostrarla.',
      ejemplo:
        'Con poco relleno, parte del rostro queda en sombra y la mirada se lee peor. Al subirlo vuelve el detalle del ojo. El ángulo de la luz principal sigue siendo el mismo.',
      guia: 'Coloca primero la luz principal. Observa el borde y las mejillas. Añade solo el relleno necesario para que se lea el gesto que importa.',
    },
  },
  en: {
    meaning: {
      objetivo:
        'Explore how a cut changes the way we read a face and how two images together can make a critical argument about factory work.',
      temas: [
        {
          titulo: 'The Kuleshov effect',
          texto:
            'We see Ana, a clock and Ana again. Her gaze may seem impatient. Replace the clock with the queue and we might read concern for her co-workers. The Kuleshov effect describes how editing context can shape the emotion we attribute to a face. Viewers may disagree. To test it, keep exactly the same shot of the face and the same timing in both versions.',
          pregunta: 'How would you isolate the effect of context on Ana’s expression?',
          opciones: [
            'Change only the middle shot.',
            'Ask Ana to smile in the second take.',
            'Change the middle shot and speed up the ending.',
          ],
          explicacion:
            'Keeping the face and rhythm constant leaves only the image we associate with the gaze as a variable.',
        },
        {
          titulo: 'Eisenstein and intellectual montage',
          texto:
            'At the end of Strike, Sergei Eisenstein intercuts the suppression of striking workers with slaughterhouse images. The cut invites us to connect violence against workers with the slaughter of animals. In intellectual montage, the collision of two images proposes an idea neither presents alone. Ask what comparison links them and who is being criticised.',
          pregunta: 'Which edit builds a comparison through intellectual montage?',
          opciones: [
            'Match a moving hand to a closer view.',
            'Show two angles of the gate to establish the space.',
            'Alternate a queue of workers with gear teeth.',
          ],
          explicacion:
            'Associating the queue with repeated teeth can suggest that people are treated as machine parts.',
        },
        {
          titulo: 'From image to argument',
          texto:
            'Start with what is visible. Bodies repeat in the queue and teeth repeat on the gear. Then propose a reading. The edit could suggest that production dictates the pace of human lives. The coordination might also suggest collective strength. To defend a reading, identify a shared feature and explain how the cut emphasises it. A shot of a queue alone cannot establish what those waiting think.',
          ampliacion:
            'Try a counter-edit. Keep the queue and replace the machine with hands passing a petition along. The first pairing invites us to think about workplace discipline. The second can turn the same queue into a group organising together. Changing one image has changed the political question the scene poses.',
          pregunta: 'Which reading rests on a visible relationship between shots?',
          opciones: [
            '“Everyone has decided to strike.”',
            '“The repetition of bodies and teeth suggests a rhythm imposed by the factory.”',
            '“Ana knows the machine is broken.”',
          ],
          explicacion:
            'The second reading names a visible pattern and explains the idea it suggests. The others assume decisions or knowledge we cannot see.',
        },
      ],
      practica:
        'Watch A and B. Pick a verb for Ana in each cut. In C, turn the gear before playing. Which feature of the machine do you associate with the queue?',
      ejemplo:
        'In A I would say “calculates” after seeing the clock. In B I would say “searches” after seeing the queue. The face is identical. In C the regular teeth make me wonder who controls the workers’ time. Other readings work if you can identify the cut supporting them.',
      guia: 'Edit the same face twice, changing just one shot. Collect impressions before explaining your intention. To build an argument, note the two images, their visual relationship and the idea you propose.',
    },
    staging: {
      objetivo:
        'Turn an intention into a playable action. Use distance and eyelines to show whether Ana can stop Rosa.',
      temas: [
        {
          titulo: 'Directing with verbs',
          texto:
            'Ana needs Rosa to read the notice before clocking in. “You’re nervous” names a state but leaves the task open. Try “Get Rosa to stop without raising your voice.” The actor could step into her path, offer the paper or wait for eye contact. Rehearse two tactics for the same goal. Ask the other actor to keep walking towards the gate until something changes her mind.',
          pregunta: 'Which direction gives the actor a goal and leaves the gesture open?',
          opciones: ['“Play it more intensely.”', '“Get Rosa to stop before she goes in.”', '“Frown twice.”'],
          explicacion:
            'Stopping Rosa is a task with a visible result. The actor can choose how to try it. A frown already prescribes the gesture.',
        },
        {
          titulo: 'Blocking the scene',
          texto:
            'Mark two spots on the floor. In the first, Rosa is within reach. In the second, she is almost at the gate. Offer the paper in both setups. With the camera fixed, the gap to cross shows the effort needed to meet. Keep the gesture and eyeline constant to isolate the effect of distance.',
          ampliacion:
            'Before shooting, note which hand holds the paper, when Ana raises it and where Rosa stops. Repeat those cues for a closer shot. Continuity between takes will let you cut between shot sizes without the paper switching hands in the middle of the gesture.',
          pregunta: 'How would you test the effect of the distance between the actors?',
          opciones: [
            'Move only Rosa’s mark and repeat the action.',
            'Move the camera closer and change the gesture.',
            'Use different lighting and dialogue for the second take.',
          ],
          explicacion: 'Changing just one mark lets you trace the difference to Rosa’s position.',
        },
        {
          titulo: 'Composing with eyelines',
          texto:
            'A gaze gives the frame a direction. When Rosa looks at Ana, the gap between them can feel like a space for exchange. When she looks towards the gate, we look there for what draws her attention. The space in front of her eyes is called looking room. Leaving very little near the edge can suggest urgency. Context and action shape the reading.',
          pregunta: 'Rosa is by the gate. How might you guide attention back to the notice without cutting?',
          opciones: [
            'Keep Rosa looking towards the gate.',
            'Have Ana hide the paper.',
            'Let Rosa look back at Ana’s paper.',
          ],
          explicacion:
            'Following Rosa’s gaze brings us back to the notice. Attention can shift within one shot.',
        },
      ],
      practica:
        'Compare A and B. In B, bring Rosa closer without changing her gaze. Then turn only her gaze towards Ana. When does handing over the notice seem possible?',
      ejemplo:
        'In A, Rosa is far from Ana and looks towards the gate. In B she can stand beside Ana and still be intent on going in. Looking back at the paper turns proximity into a chance to talk. Ask Ana to get Rosa to read the first line.',
      guia: 'Write one objective for each character and sketch their marks. Change just one distance or eyeline. Ask a viewer what each person wanted and which gesture gave it away.',
    },
    sound: {
      objetivo: 'Identify who hears a sound, where it comes from and when it enters relative to a cut.',
      temas: [
        {
          titulo: 'Who hears it?',
          texto:
            'Ana turns at the shift siren. The siren belongs to the story world, so it is diegetic. Music heard only by the audience is non-diegetic. Play that same music on a radio Ana switches off and its status changes. Ask what the characters can hear.',
          pregunta: 'A song stops when Ana unplugs the radio. What does her gesture tell us?',
          opciones: [
            'The song is non-diegetic.',
            'The song starts after the cut.',
            'The song belongs to Ana’s world.',
          ],
          explicacion: 'Ana controls the source by turning off the radio. The song is diegetic.',
        },
        {
          titulo: 'Beyond the frame',
          texto:
            'We see Ana’s face and hear a gate shut behind her. Its source is in the scene but outside the frame. Offscreen sound helps us imagine the space around her. Show the gate in the next shot and the same sound becomes onscreen.',
          ampliacion:
            'Listen to the soundtrack in layers. First the steady yard ambience. Then the sudden clang of the gate. Finally the voice calling Ana. If all three compete, lower one and listen again. The sound that stands out can direct attention to something that has yet to enter the frame.',
          pregunta: 'How could you suggest more workers are arriving while holding on Ana’s face?',
          opciones: [
            'Bring footsteps closer from offscreen.',
            'Cut to a wide shot of the entrance.',
            'Add music heard only by the audience.',
          ],
          explicacion: 'Approaching footsteps suggest the group without showing it.',
        },
        {
          titulo: 'The J-cut',
          texto:
            'At two seconds we cut from Ana to the queue. If sound from the queue starts at one second, we hear the next shot before we see it. This is a J-cut. In an L-cut the previous sound continues over the new image. Listen for which track crosses the cut.',
          pregunta: 'We hear voices from the next shot while still looking at Ana. Which cut is this?',
          opciones: ['An L-cut.', 'A J-cut.', 'Picture and sound change together.'],
          explicacion: 'The voices anticipate their image. The incoming sound starts early.',
        },
      ],
      practica:
        'Compare A and B. The picture changes at two seconds. When does each version first make you think of the shift change?',
      ejemplo:
        'In A the factory siren starts one second before the cut. Ana’s glance can read as a reaction. In B the siren arrives with the queue and draws attention to the group.',
      guia: 'Draw picture and sound tracks. Mark the cut with a vertical line. Label each sound source and try moving one cue earlier without changing the picture.',
    },
    camera: {
      objetivo:
        'Choose a shot for the information you need to convey. Distinguish a lens change from a change of viewpoint.',
      temas: [
        {
          titulo: 'Shot size',
          texto:
            'The factory closes in ten minutes. A wide shot shows the worker from head to toe, the gate and the distance between them. A medium shot frames her roughly from the waist up so we can follow her hands. A close-up directs attention to her face. Ask what information disappears as the frame tightens.',
          pregunta: 'You want us to see at a glance how far away the exit is. Which shot would you choose?',
          opciones: [
            'A close-up of the eyes',
            'A wide shot with the worker and the gate',
            'A medium shot of the worker',
          ],
          explicacion: 'We judge the distance by seeing both ends of the journey in one image.',
        },
        {
          titulo: 'Focal length',
          texto:
            'Focal length is measured in millimetres. With the same sensor and a fixed camera, changing from 35 to 70 mm narrows the field of view. The face and the poster behind it grow together. Make a frame with your fingers and narrow it without moving your head.',
          pregunta: 'You switch from 35 to 70 mm without moving. What changes?',
          opciones: [
            'More of the factory fits at the sides',
            'The poster changes position relative to the face',
            'A smaller portion of the scene is visible',
          ],
          explicacion: 'A longer lens takes in a narrower angle. The viewpoint stays put.',
        },
        {
          titulo: 'Perspective',
          texto:
            'Move closer. Nearby objects grow faster than distant ones. Compare 35 mm at 2 m with 70 mm at 4 m. The worker stays much the same size, but the gate looks larger relative to her in the second shot. Camera position determines perspective.',
          ampliacion:
            'Try a check that needs no measurements. Notice which part of the gate Ana’s head hides. Zooming from a fixed point preserves that overlap. A dolly move changes your viewpoint and can reveal previously hidden details. Zoom out as you move in and you can hold Ana’s size while the background changes. This combination is a dolly zoom.',
          pregunta: 'How can you keep the face the same size and make the gate look larger relative to it?',
          opciones: [
            'Step back and increase focal length',
            'Move closer and shorten focal length',
            'Stay put and crop the image',
          ],
          explicacion:
            'Stepping back reduces the proportional difference in distances. A longer lens restores the size of the face.',
        },
      ],
      practica:
        'Draw or set up two shots. The first must show that the factory is closed. The second must show the worker recognising someone behind the gate. Decide what to leave out of each.',
      ejemplo:
        'A wide shot includes the padlock and the queue. A close-up shows her look up and smile. If we only see the smile, we have yet to learn about the obstacle.',
      guia: 'Before shooting, note the essential detail, shot size and position. Choose where to put the camera first. Adjust the lens last.',
    },
    script: {
      objetivo:
        'Turn an idea into actions we can see or hear. Build a scene around a goal, an obstacle and a decision.',
      temas: [
        {
          titulo: 'Writing for the camera',
          texto:
            '«Ana fears losing her job» helps direct the actor. A screenplay needs a visible or audible clue. Hearing the supervisor’s boots, Ana slips the leaflet up her sleeve. The sound announces someone off screen. The gesture lets us infer fear.',
          ampliacion:
            'In a screenplay the heading “EXT. FACTORY — DAY” places the crew outdoors at the factory in daylight. Write the action below in the present tense. Start a new paragraph when the action shifts. Read each paragraph aloud and identify what the actor would do and what the microphone would pick up.',
          pregunta: 'Which line gives the crew a specific action to film?',
          opciones: [
            'Ana hides the leaflet when she hears footsteps',
            'Ana feels something is wrong',
            'Ana remembers she needs the pay',
          ],
          explicacion: 'We can record the sound and gesture. The audience infers how Ana feels.',
        },
        {
          titulo: 'Goal and obstacle',
          texto:
            'A goal is what someone tries to achieve in a scene. An obstacle gets in the way. Ana wants to pass on a message before shift change. The supervisor searches bags. The deadline adds pressure because waiting has a cost.',
          pregunta: 'A worker tries to alert the night shift. What creates a direct obstacle?',
          opciones: ['The shift starts at ten', 'The supervisor takes her phone away', 'She wears a uniform'],
          explicacion:
            'Taking away the phone blocks one way to warn the others and forces her to find another.',
        },
        {
          titulo: 'Decision and consequence',
          texto:
            'A turning point changes someone’s options. If Ana walks out with the leaflet she has chosen to protect herself. If she reads it aloud, the whole shift hears her and so does the supervisor. Show the consequence so viewers can judge the cost.',
          pregunta: 'Which ending shows Ana taking a risk to inform the group?',
          opciones: [
            'She wonders if it is worth it',
            'She watches the clock by the gate',
            'She reads the notice in front of the supervisor and the queue stops',
          ],
          explicacion: 'Her public act and the reaction of the queue make the effect visible.',
        },
      ],
      practica:
        'Write three actions without dialogue. Someone tries to share a notice, meets an obstacle and changes strategy. Check that you can film every line.',
      ejemplo:
        'Ana takes the paper to the gate. The supervisor shuts the window. Ana sticks the notice to the glass facing the yard. The last action changes who can read it.',
      guia: 'Underline action verbs. Circle the goal and cross out words that only describe emotions. What gesture, sound or consequence takes their place?',
    },
    edit: {
      objetivo: 'Build two readings from the same shots and explain what the order of the cuts contributes.',
      temas: [
        {
          titulo: 'Association',
          texto:
            'A cut joins two shots. Follow Ana’s neutral face with a clock and we may read impatience. Follow it with a queue at the gate and we may read concern for the group. In this association, known as the Kuleshov effect, the viewer makes an inference. The recorded expression stays the same.',
          ampliacion:
            'You also choose when to cut. Freeze just before Ana glances at the clock. Cut here and we may see it before she does. Wait for her eyes to move and the clock seems to answer her gaze. Now hold the clock for one more second. Are you still reading the time or already waiting for something to happen?',
          pregunta: 'You replace the clock with a queue and keep the face. Why does our reading change?',
          opciones: [
            'The actor changes expression',
            'The lens used on the face changes',
            'The following shot supplies a different context',
          ],
          explicacion: 'Meaning arises from the link we make between images.',
        },
        {
          titulo: 'Eyeline match',
          texto:
            'Ana looks to screen right. We cut to a padlock. We may assume she is looking at it even if the shots were made days apart. This is an eyeline match. An earlier wide shot helps establish the position of the gate.',
          pregunta: 'After a wide shot, which pair suggests what Ana is looking at?',
          opciones: [
            'Ana looks off screen, then we see the padlock',
            'The padlock and an aerial view of another city',
            'Two shots of the same clock',
          ],
          explicacion: 'The look asks a question. The object offers a spatial answer.',
        },
        {
          titulo: 'Conflict between images',
          texto:
            'Editing can challenge an idea. A poster reads «We are family». Cut to workers waiting in the rain while a car enters through a private gate. The contrast asks who enjoys the privileges of that family.',
          pregunta: 'Which cut challenges a factory claim of equality?',
          opciones: [
            'From the poster to its logo',
            'From the poster to separate entrances for different job ranks',
            'From the poster to a second copy',
          ],
          explicacion: 'The second shot gives evidence that clashes with the first message.',
        },
      ],
      practica:
        'Write «face», «clock» and «queue» on slips of paper. Arrange them twice. Which version stresses one person’s wait and which the time of the whole group?',
      ejemplo:
        'Queue, clock, face ends on an individual reaction. Face, clock, queue widens the wait to the group. These are possible readings. Which image supports yours?',
      guia: 'Note what question each shot leaves open and how the next answers it. Change only the last shot and describe the difference.',
    },
    lighting: {
      objetivo: 'Place the key light to reveal a chosen detail and control contrast with fill.',
      temas: [
        {
          titulo: 'Front light',
          texto:
            'Measure direction from the camera. At 0° the key light comes from the front, near the lens axis. Both cheeks receive similar light. Side shadows shorten and the shape of the face becomes less pronounced.',
          pregunta: 'Which position lights both cheeks evenly in a head-on portrait?',
          opciones: ['90° to the right', '0° beside the camera', '180° behind the subject'],
          explicacion: 'A light near the camera axis spreads light across both sides of the face.',
        },
        {
          titulo: 'Side and backlight',
          texto:
            'At about 90° one side receives more light and the other falls into shadow. This difference reveals volume. At 180° the light is behind the subject. Backlight outlines the figure and can hide expression when front light is scarce.',
          ampliacion:
            'Separate light position from hardness. Position determines where the shadow falls. Hardness shows in its edge. A large nearby window can light a cheek from the side with a soft transition. A small source on the same side can produce a sharp boundary. Look at the shadow of the nose.',
          pregunta: 'How would you reveal Ana’s outline while keeping her eyes hard to see?',
          opciones: [
            'Front light with strong fill',
            'Side light with both sides balanced',
            'Backlight with little fill',
          ],
          explicacion: 'The rear source draws the edge. With little fill the face stays dark.',
        },
        {
          titulo: 'Fill light',
          texto:
            'Fill lifts shadows. Increasing it reduces the difference between bright and dark sides. The set expresses it as a percentage of simulated ambient light. Imagine a white card bouncing light onto the darker cheek.',
          pregunta:
            'You like the side light but have lost the eye in shadow. Which change preserves the key direction?',
          opciones: ['Gradually raise fill', 'Turn the key towards the camera', 'Lower fill to zero'],
          explicacion: 'Fill restores detail without moving the source that shapes the face.',
        },
      ],
      practica:
        'Compare two portraits with the light at 90°. Imagine or try 0% and 70% fill. Choose one to hide a reaction and one to reveal it.',
      ejemplo:
        'Low fill leaves part of the face in shadow and makes the gaze harder to read. More fill restores detail in the eye. The key angle stays the same.',
      guia: 'Set the key first. Study the outline and cheeks. Add just enough fill to reveal the gesture that matters.',
    },
  },
  gl: {
    meaning: {
      objetivo:
        'Descubre como un corte cambia a lectura dun rostro e como dúas imaxes xuntas poden formular unha crítica do traballo na fábrica.',
      temas: [
        {
          titulo: 'O efecto Kuleshov',
          texto:
            'Vemos a Ana, un reloxo e outra vez a Ana. Pode parecernos impaciente. Se substituímos o reloxo pola fila, podemos ler preocupación polas compañeiras. O efecto Kuleshov describe como o contexto da montaxe pode orientar a emoción que atribuímos a un rostro. Cada persoa pode interpretalo de xeito distinto. Para probalo, conserva a mesma toma do rostro e a mesma duración nas dúas versións.',
          pregunta: 'Como illarías o efecto do contexto sobre a expresión de Ana?',
          opciones: [
            'Cambiaría só o plano intermedio.',
            'Pediríalle a Ana que sorrise na segunda toma.',
            'Cambiaría o plano intermedio e aceleraría o final.',
          ],
          explicacion: 'Ao manter o rostro e o ritmo só cambia a imaxe que asociamos coa mirada.',
        },
        {
          titulo: 'Eisenstein e a montaxe intelectual',
          texto:
            'No final de A folga, Serguéi Eisenstein alterna a represión dos folguistas con imaxes dun matadoiro. O corte convida a relacionar a violencia contra os traballadores coa matanza de animais. Na montaxe intelectual, o choque de dúas imaxes propón unha idea que ningunha presenta por separado. Pregunta que comparación as une e a quen sinala.',
          pregunta: 'Que operación constrúe unha comparación mediante a montaxe intelectual?',
          opciones: [
            'Continuar o movemento dunha man nun plano máis próximo.',
            'Amosar a porta desde dous ángulos para situarnos.',
            'Alternar a fila de traballadores cos dentes dunha engrenaxe.',
          ],
          explicacion:
            'Relacionar a fila e os dentes repetidos permite pensar en persoas tratadas como pezas dunha máquina.',
        },
        {
          titulo: 'Da imaxe ao argumento',
          texto:
            'Describe primeiro o visible. Na fila repítense corpos e na roda repítense dentes. Despois propón unha lectura. A montaxe pode suxerir que o ritmo de produción se impón ao das persoas. Tamén se pode ver forza colectiva nesa coordinación. Para defender unha interpretación, sinala o trazo común e explica como o destaca o corte. A fila por si soa non demostra que pensan os que agardan.',
          ampliacion:
            'Proba unha contramontaxe. Mantén a fila e substitúe a máquina por unhas mans que pasan unha folla de sinaturas. A primeira parella de imaxes convida a pensar na disciplina do traballo. A segunda pode converter a mesma fila nun grupo que se organiza. Cambiar unha imaxe cambia a pregunta política da escena.',
          pregunta: 'Que lectura se apoia nunha relación visible entre os planos?',
          opciones: [
            '«Todo o persoal decidiu parar».',
            '«A repetición de corpos e dentes suxire un ritmo imposto pola fábrica».',
            '«Ana sabe que a máquina está avariada».',
          ],
          explicacion:
            'A segunda lectura identifica unha repetición visible e explica a idea que suxire. As outras atribúen decisións ou coñecementos que non vemos.',
        },
      ],
      practica:
        'Mira A e B e escolle un verbo para Ana en cada versión. En C, xira a engrenaxe antes de reproducir. Que trazo da máquina relacionas coa fila?',
      ejemplo:
        'En A diría «calcula» ao ver o reloxo. En B diría «busca» ao ver a fila. O rostro é idéntico. En C a regularidade dos dentes faime pensar en quen controla o tempo das obreiras. Outra lectura vale se podes sinalar o corte que a sostén.',
      guia: 'Monta dúas veces o mesmo rostro cambiando un único plano. Recolle impresións antes de explicar a túa intención. Para construír un argumento, anota as dúas imaxes, a relación visual e a idea que propós.',
    },
    staging: {
      objetivo:
        'Converte unha intención nunha acción que se poida ensaiar. Usa a distancia e as miradas para contar se Ana consegue deter a Rosa.',
      temas: [
        {
          titulo: 'Dirixir con verbos',
          texto:
            'Ana precisa que Rosa lea o aviso antes de fichar. «Estás nerviosa» nomea un estado e deixa a tarefa aberta. Proba con «Consegue que Rosa pare sen erguer a voz». A actriz pode cortarlle o paso, ofrecerlle a folla ou agardar a que a mire. Ensaia dúas tácticas co mesmo obxectivo. Pídelle á outra actriz que siga cara á porta ata que algo lle faga cambiar de idea.',
          pregunta: 'Que indicación dá un obxectivo e deixa escoller o xesto?',
          opciones: [
            '«Faino con máis intensidade».',
            '«Consegue que Rosa pare antes de entrar».',
            '«Engurra o cello dúas veces».',
          ],
          explicacion:
            'Deter a Rosa é unha tarefa cun resultado visible. A actriz decide como intentalo. Engurrar o cello xa fixa o xesto.',
        },
        {
          titulo: 'A posta en escena',
          texto:
            'Marca dous lugares no chan. No primeiro Rosa está ao alcance de Ana. No segundo case chegou á porta. Repite o xesto de ofrecer a folla nos dous casos. Coa cámara fixa, o espazo que cómpre percorrer amosa o esforzo que esixe o encontro. Mantén o xesto e a mirada para illar o efecto da distancia.',
          ampliacion:
            'Antes de rodar, anota en que man leva Ana a folla, cando a ergue e onde se detén Rosa. Se rodas un plano próximo, repite esas referencias. A continuidade entre tomas permite cambiar de tamaño de plano sen que o papel cambie de man no medio do xesto.',
          pregunta: 'Como comprobarías que achega a separación entre as actrices?',
          opciones: [
            'Movería só a marca de Rosa e repetiría a acción.',
            'Achegaría a cámara e cambiaría o xesto.',
            'Usaría outra luz e outro diálogo na segunda toma.',
          ],
          explicacion: 'Ao cambiar unha soa marca podes atribuír a diferenza á posición de Rosa.',
        },
        {
          titulo: 'Compoñer coa mirada',
          texto:
            'A mirada debuxa unha dirección no plano. Se Rosa mira a Ana, o oco entre ambas pode suxerir un intercambio. Se mira á porta, buscamos alí o que lle chama a atención. O espazo diante dos ollos chámase aire de mirada. Reducilo preto do bordo pode suxerir présa. A lectura depende da acción e do contexto.',
          pregunta: 'Rosa está ao pé da porta. Como devolverías a atención ao aviso sen cortar?',
          opciones: [
            'Que Rosa siga mirando á porta.',
            'Que Ana agoche a folla.',
            'Que Rosa volva a mirada cara á folla de Ana.',
          ],
          explicacion:
            'Ao seguir a mirada de Rosa volvemos ao aviso. A atención pode cambiar dentro dun mesmo plano.',
        },
      ],
      practica:
        'Compara A e B. Achega a Rosa en B sen cambiar a mirada. Despois xira só a mirada cara a Ana. Cando parece posible entregar o aviso?',
      ejemplo:
        'En A Rosa está lonxe de Ana e mira á porta. En B pode estar ao seu carón e seguir pendente de entrar. Ao mirar a folla, a proximidade convértese nunha oportunidade para falar. Pídelle a Ana que consiga que Rosa lea a primeira liña.',
      guia: 'Anota un obxectivo por personaxe e debuxa as marcas. Cambia só unha distancia ou unha mirada. Pregúntalle a quen vexa a toma que quería cada persoa e que xesto lle deu a pista.',
    },
    sound: {
      objetivo: 'Distingue quen oe cada son, de onde vén e cando entra respecto do corte.',
      temas: [
        {
          titulo: 'Quen o oe?',
          texto:
            'Ana vírase ao oír a serea da quenda. A serea pertence ao mundo da historia e por iso é diexética. Unha música que só oe o público é extradiexética. Se esa mesma música sae da radio que Ana apaga, cambia de categoría. Pregúntate que poden oír as personaxes.',
          pregunta: 'Unha canción interrómpese cando Ana desenchufa a radio. Que indica o xesto?',
          opciones: [
            'A canción é extradiexética.',
            'A canción comeza despois do corte.',
            'A canción pertence ao mundo de Ana.',
          ],
          explicacion: 'Ao apagar a radio, Ana intervén na fonte da música. É diexética.',
        },
        {
          titulo: 'Alén do encadre',
          texto:
            'Vemos a cara de Ana e oímos unha cancela que se pecha ás súas costas. A fonte existe na escena pero queda fóra do encadre. O son fóra de campo axúdanos a imaxinar o espazo. Se amosamos a cancela no seguinte plano, o mesmo ruído pasa a estar en campo.',
          ampliacion:
            'Escoita a banda sonora por capas. Primeiro o ambiente continuo do patio. Despois o golpe puntual da cancela. Por último a voz que chama a Ana. Se as tres capas compiten, baixa unha e escoita de novo. O son que destaca pode dirixir a atención a algo que aínda non entra no plano.',
          pregunta: 'Como suxerirías que chegan máis obreiras mantendo o primeiro plano de Ana?',
          opciones: [
            'Con pasos que se achegan desde fóra do encadre.',
            'Cun plano xeral da entrada.',
            'Con música que só oe o público.',
          ],
          explicacion: 'Os pasos fan presente o grupo sen amosalo.',
        },
        {
          titulo: 'O corte en J',
          texto:
            'No segundo dous pasamos da cara á fila. Se o son da fila comeza no segundo un, oímos o novo plano antes de velo. É un corte en J. Se o son anterior continúa sobre a nova imaxe, falamos de corte en L. Fíxate en que pista atravesa o corte.',
          pregunta: 'Oímos as voces do seguinte plano mentres aínda vemos a Ana. Que corte é?',
          opciones: ['En L.', 'En J.', 'Imaxe e son cambian á vez.'],
          explicacion: 'As voces anticipan a súa imaxe. O son entrante adiántase.',
        },
      ],
      practica:
        'Compara A e B. A imaxe cambia aos dous segundos. Cando comezas a pensar no cambio de quenda en cada versión?',
      ejemplo:
        'En A a serea entra un segundo antes do corte. A mirada de Ana pode ser unha reacción ao aviso. En B a serea coincide coa aparición da fila e destaca o grupo.',
      guia: 'Traza dúas liñas, imaxe e son. Marca o corte en vertical. Anota a fonte de cada son e proba a adiantar unha entrada sen mover a imaxe.',
    },
    camera: {
      objetivo:
        'Escolle un plano segundo o que precises contar e distingue entre cambiar a óptica e mover a cámara.',
      temas: [
        {
          titulo: 'O tamaño do plano',
          texto:
            'A fábrica pecha en dez minutos. Nun plano xeral vemos a traballadora de corpo enteiro, a porta e a distancia que a separa da saída. O plano medio corta á altura da cintura e permite seguir as mans. O primeiro plano leva a atención á cara. Que dato se perde ao pechar o encadre?',
          pregunta: 'Queres que se vexa dunha ollada o lonxe que queda a saída. Que plano escolles?',
          opciones: [
            'Un primeiro plano dos ollos',
            'Un xeral coa figura e a porta',
            'Un plano medio da traballadora',
          ],
          explicacion: 'A distancia percíbese ao ver os dous extremos do percorrido na mesma imaxe.',
        },
        {
          titulo: 'A distancia focal',
          texto:
            'A focal mídese en milímetros. Co mesmo sensor e a cámara quieta, pasar de 35 a 70 mm estreita o campo de visión. A cara e o cartel do fondo medran xuntos. Forma un marco cos dedos e estréitao sen mover a cabeza.',
          pregunta: 'Desde o mesmo sitio pasas de 35 a 70 mm. Que cambia?',
          opciones: [
            'Entra máis fábrica polos lados',
            'Cambia a posición do cartel respecto á cara',
            'Vese unha porción menor da escena',
          ],
          explicacion:
            'Unha focal máis longa abrangue un ángulo menor. O punto de vista segue no mesmo sitio.',
        },
        {
          titulo: 'A perspectiva',
          texto:
            'Achégate. O que está preto medra máis axiña que o que está lonxe. Compara 35 mm a 2 m con 70 mm a 4 m. A traballadora conserva case o mesmo tamaño, pero na segunda toma o portal parece maior en relación con ela. A posición da cámara determina a perspectiva.',
          ampliacion:
            'Podes comprobalo sen medir. Fíxate en que parte da porta oculta a cabeza de Ana. Ao facer zoom desde un punto fixo consérvase esa superposición. Nun travelling cambias de posición e podes descubrir detalles antes tapados. Se compensas o avance abrindo o zoom, mantés o tamaño de Ana mentres cambia o fondo. É o dolly zoom.',
          pregunta: 'Queres manter o tamaño da cara e agrandar o portal en relación con ela. Que fas?',
          opciones: [
            'Recúo e alongo a focal',
            'Achégome e acurto a focal',
            'Deixo a cámara fixa e recorto a foto',
          ],
          explicacion:
            'Ao recuar redúcese a diferenza proporcional entre as distancias. Alongar a focal recupera o tamaño da cara.',
        },
      ],
      practica:
        'Debuxa ou prepara dúas tomas. Na primeira ten que verse que a fábrica está pechada. Na segunda, que a traballadora recoñece alguén tras a reixa. Decide que deixas fóra.',
      ejemplo:
        'Un xeral reúne o cadeado e a fila. Un primeiro plano amosa como ela ergue a mirada e sorrí. Se só vemos o sorriso, aínda descoñecemos o obstáculo.',
      guia: 'Antes de rodar, anota o dato imprescindible, o tamaño do plano e a posición. Decide onde poñer a cámara e axusta a focal ao final.',
    },
    script: {
      objetivo:
        'Converte unha idea en accións que se poidan ver ou oír. Constrúe unha escena cun obxectivo, un obstáculo e unha decisión.',
      temas: [
        {
          titulo: 'Escribir para a cámara',
          texto:
            '«Ana ten medo de perder o emprego» axuda a dirixir a actriz. O guión precisa unha pista visible ou audible. Ao oír as botas do encargado, Ana mete a folla voandeira na manga. O ruído anuncia alguén fóra de campo e o xesto permite deducir o medo.',
          ampliacion:
            'Nun guión, o encabezado «EXT. FÁBRICA — DÍA» sitúa o equipo no exterior da fábrica e con luz diúrna. Debaixo escribe en presente. Separa en parágrafos os cambios de acción. Le cada parágrafo en voz alta e comproba que tería que facer a actriz e que rexistraría o micrófono.',
          pregunta: 'Que frase lle dá ao equipo unha acción concreta para rodar?',
          opciones: [
            'Ana agocha a folla ao oír pasos',
            'Ana sente que algo vai mal',
            'Ana lembra que precisa o soldo',
          ],
          explicacion: 'O son e o xesto pódense rexistrar. O público deduce o que sente Ana.',
        },
        {
          titulo: 'Obxectivo e obstáculo',
          texto:
            'O obxectivo é o que alguén intenta conseguir na escena. O obstáculo impídello. Ana quere entregar un aviso antes do cambio de quenda. O encargado rexistra as bolsas. A hora límite engade presión porque agardar ten un custo.',
          pregunta: 'Unha compañeira intenta avisar a quenda de noite. Que introduce un obstáculo directo?',
          opciones: [
            'A quenda comeza ás dez',
            'O encargado reténlle o teléfono',
            'A compañeira leva uniforme',
          ],
          explicacion: 'Reter o teléfono bloquea unha vía para avisar e obriga a buscar outra.',
        },
        {
          titulo: 'Decisión e consecuencia',
          texto:
            'Un xiro cambia as opcións da personaxe. Se Ana sae sen entregar o papel, escolle protexerse. Se le a mensaxe en voz alta, óea toda a quenda e o encargado tamén. Escribe a consecuencia para que o público valore o custo.',
          pregunta: 'Que final amosa que Ana se arrisca para informar o grupo?',
          opciones: [
            'Pregúntase se paga a pena',
            'Mira o reloxo da entrada',
            'Le o aviso diante do encargado e a fila detense',
          ],
          explicacion: 'O acto é público e a reacción da fila fai visible o efecto.',
        },
      ],
      practica:
        'Escribe tres accións sen diálogo. Alguén trata de compartir un aviso, aparece un obstáculo e cambia de estratexia. Comproba que se poida filmar cada frase.',
      ejemplo:
        'Ana achega o papel á reixa. O encargado pecha a xanela. Ana pega a mensaxe ao cristal cara ao patio. A última acción cambia quen pode lela.',
      guia: 'Subliña os verbos de acción. Rodea o obxectivo e risca as palabras que só describen emocións. Que xesto, son ou consecuencia queda no seu lugar?',
    },
    edit: {
      objetivo: 'Constrúe dúas lecturas cos mesmos planos e explica que achega a orde dos cortes.',
      temas: [
        {
          titulo: 'A asociación',
          texto:
            'Un corte une dous planos. Se á cara neutra de Ana lle segue un reloxo, podemos ler impaciencia. Se lle segue unha fila ante a porta, podemos ler preocupación polo grupo. Esta asociación, coñecida como efecto Kuleshov, é unha hipótese do espectador. A expresión gravada segue igual.',
          ampliacion:
            'Tamén decides en que instante cortar. Detén a imaxe xusto antes de que Ana mire o reloxo. Se cortas aquí, o público pode velo antes ca ela. Se agardas a que xire os ollos, o reloxo parece responder á mirada. Mantén o plano do reloxo un segundo máis. Aínda les a hora ou xa agardas que pase algo?',
          pregunta: 'Cambias o reloxo por unha fila e mantés a cara. Por que cambia a lectura?',
          opciones: [
            'A actriz cambiou o xesto',
            'Cambiou a focal da cara',
            'O plano seguinte achega outro contexto',
          ],
          explicacion: 'O sentido nace da relación que construímos entre as imaxes.',
        },
        {
          titulo: 'A dirección da mirada',
          texto:
            'Ana mira á dereita do encadre. Cortamos ao cadeado. O público pode supoñer que o mira aínda que os planos se rodasen en días distintos. É un raccord de mirada. Un xeral previo axuda a situar a porta.',
          pregunta: 'Tras un xeral, que parella de planos suxire que mira Ana?',
          opciones: [
            'Ana mira fóra de campo e vemos o cadeado',
            'O cadeado e unha vista aérea doutra cidade',
            'Dous planos do mesmo reloxo',
          ],
          explicacion: 'A mirada formula unha pregunta e o plano do obxecto ofrece unha resposta espacial.',
        },
        {
          titulo: 'O conflito entre imaxes',
          texto:
            'A montaxe permite discutir unha idea. Un cartel anuncia «Somos unha familia». O corte amosa o persoal agardando baixo a chuvia mentres un coche entra por unha porta privada. Quen goza dos privilexios desa familia?',
          pregunta: 'Que corte pon en dúbida un anuncio de igualdade na fábrica?',
          opciones: [
            'Do anuncio ao seu logotipo',
            'Do anuncio ás entradas separadas por categoría laboral',
            'Do anuncio a outra copia do anuncio',
          ],
          explicacion: 'O segundo plano achega unha proba que entra en tensión coa primeira mensaxe.',
        },
      ],
      practica:
        'Escribe «cara», «reloxo» e «fila» en tres papeis. Ordénaos de dúas maneiras. En cal pesa máis a espera individual e en cal o tempo de todos?',
      ejemplo:
        'Fila, reloxo, cara remata nunha reacción individual. Cara, reloxo, fila amplía a espera ao colectivo. Son lecturas posibles. Explica que imaxe sostén a túa.',
      guia: 'Escribe que pregunta deixa aberta cada plano e que responde o seguinte. Cambia só o último e describe a diferenza.',
    },
    lighting: {
      objetivo:
        'Coloca a luz principal segundo o detalle que queiras revelar e controla o contraste co recheo.',
      temas: [
        {
          titulo: 'A luz frontal',
          texto:
            'A dirección mídese desde a cámara. A 0° a luz principal chega de fronte, preto do eixe do obxectivo. Ilumina ambas as meixelas de xeito parecido. As sombras laterais acúrtanse e o relevo da cara percíbese menos.',
          pregunta: 'Que posición axuda a iluminar ambas as meixelas por igual nun retrato de fronte?',
          opciones: ['90° á dereita', '0° a carón da cámara', '180° detrás da persoa'],
          explicacion: 'Unha luz preto do eixe da cámara reparte a iluminación entre os dous lados da cara.',
        },
        {
          titulo: 'Lateral e contraluz',
          texto:
            'Contra os 90° un lado recibe máis luz e o outro queda na sombra. Esa diferenza revela o volume. A 180° a fonte queda detrás da persoa. O contraluz destaca o contorno e pode agochar a expresión se falta luz frontal.',
          ampliacion:
            'Distingue a posición do foco da dureza da luz. A posición decide onde cae a sombra. A dureza apréciase no bordo. Unha xanela grande e próxima pode iluminar de lado e deixar unha transición suave na meixela. Unha fonte pequena desde ese lado pode marcar un límite brusco. Observa a sombra do nariz.',
          pregunta: 'Queres recoñecer a silueta de Ana sen distinguir ben os ollos. Que probarías?',
          opciones: [
            'Luz frontal con moito recheo',
            'Luz lateral cos dous lados igualados',
            'Contraluz con pouco recheo',
          ],
          explicacion: 'A fonte traseira debuxa o bordo. Con pouco recheo a cara permanece escura.',
        },
        {
          titulo: 'A luz de recheo',
          texto:
            'O recheo aclara as sombras. Ao aumentalo diminúe a diferenza de luminosidade entre os dous lados. No plató exprésase como porcentaxe dunha luz ambiental simulada. Imaxina unha cartolina branca que devolve luz á meixela escura.',
          pregunta:
            'Gústache a luz lateral, pero perdeuse o ollo na sombra. Que axuste conserva a dirección principal?',
          opciones: [
            'Subir aos poucos o recheo',
            'Xirar o foco principal cara á cámara',
            'Reducir o recheo a cero',
          ],
          explicacion: 'O recheo recupera detalle sen mover a fonte que modela a cara.',
        },
      ],
      practica:
        'Compara dous retratos coa luz a 90°. Imaxina ou proba un recheo do 0 % e outro do 70 %. Escolle un para agochar unha reacción e outro para amosala.',
      ejemplo:
        'Con pouco recheo, parte da cara queda na sombra e a mirada lese peor. Ao subilo volve o detalle do ollo. O ángulo da luz principal segue igual.',
      guia: 'Coloca primeiro a luz principal. Observa o bordo e as meixelas. Engade só o recheo necesario para que se lea o xesto que importa.',
    },
  },
  eu: {
    meaning: {
      objetivo:
        'Ikusi nola aldatzen duen mozketak aurpegi baten irakurketa eta nola eraiki dezaketen bi irudik lantegiko lanari buruzko kritika.',
      temas: [
        {
          titulo: 'Kuleshov efektua',
          texto:
            'Ana, erloju bat eta berriro Ana ikusten ditugu. Agian ezinegona sumatuko dugu haren begiradan. Erlojuaren ordez ilara jarriz gero, lankideekiko kezka ikus dezakegu. Kuleshov efektuak azaltzen du muntaketaren testuinguruak nola eragin dezakeen aurpegi bati egozten diogun emozioan. Ikusle bakoitzak bere irakurketa egin dezake. Erabili aurpegiaren hartualdi bera eta iraupen bera bi bertsioetan.',
          pregunta: 'Nola bereiziko zenuke testuinguruaren eragina Anaren aurpegieraren irakurketan?',
          opciones: [
            'Erdiko planoa bakarrik aldatuko nuke.',
            'Anari bigarren hartualdian irribarre egiteko eskatuko nioke.',
            'Erdiko planoa aldatu eta amaiera bizkortuko nuke.',
          ],
          explicacion:
            'Aurpegia eta erritmoa mantenduta, begiradarekin lotzen dugun irudia bakarrik aldatzen da.',
        },
        {
          titulo: 'Eisenstein eta muntaketa intelektuala',
          texto:
            'Greba filmaren amaieran, Sergei Eisensteinek grebalarien aurkako errepresioa eta hiltegi bateko irudiak tartekatzen ditu. Mozketak langileen aurkako indarkeria eta animalien hilketa lotzera gonbidatzen gaitu. Muntaketa intelektualean bi irudiren arteko talkak bakoitzak bere kabuz aurkezten ez duen ideia bat proposatzen du. Zer konparaziok lotzen ditu? Nor kritikatzen du?',
          pregunta: 'Zein eragiketak eraikitzen du konparazio bat muntaketa intelektualaren bidez?',
          opciones: [
            'Eskuaren mugimenduari plano hurbilagoan jarraitzea.',
            'Atea bi angelutatik erakustea espazioa kokatzeko.',
            'Langileen ilara eta gurpil horzdun baten hortzak tartekatzea.',
          ],
          explicacion:
            'Ilara eta errepikatzen diren hortzak lotzeak pertsonak makina baten piezak bezala tratatzen dituztela iradoki dezake.',
        },
        {
          titulo: 'Iruditik argudiora',
          texto:
            'Deskribatu ikusten dena. Ilaran gorputzak errepikatzen dira eta gurpilean hortzak. Ondoren proposatu irakurketa bat. Muntaketak iradoki dezake ekoizpenaren erritmoa pertsonenari nagusitzen zaiola. Koordinazio horretan indar kolektiboa ere ikus daiteke. Aipatu ezaugarri komuna eta azaldu mozketak nola nabarmentzen duen. Ilarak bakarrik ez du frogatzen zain daudenek zer pentsatzen duten.',
          ampliacion:
            'Probatu beste muntaketa bat. Mantendu ilara eta ordezkatu makina sinadura orria eskuz esku pasatzen duen jendearekin. Lehen irudi bikoteak laneko diziplina iradokitzen du. Bigarrenak ilara bera antolatzen ari den talde bihur dezake. Irudi bakarra aldatuta eszenaren galdera politikoa aldatu duzu.',
          pregunta: 'Zein irakurketa oinarritzen da planoen arteko lotura ikusgarri batean?',
          opciones: [
            '«Langile guztiek greba egitea erabaki dute».',
            '«Gorputzen eta hortzen errepikapenak lantegiak ezarritako erritmoa iradokitzen du».',
            '«Anak badaki makina hondatuta dagoela».',
          ],
          explicacion:
            'Bigarrenak errepikapen ikusgarria eta iradokitzen duen ideia azaltzen ditu. Besteek ikusten ez ditugun erabakiak edo ezagutzak egozten dituzte.',
        },
      ],
      practica:
        'Ikusi A eta B eta aukeratu aditz bat Anarentzat bertsio bakoitzean. C bertsioan biratu gurpila erreproduzitu aurretik. Makinaren zer ezaugarri lotzen duzu ilararekin?',
      ejemplo:
        'A bertsioan «kalkulatzen du» esango nuke erlojua ikusita. B bertsioan «bilatzen du» ilara ikusita. Aurpegia bera da. C bertsioan hortzen erregulartasunak langileen denbora nork kontrolatzen duen pentsarazten dit. Beste irakurketa bat ere baliozkoa da berau justifikatzen duen mozketa adieraziz gero.',
      guia: 'Muntatu aurpegi bera bi aldiz plano bakarra aldatuta. Bildu iritziak asmoa azaldu aurretik. Argudio bat eraikitzeko, idatzi bi irudiak, ikusizko lotura eta proposatzen duzun ideia.',
    },
    staging: {
      objetivo:
        'Bihurtu asmo bat entseatzeko moduko ekintza. Erabili distantzia eta begiradak Anak Rosa geldiaraztea lortzen duen erakusteko.',
      temas: [
        {
          titulo: 'Aditzen bidez zuzentzea',
          texto:
            'Anak Rosak oharra fitxatu aurretik irakurtzea nahi du. «Urduri zaude» esaldiak egoera bat izendatzen du baina egitekoa zabalik uzten du. Saiatu honela esaten: «Lortu Rosa gelditzea ahotsa goratu gabe». Aktoreak bidea itxi diezaioke, orria eskaini edo begiratu arte itxaron. Entseatu bi taktika helburu berarekin. Eskatu beste aktoreari aterantz jarraitzeko zerbaitek iritziz aldarazi arte.',
          pregunta: 'Zein argibidek ematen du helburu bat keinua aukeratzen utzita?',
          opciones: [
            '«Egin biziago».',
            '«Lortu Rosa sartu aurretik gelditzea».',
            '«Kopeta zimurtu bi aldiz».',
          ],
          explicacion:
            'Rosa geldiarazteak emaitza ikusgarria du. Aktoreak aukeratzen du nola saiatu. Kopeta zimurtzeak keinua zehazten du.',
        },
        {
          titulo: 'Eszenaratzea',
          texto:
            'Markatu bi toki lurrean. Lehenengoan Rosa Anaren eskura dago. Bigarrenean ia ateraino iritsi da. Errepikatu orria eskaintzeko keinua bi kokapenetan. Kamera finkoarekin, zeharkatu beharreko tarteak elkartzeko ahalegina erakusten du. Mantendu keinua eta begirada distantziaren eragina bereizteko.',
          ampliacion:
            'Filmatu aurretik idatzi Anak zein eskutan daraman orria, noiz altxatzen duen eta Rosa non gelditzen den. Errepikatu erreferentzia horiek plano hurbilagoan. Hartualdien arteko jarraitutasunari esker planoaren tamaina alda dezakezu keinuaren erdian orria eskuz aldatu gabe.',
          pregunta: 'Nola aztertuko zenuke aktoreen arteko distantziaren eragina?',
          opciones: [
            'Rosaren marka bakarrik mugitu eta ekintza errepikatuko nuke.',
            'Kamera hurbildu eta keinua aldatuko nuke.',
            'Beste argi eta elkarrizketa bat erabiliko nituzke.',
          ],
          explicacion: 'Marka bakarra aldatuta, Rosaren kokapenari egotz diezaiokezu aldea.',
        },
        {
          titulo: 'Begiradaren bidez konposatzea',
          texto:
            'Begiradak norabidea ematen dio planoari. Rosak Anari begiratuz gero, bien arteko tarteak elkartrukea iradoki dezake. Ateari begiratuz gero, han bilatuko dugu arreta piztu diona. Begien aurrean geratzen den tartea begiradaren airea da. Ertzetik gertu tarte txikia uzteak presa iradoki dezake. Ekintzak eta testuinguruak baldintzatzen dute interpretazioa.',
          pregunta:
            'Rosa ate ondoan dago. Nola eramango zenuke arreta berriro oharrera planorik aldatu gabe?',
          opciones: [
            'Rosak ateari begira jarraitzea.',
            'Anak orria ezkutatzea.',
            'Rosak Anaren orriari berriro begiratzea.',
          ],
          explicacion:
            'Rosaren begiradari jarraituta oharrera itzuliko gara. Arreta plano berean mugi daiteke.',
        },
      ],
      practica:
        'Alderatu A eta B. B bertsioan hurbildu Rosa begirada aldatu gabe. Ondoren zuzendu begirada bakarrik Anarengana. Noiz dirudi oharra ematea posible dela?',
      ejemplo:
        'A bertsioan Rosa Anarengandik urrun dago ateari begira. B bertsioan Anaren ondoan egon daiteke oraindik sartzea buruan duela. Orriari begiratzean, hurbiltasunak hitz egiteko aukera ematen du. Eskatu Anari Rosak lehen lerroa irakur dezan lortzeko.',
      guia: 'Idatzi helburu bana pertsonaia bakoitzarentzat eta marraztu markak. Aldatu distantzia edo begirada bakarra. Galdetu ikusleari bakoitzak zer nahi zuen eta zer keinuk erakutsi dion.',
    },
    sound: {
      objetivo:
        'Bereizi nork entzuten duen soinu bakoitza, nondik datorren eta noiz hasten den mozketarekiko.',
      temas: [
        {
          titulo: 'Nork entzuten du?',
          texto:
            'Ana biratu egin da txanda aldaketako sirena entzutean. Sirena istorioaren mundukoa da, hots, diegetikoa. Ikusleek bakarrik entzuten duten musika estradiegetikoa da. Anak itzaltzen duen irratitik badator, berriz, musika bera diegetikoa da. Pentsatu zer entzun dezaketen pertsonaiek.',
          pregunta: 'Anak irratia deskonektatu duenean abestia eten egin da. Zer erakusten du keinuak?',
          opciones: [
            'Abestia estradiegetikoa da.',
            'Abestia mozketaren ondoren hasten da.',
            'Abestia Anaren mundukoa da.',
          ],
          explicacion: 'Irratia itzalita Anak musikaren iturria kontrolatzen du. Musika diegetikoa da.',
        },
        {
          titulo: 'Enkoadraketatik harago',
          texto:
            'Anaren aurpegia ikusten dugu eta atzean hesiko atea ixten entzuten dugu. Iturria eszenan dago baina enkoadraketatik kanpo. Eremuz kanpoko soinuak ingurua irudikatzen laguntzen digu. Hurrengo planoan atea erakutsiz gero, soinu bera eremu barrukoa da.',
          ampliacion:
            'Entzun soinu banda geruzaka. Lehenik patioko giro jarraitua. Gero atearen bat-bateko kolpea. Azkenik Anari deitzen dion ahotsa. Hirurak lehian badabiltza, jaitsi bat eta entzun berriro. Nabarmentzen den soinuak oraindik planoan sartu ez den zerbaitera eraman dezake arreta.',
          pregunta: 'Nola adieraziko zenuke langile gehiago datozela Anaren lehen planoari eutsita?',
          opciones: [
            'Eremuz kanpotik hurbiltzen diren urratsekin.',
            'Sarreraren plano orokor batekin.',
            'Ikusleek soilik entzuten duten musikarekin.',
          ],
          explicacion: 'Urratsek taldearen presentzia adierazten dute taldea erakutsi gabe.',
        },
        {
          titulo: 'J mozketa',
          texto:
            'Bi segundo igaro ondoren aurpegitik ilarara pasatuko gara. Ilarako soinua lehen segundoan hasten bada, plano berria ikusi aurretik entzungo dugu. J mozketa da. Aurreko soinuak irudi berriaren gainean jarraitzen badu, L mozketa da. Erreparatu mozketa zeharkatzen duen pistari.',
          pregunta:
            'Hurrengo planoko ahotsak entzuten ditugu oraindik Ana ikusten dugun bitartean. Zer mozketa da?',
          opciones: ['L mozketa.', 'J mozketa.', 'Irudia eta soinua batera aldatzen dira.'],
          explicacion: 'Ahotsak beren irudiaren aurretik entzuten dira. Soinu berria aurreratu da.',
        },
      ],
      practica:
        'Alderatu A eta B. Irudia bi segundora aldatzen da. Noiz hasten zara txanda aldaketan pentsatzen bertsio bakoitzean?',
      ejemplo:
        'A bertsioan sirena mozketa baino segundo bat lehenago hasten da. Anaren begirada abisuari emandako erantzuna izan daiteke. B bertsioan sirena eta ilara batera agertzen dira eta taldeak hartzen du protagonismoa.',
      guia: 'Marraztu irudiaren eta soinuaren lerroak. Markatu mozketa marra bertikal batez. Idatzi soinu bakoitzaren iturria eta aurreratu soinu bat irudia mugitu gabe.',
    },
    camera: {
      objetivo:
        'Aukeratu planoa kontatu nahi duzunaren arabera. Bereizi objektiboa aldatzea eta kamera mugitzea.',
      temas: [
        {
          titulo: 'Planoaren tamaina',
          texto:
            'Lantegia hamar minutu barru itxiko dute. Plano orokorrean langilea burutik oinetara, atea eta bien arteko tartea ikusten ditugu. Plano ertainak gerritik gora erakusten du langilea eta eskuei jarraitzeko aukera ematen du. Lehen planoak aurpegira darama arreta. Zer datu galtzen dugu enkoadraketa ixtean?',
          pregunta:
            'Irteera zein urrun dagoen begiratu batean erakutsi nahi duzu. Zein plano aukeratuko duzu?',
          opciones: [
            'Begien lehen planoa',
            'Langilea eta atea biltzen dituen plano orokorra',
            'Langilearen plano ertaina',
          ],
          explicacion: 'Ibilbidearen bi muturrak irudi berean ikusita antzematen diogu distantziari.',
        },
        {
          titulo: 'Foku distantzia',
          texto:
            'Foku distantzia milimetrotan neurtzen da. Sentsore bera erabiliz eta kamera geldi utzita, 35 mm-tik 70 mm-ra igarotzean ikus eremua estutzen da. Aurpegia eta atzeko kartela batera handitzen dira. Egin marko bat hatzekin eta estutu burua mugitu gabe.',
          pregunta: 'Toki berean 35 mm-tik 70 mm-ra igaro zara. Zer aldatu da?',
          opciones: [
            'Alboetan lantegiaren zati handiagoa sartzen da',
            'Kartelaren kokapena aldatu da aurpegiarekiko',
            'Eszenaren zati txikiagoa ikusten da',
          ],
          explicacion: 'Foku distantzia luzeagoak angelu txikiagoa hartzen du. Ikuspuntua toki berean dago.',
        },
        {
          titulo: 'Perspektiba',
          texto:
            'Hurbildu. Gertukoa urrunekoa baino azkarrago handitzen da. Konparatu 35 mm bi metrora eta 70 mm lau metrora. Langileak antzeko tamaina du, baina bigarren hartualdian atea handiagoa dirudi haren aldean. Kameraren kokapenak zehazten du perspektiba.',
          ampliacion:
            'Neurtu gabe egiazta dezakezu. Begiratu atearen zer zati ezkutatzen duen Anaren buruak. Toki finko batetik zooma egitean gainjartze hori mantentzen da. Travellingean lekuz aldatzen zara eta ezkutuko xehetasunak ager daitezke. Aurrera egin ahala zooma zabalduz gero, Anaren tamaina mantendu eta hondoa aldatu egiten da. Horri dolly zooma deritzo.',
          pregunta: 'Aurpegiaren tamainari eutsi eta atea haren aldean handitu nahi duzu. Zer egingo duzu?',
          opciones: [
            'Atzera egin eta foku distantzia luzatu',
            'Hurbildu eta foku distantzia laburtu',
            'Kamera geldi utzi eta argazkia moztu',
          ],
          explicacion:
            'Atzera eginda bi distantzien arteko alde proportzionala txikitzen da. Foku distantzia luzatuta aurpegiak lehengo tamaina hartzen du.',
        },
      ],
      practica:
        'Marraztu edo prestatu bi hartualdi. Lehenengoan lantegia itxita dagoela ikusi behar da. Bigarrenean, langileak hesiaren atzean norbait ezagutu duela. Erabaki zer utzi kanpoan.',
      ejemplo:
        'Plano orokorrak giltzarrapoa eta ilara biltzen ditu. Lehen planoan langileak begirada altxatu eta irribarre egiten du. Irribarrea bakarrik ikusita ez dakigu oraindik zer oztopo dagoen.',
      guia: 'Filmatu aurretik idatzi ezinbesteko datua, planoaren tamaina eta kokapena. Aukeratu kameraren tokia lehenik. Doitu foku distantzia amaieran.',
    },
    script: {
      objetivo:
        'Bihurtu ideia bat ikusi edo entzun daitezkeen ekintza. Eraiki eszena bat helburu, oztopo eta erabaki batekin.',
      temas: [
        {
          titulo: 'Kamerarako idatzi',
          texto:
            '«Ana lana galtzeko beldur da» esaldiak aktorea zuzentzen laguntzen du. Gidoiak ikusi edo entzun daitekeen arrasto bat behar du. Arduradunaren botak entzutean Anak eskuorria mahukan ezkutatu du. Hotsak eremutik kanpo norbait dagoela iradokitzen du eta keinuak beldurra erakusten du.',
          ampliacion:
            'Gidoian «KANPOA. LANTEGIA — EGUNEZ» goiburuak taldea lantegiaren kanpoaldean kokatzen du, egun argiz. Idatzi ekintza orainaldian. Ekintza aldatzean hasi beste paragrafo bat. Irakurri bakoitza ozen eta zehaztu zer egin beharko lukeen aktoreak eta zer jasoko lukeen mikrofonoak.',
          pregunta: 'Zein esaldik ematen dio taldeari filmatzeko ekintza zehatz bat?',
          opciones: [
            'Anak pausoak entzun eta orria ezkutatu du',
            'Anak zerbait gaizki doala sentitu du',
            'Anak soldata behar duela gogoratu du',
          ],
          explicacion:
            'Soinua eta keinua graba daitezke. Ikusleak ondorioztatzen du Anak zer sentitzen duen.',
        },
        {
          titulo: 'Helburua eta oztopoa',
          texto:
            'Helburua pertsonaiak eszenan lortu nahi duena da. Oztopoak bidea ixten dio. Anak txanda aldatu aurretik abisua eman nahi du. Arduraduna poltsak aztertzen ari da. Epeak presioa areagotzen du itxaroteak kostua duelako.',
          pregunta: 'Lankide bat gaueko txandari abisua eman nahian dabil. Zerk jartzen dio oztopo zuzena?',
          opciones: [
            'Txanda hamarretan hasten da',
            'Arduradunak telefonoa kendu dio',
            'Lankideak uniformea darama',
          ],
          explicacion: 'Telefonoa kenduta abisatzeko bide bat itxi zaio eta beste bat aurkitu behar du.',
        },
        {
          titulo: 'Erabakia eta ondorioa',
          texto:
            'Norabide aldaketa batek pertsonaiaren aukerak aldatzen ditu. Ana papera eman gabe irten bada, bere burua babestea aukeratu du. Ozen irakurtzen badu, txanda osoak entzungo du, baita arduradunak ere. Erakutsi ondorioa ikusleak prezioa balora dezan.',
          pregunta: 'Zein amaierak erakusten du Anak arriskua hartu duela taldea jakinaren gainean jartzeko?',
          opciones: [
            'Merezi ote duen galdetu dio bere buruari',
            'Sarrerako erlojuari begiratu dio',
            'Abisua arduradunaren aurrean irakurri du eta ilara gelditu egin da',
          ],
          explicacion: 'Ekintza publikoa da eta ilararen erreakzioak eragina erakusten du.',
        },
      ],
      practica:
        'Idatzi hiru ekintza elkarrizketarik gabe. Norbait ohar bat partekatzen saiatu da, oztopo bat agertu da eta estrategia aldatu du. Egiaztatu esaldi bakoitza filmatu daitekeela.',
      ejemplo:
        'Anak papera hesira hurbildu du. Arduradunak leihatila itxi du. Anak oharra kristalean itsatsi du patiora begira. Azken ekintzak aldatu du nork irakur dezakeen.',
      guia: 'Azpimarratu ekintzazko aditzak. Inguratu helburua eta ezabatu emozioak soilik deskribatzen dituzten hitzak. Zer keinu, soinu edo ondorio geratu da haien ordez?',
    },
    edit: {
      objetivo: 'Sortu bi irakurketa plano berekin eta azaldu ebaketen ordenak zer ematen duen.',
      temas: [
        {
          titulo: 'Lotura',
          texto:
            'Ebaketa batek bi plano lotzen ditu. Anaren aurpegi neutroaren ondoren erlojua ikusita ezinegona irakur dezakegu. Ate aurreko ilara ikusita, taldearekiko kezka. Kuleshov efektua deritzon lotura hori ikuslearen hipotesia da. Grabatutako keinua bera da.',
          ampliacion:
            'Noiz moztu ere erabakitzen duzu. Gelditu irudia Anak erlojuari begiratu aurretik. Hemen moztuz gero ikusleak lehenago ikus dezake erlojua. Begiak mugitu arte itxaronez gero erlojuak begiradari erantzuten diola dirudi. Luzatu erlojuaren planoa segundo bat. Oraindik ordua irakurtzen ari zara ala zerbait gertatzeko zain?',
          pregunta: 'Erlojua kendu eta ilara jarri duzu, aurpegi bera utzita. Zergatik aldatu da irakurketa?',
          opciones: [
            'Aktoreak keinua aldatu du',
            'Aurpegiaren planoko foku distantzia aldatu da',
            'Hurrengo planoak beste testuinguru bat eman du',
          ],
          explicacion: 'Irudien artean eraikitzen dugun loturatik sortzen da esanahia.',
        },
        {
          titulo: 'Begiradaren norabidea',
          texto:
            'Anak enkoadraketaren eskuinaldera begiratzen du. Giltzarrapoa ikusten dugu gero. Ikusleak hari begira dagoela pentsa dezake, nahiz eta planoak egun desberdinetan filmatu. Begiradaren jarraitutasuna da. Aurretik plano orokor bat emateak atea kokatzen laguntzen du.',
          pregunta: 'Plano orokorraren ondoren, zein bikotek iradokitzen du Ana zeri begira dagoen?',
          opciones: [
            'Anak eremutik kanpora begiratu du eta giltzarrapoa ikusi dugu',
            'Giltzarrapoa eta beste hiri baten aireko ikuspegia',
            'Erloju beraren bi plano',
          ],
          explicacion: 'Begiradak galdera egiten du eta objektuaren planoak espazioan ematen dio erantzuna.',
        },
        {
          titulo: 'Irudien arteko gatazka',
          texto:
            'Muntaketak ideia bat zalantzan jar dezake. Kartel batek «Familia gara» dio. Hurrengo planoan langileak euripean zain daude auto bat ate pribatu batetik sartzen den bitartean. Nork ditu familia horren pribilegioak?',
          pregunta: 'Zein ebaketak jartzen du zalantzan lantegiko berdintasun iragarkia?',
          opciones: [
            'Iragarkitik logotipora',
            'Iragarkitik lan kategoriaren arabera bereizitako sarreretara',
            'Iragarkitik haren beste kopia batera',
          ],
          explicacion: 'Bigarren planoak lehen mezuarekin talka egiten duen froga dakar.',
        },
      ],
      practica:
        'Idatzi «aurpegia», «erlojua» eta «ilara» hiru paperetan. Ordenatu bi modutan. Zeinetan du pisu handiagoa norbanakoaren itxaronaldiak eta zeinetan taldearen denborak?',
      ejemplo:
        'Ilara, erlojua, aurpegia hurrenkera banakako erreakzioarekin bukatzen da. Aurpegia, erlojua, ilara hurrenkerak taldera zabaltzen du itxaronaldia. Irakurketa posibleak dira. Azaldu zein irudik eusten dion zureari.',
      guia: 'Idatzi zer galdera uzten duen zabalik plano bakoitzak eta nola erantzuten dion hurrengoak. Aldatu azkena bakarrik eta azaldu aldea.',
    },
    lighting: {
      objetivo:
        'Kokatu argi nagusia erakutsi nahi duzun xehetasunaren arabera eta kontrolatu kontrastea betetze argiarekin.',
      temas: [
        {
          titulo: 'Aurreko argia',
          texto:
            'Norabidea kameratik neurtzen da. 0°-tan argi nagusia aurretik dator, objektiboaren ardatzetik gertu. Bi masailak antzera argitzen ditu. Alboko itzalak laburtu eta aurpegiaren erliebea leuntzen da.',
          pregunta: 'Zein kokapenek argitzen ditu bi masailak berdintsu aurrez aurreko erretratuan?',
          opciones: ['90° eskuinera', '0° kameraren ondoan', '180° pertsonaren atzean'],
          explicacion: 'Kameraren ardatzetik gertuko argiak aurpegiaren bi aldeak argitzen ditu.',
        },
        {
          titulo: 'Alboko argia eta kontraargia',
          texto:
            '90° inguruan aurpegiaren alde batek argi gehiago jasotzen du eta bestea itzalean geratzen da. Alde horrek bolumena erakusten du. 180°-tan iturria pertsonaren atzean dago. Kontraargiak ertza nabarmentzen du eta aurreko argirik gabe keinua ezkuta dezake.',
          ampliacion:
            'Bereizi fokuaren kokapena eta argiaren gogortasuna. Kokapenak zehazten du itzala nora erortzen den. Gogortasuna ertzean ikusten da. Gertuko leiho handi batek albotik argitu eta trantsizio leuna utz dezake masailean. Alde bereko iturri txiki batek ertz zorrotza sor dezake. Begiratu sudurraren itzalari.',
          pregunta: 'Anaren silueta erakutsi nahi duzu begiak ondo bereizi gabe. Zer probatuko zenuke?',
          opciones: [
            'Aurreko argia betetze argi askorekin',
            'Alboko argia bi aldeak berdinduta',
            'Kontraargia betetze argi gutxirekin',
          ],
          explicacion:
            'Atzeko iturriak ertza marrazten du. Betetze argi gutxirekin aurpegia ilun geratzen da.',
        },
        {
          titulo: 'Betetze argia',
          texto:
            'Betetze argiak itzalak argitzen ditu. Handitzean argitasun aldea txikitzen da. Platoan giro argi simulatuaren ehuneko gisa ageri da. Irudikatu masail ilunera argia itzultzen duen kartoi mehe zuri bat.',
          pregunta:
            'Alboko argia gustatzen zaizu baina itzalpeko begia galdu da. Zein doikuntzak gordetzen du norabide nagusia?',
          opciones: [
            'Betetze argia pixkanaka igo',
            'Foku nagusia kamerarantz biratu',
            'Betetze argia zerora jaitsi',
          ],
          explicacion:
            'Betetze argiak xehetasuna berreskuratzen du aurpegia moldatzen duen iturria mugitu gabe.',
        },
      ],
      practica:
        'Konparatu bi erretratu argia 90°-tan jarrita. Irudikatu edo probatu % 0ko eta % 70eko betetze argia. Aukeratu bat erreakzioa ezkutatzeko eta bestea erakusteko.',
      ejemplo:
        'Betetze argi gutxirekin aurpegiaren zati bat itzalean geratzen da eta begirada irakurtzea zailagoa da. Igotzean begiko xehetasuna itzultzen da. Argi nagusiaren angeluak bere horretan dirau.',
      guia: 'Kokatu argi nagusia lehenik. Begiratu ertza eta masailak. Gehitu garrantzizko keinua ikusteko behar den betetze argia soilik.',
    },
  },
  ca: {
    meaning: {
      objetivo:
        'Descobreix com un tall canvia la lectura d’un rostre i com dues imatges juntes poden formular una crítica del treball a la fàbrica.',
      temas: [
        {
          titulo: 'L’efecte Kuleshov',
          texto:
            'Veiem l’Ana, un rellotge i de nou l’Ana. Potser la mirada ens sembla impacient. Si substituïm el rellotge per la fila, podem llegir-hi preocupació per les companyes. L’efecte Kuleshov descriu com el context del muntatge pot orientar l’emoció que atribuïm a un rostre. Cada persona pot interpretar-lo de manera diferent. Per provar-ho, conserva la mateixa presa del rostre i la mateixa durada en totes dues versions.',
          pregunta: 'Com aïllaries l’efecte del context sobre l’expressió de l’Ana?',
          opciones: [
            'Canviaria només el pla intermedi.',
            'Demanaria a l’Ana que somrigués a la segona presa.',
            'Canviaria el pla intermedi i acceleraria el final.',
          ],
          explicacion: 'Si mantenim el rostre i el ritme, només canvia la imatge que associem amb la mirada.',
        },
        {
          titulo: 'Eisenstein i el muntatge intel·lectual',
          texto:
            'Al final de La vaga, Serguei Eisenstein alterna la repressió dels vaguistes amb imatges d’un escorxador. El tall convida a relacionar la violència contra els treballadors amb la matança d’animals. En el muntatge intel·lectual, el xoc de dues imatges proposa una idea que cap de les dues presenta per separat. Pregunta’t quina comparació les uneix i a qui assenyala.',
          pregunta: 'Quina operació construeix una comparació mitjançant el muntatge intel·lectual?',
          opciones: [
            'Continuar el moviment d’una mà en un pla més proper.',
            'Mostrar la porta des de dos angles per situar-nos.',
            'Alternar la fila de treballadors amb les dents d’un engranatge.',
          ],
          explicacion:
            'Relacionar la fila i les dents repetides permet pensar en persones tractades com a peces d’una màquina.',
        },
        {
          titulo: 'De la imatge a l’argument',
          texto:
            'Descriu primer el que veus. A la fila es repeteixen cossos i a la roda es repeteixen dents. Després proposa una lectura. El muntatge pot suggerir que el ritme de producció s’imposa al de les persones. També s’hi pot veure força col·lectiva en la coordinació. Per defensar una interpretació, anomena el tret compartit i explica com el destaca el tall. La fila per si sola no demostra què pensen els qui esperen.',
          ampliacion:
            'Prova un contramuntatge. Mantén la fila i substitueix la màquina per unes mans que es passen un full de signatures. La primera parella d’imatges convida a pensar en la disciplina del treball. La segona pot convertir la mateixa fila en un grup que s’organitza. Canviar una sola imatge ha canviat la pregunta política de l’escena.',
          pregunta: 'Quina lectura es basa en una relació visible entre els plans?',
          opciones: [
            '«Tota la plantilla ha decidit aturar-se».',
            '«La repetició de cossos i dents suggereix un ritme imposat per la fàbrica».',
            '«L’Ana sap que la màquina està avariada».',
          ],
          explicacion:
            'La segona lectura identifica una repetició visible i explica la idea que suggereix. Les altres atribueixen decisions o coneixements que no veiem.',
        },
      ],
      practica:
        'Mira A i B i tria un verb per a l’Ana en cada versió. A C, gira l’engranatge abans de reproduir. Quin tret de la màquina relaciones amb la fila?',
      ejemplo:
        'A la versió A diria «calcula» en veure el rellotge. A la B diria «busca» en veure la fila. El rostre és idèntic. A C la regularitat de les dents em fa pensar en qui controla el temps de les obreres. Una altra lectura val si pots assenyalar el tall que la sosté.',
      guia: 'Munta dues vegades el mateix rostre canviant un únic pla. Recull les impressions abans d’explicar la teva intenció. Per construir un argument, anota les dues imatges, la relació visual i la idea que proposes.',
    },
    staging: {
      objetivo:
        'Converteix una intenció en una acció que es pugui assajar. Fes servir la distància i les mirades per explicar si l’Ana aconsegueix aturar la Rosa.',
      temas: [
        {
          titulo: 'Dirigir amb verbs',
          texto:
            'L’Ana necessita que la Rosa llegeixi l’avís abans de fitxar. «Estàs nerviosa» descriu un estat i deixa la tasca oberta. Prova amb «Aconsegueix que la Rosa s’aturi sense alçar la veu». L’actriu pot barrar-li el pas, oferir-li el full o esperar que la miri. Assaja dues tàctiques amb el mateix objectiu. Demana a l’altra actriu que continuï cap a la porta fins que alguna cosa la faci canviar d’idea.',
          pregunta: 'Quina indicació dona un objectiu i deixa triar el gest?',
          opciones: [
            '«Fes-ho amb més intensitat».',
            '«Aconsegueix que la Rosa s’aturi abans d’entrar».',
            '«Arrufa el front dues vegades».',
          ],
          explicacion:
            'Aturar la Rosa és una tasca amb un resultat visible. L’actriu decideix com intentar-ho. Arrufar el front ja fixa el gest.',
        },
        {
          titulo: 'La posada en escena',
          texto:
            'Marca dos llocs a terra. Al primer la Rosa és a l’abast de l’Ana. Al segon gairebé ha arribat a la porta. Repeteix el gest d’oferir el full en tots dos casos. Amb la càmera fixa, l’espai que cal recórrer mostra l’esforç que exigeix la trobada. Mantén el gest i la mirada per aïllar l’efecte de la distància.',
          ampliacion:
            'Abans de rodar apunta amb quina mà l’Ana agafa el full, quan l’aixeca i on s’atura la Rosa. Si rodes un pla més proper, repeteix aquestes referències. La continuïtat entre preses et permetrà canviar de mida de pla sense que el paper canviï de mà a mig gest.',
          pregunta: 'Com comprovaries què aporta la separació entre les actrius?',
          opciones: [
            'Mouria només la marca de la Rosa i repetiria l’acció.',
            'Acostaria la càmera i canviaria el gest.',
            'Faria servir una altra llum i un altre diàleg.',
          ],
          explicacion: 'Canviar una sola marca permet atribuir la diferència a la posició de la Rosa.',
        },
        {
          titulo: 'Compondre amb la mirada',
          texto:
            'La mirada dibuixa una direcció al pla. Si la Rosa mira l’Ana, el buit entre totes dues pot suggerir un intercanvi. Si mira la porta, hi busquem allò que li crida l’atenció. L’espai davant dels ulls s’anomena aire de mirada. Reduir-lo prop de la vora pot suggerir pressa. La interpretació depèn de l’acció i del context.',
          pregunta:
            'La Rosa és al costat de la porta. Com tornaries a dirigir l’atenció a l’avís sense tallar?',
          opciones: [
            'Que la Rosa continuï mirant la porta.',
            'Que l’Ana amagui el full.',
            'Que la Rosa torni a mirar el full de l’Ana.',
          ],
          explicacion:
            'Si seguim la mirada de la Rosa tornem a l’avís. L’atenció pot canviar dins d’un mateix pla.',
        },
      ],
      practica:
        'Compara A i B. Acosta la Rosa a B sense canviar la mirada. Després gira només la mirada cap a l’Ana. Quan sembla possible lliurar l’avís?',
      ejemplo:
        'A la versió A la Rosa és lluny de l’Ana i mira la porta. A la B pot ser al seu costat i continuar pendent d’entrar. En mirar el full, la proximitat es converteix en una oportunitat per parlar. Demana a l’Ana que aconsegueixi que la Rosa llegeixi la primera línia.',
      guia: 'Anota un objectiu per personatge i dibuixa les marques. Canvia només una distància o una mirada. Pregunta a qui vegi la presa què volia cada persona i quin gest li ha donat la pista.',
    },
    sound: {
      objetivo: 'Distingeix qui sent cada so, d’on ve i quan entra respecte al tall.',
      temas: [
        {
          titulo: 'Qui el sent?',
          texto:
            'L’Ana es gira en sentir la sirena del torn. La sirena pertany al món de la història i per això és diegètica. Una música que només sent el públic és extradiegètica. Si la mateixa música surt de la ràdio que apaga l’Ana, canvia de categoria. Pregunta’t què poden sentir els personatges.',
          pregunta: 'Una cançó s’interromp quan l’Ana desendolla la ràdio. Què indica el gest?',
          opciones: [
            'La cançó és extradiegètica.',
            'La cançó comença després del tall.',
            'La cançó pertany al món de l’Ana.',
          ],
          explicacion: 'En apagar la ràdio, l’Ana intervé en la font de la música. És diegètica.',
        },
        {
          titulo: 'Més enllà de l’enquadrament',
          texto:
            'Veiem la cara de l’Ana i sentim una reixa que es tanca darrere seu. La font existeix a l’escena però queda fora de l’enquadrament. El so fora de camp ens ajuda a imaginar l’espai. Si mostrem la reixa al pla següent, el mateix soroll passa a estar en camp.',
          ampliacion:
            'Escolta la banda sonora per capes. Primer l’ambient continu del pati. Després el cop puntual de la reixa. Finalment la veu que crida l’Ana. Si totes tres capes competeixen, abaixa’n una i torna a escoltar. El so que destaca pot dirigir l’atenció cap a una cosa que encara no entra al pla.',
          pregunta: 'Com suggeriries que arriben més obreres mantenint el primer pla de l’Ana?',
          opciones: [
            'Amb passes que s’acosten des de fora de l’enquadrament.',
            'Amb un pla general de l’entrada.',
            'Amb música que només sent el públic.',
          ],
          explicacion: 'Les passes fan present el grup sense mostrar-lo.',
        },
        {
          titulo: 'El tall en J',
          texto:
            'Al segon dos passem de la cara a la fila. Si el so de la fila comença al segon u, sentim el pla nou abans de veure’l. És un tall en J. Si el so anterior continua sobre la imatge nova, parlem de tall en L. Fixa’t en quina pista travessa el tall.',
          pregunta: 'Sentim les veus del pla següent mentre encara veiem l’Ana. Quin tall és?',
          opciones: ['En L.', 'En J.', 'Imatge i so canvien alhora.'],
          explicacion: 'Les veus anticipen la imatge que els correspon. El so entrant s’avança.',
        },
      ],
      practica:
        'Compara A i B. La imatge canvia als dos segons. Quan comences a pensar en el canvi de torn en cada versió?',
      ejemplo:
        'A la versió A la sirena entra un segon abans del tall. La mirada de l’Ana pot ser una reacció a l’avís. A la B la sirena coincideix amb l’aparició de la fila i destaca el grup.',
      guia: 'Traça dues línies, imatge i so. Marca el tall en vertical. Anota la font de cada so i prova d’avançar una entrada sense moure la imatge.',
    },
    camera: {
      objetivo:
        'Tria un pla segons el que necessites explicar i distingeix entre canviar l’òptica i moure la càmera.',
      temas: [
        {
          titulo: 'La mida del pla',
          texto:
            'La fàbrica tanca d’aquí a deu minuts. En un pla general veiem la treballadora de cos sencer, la porta i la distància que la separa de la sortida. El pla mitjà talla aproximadament per la cintura i permet seguir les mans. El primer pla centra l’atenció en el rostre. Quina dada perdem quan tanquem l’enquadrament?',
          pregunta: 'Vols que es vegi d’una ullada com queda de lluny la sortida. Quin pla tries?',
          opciones: [
            'Un primer pla dels ulls',
            'Un general amb la figura i la porta',
            'Un pla mitjà de la treballadora',
          ],
          explicacion: 'La distància es percep quan veiem els dos extrems del recorregut en una imatge.',
        },
        {
          titulo: 'La distància focal',
          texto:
            'La focal es mesura en mil·límetres. Amb el mateix sensor i la càmera quieta, passar de 35 a 70 mm redueix el camp de visió. La cara i el cartell del fons creixen junts. Forma un marc amb els dits i estreny-lo sense moure el cap.',
          pregunta: 'Des del mateix lloc passes de 35 a 70 mm. Què canvia?',
          opciones: [
            'Entra més fàbrica pels costats',
            'Canvia la posició del cartell respecte a la cara',
            'Es veu una porció més petita de l’escena',
          ],
          explicacion: 'Una focal més llarga abasta un angle menor. El punt de vista es manté.',
        },
        {
          titulo: 'La perspectiva',
          texto:
            'Acosta’t. El que és a prop creix més de pressa que el que és lluny. Compara 35 mm a 2 m amb 70 mm a 4 m. La treballadora conserva gairebé la mateixa mida, però a la segona presa la porta sembla més gran en relació amb ella. La posició de la càmera determina la perspectiva.',
          ampliacion:
            'Pots comprovar-ho sense mesurar. Fixa’t en quina part de la porta amaga el cap de l’Ana. Fent zoom des d’un punt fix es conserva aquesta superposició. En un tràveling canvies de posició i pots descobrir detalls abans tapats. Si compenses l’avenç obrint el zoom, mantens la mida de l’Ana mentre canvia el fons. És el dolly zoom.',
          pregunta: 'Vols mantenir la mida de la cara i engrandir la porta en relació amb ella. Què fas?',
          opciones: [
            'Reculo i allargo la focal',
            'M’acosto i escurço la focal',
            'Deixo la càmera fixa i retallo la foto',
          ],
          explicacion:
            'En recular es redueix la diferència proporcional entre les distàncies. Allargar la focal recupera la mida de la cara.',
        },
      ],
      practica:
        'Dibuixa o prepara dues preses. A la primera cal que es vegi que la fàbrica és tancada. A la segona, que la treballadora reconeix algú darrere la reixa. Decideix què deixes fora.',
      ejemplo:
        'Un general inclou el cadenat i la cua. Un primer pla mostra com ella alça la mirada i somriu. Si només veiem el somriure, encara desconeixem l’obstacle.',
      guia: 'Abans de rodar, anota la dada imprescindible, la mida del pla i la posició. Tria on posar la càmera i ajusta la focal al final.',
    },
    script: {
      objetivo:
        'Converteix una idea en accions que es puguin veure o sentir. Construeix una escena amb un objectiu, un obstacle i una decisió.',
      temas: [
        {
          titulo: 'Escriure per a la càmera',
          texto:
            '«L’Ana té por de perdre la feina» ajuda a dirigir l’actriu. El guió necessita una pista visible o audible. En sentir les botes de l’encarregat, l’Ana s’amaga el full volant a la màniga. El soroll anuncia algú fora de camp i el gest permet deduir la por.',
          ampliacion:
            'En un guió, l’encapçalament «EXT. FÀBRICA — DIA» situa l’equip a l’exterior de la fàbrica i amb llum diürna. A sota escriu en present. Separa en paràgrafs els canvis d’acció. Llegeix cada paràgraf en veu alta i comprova què hauria de fer l’actriu i què enregistraria el micròfon.',
          pregunta: 'Quina frase dona a l’equip una acció concreta per rodar?',
          opciones: [
            'L’Ana amaga el full en sentir passes',
            'L’Ana sent que alguna cosa va malament',
            'L’Ana recorda que necessita el sou',
          ],
          explicacion: 'El so i el gest es poden enregistrar. El públic dedueix què sent l’Ana.',
        },
        {
          titulo: 'Objectiu i obstacle',
          texto:
            'L’objectiu és el que algú intenta aconseguir a l’escena. L’obstacle li ho impedeix. L’Ana vol lliurar un avís abans del canvi de torn. L’encarregat escorcolla les bosses. L’hora límit afegeix pressió perquè esperar té un cost.',
          pregunta: 'Una companya intenta avisar el torn de nit. Què introdueix un obstacle directe?',
          opciones: [
            'El torn comença a les deu',
            'L’encarregat li reté el telèfon',
            'La companya duu uniforme',
          ],
          explicacion: 'Retenir el telèfon bloqueja una via per avisar i obliga a buscar-ne una altra.',
        },
        {
          titulo: 'Decisió i conseqüència',
          texto:
            'Un gir canvia les opcions del personatge. Si l’Ana surt sense lliurar el paper, ha triat protegir-se. Si llegeix el missatge en veu alta, la sent tot el torn i també l’encarregat. Escriu la conseqüència perquè el públic en valori el preu.',
          pregunta: 'Quin final mostra que l’Ana s’arrisca per informar el grup?',
          opciones: [
            'Es pregunta si val la pena',
            'Mira el rellotge de l’entrada',
            'Llegeix l’avís davant l’encarregat i la cua s’atura',
          ],
          explicacion: 'L’acte és públic i la reacció de la cua en fa visible l’efecte.',
        },
      ],
      practica:
        'Escriu tres accions sense diàleg. Algú intenta compartir un avís, apareix un obstacle i la persona canvia d’estratègia. Comprova que cada frase es pugui filmar.',
      ejemplo:
        'L’Ana acosta el paper a la reixa. L’encarregat tanca la finestreta. L’Ana enganxa el missatge al vidre de cara al pati. L’última acció canvia qui pot llegir-lo.',
      guia: 'Subratlla els verbs d’acció. Encercla l’objectiu i ratlla les paraules que només descriuen emocions. Quin gest, so o conseqüència hi queda?',
    },
    edit: {
      objetivo: 'Construeix dues lectures amb els mateixos plans i explica què aporta l’ordre dels talls.',
      temas: [
        {
          titulo: 'L’associació',
          texto:
            'Un tall uneix dos plans. Si després del rostre neutre de l’Ana apareix un rellotge, hi podem llegir impaciència. Si apareix una cua davant la porta, hi podem llegir preocupació pel grup. Aquesta associació, coneguda com a efecte Kuleshov, és una hipòtesi de l’espectador. L’expressió enregistrada continua igual.',
          ampliacion:
            'També decideixes quan tallar. Atura la imatge just abans que l’Ana miri el rellotge. Si talles aquí, el públic el pot veure abans que ella. Si esperes que mogui els ulls, el rellotge sembla respondre a la mirada. Allarga el pla del rellotge un segon. Encara llegeixes l’hora o ja esperes que passi alguna cosa?',
          pregunta: 'Canvies el rellotge per una cua i mantens la cara. Per què canvia la lectura?',
          opciones: [
            'L’actriu ha canviat el gest',
            'Ha canviat la focal del rostre',
            'El pla següent aporta un altre context',
          ],
          explicacion: 'El sentit neix de la relació que construïm entre les imatges.',
        },
        {
          titulo: 'La direcció de la mirada',
          texto:
            'L’Ana mira cap a la dreta de l’enquadrament. Tallem al cadenat. El públic pot suposar que el mira encara que els plans es rodessin en dies diferents. És un ràcord de mirada. Un general previ ajuda a situar la porta.',
          pregunta: 'Després d’un general, quina parella suggereix què mira l’Ana?',
          opciones: [
            'L’Ana mira fora de camp i veiem el cadenat',
            'El cadenat i una vista aèria d’una altra ciutat',
            'Dos plans del mateix rellotge',
          ],
          explicacion: 'La mirada planteja una pregunta i el pla de l’objecte ofereix una resposta espacial.',
        },
        {
          titulo: 'El conflicte entre imatges',
          texto:
            'El muntatge permet qüestionar una idea. Un cartell anuncia «Som una família». El tall mostra la plantilla esperant sota la pluja mentre un cotxe entra per una porta privada. Qui gaudeix dels privilegis d’aquesta família?',
          pregunta: 'Quin tall posa en dubte un anunci d’igualtat a la fàbrica?',
          opciones: [
            'De l’anunci al logotip',
            'De l’anunci a les entrades separades per categoria laboral',
            'De l’anunci a una altra còpia de l’anunci',
          ],
          explicacion: 'El segon pla aporta una prova que entra en tensió amb el primer missatge.',
        },
      ],
      practica:
        'Escriu «cara», «rellotge» i «cua» en tres papers. Ordena’ls dues vegades. En quina versió pesa més l’espera individual i en quina el temps de tothom?',
      ejemplo:
        'Cua, rellotge, cara acaba en una reacció individual. Cara, rellotge, cua amplia l’espera al col·lectiu. Són lectures possibles. Explica quina imatge sosté la teva.',
      guia: 'Escriu quina pregunta deixa oberta cada pla i què respon el següent. Canvia només l’últim i descriu la diferència.',
    },
    lighting: {
      objetivo:
        'Situa la llum principal segons el detall que vulguis revelar i controla el contrast amb el farciment.',
      temas: [
        {
          titulo: 'La llum frontal',
          texto:
            'La direcció es mesura des de la càmera. A 0° la llum principal arriba de davant, prop de l’eix de l’objectiu. Il·lumina les dues galtes de manera semblant. Les ombres laterals s’escurcen i el relleu del rostre es percep menys.',
          pregunta: 'Quina posició ajuda a il·luminar igual les dues galtes en un retrat de cara?',
          opciones: ['90° a la dreta', '0° al costat de la càmera', '180° darrere la persona'],
          explicacion:
            'Una llum prop de l’eix de la càmera reparteix la llum entre els dos costats de la cara.',
        },
        {
          titulo: 'Lateral i contrallum',
          texto:
            'Cap als 90° un costat rep més llum i l’altre queda a l’ombra. Aquesta diferència revela el volum. A 180° la font queda darrere la persona. El contrallum destaca el contorn i pot amagar l’expressió si falta llum frontal.',
          ampliacion:
            'Distingeix la posició del focus de la duresa de la llum. La posició determina on cau l’ombra. La duresa es veu a la vora de l’ombra. Una finestra gran i propera pot il·luminar de costat i deixar una transició suau a la galta. Una font petita al mateix costat pot marcar un límit brusc. Observa l’ombra del nas.',
          pregunta: 'Vols reconèixer la silueta de l’Ana sense distingir bé els ulls. Què provaries?',
          opciones: [
            'Llum frontal amb molt de farciment',
            'Llum lateral amb els dos costats igualats',
            'Contrallum amb poc farciment',
          ],
          explicacion: 'La font posterior dibuixa la vora. Amb poc farciment la cara continua fosca.',
        },
        {
          titulo: 'La llum de farciment',
          texto:
            'El farciment aclareix les ombres. Si l’augmentes, disminueix la diferència de lluminositat entre els dos costats. Al plató s’expressa com a percentatge d’una llum ambiental simulada. Imagina una cartolina blanca que retorna llum a la galta fosca.',
          pregunta:
            'T’agrada la llum lateral, però s’ha perdut l’ull a l’ombra. Quin ajust conserva la direcció principal?',
          opciones: [
            'Apujar a poc a poc el farciment',
            'Girar el focus principal cap a la càmera',
            'Reduir el farciment a zero',
          ],
          explicacion: 'El farciment recupera detall sense moure la font que modela el rostre.',
        },
      ],
      practica:
        'Compara dos retrats amb la llum a 90°. Imagina o prova un farciment del 0 % i un del 70 %. Tria’n un per amagar una reacció i un altre per mostrar-la.',
      ejemplo:
        'Amb poc farciment, part del rostre queda a l’ombra i costa llegir la mirada. En apujar-lo torna el detall de l’ull. L’angle de la llum principal continua igual.',
      guia: 'Col·loca primer la llum principal. Observa la vora i les galtes. Afegeix només el farciment necessari per llegir el gest que importa.',
    },
  },
};
