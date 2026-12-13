import type { Lang } from '../i18n/ui';
import type { Leccion } from '../lib/aprendizaje';

type Ejercicio = { caso: string; razonamiento: string };

// Cada situación corresponde al tema de la misma posición en Fundamentos.
// Es material de práctica, independiente de las respuestas de la evaluación.
export const ultimoAutobus: Record<Lang, Record<Leccion, [Ejercicio, Ejercicio, Ejercicio]>> = {
  es: {
    camera: [
      {
        caso: 'Ana corre hacia el último autobús. ¿Qué tiene que entrar en el plano para que podamos calcular si llega?',
        razonamiento:
          'Encuadra a Ana, la parada y el tramo de calle que las separa. Deja que avance unos pasos sin cortar. Así vemos cómo disminuye la distancia. Un primer plano de su respiración comunica esfuerzo, pero nos quita la medida del trayecto.',
      },
      {
        caso: 'Desde la acera haces zoom para leer el destino del autobús. ¿Qué ocurre si una columna tapa el letrero?',
        razonamiento:
          'La columna seguirá tapándolo. El zoom amplía lo que ya se ve desde ese punto. Desplaza la cámara a un lado hasta despejar el letrero. Acabas de resolver un problema de posición que la óptica por sí sola no podía resolver.',
      },
      {
        caso: 'Quieres que el autobús parezca pisarle los talones a Ana. ¿Desde dónde rodarías si ambos están quietos y separados varios metros?',
        razonamiento:
          'Coloca a Ana entre la cámara y el autobús. Retrocede y alarga la focal hasta recuperar su tamaño. La distancia extra pesa más en proporción para Ana, que estaba más cerca. Por eso el autobús gana tamaño relativo y parece cerrar el hueco.',
      },
    ],
    script: [
      {
        caso: '«Rosa sabe que hoy no habrá otro autobús». ¿Cómo escribirías ese dato para rodarlo sin narrador?',
        razonamiento:
          'Rosa sigue con el dedo la última línea del horario. Mira el reloj. En la calzada se encienden los intermitentes del autobús. El gesto selecciona el dato, el reloj fija la urgencia y las luces anuncian una salida posible.',
      },
      {
        caso: 'Ana quiere que el conductor espere a las rezagadas. ¿Qué diferencia hay entre añadir lluvia y cerrar las puertas?',
        razonamiento:
          'La lluvia crea una condición del entorno. Las puertas cerradas cortan el contacto directo con el conductor. La lluvia también podría ser un obstáculo si borra el aviso que Ana intenta enseñarle por el cristal. Pregunta siempre qué acción concreta queda impedida.',
      },
      {
        caso: 'Ana ya está dentro y Rosa sigue en la acera. Escribe dos finales que se distingan por una sola acción de Ana.',
        razonamiento:
          'En uno, Ana valida su billete y avanza por el pasillo. El autobús arranca. En otro, baja de nuevo y se queda con Rosa. El autobús también arranca. Repetir el desenlace del vehículo permite ver con claridad qué relación ha cambiado.',
      },
    ],
    edit: [
      {
        caso: 'Monta tres planos de dos segundos cada uno. Primero las botas que corren, luego la puerta y por último el reloj. ¿Dónde ganarías un segundo de suspense sin alargar la escena?',
        razonamiento:
          'Prueba con uno, tres y dos segundos. El corte rápido de las botas da impulso y el segundo extra sobre la puerta nos hace esperar su cierre. Los dos montajes duran seis segundos. El ritmo depende de cómo se reparte el tiempo y de lo que esperamos ver.',
      },
      {
        caso: 'Rosa levanta la mano para parar el autobús. ¿Cómo pasarías de un plano general a uno cercano sin que parezca que saluda dos veces?',
        razonamiento:
          'Corta cuando la mano cruza el hombro y retoma el gesto a una altura y velocidad parecidas. Es un raccord de movimiento. Si vuelves al brazo caído repites la acción. Si saltas directamente al brazo arriba eliminas parte del gesto. Prueba los tres cortes y escucha dónde parece caer el acento.',
      },
      {
        caso: 'La empresa promete transporte para todo el turno. ¿Cómo harías que el público descubriera una contradicción antes que Ana?',
        razonamiento:
          'Tras el cartel, muestra el autobús vacío saliendo. Vuelve a Ana y sus compañeras, todavía dentro de la fábrica, esperando la sirena. Sabemos algo que ellas ignoran. Si reservas la salida del autobús para el final, el descubrimiento se acerca al de las trabajadoras.',
      },
    ],
    lighting: [
      {
        caso: 'Una marquesina ilumina la parada. ¿Dónde pondrías a Rosa para que se lean sus labios cuando dice «espera»?',
        razonamiento:
          'Acerca la dirección de la luz a la de la cámara y pide a Rosa que mire hacia ella. Comprueba el labio superior y la sombra bajo la nariz. Incluso una luz frontal puede dejar la boca a oscuras si llega desde muy arriba. Importan la dirección horizontal y la altura.',
      },
      {
        caso: 'Quieres una silueta clara al subir al autobús, pero el abrigo se confunde con el asiento. ¿Qué cambiarías antes de añadir otro foco?',
        razonamiento:
          'Busca un encuadre donde el borde del abrigo caiga sobre la ventanilla iluminada. El contorno se lee por la diferencia con el fondo inmediato. Recorre con la vista cabeza, hombros y brazos para detectar dónde desaparece la separación.',
      },
      {
        caso: 'Tienes una cartulina blanca y la mitad de la cara de Ana queda en sombra. ¿Cómo decides cuánto acercarla?',
        razonamiento:
          'Colócala en el lado oscuro, orientada para devolver parte de la luz principal. Acércala hasta que veas el ojo y retírala un poco si las mejillas se igualan demasiado. En el simulador, cambia solo el relleno y busca ese mismo punto. El porcentaje es una referencia del ejercicio.',
      },
    ],
    sound: [
      {
        caso: 'Oímos música sobre la parada vacía. Luego el conductor baja el volumen de la radio y la música se apaga. ¿Ha cambiado el origen del sonido?',
        razonamiento:
          'Puede haber sido la radio desde el primer momento. Lo que cambia es la información que recibe el público. Un sonido puede pertenecer al mundo de la escena aunque todavía no veamos la fuente. Distingue quién puede oírlo de lo que muestra el encuadre.',
      },
      {
        caso: 'Sin mostrar el autobús, ¿cómo harías oír que primero se acerca y luego se marcha sin parar?',
        razonamiento:
          'Haz crecer el motor bajo el ruido estable de la calle. Deja que lo tape un instante y vuelve a descubrir la calle cuando el motor se aleje. Omitir el frenazo y la apertura de puertas también cuenta algo. La ausencia se percibe porque esperábamos esos sonidos.',
      },
      {
        caso: 'La imagen cambia de la parada al interior en el segundo cuatro. ¿Cómo harías dos versiones, una en J y otra en L?',
        razonamiento:
          'En J, introduce la máquina de billetes en el segundo tres, mientras seguimos fuera. En L, deja que la protesta de Rosa en la parada se oiga hasta el segundo cinco, ya dentro. Dibuja una raya en el cuatro y comprueba qué sonido la cruza y de dónde viene.',
      },
    ],
    staging: [
      {
        caso: 'Dos actrices esperan el último autobús. ¿Qué indicaciones distintas darías para que aparezca una tensión sin pedirles que discutan?',
        razonamiento:
          'A Ana, «consigue que Rosa se siente para que descanse». A Rosa, «mantén a Ana de pie para que el conductor os vea». Las dos quieren cuidar a la otra. El banco se convierte en el lugar donde chocan sus estrategias. Ensaya primero sin palabras.',
      },
      {
        caso: 'Al llegar el autobús, ambas se mueven y una tapa el gesto de la otra. ¿Cómo despejarías la acción con la cámara fija?',
        razonamiento:
          'Marca dónde se ve por última vez la mano de Rosa. Pide a Ana que espere a que la mano suba antes de cruzar o desplaza su recorrido medio paso hacia el fondo. Repite desde el visor. La coordinación en el tiempo puede resolver una superposición espacial.',
      },
      {
        caso: 'Ana mira hacia la derecha y el autobús llega por la izquierda. ¿Es un error de composición?',
        razonamiento:
          'Depende de quién deba descubrirlo primero. Con espacio libre a la izquierda, el público ve aparecer el autobús a espaldas de Ana. Si quieres compartir su descubrimiento, deja aire hacia donde mira y haz que la llegada ocurra allí. La diferencia es quién sabe qué y cuándo.',
      },
    ],
    meaning: [
      {
        caso: 'Dos grupos ven el mismo rostro después de dos planos distintos, un asiento vacío o unas botas bajo la lluvia. ¿Cómo recogerías sus impresiones sin sugerirles una emoción?',
        razonamiento:
          'Pregunta «¿Qué crees que acaba de ver y qué podría hacer ahora?». Anota las respuestas antes de mostrar la otra versión. Preguntar si está triste ya introduce una lectura. Si no hay acuerdo, busca qué detalles usó cada persona para justificar su respuesta.',
      },
      {
        caso: 'Una tarjeta pasa por el reloj de fichar. Corta a un billete que entra en la validadora. ¿Qué relación puedes construir entre fábrica y transporte?',
        razonamiento:
          'Haz coincidir el sentido del movimiento y el golpe de las dos máquinas. La semejanza formal une dos lugares distintos y permite preguntar dónde acaba el control del tiempo de trabajo. Si prolongas el segundo plano hasta ver que Ana paga el viaje, aparece también la cuestión del coste.',
      },
      {
        caso: 'Tras una fila de trabajadoras vemos un autobús vacío. ¿Basta para afirmar que la empresa lo mandó salir antes de hora?',
        razonamiento:
          'Podemos observar el contraste entre necesidad y plazas vacías. Para sostener la acusación harían falta datos sobre el horario, la salida real y quién tomó la decisión. Propón un plano que aporte uno de esos datos y explica qué parte de la hipótesis sigue abierta.',
      },
    ],
  },
  en: {
    camera: [
      {
        caso: 'Ana runs for the last bus. What needs to be in the frame for us to judge whether she will make it?',
        razonamiento:
          'Include Ana, the stop and the stretch of street between them. Let her run a few steps without cutting so we can see the gap shrink. A close-up of her breathing conveys effort but takes away our measure of the journey.',
      },
      {
        caso: 'From the pavement you zoom in to read the destination. What if a post blocks the sign?',
        razonamiento:
          'The post will still block it. A zoom enlarges what you can already see from that spot. Move the camera sideways until the sign is clear. You have solved a problem of position that the lens alone could not solve.',
      },
      {
        caso: 'How could you make the bus seem right behind Ana when both are stationary and several metres apart?',
        razonamiento:
          'Put Ana between the camera and the bus. Step back and lengthen the focal length until she is the same size again. Moving back increases the distance to Ana by a larger proportion because she was closer. The bus grows relative to her and the gap seems to close.',
      },
    ],
    script: [
      {
        caso: '“Rosa knows there will be no more buses today.” How would you write that for the screen without a narrator?',
        razonamiento:
          'Rosa traces the last line of the timetable with her finger. She checks her watch. The bus indicators begin to flash. The gesture singles out the information, the watch gives it urgency and the lights suggest an imminent departure.',
      },
      {
        caso: 'Ana wants the driver to wait for the stragglers. How does adding rain differ from closing the doors?',
        razonamiento:
          'Rain sets a condition. Closed doors cut off contact with the driver. Rain could also become an obstacle if it washes away the message Ana is holding against the window. Ask which specific action has been blocked.',
      },
      {
        caso: 'Ana is on board and Rosa is still on the pavement. Write two endings that turn on a single action by Ana.',
        razonamiento:
          'In one, Ana taps her ticket and walks down the aisle. The bus leaves. In the other, she steps back down and stays with Rosa. The bus leaves again. Keeping the vehicle’s departure the same draws attention to the relationship that has changed.',
      },
    ],
    edit: [
      {
        caso: 'Cut three two-second shots together. Running boots, then the door, then the clock. Where could you gain a second of suspense without extending the scene?',
        razonamiento:
          'Try one, three and two seconds. Cutting away from the boots quickly builds momentum. The extra second on the door makes us wait for it to close. Both edits last six seconds. Rhythm depends on how time is distributed and what we expect to see.',
      },
      {
        caso: 'Rosa raises her hand to stop the bus. How would you cut from a wide shot to a closer one without making her wave twice?',
        razonamiento:
          'Cut as her hand crosses her shoulder and resume at a similar height and speed. This is a match on action. Returning to a lowered arm repeats the action. Cutting straight to the raised arm skips part of it. Try all three cuts and notice where the emphasis falls.',
      },
      {
        caso: 'The company promises transport for every shift. How could the audience discover a contradiction before Ana does?',
        razonamiento:
          'Cut from the poster to an empty bus pulling away. Return to Ana and her co-workers inside the factory waiting for the siren. We know something they do not. Saving the departure for the end brings our discovery closer to theirs.',
      },
    ],
    lighting: [
      {
        caso: 'A light in the bus shelter illuminates the stop. Where would you put Rosa so we can read her lips when she says “wait”?',
        razonamiento:
          'Bring the light direction close to the camera axis and ask Rosa to face it. Check her upper lip and the shadow under her nose. Even frontal light can leave her mouth dark if it comes from high above. Height matters alongside horizontal direction.',
      },
      {
        caso: 'You want a clear silhouette as Ana boards, but her coat disappears into the seat. What could you change before adding a light?',
        razonamiento:
          'Reframe so the edge of her coat falls against a bright window. The contour depends on contrast with the background immediately behind it. Trace her head, shoulders and arms to find where separation is lost.',
      },
      {
        caso: 'You have white card and half of Ana’s face is in shadow. How close should the card be?',
        razonamiento:
          'Place it on the dark side, angled to bounce back some of the key light. Bring it closer until the eye appears. Pull back a little if the cheeks become too similar. In the simulator adjust only the fill to find that point. The percentage is a reference for this exercise.',
      },
    ],
    sound: [
      {
        caso: 'Music plays over a shot of the empty stop. The driver turns the radio down and the music fades. Has its source changed?',
        razonamiento:
          'It may have been the radio all along. What changes is the information available to us. A sound can belong to the story world while its source is still unseen. Separate who can hear it from what the frame shows.',
      },
      {
        caso: 'Without showing the bus, how would you let us hear it approach and leave without stopping?',
        razonamiento:
          'Build up the engine beneath steady street noise. Let it mask the street briefly, then reveal the street again as it fades. Omitting the brakes and the doors opening also tells us something. We notice their absence because we expected them.',
      },
      {
        caso: 'The picture cuts from the stop to the interior at four seconds. How would you make a J-cut and an L-cut?',
        razonamiento:
          'For the J-cut bring in the ticket machine at three seconds while we are still outside. For the L-cut keep Rosa’s protest from the stop audible until five seconds, already inside. Draw a line at four and check which sound crosses it and where it comes from.',
      },
    ],
    staging: [
      {
        caso: 'Two actors wait for the last bus. What separate directions could create tension without asking them to argue?',
        razonamiento:
          'Tell Ana to get Rosa to sit down and rest. Tell Rosa to keep Ana standing so the driver sees them. Both want to look after the other. The bench becomes the place where their tactics clash. Rehearse without words first.',
      },
      {
        caso: 'When the bus arrives both move and one hides the other’s gesture. How could you clear the action without moving the camera?',
        razonamiento:
          'Mark the last spot where Rosa’s hand is visible. Ask Ana to wait for the hand to rise before crossing or shift her route half a step deeper into the frame. Check through the viewfinder. Timing can solve a spatial overlap.',
      },
      {
        caso: 'Ana looks right and the bus enters from the left. Is that a composition mistake?',
        razonamiento:
          'It depends on who should discover it first. Space on the left lets us spot the bus behind Ana. To share her discovery leave room in the direction of her gaze and bring the bus in there. What changes is who knows what and when.',
      },
    ],
    meaning: [
      {
        caso: 'Two groups see the same face after different shots, an empty seat or boots in the rain. How would you gather impressions without suggesting an emotion?',
        razonamiento:
          'Ask “What do you think she just saw, and what might she do next?” Record answers before showing the other version. Asking whether she is sad already suggests a reading. If viewers disagree, find out which details each used as evidence.',
      },
      {
        caso: 'A card goes through the factory time clock. Cut to a ticket entering a validator. What connection can you build between work and transport?',
        razonamiento:
          'Match the direction of movement and the clunk of both machines. The formal resemblance links two places and raises a question about where control over working time ends. Hold the second shot until we see Ana pay and the cost of travel enters the argument too.',
      },
      {
        caso: 'A queue of workers is followed by an empty bus. Does that establish that management ordered it to leave early?',
        razonamiento:
          'We can observe a contrast between demand and empty seats. The accusation needs evidence of the timetable, the actual departure and who made the decision. Propose a shot that supplies one of these facts and explain what remains open.',
      },
    ],
  },
  gl: {
    camera: [
      {
        caso: 'Ana corre cara ao último autobús. Que ten que entrar no plano para calcular se chega?',
        razonamiento:
          'Encadra a Ana, a parada e o treito de rúa que as separa. Deixa que avance uns pasos sen cortar para ver como diminúe a distancia. Un primeiro plano da respiración comunica esforzo, pero quítanos a medida do traxecto.',
      },
      {
        caso: 'Desde a beirarrúa fas zoom para ler o destino do autobús. Que pasa se unha columna tapa o letreiro?',
        razonamiento:
          'A columna seguirá tapándoo. O zoom amplía o que xa se ve desde ese punto. Despraza a cámara a un lado ata descubrir o letreiro. Acabas de resolver un problema de posición que a óptica por si soa non podía resolver.',
      },
      {
        caso: 'Queres que o autobús pareza ir pegado a Ana. Desde onde rodarías se ambos están quietos e separados varios metros?',
        razonamiento:
          'Coloca a Ana entre a cámara e o autobús. Recúa e alonga a focal ata recuperar o tamaño de Ana. A distancia extra pesa máis en proporción para Ana porque estaba máis preto. O autobús gaña tamaño relativo e o oco parece pecharse.',
      },
    ],
    script: [
      {
        caso: '«Rosa sabe que hoxe non haberá outro autobús». Como escribirías ese dato para rodalo sen narrador?',
        razonamiento:
          'Rosa segue co dedo a última liña do horario. Mira o reloxo. Na calzada acéndense os intermitentes do autobús. O xesto selecciona o dato, o reloxo marca a urxencia e as luces anuncian unha posible saída.',
      },
      {
        caso: 'Ana quere que o condutor agarde polas que quedaron atrás. Que diferenza hai entre engadir chuvia e pechar as portas?',
        razonamiento:
          'A chuvia crea unha condición da contorna. As portas pechadas cortan o contacto directo co condutor. A chuvia tamén sería un obstáculo se borrase o aviso que Ana tenta amosarlle polo cristal. Pregunta que acción concreta queda impedida.',
      },
      {
        caso: 'Ana xa está dentro e Rosa segue na beirarrúa. Escribe dous finais que se distingan por unha soa acción de Ana.',
        razonamiento:
          'Nun, Ana valida o billete e avanza polo corredor. O autobús arranca. Noutro, baixa de novo e queda con Rosa. O autobús tamén arranca. Repetir a saída do vehículo permite ver que relación cambiou.',
      },
    ],
    edit: [
      {
        caso: 'Monta tres planos de dous segundos cada un. Primeiro as botas que corren, logo a porta e por último o reloxo. Onde gañarías un segundo de suspense sen alongar a escena?',
        razonamiento:
          'Proba con un, tres e dous segundos. O corte rápido das botas dá impulso e o segundo extra sobre a porta fainos agardar polo peche. As dúas montaxes duran seis segundos. O ritmo depende de como se reparte o tempo e do que esperamos ver.',
      },
      {
        caso: 'Rosa ergue a man para parar o autobús. Como pasarías dun plano xeral a un próximo sen que pareza que saúda dúas veces?',
        razonamiento:
          'Corta cando a man cruza o ombreiro e retoma o xesto a unha altura e velocidade parecidas. É un raccord de movemento. Se volves ao brazo caído repites a acción. Se saltas ao brazo erguido eliminas parte do xesto. Proba os tres cortes e observa onde cae o acento.',
      },
      {
        caso: 'A empresa promete transporte para toda a quenda. Como farías que o público descubrise unha contradición antes que Ana?',
        razonamiento:
          'Tras o cartel, amosa o autobús baleiro saíndo. Volve a Ana e ás compañeiras, aínda dentro da fábrica, agardando pola serea. Sabemos algo que elas ignoran. Se reservas a saída do autobús para o final, o descubrimento achégase ao das traballadoras.',
      },
    ],
    lighting: [
      {
        caso: 'Unha marquesiña ilumina a parada. Onde colocarías a Rosa para que se lean os labios cando di «agarda»?',
        razonamiento:
          'Achega a dirección da luz á da cámara e pídelle a Rosa que mire cara a ela. Comproba o labio superior e a sombra baixo o nariz. Mesmo unha luz frontal pode deixar a boca ás escuras se chega desde moi arriba. Importan a dirección horizontal e a altura.',
      },
      {
        caso: 'Queres unha silueta clara ao subir ao autobús, pero o abrigo confúndese co asento. Que cambiarías antes de engadir outro foco?',
        razonamiento:
          'Busca un encadre onde o bordo do abrigo caia sobre a xanela iluminada. O contorno lese pola diferenza co fondo inmediato. Percorre coa vista cabeza, ombreiros e brazos para detectar onde desaparece a separación.',
      },
      {
        caso: 'Tes unha cartolina branca e media cara de Ana queda en sombra. Como decides canto achegala?',
        razonamiento:
          'Colócaa no lado escuro, orientada para devolver parte da luz principal. Achégaa ata ver o ollo e retíraa un pouco se as meixelas se igualan demasiado. No simulador cambia só o recheo e busca ese punto. A porcentaxe é unha referencia do exercicio.',
      },
    ],
    sound: [
      {
        caso: 'Oímos música sobre a parada baleira. Logo o condutor baixa o volume da radio e a música apágase. Cambiou a orixe do son?',
        razonamiento:
          'Puido ser a radio desde o primeiro momento. O que cambia é a información que recibe o público. Un son pode pertencer ao mundo da escena aínda que non vexamos a fonte. Distingue quen pode oílo do que amosa o encadre.',
      },
      {
        caso: 'Sen amosar o autobús, como farías oír que primeiro se achega e logo marcha sen parar?',
        razonamiento:
          'Fai medrar o motor baixo o ruído estable da rúa. Deixa que o tape un instante e volve descubrir a rúa cando o motor se afaste. Omitir a freada e a apertura das portas tamén conta algo. Percibimos a ausencia porque agardabamos eses sons.',
      },
      {
        caso: 'A imaxe cambia da parada ao interior no segundo catro. Como farías unha versión en J e outra en L?',
        razonamiento:
          'En J, introduce a máquina dos billetes no segundo tres, mentres seguimos fóra. En L, deixa que a protesta de Rosa na parada se oia ata o segundo cinco, xa dentro. Debuxa unha raia no catro e comproba que son a cruza e de onde vén.',
      },
    ],
    staging: [
      {
        caso: 'Dúas actrices agardan polo último autobús. Que indicacións distintas darías para crear tensión sen pedirlles que discutan?',
        razonamiento:
          'A Ana, «consegue que Rosa sente para descansar». A Rosa, «mantén a Ana de pé para que o condutor vos vexa». Ambas queren coidar da outra. O banco convértese no lugar onde chocan as estratexias. Ensaia primeiro sen palabras.',
      },
      {
        caso: 'Ao chegar o autobús móvense as dúas e unha tapa o xesto da outra. Como despexarías a acción coa cámara fixa?',
        razonamiento:
          'Marca onde se ve por última vez a man de Rosa. Pídelle a Ana que agarde a que a man suba antes de cruzar ou despraza o seu percorrido medio paso cara ao fondo. Repite desde o visor. A coordinación no tempo pode resolver unha superposición espacial.',
      },
      {
        caso: 'Ana mira á dereita e o autobús chega pola esquerda. É un erro de composición?',
        razonamiento:
          'Depende de quen deba descubrilo primeiro. Con espazo libre á esquerda o público ve aparecer o autobús ás costas de Ana. Para compartir o seu descubrimento deixa aire cara a onde mira e fai que chegue por aí. A diferenza é quen sabe que e cando.',
      },
    ],
    meaning: [
      {
        caso: 'Dous grupos ven o mesmo rostro despois de dous planos distintos, un asento baleiro ou unhas botas baixo a chuvia. Como recollerías impresións sen suxerir unha emoción?',
        razonamiento:
          'Pregunta «Que cres que acaba de ver e que podería facer agora?». Anota as respostas antes de amosar a outra versión. Preguntar se está triste xa introduce unha lectura. Se non hai acordo, busca en que detalles se apoiou cada persoa.',
      },
      {
        caso: 'Unha tarxeta pasa polo reloxo de fichar. Corta a un billete que entra na validadora. Que relación podes construír entre fábrica e transporte?',
        razonamiento:
          'Fai coincidir o sentido do movemento e o golpe das dúas máquinas. A semellanza formal une dous lugares e permite preguntar onde remata o control do tempo de traballo. Se prolongas o segundo plano ata ver que Ana paga a viaxe, aparece tamén a cuestión do custo.',
      },
      {
        caso: 'Tras unha fila de traballadoras vemos un autobús baleiro. Abonda para afirmar que a empresa mandou saír antes de hora?',
        razonamiento:
          'Podemos observar o contraste entre necesidade e prazas baleiras. Para soster a acusación farían falta datos sobre o horario, a saída real e quen tomou a decisión. Propón un plano que achegue un deses datos e explica que parte da hipótese segue aberta.',
      },
    ],
  },
  eu: {
    camera: [
      {
        caso: 'Ana azken autobusa hartzera doa korrika. Zer sartu behar da planoan garaiz iritsiko ote den jakiteko?',
        razonamiento:
          'Erakutsi Ana, geltokia eta bien arteko kale zatia. Utzi pauso batzuk egiten moztu gabe, tartea nola txikitzen den ikusteko. Arnasa lehen planoan erakusteak ahalegina adierazten du, baina ibilbidearen neurria galtzen dugu.',
      },
      {
        caso: 'Espaloitik zooma egiten duzu autobusaren norakoa irakurtzeko. Zer gertatzen da zutabe batek kartela estaltzen badu?',
        razonamiento:
          'Zutabeak estaltzen jarraituko du. Zoomak puntu horretatik ikus daitekeena handitzen du. Mugitu kamera albo batera kartela agertu arte. Optikak bere kabuz konpondu ezin zuen kokapen arazo bat konpondu duzu.',
      },
      {
        caso: 'Autobusa Anaren atzean oso gertu dagoela iradoki nahi duzu. Nondik filmatuko zenuke biak geldirik badaude eta tartean hainbat metro badaude?',
        razonamiento:
          'Jarri Ana kameraren eta autobusaren artean. Egin atzera eta luzatu fokala Anaren tamaina berreskuratu arte. Gertuago zegoenez, Anarekiko distantzia proportzio handiagoan handitu da. Autobusa handiagoa da orain Anaren aldean, eta tartea txikiagoa dirudi.',
      },
    ],
    script: [
      {
        caso: '«Rosak badaki gaur ez dela beste autobusik egongo». Nola idatziko zenuke datu hori narratzailerik gabe filmatzeko?',
        razonamiento:
          'Rosak hatzarekin jarraitzen dio ordutegiko azken lerroari. Erlojuari begiratzen dio. Galtzadan autobusaren keinukariak pizten dira. Keinuak datua hautatzen du, erlojuak presa adierazten du eta argiek irteera iragartzen dute.',
      },
      {
        caso: 'Anak gidariak atzean geratu direnei itxarotea nahi du. Zer alde dago euria gehitzearen eta ateak ixtearen artean?',
        razonamiento:
          'Euriak inguruko baldintza bat sortzen du. Ate itxiek gidariarekiko harreman zuzena eteten dute. Euria ere oztopo izan daiteke Anak kristaletik erakutsi nahi duen oharra ezabatzen badu. Zein ekintza zehatz eragozten du?',
      },
      {
        caso: 'Ana barruan dago eta Rosa espaloian. Idatzi Anaren ekintza bakarrean bereizten diren bi amaiera.',
        razonamiento:
          'Batean Anak txartela balioztatu eta korridorean aurrera egiten du. Autobusa abiatu da. Bestean berriro jaitsi eta Rosarekin geratzen da. Autobusa abiatu da orduan ere. Ibilgailuaren irteera errepikatzeak argi erakusten du zein harreman aldatu den.',
      },
    ],
    edit: [
      {
        caso: 'Muntatu bi segundoko hiru plano. Lehenik botak korrika, gero atea eta azkenik erlojua. Non irabaziko zenuke suspense segundo bat eszena luzatu gabe?',
        razonamiento:
          'Probatu segundo bat, hiru eta bi. Botetatik azkar mozteak bultzada ematen du eta atearen segundo gehigarriak itxieraren zain jartzen gaitu. Bi muntaketek sei segundo irauten dute. Erritmoa denboraren banaketaren eta ikustea espero dugunaren araberakoa da.',
      },
      {
        caso: 'Rosak eskua altxatzen du autobusa geldiarazteko. Nola igaroko zinateke plano orokorretik hurbilagoko batera bi aldiz agurtzen duela iradoki gabe?',
        razonamiento:
          'Moztu eskua sorbaldaren gainetik igarotzean eta jarraitu keinua antzeko altueran eta abiaduran. Mugimenduaren jarraitutasuna da. Besoa jaitsita erakutsiz gero ekintza errepikatzen da. Zuzenean goian erakutsiz gero keinuaren zati bat galtzen da. Probatu hirurak.',
      },
      {
        caso: 'Enpresak txanda osoarentzako garraioa agindu du. Nola erakutsiko zenioke kontraesana publikoari Ana ohartu aurretik?',
        razonamiento:
          'Kartelaren ondoren erakutsi autobus hutsa abiatzen. Itzuli Anarengana eta haren lankideengana, oraindik lantegian sirenaren zain. Haiek ez dakiten zerbait dakigu. Irteera amaierarako gordetzen baduzu, haiekin batera egingo dugu aurkikuntza.',
      },
    ],
    lighting: [
      {
        caso: 'Markesinako argiak geltokia argitzen du. Non jarriko zenuke Rosa «itxaron» dioenean ezpainak irakurtzeko?',
        razonamiento:
          'Hurbildu argiaren norabidea kameraren ardatzera eta eskatu Rosari kamerara begiratzeko. Begiratu goiko ezpainari eta sudur azpiko itzalari. Aurreko argiak ere ahoa ilun utz dezake oso goitik badator. Altuerak ere badu eragina.',
      },
      {
        caso: 'Silueta garbia nahi duzu autobusera igotzean, baina berokia eserlekuarekin nahasten da. Zer aldatuko zenuke beste foku bat jarri aurretik?',
        razonamiento:
          'Bilatu berokiaren ertza leiho argiaren gainean kokatzen duen enkoadraketa. Atzean dagoen hondoarekiko aldeari esker ikusten dugu ertza. Jarraitu buruaren, sorbalden eta besoen ingurua begiekin bereizketa non galtzen den aurkitzeko.',
      },
      {
        caso: 'Kartoi mehe zuri bat duzu eta Anaren aurpegi erdia itzalean dago. Zenbat hurbilduko zenuke kartoia?',
        razonamiento:
          'Jarri alde ilunean argi nagusiaren zati bat itzultzeko moduan. Hurbildu begia ikusi arte eta urrundu pixka bat bi masailak gehiegi berdintzen badira. Simulagailuan aldatu betetze argia bakarrik. Ehunekoa ariketarako erreferentzia da.',
      },
    ],
    sound: [
      {
        caso: 'Geltoki hutsa ikustean musika entzuten dugu. Gidariak irratiaren bolumena jaitsi eta musika isildu da. Iturria aldatu al da?',
        razonamiento:
          'Hasieratik izan daiteke irratia. Ikusleek duten informazioa aldatu da. Soinua istorioaren mundukoa izan daiteke iturria oraindik ikusi gabe ere. Bereizi nork entzun dezakeen eta zer ikusten dugun.',
      },
      {
        caso: 'Autobusa erakutsi gabe, nola entzungo genuke hurbildu eta gelditu gabe alde egiten duela?',
        razonamiento:
          'Igo motorraren hotsa kaleko zarata egonkorraren azpian. Utzi kalea une batez estaltzen eta entzunarazi berriro motorra urruntzean. Balaztak eta ateak irekitzea ez entzuteak ere zerbait kontatzen du. Espero genituelako sumatzen dugu falta.',
      },
      {
        caso: 'Laugarren segundoan geltokitik barrura aldatzen da irudia. Nola egingo zenituzke J eta L mozketak?',
        razonamiento:
          'J bertsioan sartu txartel makinaren soinua hirugarren segundoan, kanpoan gaudela. L bertsioan utzi geltokiko Rosaren protesta bosgarren segundora arte entzuten, barruan gaudela. Marraztu lerro bat laugarrenean eta egiaztatu zein soinuk zeharkatzen duen eta nondik datorren.',
      },
    ],
    staging: [
      {
        caso: 'Bi aktore azken autobusaren zain daude. Zein argibide emango zenizkieke tentsioa sortzeko eztabaidatzeko eskatu gabe?',
        razonamiento:
          'Anari, «lortu Rosa eser dadila atseden hartzeko». Rosari, «mantendu Ana zutik gidariak ikus zaitzaten». Biek bestea zaindu nahi dute. Bankuan egiten dute talka bien estrategiek. Entseatu lehenik hitzik gabe.',
      },
      {
        caso: 'Autobusa iristean biak mugitu eta batek bestearen keinua estaltzen du. Nola argituko zenuke ekintza kamera finkoarekin?',
        razonamiento:
          'Markatu Rosaren eskua azken aldiz ikusten den lekua. Eskatu Anari eskua altxatu arte itxaroteko gurutzatu aurretik edo mugitu haren ibilbidea pauso erdi hondorantz. Egiaztatu bisorean. Denborak koordinatuta gainezartzea konpon daiteke.',
      },
      {
        caso: 'Anak eskuinera begiratzen du eta autobusa ezkerretik dator. Konposizio akatsa al da?',
        razonamiento:
          'Nork ikusi behar du lehenago? Ezkerrean tokia utziz gero ikusleak autobusa Anaren bizkarrean agertzen ikusiko du. Anarekin batera aurkitzeko, utzi tartea begiradaren norabidean eta sartu autobusa handik. Nork zer eta noiz dakien aldatzen da.',
      },
    ],
    meaning: [
      {
        caso: 'Bi taldek aurpegi bera ikusten dute bi plano desberdinen ondoren, eserleku huts bat edo botak euripean. Nola bilduko zenituzke iritziak emoziorik iradoki gabe?',
        razonamiento:
          'Galdetu «Zer uste duzu ikusi berri duela eta zer egin lezake orain?». Idatzi erantzunak beste bertsioa erakutsi aurretik. Triste dagoen galdetzeak irakurketa bat iradokitzen du. Ados ez badaude, bilatu bakoitzak aipatzen dituen xehetasunak.',
      },
      {
        caso: 'Txartel bat lantegiko fitxatzeko makinatik igarotzen da. Moztu autobus txartela balioztatzeko makinara. Zer lotura eraiki dezakezu lantegiaren eta garraioaren artean?',
        razonamiento:
          'Lotu mugimenduaren norabidea eta bi makinen kolpea. Antzekotasun formalak bi leku elkartzen ditu eta lan denboraren kontrola non amaitzen den galdetzeko aukera ematen du. Bigarren planoa Anak bidaia ordaindu arte luzatuz gero kostua ere agertzen da.',
      },
      {
        caso: 'Langileen ilararen ondoren autobus hutsa ikusiko dugu. Nahikoa al da enpresak ordua baino lehen irteteko agindu duela baieztatzeko?',
        razonamiento:
          'Beharraren eta eserleku hutsen arteko kontrastea ikus dezakegu. Salaketa egiteko ordutegia, benetako irteera eta erabakia nork hartu duen jakin beharko genuke. Proposatu datu horietako bat emango duen plano bat eta azaldu zer geratzen den argitu gabe.',
      },
    ],
  },
  ca: {
    camera: [
      {
        caso: 'L’Ana corre cap a l’últim autobús. Què ha d’entrar al pla per calcular si hi arribarà a temps?',
        razonamiento:
          'Enquadra l’Ana, la parada i el tram de carrer que les separa. Deixa que avanci unes passes sense tallar per veure com disminueix la distància. Un primer pla de la respiració comunica esforç, però ens treu la mesura del trajecte.',
      },
      {
        caso: 'Des de la vorera fas zoom per llegir la destinació de l’autobús. Què passa si una columna tapa el rètol?',
        razonamiento:
          'La columna el continuarà tapant. El zoom amplia el que ja es veu des d’aquell punt. Desplaça la càmera a un costat fins a descobrir el rètol. Acabes de resoldre un problema de posició que l’òptica tota sola no podia resoldre.',
      },
      {
        caso: 'Vols que sembli que l’autobús trepitja els talons de l’Ana. Des d’on rodaries si tots dos estan quiets i separats uns quants metres?',
        razonamiento:
          'Col·loca l’Ana entre la càmera i l’autobús. Retrocedeix i allarga la focal fins a recuperar la mida de l’Ana. La distància afegida pesa més en proporció per a l’Ana, que era més a prop. L’autobús guanya mida relativa i el buit sembla tancar-se.',
      },
    ],
    script: [
      {
        caso: '«La Rosa sap que avui no hi haurà cap més autobús». Com escriuries aquesta dada per rodar-la sense narrador?',
        razonamiento:
          'La Rosa segueix amb el dit l’última línia de l’horari. Mira el rellotge. A la calçada s’encenen els intermitents de l’autobús. El gest selecciona la dada, el rellotge fixa la urgència i els llums anuncien una possible sortida.',
      },
      {
        caso: 'L’Ana vol que el conductor esperi les que s’han quedat enrere. Quina diferència hi ha entre afegir pluja i tancar les portes?',
        razonamiento:
          'La pluja crea una condició de l’entorn. Les portes tancades tallen el contacte directe amb el conductor. La pluja també podria ser un obstacle si esborra l’avís que l’Ana intenta ensenyar-li pel vidre. Pregunta’t quina acció concreta queda impedida.',
      },
      {
        caso: 'L’Ana ja és dins i la Rosa continua a la vorera. Escriu dos finals que es distingeixin per una sola acció de l’Ana.',
        razonamiento:
          'En un, l’Ana valida el bitllet i avança pel passadís. L’autobús arrenca. En l’altre, torna a baixar i es queda amb la Rosa. L’autobús també arrenca. Repetir la sortida del vehicle permet veure quina relació ha canviat.',
      },
    ],
    edit: [
      {
        caso: 'Munta tres plans de dos segons cadascun. Primer les botes que corren, després la porta i finalment el rellotge. On guanyaries un segon de suspens sense allargar l’escena?',
        razonamiento:
          'Prova amb un, tres i dos segons. El tall ràpid de les botes dona impuls i el segon extra sobre la porta ens fa esperar que es tanqui. Els dos muntatges duren sis segons. El ritme depèn de com es reparteix el temps i del que esperem veure.',
      },
      {
        caso: 'La Rosa aixeca la mà per aturar l’autobús. Com passaries d’un pla general a un de proper sense que sembli que saluda dues vegades?',
        razonamiento:
          'Talla quan la mà passa per l’espatlla i reprèn el gest a una altura i velocitat semblants. És un ràcord de moviment. Si tornes al braç abaixat repeteixes l’acció. Si saltes directament al braç alçat elimines part del gest. Prova els tres talls i fixa’t on cau l’accent.',
      },
      {
        caso: 'L’empresa promet transport per a tot el torn. Com faries que el públic descobrís una contradicció abans que l’Ana?',
        razonamiento:
          'Després del cartell mostra l’autobús buit que se’n va. Torna a l’Ana i les companyes, encara dins de la fàbrica esperant la sirena. Sabem una cosa que elles ignoren. Si reserves la sortida de l’autobús per al final, el descobriment s’acosta al de les treballadores.',
      },
    ],
    lighting: [
      {
        caso: 'Una marquesina il·lumina la parada. On posaries la Rosa perquè se li puguin llegir els llavis quan diu «espera»?',
        razonamiento:
          'Acosta la direcció de la llum a la de la càmera i demana a la Rosa que hi miri. Comprova el llavi superior i l’ombra sota el nas. Fins i tot una llum frontal pot deixar la boca a les fosques si ve de molt amunt. Importen la direcció horitzontal i l’altura.',
      },
      {
        caso: 'Vols una silueta clara en pujar a l’autobús, però l’abric es confon amb el seient. Què canviaries abans d’afegir un altre focus?',
        razonamiento:
          'Busca un enquadrament on la vora de l’abric quedi sobre la finestra il·luminada. El contorn es llegeix per la diferència amb el fons immediat. Recorre amb la vista el cap, les espatlles i els braços per detectar on desapareix la separació.',
      },
      {
        caso: 'Tens una cartolina blanca i mitja cara de l’Ana queda a l’ombra. Com decideixes quant l’has d’acostar?',
        razonamiento:
          'Col·loca-la al costat fosc, orientada per retornar part de la llum principal. Acosta-la fins que vegis l’ull i retira-la una mica si les galtes s’igualen massa. Al simulador canvia només el farciment i busca aquest punt. El percentatge és una referència de l’exercici.',
      },
    ],
    sound: [
      {
        caso: 'Sentim música sobre la parada buida. Després el conductor abaixa el volum de la ràdio i la música s’apaga. Ha canviat l’origen del so?',
        razonamiento:
          'Pot haver estat la ràdio des del primer moment. El que canvia és la informació que rep el públic. Un so pot pertànyer al món de l’escena encara que no en vegem la font. Distingeix qui el pot sentir del que mostra l’enquadrament.',
      },
      {
        caso: 'Sense mostrar l’autobús, com faries sentir que primer s’acosta i després marxa sense aturar-se?',
        razonamiento:
          'Fes créixer el motor sota el soroll estable del carrer. Deixa que el tapi un instant i torna a descobrir el carrer quan el motor s’allunyi. Ometre la frenada i l’obertura de portes també explica alguna cosa. Percebem l’absència perquè esperàvem aquests sons.',
      },
      {
        caso: 'La imatge canvia de la parada a l’interior al segon quatre. Com faries una versió en J i una en L?',
        razonamiento:
          'En J, introdueix la màquina dels bitllets al segon tres, mentre encara som fora. En L, deixa que la protesta de la Rosa a la parada se senti fins al segon cinc, ja a dins. Dibuixa una ratlla al quatre i comprova quin so la travessa i d’on ve.',
      },
    ],
    staging: [
      {
        caso: 'Dues actrius esperen l’últim autobús. Quines indicacions diferents donaries per crear tensió sense demanar-los que discuteixin?',
        razonamiento:
          'A l’Ana, «aconsegueix que la Rosa segui per descansar». A la Rosa, «mantén l’Ana dreta perquè el conductor us vegi». Totes dues volen cuidar l’altra. El banc es converteix en el lloc on xoquen les estratègies. Assaja primer sense paraules.',
      },
      {
        caso: 'Quan arriba l’autobús es mouen totes dues i una tapa el gest de l’altra. Com aclariries l’acció amb la càmera fixa?',
        razonamiento:
          'Marca on es veu per última vegada la mà de la Rosa. Demana a l’Ana que esperi que la mà pugi abans de creuar o desplaça el recorregut mig pas cap al fons. Comprova-ho des del visor. La coordinació en el temps pot resoldre una superposició espacial.',
      },
      {
        caso: 'L’Ana mira cap a la dreta i l’autobús arriba per l’esquerra. És un error de composició?',
        razonamiento:
          'Depèn de qui l’hagi de descobrir primer. Amb espai lliure a l’esquerra, el públic veu aparèixer l’autobús a l’esquena de l’Ana. Per compartir-ne el descobriment, deixa aire cap on mira i fes que arribi per allà. La diferència és qui sap què i quan.',
      },
    ],
    meaning: [
      {
        caso: 'Dos grups veuen el mateix rostre després de dos plans diferents, un seient buit o unes botes sota la pluja. Com recolliries les impressions sense suggerir cap emoció?',
        razonamiento:
          'Pregunta «Què creus que acaba de veure i què podria fer ara?». Anota les respostes abans de mostrar l’altra versió. Preguntar si està trista ja introdueix una lectura. Si no hi ha acord, busca quins detalls ha fet servir cada persona.',
      },
      {
        caso: 'Una targeta passa pel rellotge de fitxar. Talla a un bitllet que entra a la validadora. Quina relació pots construir entre fàbrica i transport?',
        razonamiento:
          'Fes coincidir el sentit del moviment i el cop de les dues màquines. La semblança formal uneix dos llocs i permet preguntar on acaba el control del temps de treball. Si allargues el segon pla fins que veiem que l’Ana paga el viatge, també hi apareix el cost.',
      },
      {
        caso: 'Després d’una fila de treballadores veiem un autobús buit. N’hi ha prou per afirmar que l’empresa ha ordenat que sortís abans d’hora?',
        razonamiento:
          'Podem observar el contrast entre necessitat i places buides. Per sostenir l’acusació caldrien dades sobre l’horari, la sortida real i qui ha pres la decisió. Proposa un pla que aporti una d’aquestes dades i explica quina part de la hipòtesi continua oberta.',
      },
    ],
  },
};
