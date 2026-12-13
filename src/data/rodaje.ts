import type { Lang } from '../i18n/ui';
import type { Leccion } from '../lib/aprendizaje';

// Cada decisión funciona para un propósito distinto. El mismo índice une objetivo, acción y efecto.
type Variante = { objetivo: string; accion: string; efecto: string };
export const rodaje: Record<Lang, Record<Leccion, [Variante, Variante]>> = {
  es: {
    camera: [
      {
        objetivo: 'Muestra cuánto separa a Ana del autobús.',
        accion: 'Plano general',
        efecto: 'El encuadre incluye a Ana y la puerta. Cuando arranca el autobús, el hueco entre ambos crece.',
      },
      {
        objetivo: 'Haz que se perciba el instante en que Ana mueve los ojos.',
        accion: 'Primer plano',
        efecto: 'Los ojos se mueven a la derecha. Podemos seguir la mirada, pero el autobús queda fuera del encuadre.',
      },
    ],
    script: [
      {
        objetivo: 'El autobús debe irse y Rosa debe quedarse sola.',
        accion: 'Ana sube.',
        efecto: 'Al final solo queda una figura en la acera. La decisión de Ana se entiende por su ausencia.',
      },
      {
        objetivo: 'Mantén la salida del autobús y muestra que Ana renuncia al viaje para acompañar a Rosa.',
        accion: 'Ana vuelve junto a Rosa.',
        efecto: 'El autobús sale igual. La vuelta de Ana transforma la espera de Rosa en una espera compartida.',
      },
    ],
    edit: [
      {
        objetivo: 'Enseña la puerta antes de que Ana desvíe la mirada.',
        accion: 'Corta a 1 s',
        efecto: 'El corte se anticipa al gesto. El público ve el peligro de perder el autobús sin esperar a que Ana lo señale.',
      },
      {
        objetivo: 'Haz que el plano de la puerta responda al movimiento de los ojos de Ana.',
        accion: 'Corta a 2 s',
        efecto: 'Ana mira a la derecha antes del corte. El plano siguiente sugiere qué ha visto. Compara las versiones en 1,8 s.',
      },
    ],
    lighting: [
      {
        objetivo: 'Oculta la expresión y conserva el contorno del pañuelo sobre el cielo.',
        accion: 'Solo contraluz',
        efecto: 'La cara queda en sombra. El cielo claro permite distinguir el borde de la figura.',
      },
      {
        objetivo: 'Recupera la dirección de la mirada sin cambiar el encuadre.',
        accion: 'Añade luz de relleno',
        efecto: 'La luz que vuelve al rostro descubre los ojos. Mira qué ocurre entre el primer segundo y el segundo.',
      },
    ],
    sound: [
      {
        objetivo: 'Anticipa el interior con el pitido de la máquina. La imagen cambia a los 2 s.',
        accion: 'Pitido a 1 s',
        efecto: 'Corte en J. El pitido entra un segundo antes que la imagen de su fuente.',
      },
      {
        objetivo: 'Deja que el ruido de la calle nos acompañe un segundo dentro del autobús.',
        accion: 'Pitido a 3 s',
        efecto: 'Corte en L. El ambiente de la calle persiste hasta el segundo tres, mientras ya vemos la máquina.',
      },
    ],
    staging: [
      {
        objetivo: 'Oculta un instante a Rosa, la del pañuelo amarillo, sin mover la cámara.',
        accion: 'Ana se detiene delante de Rosa',
        efecto: 'Los dos cuerpos se superponen en el eje de cámara. Rosa sigue en la parada aunque dejamos de verla.',
      },
      {
        objetivo: 'Mantén visibles a las dos cuando Ana, de rojo, se detenga.',
        accion: 'Ana se detiene a su lado',
        efecto: 'La segunda marca abre un hueco. Puedes observar la reacción de Rosa sin añadir otro plano.',
      },
    ],
    meaning: [
      {
        objetivo: 'Relaciona el control del tiempo en el trabajo con el viaje de vuelta.',
        accion: 'Reloj de fichar y validadora',
        efecto: 'La tarjeta y el billete entran en dos ranuras. Repetir el gesto une el tiempo de trabajo y el del viaje.',
      },
      {
        objetivo: 'Muestra la contradicción entre quienes esperan y las plazas que salen vacías.',
        accion: 'Parada y asientos vacíos',
        efecto: 'El corte contrapone la espera y las plazas libres. Para saber por qué se fue sin ellas necesitaríamos más pruebas.',
      },
    ],
  },
  en: {
    camera: [
      {
        objetivo: 'Show how far Ana is from the bus.',
        accion: 'Wide shot',
        efecto: 'The frame includes Ana and the door. As the bus pulls away the gap grows.',
      },
      {
        objetivo: 'Make the instant Ana shifts her eyes visible.',
        accion: 'Close-up',
        efecto: 'Her eyes move to the right. We can follow her gaze, but the bus is out of frame.',
      },
    ],
    script: [
      {
        objetivo: 'The bus must leave and Rosa must be left alone.',
        accion: 'Ana boards.',
        efecto: 'Only one figure remains on the pavement. Ana’s absence shows what she chose.',
      },
      {
        objetivo: 'Keep the departure but show Ana giving up the ride to stay with Rosa.',
        accion: 'Ana goes back to Rosa.',
        efecto: 'The bus still leaves. Ana’s return turns Rosa’s wait into a shared one.',
      },
    ],
    edit: [
      {
        objetivo: 'Show the door before Ana shifts her gaze.',
        accion: 'Cut at 1 s',
        efecto: 'The cut anticipates the gesture. We see the risk of missing the bus before Ana signals it.',
      },
      {
        objetivo: 'Make the shot of the door answer Ana’s glance.',
        accion: 'Cut at 2 s',
        efecto: 'Ana looks right before the cut. The next shot suggests what she saw. Compare both versions at 1.8 s.',
      },
    ],
    lighting: [
      {
        objetivo: 'Hide the expression but keep the scarf outlined against the sky.',
        accion: 'Backlight only',
        efecto: 'The face falls into shadow. The bright sky reveals the outline.',
      },
      {
        objetivo: 'Reveal the direction of the gaze without reframing.',
        accion: 'Add fill light',
        efecto: 'Light returned to the face reveals the eyes. Watch what happens between seconds one and two.',
      },
    ],
    sound: [
      {
        objetivo: 'Anticipate the interior with the machine’s beep. The picture cuts at 2 s.',
        accion: 'Beep at 1 s',
        efecto: 'J-cut. The beep starts one second before we see its source.',
      },
      {
        objetivo: 'Let the street noise follow us inside the bus for a second.',
        accion: 'Beep at 3 s',
        efecto: 'L-cut. Street noise continues until the third second, when the machine is already visible.',
      },
    ],
    staging: [
      {
        objetivo: 'Hide Rosa in the yellow scarf for a moment without moving the camera.',
        accion: 'Ana stops in front of Rosa',
        efecto: 'Both bodies line up with the camera. Rosa is still at the stop even though we lose sight of her.',
      },
      {
        objetivo: 'Keep both women visible when Ana, in red, stops.',
        accion: 'Ana stops beside Rosa',
        efecto: 'The second mark opens a gap. You can observe Rosa’s reaction without adding a shot.',
      },
    ],
    meaning: [
      {
        objetivo: 'Connect timekeeping at work with the journey home.',
        accion: 'Time clock and ticket reader',
        efecto: 'A time card and a ticket enter two slots. Repeating the gesture links time at work to time spent travelling.',
      },
      {
        objetivo: 'Show the contrast between people waiting and seats leaving empty.',
        accion: 'Bus stop and empty seats',
        efecto: 'The cut contrasts the wait with the available seats. We need more evidence to know why the bus left without them.',
      },
    ],
  },
  gl: {
    camera: [
      {
        objetivo: 'Amosa a distancia entre Ana e o autobús.',
        accion: 'Plano xeral',
        efecto: 'O encadre inclúe a Ana e a porta. Cando arranca o autobús medra o oco entre ambos.',
      },
      {
        objetivo: 'Fai perceptible o instante en que Ana move os ollos.',
        accion: 'Primeiro plano',
        efecto: 'Os ollos móvense á dereita. Podemos seguir a mirada, pero o autobús queda fóra do encadre.',
      },
    ],
    script: [
      {
        objetivo: 'O autobús ten que marchar e Rosa debe quedar soa.',
        accion: 'Ana sobe.',
        efecto: 'Ao final só queda unha figura na beirarrúa. A ausencia de Ana revela a súa decisión.',
      },
      {
        objetivo: 'Mantén a saída e amosa que Ana renuncia á viaxe para acompañar a Rosa.',
        accion: 'Ana volve onda Rosa.',
        efecto: 'O autobús sae igual. A volta de Ana transforma a espera de Rosa nunha espera compartida.',
      },
    ],
    edit: [
      {
        objetivo: 'Amosa a porta antes de que Ana desvíe a mirada.',
        accion: 'Corta a 1 s',
        efecto: 'O corte adiántase ao xesto. Vemos o perigo de perder o autobús antes de que Ana o sinale.',
      },
      {
        objetivo: 'Fai que o plano da porta responda ao movemento dos ollos de Ana.',
        accion: 'Corta a 2 s',
        efecto: 'Ana mira á dereita antes do corte. O plano seguinte suxire que viu. Compara as versións en 1,8 s.',
      },
    ],
    lighting: [
      {
        objetivo: 'Oculta a expresión e conserva o contorno do pano sobre o ceo.',
        accion: 'Só contraluz',
        efecto: 'A cara queda en sombra. O ceo claro permite distinguir o bordo da figura.',
      },
      {
        objetivo: 'Recupera a dirección da mirada sen cambiar o encadre.',
        accion: 'Engade luz de recheo',
        efecto: 'A luz que volve ao rostro descobre os ollos. Fíxate no que pasa entre os segundos un e dous.',
      },
    ],
    sound: [
      {
        objetivo: 'Anticipa o interior co asubío da máquina. A imaxe cambia aos 2 s.',
        accion: 'Asubío a 1 s',
        efecto: 'Corte en J. O asubío entra un segundo antes de ver a súa fonte.',
      },
      {
        objetivo: 'Deixa que o ruído da rúa nos acompañe un segundo dentro do autobús.',
        accion: 'Asubío a 3 s',
        efecto: 'Corte en L. O ambiente da rúa persiste ata o segundo tres, cando xa vemos a máquina.',
      },
    ],
    staging: [
      {
        objetivo: 'Oculta un instante a Rosa, a do pano amarelo, sen mover a cámara.',
        accion: 'Ana para diante de Rosa',
        efecto: 'Os dous corpos superpóñense no eixe da cámara. Rosa segue na parada aínda que deixamos de vela.',
      },
      {
        objetivo: 'Mantén visibles as dúas cando pare Ana, de vermello.',
        accion: 'Ana para ao seu carón',
        efecto: 'A segunda marca abre un oco. Podes observar a reacción de Rosa sen engadir outro plano.',
      },
    ],
    meaning: [
      {
        objetivo: 'Relaciona o control do tempo no traballo coa viaxe de volta.',
        accion: 'Reloxo de fichar e validadora',
        efecto: 'A tarxeta e o billete entran en dúas rañuras. Repetir o xesto une o tempo do traballo e o da viaxe.',
      },
      {
        objetivo: 'Amosa a contradición entre quen espera e as prazas que saen baleiras.',
        accion: 'Parada e asentos baleiros',
        efecto: 'O corte contrapón a espera e as prazas libres. Para saber por que marchou sen elas farían falta máis probas.',
      },
    ],
  },
  eu: {
    camera: [
      {
        objetivo: 'Erakutsi Ana eta autobusaren arteko distantzia.',
        accion: 'Plano orokorra',
        efecto: 'Ana eta atea ageri dira. Autobusa abiatzean, bien arteko tartea handitzen da.',
      },
      {
        objetivo: 'Erakutsi Anak begiak mugitzen dituen unea.',
        accion: 'Lehen planoa',
        efecto: 'Begiak eskuinera mugitzen dira. Begiradari jarrai diezaiokegu, baina autobusa eremutik kanpo geratzen da.',
      },
    ],
    script: [
      {
        objetivo: 'Autobusa joan eta Rosa bakarrik geratu behar da.',
        accion: 'Ana igo da.',
        efecto: 'Azkenean pertsona bakarra geratu da espaloian. Anaren faltak erakusten du haren erabakia.',
      },
      {
        objetivo: 'Mantendu irteera eta erakutsi Anak bidaiari uko egin diola Rosarekin geratzeko.',
        accion: 'Ana Rosarengana itzuli da.',
        efecto: 'Autobusa berdin abiatu da. Ana itzulita, biak batera daude zain.',
      },
    ],
    edit: [
      {
        objetivo: 'Erakutsi atea Anak begirada aldatu aurretik.',
        accion: 'Moztu 1 s-an',
        efecto: 'Mozketa keinuari aurreratzen zaio. Autobusa galtzeko arriskua ikusten dugu Anak adierazi aurretik.',
      },
      {
        objetivo: 'Egin atearen planoak Anaren begiradari erantzun diezaion.',
        accion: 'Moztu 2 s-an',
        efecto: 'Anak eskuinera begiratzen du moztu aurretik. Hurrengo planoak zer ikusi duen iradokitzen du. Alderatu bi bertsioak 1,8 s-an.',
      },
    ],
    lighting: [
      {
        objetivo: 'Ezkutatu aurpegiera baina mantendu zapiaren ertza zeruaren kontra.',
        accion: 'Kontraargia soilik',
        efecto: 'Aurpegia itzalpean geratzen da. Zeru argiak silueta nabarmentzen du.',
      },
      {
        objetivo: 'Erakutsi begiradaren norabidea enkoadraketa aldatu gabe.',
        accion: 'Gehitu betetze argia',
        efecto: 'Aurpegira itzultzen den argiak begiak erakusten ditu. Begiratu zer gertatzen den lehen eta bigarren segundoen artean.',
      },
    ],
    sound: [
      {
        objetivo: 'Aurreratu barrualdea makinaren soinuarekin. Irudia 2 s-an aldatzen da.',
        accion: 'Soinua 1 s-an',
        efecto: 'J mozketa. Soinua iturria ikusi baino segundo bat lehenago hasten da.',
      },
      {
        objetivo: 'Mantendu kaleko zarata segundo batez autobus barruan.',
        accion: 'Soinua 3 s-an',
        efecto: 'L mozketa. Kaleko zaratak hirugarren segundora arte irauten du, makina jada ikusgai dagoenean.',
      },
    ],
    staging: [
      {
        objetivo: 'Ezkutatu zapi horiko Rosa une batez kamera mugitu gabe.',
        accion: 'Ana Rosaren aurrean gelditu da',
        efecto: 'Bi gorputzak kameraren ardatzean lerrokatu dira. Rosa geltokian dago oraindik, ikusten ez badugu ere.',
      },
      {
        objetivo: 'Mantendu biak ikusgai Ana, gorriz jantzita, gelditzen denean.',
        accion: 'Ana Rosaren ondoan gelditu da',
        efecto: 'Bigarren markak tartea uzten du. Rosaren erreakzioa ikus dezakezu beste planorik gabe.',
      },
    ],
    meaning: [
      {
        objetivo: 'Lotu laneko denboraren kontrola etxerako bidaiarekin.',
        accion: 'Fitxatzeko erlojua eta txartel irakurgailua',
        efecto: 'Bi txartel bi zirrikitutan sartzen dira. Keinua errepikatzeak lan eta bidaia denborak lotzen ditu.',
      },
      {
        objetivo: 'Erakutsi zain daudenen eta hutsik doazen eserlekuen arteko kontraesana.',
        accion: 'Geltokia eta eserleku hutsak',
        efecto: 'Mozketak itxaronaldia eta eserleku hutsak kontrajartzen ditu. Froga gehiago behar ditugu autobusa haiek gabe zergatik joan den jakiteko.',
      },
    ],
  },
  ca: {
    camera: [
      {
        objetivo: 'Mostra quina distància separa l’Ana de l’autobús.',
        accion: 'Pla general',
        efecto: 'L’enquadrament inclou l’Ana i la porta. Quan arrenca l’autobús creix l’espai que els separa.',
      },
      {
        objetivo: 'Fes perceptible l’instant en què l’Ana mou els ulls.',
        accion: 'Primer pla',
        efecto: 'Els ulls es mouen cap a la dreta. Podem seguir la mirada, però l’autobús queda fora de quadre.',
      },
    ],
    script: [
      {
        objetivo: 'L’autobús ha de marxar i la Rosa s’ha de quedar sola.',
        accion: 'L’Ana puja.',
        efecto: 'Al final només queda una figura a la vorera. L’absència de l’Ana revela la seva decisió.',
      },
      {
        objetivo: 'Mantén la sortida i mostra que l’Ana renuncia al viatge per acompanyar la Rosa.',
        accion: 'L’Ana torna amb la Rosa.',
        efecto: 'L’autobús marxa igualment. La tornada de l’Ana converteix l’espera de la Rosa en una espera compartida.',
      },
    ],
    edit: [
      {
        objetivo: 'Mostra la porta abans que l’Ana desviï la mirada.',
        accion: 'Talla a 1 s',
        efecto: 'El tall s’anticipa al gest. Veiem el perill de perdre l’autobús abans que l’Ana ho assenyali.',
      },
      {
        objetivo: 'Fes que el pla de la porta respongui al moviment dels ulls de l’Ana.',
        accion: 'Talla a 2 s',
        efecto: 'L’Ana mira a la dreta abans del tall. El pla següent suggereix què ha vist. Compara les versions a 1,8 s.',
      },
    ],
    lighting: [
      {
        objetivo: 'Amaga l’expressió i conserva el contorn del mocador contra el cel.',
        accion: 'Només contrallum',
        efecto: 'La cara queda a l’ombra. El cel clar deixa veure el contorn de la figura.',
      },
      {
        objetivo: 'Recupera la direcció de la mirada sense canviar l’enquadrament.',
        accion: 'Afegeix llum de farciment',
        efecto: 'La llum que torna a la cara descobreix els ulls. Observa què passa entre el primer segon i el segon.',
      },
    ],
    sound: [
      {
        objetivo: 'Anticipa l’interior amb el xiulet de la màquina. La imatge canvia als 2 s.',
        accion: 'Xiulet a 1 s',
        efecto: 'Tall en J. El xiulet entra un segon abans de veure’n la font.',
      },
      {
        objetivo: 'Deixa que el soroll del carrer ens acompanyi un segon dins de l’autobús.',
        accion: 'Xiulet a 3 s',
        efecto: 'Tall en L. L’ambient del carrer persisteix fins al segon tres, quan ja veiem la màquina.',
      },
    ],
    staging: [
      {
        objetivo: 'Amaga un instant la Rosa, la del mocador groc, sense moure la càmera.',
        accion: 'L’Ana s’atura davant de la Rosa',
        efecto: 'Els dos cossos se superposen a l’eix de càmera. La Rosa segueix a la parada encara que deixem de veure-la.',
      },
      {
        objetivo: 'Mantén totes dues visibles quan s’aturi l’Ana, de vermell.',
        accion: 'L’Ana s’atura al seu costat',
        efecto: 'La segona marca obre un espai. Pots observar la reacció de la Rosa sense afegir cap altre pla.',
      },
    ],
    meaning: [
      {
        objetivo: 'Relaciona el control del temps a la feina amb el viatge de tornada.',
        accion: 'Rellotge de fitxar i validadora',
        efecto: 'La targeta i el bitllet entren en dues ranures. Repetir el gest uneix el temps de feina i el del viatge.',
      },
      {
        objetivo: 'Mostra la contradicció entre qui espera i les places que marxen buides.',
        accion: 'Parada i seients buits',
        efecto: 'El tall contraposa l’espera i les places lliures. Per saber per què ha marxat sense elles ens caldrien més proves.',
      },
    ],
  },
};
