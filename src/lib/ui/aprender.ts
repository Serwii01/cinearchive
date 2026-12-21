import { iconSvg } from './icons';
import { crearVisor, posicion } from './plato3d';

type Punto = [number, number, number];
type Proyectar = (x: number, y: number, z: number) => [number, number];
type Lienzo = CanvasRenderingContext2D;

// Sensor de 36 mm de ancho, recortado a 16:9. Las coordenadas del plató están en metros.
// La cámara se inclina hacia la figura para no perder la cabeza al cerrar el plano.
export function camara(focal: number, distancia: number, altura: number) {
  const campo = 2 * Math.atan(18 / focal);
  const objetivo = Math.min(1.59, Math.max(0.9, 1.78 - (0.41 * distancia * 20.25) / focal));
  const giro = Math.atan2(objetivo - altura, distancia);
  const c = Math.cos(giro),
    s = Math.sin(giro);
  const proyectar: Proyectar = (x, y, z) => {
    const fondo = (z + distancia) * c + (y - altura) * s;
    const escala = (1280 * focal) / (36 * Math.max(0.01, fondo));
    return [640 + x * escala, 360 - ((y - altura) * c - (z + distancia) * s) * escala];
  };
  return { campo, objetivo, proyectar };
}

function dibujo(ctx: Lienzo, proyectar: Proyectar) {
  function trazo(color: string, puntos: Punto[], grosor = 0) {
    ctx.beginPath();
    puntos.forEach((p, i) => {
      const [x, y] = proyectar(...p);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    if (grosor) {
      ctx.strokeStyle = color;
      ctx.lineWidth = grosor;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function panel(color: string, x: number, y: number, z: number, w: number, h: number) {
    trazo(color, [
      [x, y, z],
      [x + w, y, z],
      [x + w, y + h, z],
      [x, y + h, z],
    ]);
  }
  function ovalo(color: string, x: number, y: number, z: number, rx: number, ry: number) {
    trazo(
      color,
      Array.from({ length: 40 }, (_, i) => {
        const a = (i * Math.PI) / 20;
        return [x + rx * Math.cos(a), y + ry * Math.sin(a), z];
      }),
    );
  }
  return { trazo, panel, ovalo };
}

// Ilustración por capas de profundidad. La silueta se dibuja también en la vista del plató.
function figura(ctx: Lienzo, proy: Proyectar) {
  const { trazo, ovalo } = dibujo(ctx, proy);
  const tinta = '#20262b',
    piel = '#e2a479',
    sombra = '#b7644b';
  const forma = (color: string, puntos: [number, number][]) =>
    trazo(
      color,
      puntos.map(([x, y]) => [x, y, 0]),
    );
  for (const lado of [-1, 1]) {
    const x = lado * 0.105;
    forma(tinta, [
      [0, 0.94],
      [x * 1.6, 0.94],
      [x + lado * 0.07, 0.06],
      [x - lado * 0.07, 0.06],
    ]);
    ovalo(tinta, x, 0.05, 0, 0.099, 0.05);
    ovalo(piel, lado * 0.235, 0.79, 0, 0.045, 0.092);
  }
  forma('#254555', [
    [-0.28, 0.84],
    [-0.25, 1.33],
    [-0.215, 1.4],
    [0, 1.48],
    [0.215, 1.4],
    [0.26, 1.32],
    [0.28, 0.84],
    [0.19, 0.83],
    [0.16, 1.1],
    [0.19, 0.81],
    [-0.195, 0.81],
    [-0.17, 1.1],
    [-0.19, 0.83],
  ]);
  forma('#467789', [
    [-0.24, 1.35],
    [-0.09, 1.45],
    [0.02, 1.24],
    [0.01, 0.87],
    [-0.155, 0.87],
    [-0.17, 1.25],
    [-0.21, 0.93],
    [-0.26, 0.93],
  ]);
  forma('#f3d9ac', [
    [-0.09, 1.44],
    [0, 1.19],
    [0.1, 1.44],
  ]);
  forma(sombra, [
    [-0.059, 1.57],
    [0.055, 1.54],
    [0.07, 1.425],
    [0, 1.35],
    [-0.064, 1.43],
  ]);
  forma('#c53729', [
    [-0.13, 1.47],
    [0, 1.38],
    [0.11, 1.46],
    [0.058, 1.33],
    [-0.1, 1.22],
    [-0.035, 1.35],
  ]);
  for (let i = 0; i < 4; i++) ovalo('#debe7f', 0.03, 1.16 - 0.08 * i, 0, 0.009, 0.009);
  ovalo(tinta, -0.035, 1.572, 0, 0.135, 0.147);
  ovalo(tinta, -0.141, 1.59, 0, 0.07, 0.072);
  ovalo(piel, 0.01, 1.594, 0, 0.108, 0.143);
  forma(sombra, [
    [-0.09, 1.61],
    [-0.038, 1.602],
    [-0.033, 1.516],
    [0.031, 1.453],
    [-0.039, 1.465],
    [-0.095, 1.53],
  ]);
  ovalo(piel, -0.091, 1.56, 0, 0.024, 0.033);
  forma(tinta, [
    [-0.11, 1.56],
    [-0.133, 1.668],
    [-0.06, 1.731],
    [0.074, 1.718],
    [0.117, 1.663],
    [0.079, 1.625],
    [0.024, 1.664],
    [-0.061, 1.605],
    [-0.075, 1.55],
  ]);
  forma('#b62e26', [
    [-0.154, 1.62],
    [-0.125, 1.72],
    [-0.047, 1.78],
    [0.051, 1.754],
    [0.113, 1.69],
    [0.049, 1.711],
    [-0.064, 1.689],
  ]);
  forma('#ed6040', [
    [-0.141, 1.704],
    [-0.061, 1.776],
    [0.059, 1.756],
    [0.096, 1.72],
    [-0.05, 1.746],
  ]);
  for (const x of [-0.017, 0.079]) {
    ovalo('#fff2d6', x, 1.581, 0, 0.023, 0.009);
    ovalo(tinta, x + 0.008, 1.582, 0, 0.009, 0.01);
    forma(tinta, [
      [x - 0.027, 1.601],
      [x - 0.009, 1.614],
      [x + 0.026, 1.608],
      [x + 0.025, 1.601],
      [x - 0.01, 1.605],
    ]);
  }
  forma(sombra, [
    [0.046, 1.582],
    [0.067, 1.536],
    [0.035, 1.535],
  ]);
  forma('#893f37', [
    [0.008, 1.506],
    [0.043, 1.513],
    [0.078, 1.506],
    [0.042, 1.498],
  ]);
}

function visor(ctx: Lienzo, proy: Proyectar) {
  const { trazo, panel, ovalo } = dibujo(ctx, proy);
  ctx.fillStyle = '#edd7a8';
  ctx.fillRect(0, 0, 1280, 720);
  ovalo('#ef8a55', -3, 4, 9, 1.4, 1.4);
  for (const x of [-4, -3.3, 4.2]) {
    panel('#714839', x, 0, 7, 0.43, 5.6);
    panel('#e2aa79', x, 4.75, 7, 0.43, 0.42);
  }
  trazo('#886052', [
    [-24, 0, 5],
    [-24, 3, 5],
    [24, 3, 5],
    [24, 0, 5],
  ]);
  for (let i = -6; i < 6; i++) {
    const x = i * 3;
    trazo('#72473b', [
      [x, 2.95, 5],
      [x + 3, 4, 5],
      [x + 3, 2.95, 5],
    ]);
    for (let j = 0; j < 5; j++) panel('#9fb6ae', x + j * 0.54, 2.12, 5, 0.47, 0.59);
  }
  const suelo = proy(0, 0, 5)[1];
  ctx.fillStyle = '#b99872';
  ctx.fillRect(0, suelo, 1280, 720);
  trazo('#b99872', [
    [-20, 0, 5],
    [20, 0, 5],
    [20, 0, 0],
    [-20, 0, 0],
  ]);
  for (let x = -15; x <= 15; x++) {
    const [u, v] = proy(x, 0, 0);
    const [a, b] = proy(x, 0, 5);
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(u + 100 * (u - a), v + 100 * (v - b));
    ctx.strokeStyle = '#927860';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  for (let z = 0; z <= 5; z++)
    trazo(
      '#927860',
      [
        [-18, 0, z],
        [18, 0, z],
      ],
      1.5,
    );
  panel('#273b40', -1.6, 0, 3, 3.2, 2.85);
  for (let i = 0; i < 16; i++) panel('#416060', -1.56 + i * 0.195, 0, 3, 0.15, 2.66);
  for (const x of [-1.76, 1.58]) panel('#ded0ac', x, 0, 3, 0.2, 2.97);
  panel('#1d3035', -1.76, 2.75, 3, 3.54, 0.21);
  panel('#c04a32', 0.68, 1.28, 3, 0.56, 0.74);
  for (let i = 0; i < 4; i++) panel('#ffe4ad', 0.745, 1.85 - i * 0.062, 3, 0.43, 0.024);
  trazo('#786355', [
    [-0.21, 0, 0],
    [0.2, 0, 0],
    [1.38, 0, 1.5],
    [1.12, 0, 1.56],
  ]);
  figura(ctx, proy);
}

function plato(ctx: Lienzo, distancia: number, altura: number, campo: number, objetivo: number) {
  // Proyección oblicua del mismo escenario, con la cámara montada sobre tres patas.
  const proy: Proyectar = (x, y, z) => [568 + z * 57 + x * 28, 209 - y * 59 - z * 7 + x * 22];
  const { trazo, panel, ovalo } = dibujo(ctx, proy);
  const gris = '#73847e',
    negro = '#19272a';
  ctx.fillStyle = '#ece4cd';
  ctx.fillRect(0, 0, 800, 300);
  for (let i = -9; i <= 4; i++)
    trazo(
      '#c2bda9',
      [
        [-4, 0, i],
        [4, 0, i],
      ],
      1.5,
    );
  for (let i = -4; i <= 4; i++)
    trazo(
      '#c2bda9',
      [
        [i, 0, -9],
        [i, 0, 4],
      ],
      1.5,
    );
  panel(gris, -1.6, 0, 3, 3.2, 2.85);
  for (let i = -7; i <= 7; i++) panel('#4d625e', i * 0.2, 0, 3, 0.04, 2.8);
  panel('#bb4536', 0.68, 1.28, 3, 0.56, 0.74);
  const z = -distancia;
  const origen: Punto = [0, altura, z];
  const ancho = distancia * Math.tan(campo / 2);
  trazo('rgba(223,155,15,.34)', [origen, [-ancho, objetivo, 0], [ancho, objetivo, 0]]);
  for (const lado of [-1, 1]) {
    trazo('#b87812', [origen, [lado * ancho, objetivo, 0]], 2);
    trazo(negro, [origen, [lado * 0.44, 0, z - 0.31]], 5);
  }
  trazo(negro, [origen, [0, 0, z + 0.52]], 5);
  figura(ctx, proy);
  panel(negro, -0.23, altura - 0.18, z, 0.46, 0.43);
  trazo(negro, [
    [0.23, altura - 0.18, z],
    [0.23, altura + 0.25, z],
    [0.23, altura + 0.25, z - 0.62],
    [0.23, altura - 0.18, z - 0.62],
  ]);
  trazo(gris, [
    [-0.23, altura + 0.25, z],
    [0.23, altura + 0.25, z],
    [0.23, altura + 0.25, z - 0.62],
    [-0.23, altura + 0.25, z - 0.62],
  ]);
  ovalo('#ebb627', 0, altura, z + 0.06, 0.19, 0.16);
  ovalo(negro, 0, altura, z + 0.09, 0.12, 0.11);
  const [x, y] = proy(0, altura, z);
  for (const dx of [-28, -9]) {
    ctx.beginPath();
    ctx.arc(x + dx, y - 24, 10, 0, Math.PI * 2);
    ctx.fillStyle = negro;
    ctx.fill();
  }
}

export const tomas = [
  [25, 6, 1.5],
  [50, 2.6, 1.5],
  [85, 1.9, 1.6],
  [35, 2, 1.5],
  [70, 4, 1.5],
];

// Planta cenital para distinguir el movimiento de la cámara del giro del foco.
function planta(ctx: Lienzo, d: number, campo: number, orbita: number, direccion: number, pan = 0) {
  ctx.fillStyle = '#efe7d5';
  ctx.fillRect(0, 0, 800, 300);
  ctx.save();
  ctx.translate(400, 91);
  ctx.scale(23, -23);
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = '#c8c0aa';
  for (let n = -18; n <= 18; n++) {
    ctx.beginPath();
    ctx.moveTo(n, -10);
    ctx.lineTo(n, 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-18, n);
    ctx.lineTo(18, n);
    ctx.stroke();
  }
  ctx.fillStyle = '#31545a';
  ctx.fillRect(-1.78, 2.8, 3.56, 0.36);
  ctx.fillStyle = '#a24836';
  ctx.fillRect(0.68, 2.7, 0.56, 0.14);
  const [x, , z] = posicion(orbita, d);
  const [a, , b] = posicion(orbita + 90, d * Math.tan(campo / 2));
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(-pan);
  ctx.translate(-x, -z);
  ctx.beginPath();
  ctx.moveTo(x, z);
  ctx.lineTo(a, b);
  ctx.lineTo(-a, -b);
  ctx.closePath();
  ctx.fillStyle = '#61879844';
  ctx.fill();
  ctx.strokeStyle = '#31545a';
  ctx.lineWidth = 0.07;
  ctx.stroke();
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate((orbita * Math.PI) / 180);
  ctx.fillStyle = '#19282b';
  ctx.fillRect(-0.51, -0.47, 1.02, 0.66);
  ctx.fillRect(-0.26, 0.19, 0.52, 0.32);
  ctx.restore();
  ctx.restore();
  const [lx, , lz] = posicion(orbita + direccion, 2.6);
  ctx.beginPath();
  ctx.moveTo(lx, lz);
  ctx.lineTo(0, 0);
  ctx.strokeStyle = '#bd7710';
  ctx.lineWidth = 0.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx, lz, 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffc63a';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#234d5a';
  ctx.fillRect(-0.56, -0.18, 1.12, 0.36);
  ctx.beginPath();
  ctx.arc(0, 0, 0.32, 0, Math.PI * 2);
  ctx.fillStyle = '#c33726';
  ctx.fill();
  ctx.restore();
}

type Movimiento = 'trackIn' | 'panShot' | 'opticalZoom' | 'dollyZoom';

// Mantenemos horizontal el eje óptico. Así el reencuadre automático del
// plató libre no disimula las diferencias entre avanzar y cambiar de focal.
export function tomaMovil(tipo: Movimiento, fraccion: number) {
  const u = Math.min(1, Math.max(0, fraccion));
  const t = u * u * (3 - 2 * u);
  const d = tipo === 'trackIn' || tipo === 'dollyZoom' ? 5 - 2.5 * t : 5;
  const f = tipo === 'dollyZoom' ? 14 * d : tipo === 'opticalZoom' ? 35 * (1 + t) : 35;
  const grados = tipo === 'panShot' ? 44 * t - 22 : 0;
  const pan = (grados * Math.PI) / 180;
  const altura = 1.3;
  const c = Math.cos(pan),
    s = Math.sin(pan);
  const proyectar: Proyectar = (x, y, z) => {
    const escala = (1280 * f) / (36 * Math.max(0.01, x * s + (z + d) * c));
    return [640 + (x * c - (z + d) * s) * escala, 360 - (y - altura) * escala];
  };
  return { d, f, grados, pan, altura, proyectar, destinoX: d * Math.tan(pan) };
}

const retos = {
  wide: { inicio: [25, 6, 1.5, 0, -40, 35], objetivo: 'frameGoal', controles: ['lens', 'distance'] },
  lowAngle: { inicio: [40, 3, 2, 0, -40, 35], objetivo: 'lowGoal', controles: ['height'] },
  side: { inicio: [85, 1.9, 1.6, 0, 0, 55], objetivo: 'sideGoal', controles: ['direction', 'fill'] },
  backlit: { inicio: [85, 1.9, 1.6, 0, 90, 0], objetivo: 'rimGoal', controles: ['direction', 'fill'] },
};
type Reto = keyof typeof retos;

// La medida corresponde al eje vertical del personaje en el plano de enfoque.
// En el plató la figura mide 1,78 m, tanto en el visor plano como en el 3D.
export function evaluarReto(id: Reto, [f, d, h, , luz, relleno]: number[]) {
  const { proyectar } = camara(f, d, h);
  const cabeza = proyectar(0, 1.78, 0)[1];
  const pies = proyectar(0, 0, 0)[1];
  const tamano = Math.round(((pies - cabeza) * 100) / 720);
  const angulo = Math.abs(luz);
  const respuesta = (pista: string, logrado = false) => ({ pista, logrado, tamano });
  switch (id) {
    case 'wide':
      if (cabeza < 0 || pies > 720 || tamano > 85) return respuesta('shrink');
      if (tamano < 75) return respuesta('grow');
      return respuesta('framed', true);
    case 'lowAngle':
      return h <= 1 ? respuesta('lowDone', true) : respuesta('lowerCam');
    case 'side':
      if (angulo < 80 || angulo > 100) return respuesta('turnSide');
      return relleno > 15 ? respuesta('lessFill') : respuesta('sideDone', true);
    case 'backlit':
      if (angulo < 165) return respuesta('turnBack');
      if (relleno < 25) return respuesta('moreFill');
      return relleno > 40 ? respuesta('lessFill') : respuesta('rimDone', true);
  }
}

export function montarPlato() {
  const panel = document.querySelector<HTMLElement>('#plato')!;
  const [a, escena, b] = panel.querySelectorAll('canvas');
  const imagen = a.getContext('2d'),
    esquema = b.getContext('2d');
  if (!imagen || !esquema) return;
  let render = crearVisor(escena);
  const entradas = Array.from(panel.querySelectorAll<HTMLInputElement>('[data-control] input[type=range]'));
  const valores = panel.querySelectorAll('output');
  const guia = panel.querySelector<HTMLInputElement>('#thirds')!;
  const botones = panel.querySelectorAll<HTMLButtonElement>('[data-shot]');
  const modos = panel.querySelectorAll<HTMLButtonElement>('[data-mode]');
  const focos = panel.querySelectorAll<HTMLButtonElement>('[data-light]');
  const formato = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 });
  const elemento = (id: string) => document.getElementById(id)!;
  const [, , , orbita, direccion, relleno] = entradas;
  const iluminacion = panel.dataset.lighting === '1';
  const opciones = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-reto]'));
  const textos = new Map(
    Array.from(
      panel.querySelectorAll<HTMLElement>('[data-pista]'),
      (el) => [el.dataset.pista!, el.textContent!] as const,
    ),
  );
  const texto = (clave: string) => textos.get(clave)!;
  let reto: Reto | undefined;
  let libre: number[] | undefined;
  let luzLibre = iluminacion;
  let referencia: number[] | undefined;
  const abrirMov = document.getElementById('movimientos');
  const cursor = panel.querySelector<HTMLInputElement>('#tiempo-mov');
  const tipos = Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-mov]'));
  let movimiento: Movimiento | undefined;
  let frame = 0;
  function pausa() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (cursor) elemento('play-mov').textContent = elemento('play-mov').dataset.play!;
  }
  function dibujarMovimiento(tipo: Movimiento) {
    const segundos = cursor!.valueAsNumber;
    const toma = tomaMovil(tipo, segundos / 6);
    const { d, f, grados, pan, altura } = toma;
    const reloj = formato.format(segundos) + ' / 6 s';
    elemento('reloj-mov').textContent = reloj;
    cursor!.setAttribute('aria-valuetext', reloj);
    elemento('angulo').textContent =
      formato.format(f) + ' mm · ' + formato.format(d) + ' m · ' + formato.format(grados) + '°';
    elemento('monitor').classList.toggle('tercios', guia.checked);
    if (render) render(f, d, altura, altura, 0, -40, 35, toma.destinoX);
    else visor(imagen!, toma.proyectar);
    planta(esquema!, d, 2 * Math.atan(18 / f), 0, -40, pan);
  }
  function elegirMovimiento(btn: HTMLButtonElement) {
    pausa();
    movimiento = btn.dataset.mov as Movimiento;
    tipos.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    elemento('nota-mov').textContent = btn.dataset.note!;
    dibujarMovimiento(movimiento);
  }
  if (abrirMov && cursor) {
    abrirMov.onclick = () => {
      seleccionar();
      panel.classList.add('en-movimiento');
      elemento('mesa-mov').hidden = false;
      abrirMov.setAttribute('aria-pressed', 'true');
      opciones[0].setAttribute('aria-pressed', 'false');
      elemento('consigna').textContent = elemento('guia-mov').textContent;
      panel.querySelectorAll<HTMLElement>('[data-libre]').forEach((el) => (el.hidden = true));
      for (const id of ['instruccion', 'practica-libre', 'probar-luz', 'plano-simple'])
        elemento(id).hidden = true;
      cursor.value = '0';
      elegirMovimiento(tipos[0]);
    };
    tipos.forEach((btn) => (btn.onclick = () => elegirMovimiento(btn)));
    cursor.oninput = pausa;
    elemento('inicio-mov').onclick = () => {
      pausa();
      cursor.value = '0';
      pintar();
    };
    elemento('play-mov').onclick = () => {
      if (frame) {
        pausa();
        return;
      }
      if (cursor.valueAsNumber >= 6) cursor.value = '0';
      const inicio = performance.now() - cursor.valueAsNumber * 1000;
      elemento('play-mov').textContent = elemento('play-mov').dataset.pause!;
      function avanzar(ahora: number) {
        if (!cursor || !movimiento) return;
        cursor.valueAsNumber = Math.min(6, Math.max(0, (ahora - inicio) / 1000));
        dibujarMovimiento(movimiento);
        if (cursor.valueAsNumber >= 6) pausa();
        else frame = requestAnimationFrame(avanzar);
      }
      frame = requestAnimationFrame(avanzar);
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pausa();
    });
    window.addEventListener('pagehide', pausa);
  }
  function orientar(valores: number[]) {
    if (!reto) return;
    const { pista, logrado, tamano } = evaluarReto(reto, valores);
    elemento('tamano').textContent = reto === 'wide' ? texto('figureSize') + ' · ' + tamano + ' %' : '';
    const mensaje = referencia
      ? texto('referenceShot')
      : (logrado ? texto('solved') + '. ' : '') + texto(pista);
    const aviso = elemento('pista');
    const correcto = !referencia && logrado;
    if (aviso.textContent !== mensaje || !!aviso.querySelector('svg') !== correcto) {
      aviso.textContent = mensaje;
      if (correcto) aviso.insertAdjacentHTML('afterbegin', iconSvg('check'));
    }
    elemento('paso-reto').hidden = !logrado || reto !== opciones[1].dataset.reto;
    elemento('referencia').textContent = texto(referencia ? 'seeMine' : 'seeStart');
    elemento('referencia').setAttribute('aria-pressed', String(!!referencia));
  }
  function pintar() {
    if (movimiento) return dibujarMovimiento(movimiento);
    const datos = ajustes();
    const [f, d, h, giro, luz, intensidad] = datos;
    orientar(datos);
    const { campo, objetivo, proyectar } = camara(f, d, h);
    entradas.forEach((e, i) => {
      const texto = formato.format(datos[i]) + ' ' + valores[i].dataset.unit;
      valores[i].value = texto;
      e.setAttribute('aria-valuetext', texto);
    });
    botones.forEach((btn) =>
      btn.setAttribute(
        'aria-pressed',
        String(tomas[Number(btn.dataset.shot)].every((n, i) => n === entradas[i].valueAsNumber)),
      ),
    );
    focos.forEach((btn) =>
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.light) === Math.abs(luz))),
    );
    const angulo = elemento('angulo');
    angulo.textContent = f + ' mm · ';
    angulo.insertAdjacentHTML('beforeend', iconSvg('width'));
    angulo.append(' ' + formato.format((campo * 180) / Math.PI) + '°');
    elemento('monitor').classList.toggle('tercios', guia.checked);
    if (render) {
      render(f, d, h, objetivo, giro, luz, intensidad);
      planta(esquema!, d, campo, giro, luz);
    } else {
      visor(imagen!, proyectar);
      plato(esquema!, d, h, campo, objetivo);
    }
  }
  function modo(luces: boolean) {
    if (!reto && render) luzLibre = luces;
    elemento('modos').hidden = !render || !!reto;
    modos.forEach((btn) =>
      btn.setAttribute('aria-pressed', String(Number(btn.dataset.mode) === Number(luces))),
    );
    entradas.forEach(
      (e) =>
        (e.closest<HTMLElement>('[data-control]')!.hidden = reto
          ? !retos[reto].controles.includes(e.id)
          : (e === orbita && !render) || (e === direccion || e === relleno) !== luces),
    );
    elemento('luces').hidden = !luces;
    elemento('comparar').hidden = luces || !!reto;
  }
  function seleccionar(id?: Reto) {
    if (abrirMov) {
      pausa();
      movimiento = undefined;
      panel.classList.remove('en-movimiento');
      abrirMov.setAttribute('aria-pressed', 'false');
      elemento('mesa-mov').hidden = true;
      elemento('plano-simple').hidden = !!render;
    }
    if (!reto && id) libre = ajustes();
    const datos = id ? retos[id].inicio : libre;
    if (datos) datos.forEach((v, i) => (entradas[i].valueAsNumber = v));
    if (!id) libre = undefined;
    reto = id;
    referencia = undefined;
    entradas.forEach((e) => (e.disabled = false));
    focos.forEach((b) => (b.disabled = false));
    panel.classList.toggle('guiado', !!id);
    panel.querySelectorAll<HTMLElement>('[data-libre]').forEach((el) => (el.hidden = !!id));
    elemento('ayuda-reto').hidden = !id;
    elemento('practica-libre').hidden = !!id;
    elemento('retos').hidden = iluminacion && !render;
    elemento('consigna').textContent = texto(id ? retos[id].objetivo : 'startTask');
    elemento('instruccion').hidden = !render || !!id;
    elemento('probar-luz').hidden = !render || !!id;
    opciones.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.reto === (id ?? 'libre'))));
    modo(!!render && (id ? iluminacion : luzLibre));
    pintar();
  }
  function preparar() {
    a.hidden = !!render;
    escena.hidden = !render;
    elemento('plano-simple').hidden = !!render;
    seleccionar();
  }
  escena.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    render = null;
    preparar();
  });
  escena.addEventListener('webglcontextrestored', () => {
    render = crearVisor(escena);
    preparar();
  });
  function cargar(i: number) {
    tomas[i].forEach((v, j) => (entradas[j].valueAsNumber = v));
    pintar();
  }
  // Solo se conservan seis números, nunca capturas ni datos de la cuenta.
  let guardada: number[] | undefined;
  const cambiar = panel.querySelector<HTMLButtonElement>('#alternar')!;
  const ajustes = () => entradas.map((e) => e.valueAsNumber);
  const resumen = () => {
    elemento('ajustes').textContent = guardada
      ? guardada
          .slice(0, render ? 6 : 3)
          .map((v, i) => formato.format(v) + valores[i].dataset.unit)
          .join(' · ')
      : '';
  };
  elemento('guardar').addEventListener('click', () => {
    guardada = ajustes();
    cambiar.disabled = false;
    resumen();
  });
  cambiar.addEventListener('click', () => {
    if (!guardada) return;
    const anterior = ajustes();
    guardada.forEach((v, i) => (entradas[i].valueAsNumber = v));
    guardada = anterior;
    pintar();
    resumen();
  });
  let inicio = 0,
    angulo = 0;
  escena.addEventListener('pointerdown', (e) => {
    if (movimiento || reto || !e.isPrimary || e.button !== 0) return;
    escena.setPointerCapture(e.pointerId);
    inicio = e.clientX;
    angulo = orbita.valueAsNumber;
  });
  escena.addEventListener('pointermove', (e) => {
    if (movimiento || reto || !e.isPrimary || !escena.hasPointerCapture(e.pointerId)) return;
    orbita.valueAsNumber = Math.round(angulo + ((e.clientX - inicio) * 120) / escena.clientWidth);
    pintar();
  });
  opciones.forEach((b, i) => (b.onclick = () => seleccionar(i ? (b.dataset.reto as Reto) : undefined)));
  elemento('paso-reto').onclick = () => {
    opciones[2].click();
    opciones[2].focus();
  };
  elemento('referencia').onclick = () => {
    if (!reto) return;
    const datos = referencia ?? retos[reto].inicio;
    referencia = referencia ? undefined : ajustes();
    datos.forEach((v, i) => {
      entradas[i].valueAsNumber = v;
      entradas[i].disabled = !!referencia;
    });
    focos.forEach((b) => (b.disabled = !!referencia));
    pintar();
  };
  panel.addEventListener('input', pintar);
  botones.forEach((btn) => btn.addEventListener('click', () => cargar(Number(btn.dataset.shot))));
  modos.forEach((btn) => btn.addEventListener('click', () => modo(btn.dataset.mode === '1')));
  focos.forEach((btn) =>
    btn.addEventListener('click', () => {
      direccion.value = btn.dataset.light!;
      pintar();
    }),
  );
  elemento('probar-luz').addEventListener('click', () => {
    orbita.value = direccion.value = relleno.value = '0';
    modo(true);
    cargar(2);
    modos[1].focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start' });
  });
  elemento('reset-shot').addEventListener('click', () => {
    guia.checked = false;
    if (reto) return seleccionar(reto);
    entradas.forEach((e) => (e.value = e.defaultValue));
    modo(iluminacion && !!render);
    pintar();
  });
  preparar();
  panel.hidden = false;
}
