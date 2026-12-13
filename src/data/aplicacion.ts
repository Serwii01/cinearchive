import type { Lang } from '../i18n/ui';
import type { Leccion } from '../lib/aprendizaje';

type Caso = {
  pregunta: string;
  opciones: [string, string, string];
  explicacion: string;
};

// Un caso por tema, en el mismo orden que en fundamentos para enlazar el repaso.
export const aplicacion: Record<Lang, Record<Leccion, [Caso, Caso, Caso]>> = {
  es: {
    camera: [
      {
        pregunta: 'Ana entrega una llave a la altura de la cintura. ¿Qué encuadre permite ver el intercambio y su expresión con claridad?',
        opciones: ['Primer plano del rostro', 'General de la nave', 'Plano medio con las manos en cuadro'],
        explicacion: 'El plano medio reúne el gesto y el rostro sin perder la llave.',
      },
      {
        pregunta: 'Con el trípode fijo a 70 mm cortas los extremos de la pancarta. ¿Cómo los recuperas?',
        opciones: ['Pasar a 35 mm', 'Pasar a 85 mm', 'Subir la cámara'],
        explicacion: 'Una focal menor abre el campo por ambos lados.',
      },
      {
        pregunta: 'Dos retratos tienen la cara del mismo tamaño y el portón parece mayor en el segundo. ¿Qué lo explica?',
        opciones: ['Cambió solo la focal', 'La cámara retrocedió y se alargó la focal', 'Se recortó la primera foto'],
        explicacion: 'Alejarse cambia las proporciones entre planos. La focal compensa el tamaño del rostro.',
      },
    ],
    script: [
      {
        pregunta: '¿Cómo harías audible la duda de Rosa al teléfono?',
        opciones: ['Rosa desconfía', 'Empieza una frase, calla y vuelve a empezar', 'Recuerda la reunión'],
        explicacion: 'El silencio entre dos arranques se puede grabar y medir.',
      },
      {
        pregunta: 'Ana necesita sacar copias del aviso antes del relevo. ¿Qué dato obliga a cambiar de plan?',
        opciones: ['Llueve fuera', 'El relevo empieza a las seis', 'La única impresora se atasca'],
        explicacion: 'La avería corta el camino concreto hacia el objetivo.',
      },
      {
        pregunta: 'Rosa decide parar la cadena. ¿Qué plano muestra el efecto de su decisión?',
        opciones: ['Las cajas dejan de avanzar', 'Su mano se acerca al botón', 'El piloto sigue verde'],
        explicacion: 'El movimiento interrumpido confirma la consecuencia.',
      },
    ],
    edit: [
      {
        pregunta: 'Quieres que el público vea el reloj antes de que Ana gire los ojos. ¿Cuándo cortas al reloj?',
        opciones: ['Antes del giro', 'Al terminar el giro', 'Tras su reacción'],
        explicacion: 'El corte anticipa información que Ana aún no ha buscado.',
      },
      {
        pregunta: 'El candado parece estar en otra calle. ¿Qué añades antes del raccord de mirada?',
        opciones: ['Otro primer plano del candado', 'Un general con Ana y la verja', 'Un plano más largo de sus ojos'],
        explicacion: 'El general fija la posición relativa de quien mira y del objeto.',
      },
      {
        pregunta: 'Tras «Turno de ocho horas», ¿qué imagen cuestiona mejor la promesa?',
        opciones: ['La fachada al amanecer', 'Una tarjeta en blanco', 'Un fichaje de 6 a 18 del mismo día'],
        explicacion: 'Las doce horas registradas entran en conflicto con las ocho anunciadas.',
      },
    ],
    lighting: [
      {
        pregunta: 'En un retrato frontal la nariz proyecta sombra hacia una mejilla. ¿Cómo la centras?',
        opciones: ['Acercar el foco al eje de cámara', 'Mover el foco más al lado', 'Bajar el relleno'],
        explicacion: 'Al centrar el foco, la sombra lateral se reduce.',
      },
      {
        pregunta: 'Quieres reconocer a Ana solo por su silueta. ¿Dónde sitúas la fuente principal?',
        opciones: ['Junto al objetivo', 'Frente a la cara', 'Detrás de Ana'],
        explicacion: 'El contraluz perfila el contorno y deja el rostro en sombra.',
      },
      {
        pregunta: 'Al subir el relleno desaparece la diferencia entre mejillas. ¿Qué ajustas para recuperarla sin mover el foco?',
        opciones: ['Aumentar el relleno', 'Reducir el relleno', 'Acortar la focal'],
        explicacion: 'Menos relleno conserva más sombra en la mejilla opuesta.',
      },
    ],
    sound: [
      {
        pregunta: 'Solo el público oye la música de los créditos. ¿Qué es?',
        opciones: ['Sonido en campo', 'Música extradiegética', 'Voz de un personaje'],
        explicacion: 'La música queda fuera del mundo de los personajes.',
      },
      {
        pregunta: 'Oímos un martillo. Al girar la cámara vemos cómo golpea. ¿Qué cambia?',
        opciones: ['La fuente pasa a estar en campo', 'El sonido deja de ser diegético', 'Aparece un corte en J'],
        explicacion: 'La fuente ya existía en la escena. Ahora también se ve.',
      },
      {
        pregunta: 'La imagen cambia a los 2 s y el tictac del primer plano cesa a los 3 s. ¿Qué enlace hay?',
        opciones: ['J de un segundo', 'Corte simultáneo', 'L de un segundo'],
        explicacion: 'El sonido saliente continúa un segundo sobre la nueva imagen.',
      },
    ],
    staging: [
      {
        pregunta: 'La actriz pide una tarea para ensayar la urgencia. ¿Qué le propones?',
        opciones: ['Siente más prisa', 'Parece nerviosa', 'Alcanza a Rosa antes de que salga'],
        explicacion: 'Hay una meta física y un límite que permiten probar gestos distintos.',
      },
      {
        pregunta: '¿Qué cambio modifica la puesta en escena sin tocar cámara ni montaje?',
        opciones: ['Situar a Rosa entre Ana y la salida', 'Acortar el plano', 'Ampliar la focal'],
        explicacion: 'La posición de Rosa convierte su cuerpo en un obstáculo.',
      },
      {
        pregunta: 'Rosa sigue junto a Ana pero mira la puerta. ¿Qué prepara esa mirada?',
        opciones: ['Un cambio de focal', 'Una posible salida', 'Un salto temporal seguro'],
        explicacion: 'La mirada dirige la atención hacia una acción posible.',
      },
    ],
    meaning: [
      {
        pregunta: 'En la segunda versión cambian el plano central y la sonrisa de Ana. ¿Qué impide aislar el efecto Kuleshov?',
        opciones: ['La sonrisa también cambia', 'Hay tres planos', 'Falta diálogo'],
        explicacion: 'La interpretación de la actriz introduce una segunda variable.',
      },
      {
        pregunta: 'Fila, engranaje, fila. ¿Qué idea surge de la yuxtaposición?',
        opciones: ['La hora exacta de entrada', 'La ubicación del taller', 'El trabajo organizado como una máquina'],
        explicacion: 'La repetición de cuerpos y dientes permite construir la analogía.',
      },
      {
        pregunta: '¿Qué afirmación va más allá de lo que prueba la imagen de una fila junto a un reloj?',
        opciones: ['El corte asocia espera y tiempo', 'Todas han decidido dimitir', 'La fila puede sugerir demora'],
        explicacion: 'La dimisión exige indicios de una decisión que esos planos no muestran.',
      },
    ],
  },
  en: {
    camera: [
      {
        pregunta: 'Ana hands over a key at waist level. Which shot clearly shows the exchange and her expression?',
        opciones: ['Close-up of her face', 'Wide shot of the hall', 'Medium shot including her hands'],
        explicacion: 'A medium shot keeps the gesture, the face and the key visible together.',
      },
      {
        pregunta: 'At 70 mm the banner is clipped at both ends. With the tripod fixed, how do you recover them?',
        opciones: ['Switch to 35 mm', 'Switch to 85 mm', 'Raise the camera'],
        explicacion: 'A shorter focal length widens the view on both sides.',
      },
      {
        pregunta: 'Two portraits show the face at the same size, but the gate looks larger in the second. Why?',
        opciones: ['Only the focal length changed', 'The camera moved back and the focal length increased', 'The first photo was cropped'],
        explicacion: 'Moving back changes relative sizes in depth. The longer lens restores the size of the face.',
      },
    ],
    script: [
      {
        pregunta: 'How could you make Rosa’s hesitation audible on the phone?',
        opciones: ['Rosa is suspicious', 'She starts a sentence, pauses and starts again', 'She recalls the meeting'],
        explicacion: 'The silence between two starts can be recorded and timed.',
      },
      {
        pregunta: 'Ana needs copies of the notice before shift change. What forces her to change plans?',
        opciones: ['It rains outside', 'The shift starts at six', 'The only printer jams'],
        explicacion: 'The breakdown blocks the specific means of reaching her goal.',
      },
      {
        pregunta: 'Rosa decides to stop the line. Which shot shows the effect of her choice?',
        opciones: ['Boxes stop moving', 'Her hand approaches the button', 'The light stays green'],
        explicacion: 'The interrupted motion confirms the consequence.',
      },
    ],
    edit: [
      {
        pregunta: 'You want viewers to see the clock before Ana turns her eyes. When do you cut to it?',
        opciones: ['Before the glance', 'At the end of the glance', 'After her reaction'],
        explicacion: 'The cut reveals information Ana has yet to seek.',
      },
      {
        pregunta: 'The padlock seems to be on another street. What do you add before the eyeline match?',
        opciones: ['Another close-up of the lock', 'A wide shot of Ana and the gate', 'A longer shot of her eyes'],
        explicacion: 'The wide shot establishes the positions of viewer and object.',
      },
      {
        pregunta: 'After “Eight-hour shift”, which image challenges the promise most clearly?',
        opciones: ['The building at dawn', 'A blank time card', 'A card punched at 6 am and 6 pm on the same day'],
        explicacion: 'The twelve recorded hours conflict with the advertised eight.',
      },
    ],
    lighting: [
      {
        pregunta: 'In a frontal portrait the nose casts a shadow across one cheek. How do you centre it?',
        opciones: ['Bring the key closer to the camera axis', 'Move the key further to the side', 'Reduce fill'],
        explicacion: 'Centring the light reduces the sideways shadow.',
      },
      {
        pregunta: 'You want to recognise Ana only by her silhouette. Where does the key light go?',
        opciones: ['Beside the lens', 'Facing her', 'Behind Ana'],
        explicacion: 'Backlight traces the outline and leaves the face in shadow.',
      },
      {
        pregunta: 'More fill has erased the difference between cheeks. How do you restore it without moving the key?',
        opciones: ['Increase fill', 'Reduce fill', 'Shorten the focal length'],
        explicacion: 'Less fill preserves more shadow on the opposite cheek.',
      },
    ],
    sound: [
      {
        pregunta: 'Only the audience hears the credits music. What is it?',
        opciones: ['On-screen sound', 'Non-diegetic music', 'A character’s voice'],
        explicacion: 'The music exists outside the characters’ world.',
      },
      {
        pregunta: 'We hear a hammer. As the camera turns we see it strike. What changes?',
        opciones: ['The source comes on screen', 'The sound stops being diegetic', 'A J-cut begins'],
        explicacion: 'The source was already in the scene. Now it is visible too.',
      },
      {
        pregunta: 'The image changes at 2 s and the first shot’s ticking stops at 3 s. What is the edit?',
        opciones: ['One-second J-cut', 'Simultaneous cut', 'One-second L-cut'],
        explicacion: 'Outgoing sound continues for one second over the new image.',
      },
    ],
    staging: [
      {
        pregunta: 'The actor asks for a task to rehearse urgency. What do you suggest?',
        opciones: ['Feel more rushed', 'Look nervous', 'Catch Rosa before she leaves'],
        explicacion: 'A physical goal and a deadline allow different gestures.',
      },
      {
        pregunta: 'What changes the staging without touching the camera or edit?',
        opciones: ['Place Rosa between Ana and the exit', 'Shorten the shot', 'Increase the focal length'],
        explicacion: 'Rosa’s position makes her body an obstacle.',
      },
      {
        pregunta: 'Rosa stays beside Ana but looks at the door. What does her gaze set up?',
        opciones: ['A change of lens', 'A possible exit', 'A definite time jump'],
        explicacion: 'Her gaze draws attention to a possible action.',
      },
    ],
    meaning: [
      {
        pregunta: 'Both the middle shot and Ana’s smile change in the second version. What prevents you from isolating the Kuleshov effect?',
        opciones: ['Her smile changes too', 'There are three shots', 'There is no dialogue'],
        explicacion: 'The performance introduces a second variable.',
      },
      {
        pregunta: 'Queue, gear, queue. What idea emerges from the juxtaposition?',
        opciones: ['The exact start time', 'The workshop location', 'Labour organised like a machine'],
        explicacion: 'The repeated bodies and gear teeth suggest an analogy.',
      },
      {
        pregunta: 'Which claim goes beyond the evidence of a queue cut against a clock?',
        opciones: ['The cut links waiting and time', 'Everyone has decided to resign', 'The queue may suggest delay'],
        explicacion: 'Resignation requires evidence of a decision these shots do not show.',
      },
    ],
  },
  gl: {
    camera: [
      {
        pregunta: 'Ana entrega unha chave á altura da cintura. Que encadre amosa ben o intercambio e a súa expresión?',
        opciones: ['Primeiro plano do rostro', 'Xeral da nave', 'Plano medio coas mans no cadro'],
        explicacion: 'O plano medio reúne o xesto e o rostro sen perder a chave.',
      },
      {
        pregunta: 'Co trípode fixo a 70 mm cortas os extremos da pancarta. Como os recuperas?',
        opciones: ['Pasar a 35 mm', 'Pasar a 85 mm', 'Subir a cámara'],
        explicacion: 'Unha focal menor abre o campo polos dous lados.',
      },
      {
        pregunta: 'En dous retratos o rostro mide o mesmo e o portalón parece maior no segundo. Que o explica?',
        opciones: ['Cambiou só a focal', 'A cámara retrocedeu e alongouse a focal', 'Recortouse a primeira foto'],
        explicacion: 'Afastarse cambia as proporcións entre planos. A focal compensa o tamaño do rostro.',
      },
    ],
    script: [
      {
        pregunta: 'Como farías audible a dúbida de Rosa ao teléfono?',
        opciones: ['Rosa desconfía', 'Comeza unha frase, cala e volve empezar', 'Lembra a reunión'],
        explicacion: 'O silencio entre dous arranques pódese gravar e medir.',
      },
      {
        pregunta: 'Ana precisa copias do aviso antes da remuda. Que dato obriga a cambiar de plan?',
        opciones: ['Chove fóra', 'A quenda comeza ás seis', 'Atáscase a única impresora'],
        explicacion: 'A avaría corta o camiño concreto cara ao obxectivo.',
      },
      {
        pregunta: 'Rosa decide parar a cadea. Que plano amosa o efecto da decisión?',
        opciones: ['As caixas deixan de avanzar', 'A súa man achégase ao botón', 'O piloto segue verde'],
        explicacion: 'O movemento interrompido confirma a consecuencia.',
      },
    ],
    edit: [
      {
        pregunta: 'Queres que o público vexa o reloxo antes de que Ana xire os ollos. Cando cortas ao reloxo?',
        opciones: ['Antes do xiro', 'Ao rematar o xiro', 'Tras a reacción'],
        explicacion: 'O corte anticipa información que Ana aínda non buscou.',
      },
      {
        pregunta: 'O cadeado parece estar noutra rúa. Que engades antes do raccord de mirada?',
        opciones: ['Outro primeiro plano do cadeado', 'Un xeral con Ana e a cancela', 'Un plano máis longo dos ollos'],
        explicacion: 'O xeral sitúa a quen mira e o obxecto.',
      },
      {
        pregunta: 'Tras «Quenda de oito horas», que imaxe cuestiona mellor a promesa?',
        opciones: ['A fachada ao amencer', 'Unha tarxeta en branco', 'Unha fichaxe de 6 a 18 do mesmo día'],
        explicacion: 'As doce horas rexistradas entran en conflito coas oito anunciadas.',
      },
    ],
    lighting: [
      {
        pregunta: 'Nun retrato frontal o nariz proxecta sombra cara a unha meixela. Como a centras?',
        opciones: ['Achegar o foco ao eixe da cámara', 'Mover o foco máis ao lado', 'Baixar o recheo'],
        explicacion: 'Ao centrar o foco redúcese a sombra lateral.',
      },
      {
        pregunta: 'Queres recoñecer a Ana só pola silueta. Onde sitúas a fonte principal?',
        opciones: ['Xunto ao obxectivo', 'Fronte á cara', 'Detrás de Ana'],
        explicacion: 'O contraluz perfila o contorno e deixa o rostro en sombra.',
      },
      {
        pregunta: 'Ao subir o recheo desaparece a diferenza entre meixelas. Como a recuperas sen mover o foco?',
        opciones: ['Aumentar o recheo', 'Reducir o recheo', 'Acurtar a focal'],
        explicacion: 'Menos recheo conserva máis sombra na meixela oposta.',
      },
    ],
    sound: [
      {
        pregunta: 'Só o público oe a música dos créditos. Que é?',
        opciones: ['Son en campo', 'Música extradiexética', 'Voz dunha personaxe'],
        explicacion: 'A música queda fóra do mundo das personaxes.',
      },
      {
        pregunta: 'Oímos un martelo. Ao xirar a cámara vemos como golpea. Que cambia?',
        opciones: ['A fonte pasa a estar en campo', 'O son deixa de ser diexético', 'Aparece un corte en J'],
        explicacion: 'A fonte xa existía na escena. Agora tamén se ve.',
      },
      {
        pregunta: 'A imaxe cambia aos 2 s e o tictac do primeiro plano cesa aos 3 s. Que enlace hai?',
        opciones: ['J dun segundo', 'Corte simultáneo', 'L dun segundo'],
        explicacion: 'O son saínte continúa un segundo sobre a nova imaxe.',
      },
    ],
    staging: [
      {
        pregunta: 'A actriz pide unha tarefa para ensaiar a urxencia. Que lle propós?',
        opciones: ['Sente máis présa', 'Parece nerviosa', 'Acada a Rosa antes de que saia'],
        explicacion: 'Hai unha meta física e un límite que permiten probar xestos distintos.',
      },
      {
        pregunta: 'Que cambio modifica a posta en escena sen tocar cámara nin montaxe?',
        opciones: ['Situar a Rosa entre Ana e a saída', 'Acurtar o plano', 'Ampliar a focal'],
        explicacion: 'A posición de Rosa converte o seu corpo nun obstáculo.',
      },
      {
        pregunta: 'Rosa segue xunto a Ana pero mira a porta. Que prepara esa mirada?',
        opciones: ['Un cambio de focal', 'Unha posible saída', 'Un salto temporal seguro'],
        explicacion: 'A mirada dirixe a atención cara a unha acción posible.',
      },
    ],
    meaning: [
      {
        pregunta: 'Na segunda versión cambian o plano central e o sorriso de Ana. Que impide illar o efecto Kuleshov?',
        opciones: ['Tamén cambia o sorriso', 'Hai tres planos', 'Falta diálogo'],
        explicacion: 'A interpretación da actriz introduce unha segunda variable.',
      },
      {
        pregunta: 'Fila, engrenaxe, fila. Que idea xorde da xustaposición?',
        opciones: ['A hora exacta de entrada', 'A localización do taller', 'O traballo organizado como unha máquina'],
        explicacion: 'A repetición de corpos e dentes permite construír a analoxía.',
      },
      {
        pregunta: 'Que afirmación vai alén do que proba unha fila xunto a un reloxo?',
        opciones: ['O corte asocia espera e tempo', 'Todas decidiron dimitir', 'A fila pode suxerir demora'],
        explicacion: 'A dimisión require indicios dunha decisión que eses planos non amosan.',
      },
    ],
  },
  eu: {
    camera: [
      {
        pregunta: 'Anak giltza bat ematen du gerriaren parean. Zein planok erakusten ditu argi trukea eta aurpegiera?',
        opciones: ['Aurpegiaren lehen planoak', 'Nabearen plano orokorrak', 'Eskuak barne hartzen dituen plano ertainak'],
        explicacion: 'Plano ertainak keinua eta aurpegia biltzen ditu giltza galdu gabe.',
      },
      {
        pregunta: '70 mm-rekin pankartaren ertzak moztu dituzu. Tripodea mugitu gabe, nola berreskuratu?',
        opciones: ['35 mm-ra pasatuz', '85 mm-ra pasatuz', 'Kamera altxatuz'],
        explicacion: 'Fokal laburragoak bi aldeetara zabaltzen du eremua.',
      },
      {
        pregunta: 'Bi erretratutan aurpegiak neurri bera du baina ataria handiagoa da bigarrenean. Zergatik?',
        opciones: ['Fokala soilik aldatu da', 'Kamera atzeratu eta fokala luzatu da', 'Lehen argazkia moztu da'],
        explicacion: 'Urruntzeak planoen arteko proportzioak aldatzen ditu. Fokalak aurpegiaren neurria berreskuratzen du.',
      },
    ],
    script: [
      {
        pregunta: 'Nola entzunarazi Rosaren zalantza telefonoz?',
        opciones: ['Rosa ez da fio', 'Esaldia hasi, isildu eta berriro hasten da', 'Bilera gogoratzen du'],
        explicacion: 'Bi hasieren arteko isilunea grabatu eta neur daiteke.',
      },
      {
        pregunta: 'Anak oharraren kopiak behar ditu txanda aldatu aurretik. Zerk behartzen du plana aldatzera?',
        opciones: ['Kanpoan euria ari du', 'Txanda seietan hasten da', 'Inprimagailu bakarra trabatu da'],
        explicacion: 'Matxurak helburura iristeko bidea mozten du.',
      },
      {
        pregunta: 'Rosak katea gelditzea erabaki du. Zer planok erakusten du erabakiaren ondorioa?',
        opciones: ['Kutxak gelditu dira', 'Eskua botoira hurbiltzen du', 'Argiak berde jarraitzen du'],
        explicacion: 'Mugimendua eteteak ondorioa baieztatzen du.',
      },
    ],
    edit: [
      {
        pregunta: 'Ikusleak erlojua Ana begira jarri aurretik ikustea nahi duzu. Noiz moztu erlojuaren planora?',
        opciones: ['Begirada aldatu aurretik', 'Aldaketa amaitzean', 'Erreakzioaren ondoren'],
        explicacion: 'Mozketak Anak oraindik bilatu ez duen informazioa aurreratzen du.',
      },
      {
        pregunta: 'Giltzarrapoa beste kale batean dagoela dirudi. Zer gehitu begirada lotu aurretik?',
        opciones: ['Giltzarrapoaren beste lehen plano bat', 'Ana eta atea biltzen dituen plano orokorra', 'Begien plano luzeagoa'],
        explicacion: 'Plano orokorrak begiratzen duena eta objektua kokatzen ditu.',
      },
      {
        pregunta: '«Zortzi orduko txanda» irakurri ondoren, zerk jartzen du promesa zalantzan?',
        opciones: ['Fatxadak egunsentian', 'Txartel zuri batek', 'Egun bereko 6etatik 18etara bitarteko fitxaketak'],
        explicacion: 'Erregistratutako hamabi orduak iragarritako zortziekin kontrajartzen dira.',
      },
    ],
    lighting: [
      {
        pregunta: 'Aurrez aurreko erretratuan sudurraren itzala masail batean dago. Nola erdiratu?',
        opciones: ['Fokua kameraren ardatzera hurbilduta', 'Fokua albo batera gehiago eramanda', 'Betetze argia jaitsita'],
        explicacion: 'Fokua erdiratzean alboko itzala txikitzen da.',
      },
      {
        pregunta: 'Ana siluetagatik soilik ezagutzea nahi duzu. Non jarri argi nagusia?',
        opciones: ['Objektiboaren ondoan', 'Aurpegiaren aurrean', 'Anaren atzean'],
        explicacion: 'Kontraargiak ertzak marrazten ditu eta aurpegia itzalpean uzten du.',
      },
      {
        pregunta: 'Betetze argiak masailen arteko aldea ezabatu du. Nola berreskuratu fokua mugitu gabe?',
        opciones: ['Betetze argia handituta', 'Betetze argia gutxituta', 'Fokala laburtuta'],
        explicacion: 'Argi gutxiagorekin itzal gehiago geratzen da beste masailean.',
      },
    ],
    sound: [
      {
        pregunta: 'Ikusleek bakarrik entzuten dute kredituetako musika. Zer da?',
        opciones: ['Eremu barruko soinua', 'Musika estradiegetikoa', 'Pertsonaia baten ahotsa'],
        explicacion: 'Musika pertsonaien mundutik kanpo dago.',
      },
      {
        pregunta: 'Mailu bat entzun dugu. Kamera biratzean kolpea ikusi dugu. Zer aldatu da?',
        opciones: ['Iturria eremuan sartu da', 'Soinuak diegetikoa izateari utzi dio', 'J mozketa hasi da'],
        explicacion: 'Iturria eszenan zegoen lehendik. Orain ikusi ere egiten dugu.',
      },
      {
        pregunta: 'Irudia 2 s-an aldatu da eta lehen planoko tik-taka 3 s-an gelditu da. Zer lotura da?',
        opciones: ['Segundo bateko J', 'Aldibereko mozketa', 'Segundo bateko L'],
        explicacion: 'Aurreko soinuak segundo bat irauten du irudi berriaren gainean.',
      },
    ],
    staging: [
      {
        pregunta: 'Aktoreak premia entseatzeko zeregin bat eskatu du. Zer proposatu?',
        opciones: ['Sentitu presa handiagoa', 'Eman urduri zaudela aditzera', 'Harrapatu Rosa irten aurretik'],
        explicacion: 'Helburu fisikoak eta epeak keinu desberdinak probatzeko aukera ematen dute.',
      },
      {
        pregunta: 'Zerk aldatzen du eszenaratzea kamera eta muntaketa ukitu gabe?',
        opciones: ['Rosa Anaren eta irteeraren artean kokatzeak', 'Planoa laburtzeak', 'Fokala luzatzeak'],
        explicacion: 'Kokapen horretan Rosaren gorputza oztopo bihurtzen da.',
      },
      {
        pregunta: 'Rosa Anaren ondoan dago baina ateari begira. Zer prestatzen du begiradak?',
        opciones: ['Fokal aldaketa', 'Balizko irteera', 'Denbora jauzi ziurra'],
        explicacion: 'Begiradak ekintza posible batera bideratzen du arreta.',
      },
    ],
    meaning: [
      {
        pregunta: 'Bigarren bertsioan erdiko planoa eta Anaren irribarrea aldatu dira. Zerk eragozten du Kuleshov efektua bakartzea?',
        opciones: ['Irribarrea ere aldatu da', 'Hiru plano daude', 'Elkarrizketa falta da'],
        explicacion: 'Aktorearen interpretazioak bigarren aldagai bat sartzen du.',
      },
      {
        pregunta: 'Ilara, engranajea, ilara. Zer ideia sortzen da elkarren ondoan jarrita?',
        opciones: ['Sarrerako ordu zehatza', 'Tailerraren kokapena', 'Makina baten moduan antolatutako lana'],
        explicacion: 'Gorputzen eta hortzen errepikapenak analogia sortzeko aukera ematen du.',
      },
      {
        pregunta: 'Zer baieztapen doa ilara eta erlojua elkartzeak frogatzen duenetik harago?',
        opciones: ['Mozketak itxaronaldia eta denbora lotzen ditu', 'Denek lana uztea erabaki dute', 'Ilarak atzerapena iradoki dezake'],
        explicacion: 'Lana uzteko erabakiak plano horietan agertzen ez diren aztarnak behar ditu.',
      },
    ],
  },
  ca: {
    camera: [
      {
        pregunta: 'L’Ana entrega una clau a l’altura de la cintura. Quin enquadrament mostra bé l’intercanvi i l’expressió?',
        opciones: ['Primer pla de la cara', 'General de la nau', 'Pla mitjà amb les mans dins del quadre'],
        explicacion: 'El pla mitjà reuneix el gest i la cara sense perdre la clau.',
      },
      {
        pregunta: 'Amb el trípode fix a 70 mm talles els extrems de la pancarta. Com els recuperes?',
        opciones: ['Passar a 35 mm', 'Passar a 85 mm', 'Apujar la càmera'],
        explicacion: 'Una focal més curta obre el camp per tots dos costats.',
      },
      {
        pregunta: 'En dos retrats la cara té la mateixa mida i el portal sembla més gran al segon. Què ho explica?',
        opciones: ['Només ha canviat la focal', 'La càmera ha reculat i s’ha allargat la focal', 'S’ha retallat la primera foto'],
        explicacion: 'Allunyar-se canvia les proporcions entre plans. La focal compensa la mida de la cara.',
      },
    ],
    script: [
      {
        pregunta: 'Com faries audible el dubte de la Rosa al telèfon?',
        opciones: ['La Rosa desconfia', 'Comença una frase, calla i torna a començar', 'Recorda la reunió'],
        explicacion: 'El silenci entre dos inicis es pot gravar i mesurar.',
      },
      {
        pregunta: 'L’Ana necessita còpies de l’avís abans del relleu. Què l’obliga a canviar de pla?',
        opciones: ['Plou a fora', 'El torn comença a les sis', 'L’única impressora s’encalla'],
        explicacion: 'L’avaria talla el camí concret cap a l’objectiu.',
      },
      {
        pregunta: 'La Rosa decideix aturar la cadena. Quin pla mostra l’efecte de la decisió?',
        opciones: ['Les caixes deixen d’avançar', 'La mà s’acosta al botó', 'El pilot continua verd'],
        explicacion: 'El moviment interromput confirma la conseqüència.',
      },
    ],
    edit: [
      {
        pregunta: 'Vols que el públic vegi el rellotge abans que l’Ana giri els ulls. Quan talles al rellotge?',
        opciones: ['Abans del gir', 'Quan acaba el gir', 'Després de la reacció'],
        explicacion: 'El tall anticipa informació que l’Ana encara no ha buscat.',
      },
      {
        pregunta: 'El cadenat sembla en un altre carrer. Què afegeixes abans del raccord de mirada?',
        opciones: ['Un altre primer pla del cadenat', 'Un general amb l’Ana i la reixa', 'Un pla més llarg dels ulls'],
        explicacion: 'El general situa qui mira i l’objecte.',
      },
      {
        pregunta: 'Després de «Torn de vuit hores», quina imatge qüestiona millor la promesa?',
        opciones: ['La façana de matinada', 'Una targeta en blanc', 'Un fitxatge de 6 a 18 del mateix dia'],
        explicacion: 'Les dotze hores registrades entren en conflicte amb les vuit anunciades.',
      },
    ],
    lighting: [
      {
        pregunta: 'En un retrat frontal el nas projecta ombra cap a una galta. Com la centres?',
        opciones: ['Acostar el focus a l’eix de càmera', 'Moure el focus més al costat', 'Abaixar el farciment'],
        explicacion: 'Centrar el focus redueix l’ombra lateral.',
      },
      {
        pregunta: 'Vols reconèixer l’Ana només per la silueta. On situes la font principal?',
        opciones: ['Al costat de l’objectiu', 'Davant de la cara', 'Darrere de l’Ana'],
        explicacion: 'El contrallum perfila el contorn i deixa la cara a l’ombra.',
      },
      {
        pregunta: 'En augmentar el farciment desapareix la diferència entre galtes. Com la recuperes sense moure el focus?',
        opciones: ['Augmentar el farciment', 'Reduir el farciment', 'Escurçar la focal'],
        explicacion: 'Menys farciment conserva més ombra a la galta oposada.',
      },
    ],
    sound: [
      {
        pregunta: 'Només el públic sent la música dels crèdits. Què és?',
        opciones: ['So en camp', 'Música extradiegètica', 'Veu d’un personatge'],
        explicacion: 'La música queda fora del món dels personatges.',
      },
      {
        pregunta: 'Sentim un martell. En girar la càmera veiem com colpeja. Què canvia?',
        opciones: ['La font passa a estar en camp', 'El so deixa de ser diegètic', 'Apareix un tall en J'],
        explicacion: 'La font ja existia a l’escena. Ara també es veu.',
      },
      {
        pregunta: 'La imatge canvia als 2 s i el tic-tac del primer pla acaba als 3 s. Quin enllaç hi ha?',
        opciones: ['J d’un segon', 'Tall simultani', 'L d’un segon'],
        explicacion: 'El so sortint continua un segon sobre la nova imatge.',
      },
    ],
    staging: [
      {
        pregunta: 'L’actriu demana una tasca per assajar la urgència. Què li proposes?',
        opciones: ['Sent més pressa', 'Sembla nerviosa', 'Atrapa la Rosa abans que surti'],
        explicacion: 'Hi ha un objectiu físic i un límit que permeten provar gestos diferents.',
      },
      {
        pregunta: 'Quin canvi modifica la posada en escena sense tocar càmera ni muntatge?',
        opciones: ['Situar la Rosa entre l’Ana i la sortida', 'Escurçar el pla', 'Allargar la focal'],
        explicacion: 'La posició de la Rosa converteix el cos en un obstacle.',
      },
      {
        pregunta: 'La Rosa continua al costat de l’Ana però mira la porta. Què prepara aquesta mirada?',
        opciones: ['Un canvi de focal', 'Una possible sortida', 'Un salt temporal segur'],
        explicacion: 'La mirada dirigeix l’atenció cap a una acció possible.',
      },
    ],
    meaning: [
      {
        pregunta: 'A la segona versió canvien el pla central i el somriure de l’Ana. Què impedeix aïllar l’efecte Kuleshov?',
        opciones: ['També canvia el somriure', 'Hi ha tres plans', 'Falta diàleg'],
        explicacion: 'La interpretació de l’actriu introdueix una segona variable.',
      },
      {
        pregunta: 'Cua, engranatge, cua. Quina idea sorgeix de la juxtaposició?',
        opciones: ['L’hora exacta d’entrada', 'La ubicació del taller', 'El treball organitzat com una màquina'],
        explicacion: 'La repetició de cossos i dents permet construir l’analogia.',
      },
      {
        pregunta: 'Quina afirmació va més enllà del que prova una cua al costat d’un rellotge?',
        opciones: ['El tall associa espera i temps', 'Tothom ha decidit dimitir', 'La cua pot suggerir demora'],
        explicacion: 'La dimissió exigeix indicis d’una decisió que aquests plans no mostren.',
      },
    ],
  },
};
