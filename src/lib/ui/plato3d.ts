// El plató se construye una vez. Los cambios de encuadre y luz solo modifican
// parámetros del visor, sin descargar modelos ni mantener un bucle de animación.
type V = [number, number, number];
const rad = Math.PI / 180;
export function posicion(grados: number, distancia: number): V {
  return [Math.sin(grados * rad) * distancia, 0, -Math.cos(grados * rad) * distancia];
}

export const piezas = ['actor', 'chair', 'table', 'box', 'panel', 'lamp', 'plant'] as const;
export type Pieza = (typeof piezas)[number];
export type Marca = {
  id?: string;
  asiento?: number;
  mirada?: number;
  barbilla?: number;
  traje?: number;
  paso?: number;
  alza?: number;
  tipo: Pieza;
  x: number;
  z: number;
  giro: number;
  escala: number;
};
export const limites = {
  mirada: [-75, 75, 1],
  barbilla: [-30, 30, 1],
  x: [-5.5, 5.5, 0.1],
  z: [-7.5, 2.4, 0.1],
  giro: [-180, 180, 1],
  escala: [50, 180, 5],
  lens: [18, 100, 1],
  height: [0.3, 3, 0.1],
  tilt: [-45, 45, 1],
  direction: [-180, 180, 1],
  fill: [0, 100, 1],
} as const;
export const MAX_PIEZAS = 24;
export function inicioPlato() {
  const objetos: Marca[] = [
    { tipo: 'actor', x: -0.7, z: 0, giro: 25, escala: 100 },
    { tipo: 'chair', x: 1.2, z: 0.3, giro: -32, escala: 100 },
    { tipo: 'lamp', x: 1.9, z: 1.1, giro: 0, escala: 100 },
    { tipo: 'box', x: -1.9, z: -0.6, giro: 25, escala: 100 },
  ];
  return {
    cam: { x: 0, z: -5, giro: 0, lens: 32, height: 1.4, tilt: -5, direction: -40, fill: 35 },
    objetos,
  };
}
export type Decorado = ReturnType<typeof inicioPlato>;
// Los datos del navegador pueden pertenecer a otra versión del editor.
export function leerPlato(json: string): Decorado | null {
  try {
    const { cam, objetos } = JSON.parse(json);
    const valido = (o: Record<string, number>, campos: string[]) =>
      campos.every((k) => {
        const [min, max] = limites[k as keyof typeof limites];
        return Number.isFinite(o[k]) && o[k] >= min && o[k] <= max;
      });
    if (
      !valido(cam, Object.keys(inicioPlato().cam)) ||
      !Array.isArray(objetos) ||
      objetos.length > MAX_PIEZAS
    )
      return null;
    if (!objetos.every((o) => piezas.includes(o.tipo) && valido(o, ['x', 'z', 'giro', 'escala'])))
      return null;
    for (const o of objetos) {
      if (o.tipo !== 'actor') continue;
      if (
        !valido({ mirada: o.mirada ?? 0, barbilla: o.barbilla ?? 0 }, ['mirada', 'barbilla']) ||
        ![0, 1].includes(o.asiento ?? 0) ||
        ![0, 1, 2, 3].includes(o.traje ?? 0)
      )
        return null;
      delete o.paso;
      delete o.alza;
    }
    return { cam, objetos };
  } catch {
    return null;
  }
}
export function limitar(k: keyof typeof limites, n: number) {
  const [min, max, paso] = limites[k];
  return Math.max(min, Math.min(max, Number((Math.round(n / paso) * paso).toFixed(2))));
}

// Las dos articulaciones se resuelven una vez por pierna, no por vértice.
// El tobillo sigue una trayectoria en metros y la rodilla flexiona hacia delante.
export function postura(o: Marca) {
  const asiento = o.asiento ?? 0;
  const paso = o.paso ?? 0;
  const alza = o.alza ?? 0;
  const baja = 0.325 * asiento + Math.abs(paso) * 0.035;
  function lado(s: number): [number, number, number, number] {
    const avance = 0.405 * asiento + s * paso * 0.204;
    const vertical = 0.83 - baja - Math.max(0, s * alza) * 0.105;
    const longitud = Math.min(0.83, Math.hypot(avance, vertical));
    const a = Math.atan2(avance, vertical);
    const angulo = (l: number, r: number) =>
      Math.acos(Math.min(1, Math.max(-1, (l * l + longitud * longitud - r * r) / (2 * l * longitud))));
    const hombro = 0.1 * asiento - s * paso * 0.37;
    return [a + angulo(0.41, 0.42), a - angulo(0.42, 0.41), hombro, 0.81 * asiento + 0.14 * Math.abs(paso)];
  }
  return { izq: lado(-1), der: lado(1), baja };
}

export function escena(libre = false) {
  const vertices: number[] = [];
  function cara(color: number, a: V, b: V, c: V, d?: V) {
    const rgb = [color >> 16, (color >> 8) & 255, color & 255].map((n) => n / 255);
    for (const p of d ? [a, b, c, a, c, d] : [a, b, c]) vertices.push(...p, ...rgb);
  }
  // Anillos elípticos de abajo arriba. Cada fila indica altura, radios y desplazamiento.
  type Anillo = [number, number, number, number?, number?];
  function volumen(color: number, x: number, z: number, filas: Anillo[], n = 16) {
    const punto = ([y, rx, rz, dx = 0, dz = 0]: Anillo, i: number): V => [
      x + dx + rx * Math.cos((i * 2 * Math.PI) / n),
      y,
      z + dz + rz * Math.sin((i * 2 * Math.PI) / n),
    ];
    for (let k = 1; k < filas.length; k++)
      for (let i = 0; i < n; i++) {
        const a = filas[k - 1],
          b = filas[k];
        cara(color, punto(a, i), punto(b, i), punto(b, i + 1), punto(a, i + 1));
      }
  }
  function ovalo(color: number, x: number, y: number, z: number, w: number, h: number, l: number, n = 12) {
    const filas: Anillo[] = [];
    for (let i = -4; i <= 4; i++) {
      const a = (i * Math.PI) / 8;
      filas.push([y + h * Math.sin(a), w * Math.cos(a), l * Math.cos(a)]);
    }
    volumen(color, x, z, filas, n);
  }
  function caja(color: number, x: number, y: number, z: number, w: number, h: number, l: number) {
    const X = x + w,
      Y = y + h,
      Z = z + l;
    cara(color, [x, y, z], [x, Y, z], [X, Y, z], [X, y, z]);
    cara(color, [x, Y, z], [x, Y, Z], [X, Y, Z], [X, Y, z]);
    cara(color, [x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]);
    cara(color, [X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]);
    cara(color, [x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]);
  }
  const piel = 0xe7a079,
    pelo = 0x34262a,
    azul = 0x346378,
    rojo = 0xd74227,
    tinta = 0x1e2c36;
  const cortes: number[] = [];
  for (const s of [-1, 1]) {
    const x = s * 0.103;
    volumen(
      tinta,
      x,
      0,
      [
        [0.06, 0.074, 0.08],
        [0.48, 0.083, 0.086],
        [0.89, 0.1, 0.122, -s * 0.014],
      ],
      12,
    );
    ovalo(0x392c2b, x, 0.064, -0.046, 0.088, 0.071, 0.155);
    cortes.push(vertices.length / 6);
    volumen(
      azul,
      s * 0.227,
      0,
      [
        [0.83, 0.051, 0.056, s * 0.033, -0.06],
        [1.08, 0.067, 0.073, s * 0.02],
        [1.325, 0.075, 0.09, -s * 0.012],
        [1.408, 0.024, 0.048, -s * 0.064],
        [1.411, 0, 0, -s * 0.064],
      ],
      12,
    );
    ovalo(piel, s * 0.258, 0.78, -0.06, 0.041, 0.093, 0.05);
    ovalo(0x264960, s * 0.259, 0.849, -0.059, 0.057, 0.037, 0.063);
    cortes.push(vertices.length / 6);
  }
  volumen(azul, 0, 0, [
    [0.8, 0, 0],
    [0.8, 0.207, 0.135],
    [1.02, 0.18, 0.12],
    [1.28, 0.208, 0.143],
    [1.364, 0.247, 0.12],
    [1.444, 0.09, 0.081],
    [1.444, 0, 0],
  ]);
  for (let i = 0; i < 5; i++)
    ovalo(0xe4c88a, 0, 0.865 + i * 0.079, -0.131 + 0.01 * Math.sin(i), 0.01, 0.01, 0.01, 8);
  volumen(piel, 0, 0, [
    [1.395, 0.077, 0.071],
    [1.53, 0.062, 0.065],
  ]);
  volumen(rojo, 0, 0, [
    [1.37, 0.102, 0.107],
    [1.407, 0.137, 0.122],
    [1.454, 0.095, 0.086],
    [1.458, 0.067, 0.067],
  ]);
  cara(rojo, [-0.11, 1.42, -0.071], [0.09, 1.41, -0.106], [-0.057, 1.241, -0.158]);
  const cabeza = vertices.length / 6;
  ovalo(pelo, 0, 1.609, 0.036, 0.129, 0.15, 0.126, 20);
  ovalo(pelo, 0, 1.586, 0.162, 0.09, 0.086, 0.084);
  volumen(
    piel,
    0,
    0,
    [
      [1.45, 0, 0, 0, -0.064],
      [1.46, 0.048, 0.045, 0, -0.06],
      [1.496, 0.078, 0.079, 0, -0.032],
      [1.563, 0.108, 0.107, 0, -0.014],
      [1.62, 0.107, 0.116, 0, -0.005],
      [1.685, 0.101, 0.1],
      [1.731, 0, 0],
    ],
    24,
  );
  for (const s of [-1, 1]) {
    ovalo(piel, s * 0.106, 1.553, 0.001, 0.02, 0.034, 0.021);
    ovalo(0xf1b845, s * 0.111, 1.517, -0.008, 0.009, 0.012, 0.009);
    ovalo(pelo, s * 0.098, 1.644, 0.002, 0.023, 0.068, 0.053);
    const x = s * 0.046;
    ovalo(0xffedcd, x, 1.583, -0.108, 0.021, 0.009, 0.009);
    ovalo(pelo, x + 0.002, 1.584, -0.115, 0.0085, 0.009, 0.004);
    ovalo(0xfff9dd, x + 0.004, 1.587, -0.119, 0.002, 0.002, 0.002);
    cara(
      pelo,
      [s * 0.016, 1.609, -0.122],
      [s * 0.055, 1.622, -0.111],
      [s * 0.079, 1.609, -0.088],
      [s * 0.052, 1.612, -0.115],
    );
  }
  volumen(
    piel,
    0,
    -0.117,
    [
      [1.535, 0.014, 0.009],
      [1.544, 0.018, 0.026],
      [1.602, 0.009, 0.004],
    ],
    10,
  );
  ovalo(0x9a3e39, 0, 1.505, -0.114, 0.031, 0.006, 0.006);
  ovalo(0xb24b44, 0, 1.499, -0.113, 0.022, 0.005, 0.006);
  volumen(
    rojo,
    0,
    0.014,
    [
      [1.651, 0.132, 0.136],
      [1.708, 0.14, 0.145],
      [1.755, 0.097, 0.113],
      [1.774, 0.041, 0.06],
      [1.78, 0, 0],
    ],
    20,
  );
  volumen(
    0xf06437,
    0,
    0.014,
    [
      [1.649, 0.133, 0.137],
      [1.682, 0.141, 0.146],
    ],
    20,
  );
  const personaje = vertices.length / 6;
  // Taller, portón y patio. Se separan del personaje para proyectar su sombra en el suelo.
  cara(0xcab397, [-60, 0, -50], [-60, 0, 60], [60, 0, 60], [60, 0, -50]);
  for (let i = -18; i < 19; i++) {
    cara(0x97816d, [i, 0.002, -10], [i, 0.002, 5], [i + 0.012, 0.002, 5], [i + 0.012, 0.002, -10]);
    if (i >= -10 && i < 5)
      cara(0x97816d, [-18, 0.002, i], [-18, 0.002, i + 0.012], [18, 0.002, i + 0.012], [18, 0.002, i]);
  }
  caja(0xb36650, -32, 0, 5, 64, 3, 1);
  for (let x = -30; x < 30; x += 3) {
    cara(0x834942, [x, 3, 5], [x + 3, 4, 5], [x + 3, 3, 5]);
    caja(0x734541, x, 0, 4.87, 0.13, 3, 0.18);
    for (let j = 0; j < 5; j++) caja(0x92b5b4, x + 0.21 + j * 0.54, 2.1, 4.95, 0.49, 0.65, 0.06);
  }
  for (const x of [-9, -4, -3.3, 4.2, 11]) {
    caja(0x925342, x, 0, 7, 0.45, 6, 0.45);
    caja(0xf5c591, x, 4.8, 6.99, 0.46, 0.36, 0.47);
  }
  caja(0x263e43, -1.62, 0, 3, 3.24, 2.85, 0.15);
  for (let i = 0; i < 16; i++) caja(0x507774, -1.56 + i * 0.195, 0, 2.93, 0.15, 2.7, 0.08);
  for (const x of [-1.76, 1.58]) caja(0xe2c697, x, 0, 2.81, 0.2, 2.97, 0.41);
  caja(0x21373c, -1.79, 2.76, 2.78, 3.58, 0.22, 0.46);
  caja(rojo, 0.68, 1.28, 2.89, 0.56, 0.74, 0.05);
  for (let i = 0; i < 4; i++) caja(0xffdfa7, 0.745, 1.85 - i * 0.062, 2.88, 0.43, 0.024, 0.01);
  const fin = vertices.length / 6;
  const rangos: Record<Pieza, [number, number]> = {
    actor: [0, personaje],
    chair: [0, 0],
    table: [0, 0],
    box: [0, 0],
    panel: [0, 0],
    lamp: [0, 0],
    plant: [0, 0],
  };
  function modelo(tipo: Pieza, construir: () => void) {
    const inicio = vertices.length / 6;
    construir();
    rangos[tipo] = [inicio, vertices.length / 6 - inicio];
  }
  if (libre) {
    const madera = 0xb36a3e,
      metal = 0x20343b;
    modelo('chair', () => {
      for (const x of [-0.22, 0.18])
        for (const z of [-0.22, 0.18]) caja(metal, x, 0, z, 0.04, z > 0 ? 0.94 : 0.43, 0.04);
      caja(madera, -0.25, 0.42, -0.24, 0.5, 0.055, 0.49);
      caja(madera, -0.25, 0.73, 0.18, 0.5, 0.2, 0.05);
    });
    modelo('table', () => {
      for (const x of [-0.65, 0.58]) for (const z of [-0.32, 0.25]) caja(metal, x, 0, z, 0.07, 0.74, 0.07);
      caja(madera, -0.75, 0.74, -0.4, 1.5, 0.075, 0.8);
    });
    modelo('box', () => {
      caja(0x93532e, -0.35, 0, -0.35, 0.7, 0.7, 0.7);
      for (const x of [-0.36, 0.27]) caja(0xd59a58, x, 0, -0.36, 0.09, 0.715, 0.72);
      for (const y of [0.04, 0.57]) caja(0xd59a58, -0.365, y, -0.365, 0.73, 0.09, 0.73);
    });
    modelo('panel', () => {
      caja(0x277678, -0.85, 0.04, -0.045, 1.7, 2.3, 0.09);
      for (const x of [-0.72, 0.66]) caja(metal, x, 0, -0.3, 0.06, 0.05, 0.6);
    });
    modelo('lamp', () => {
      caja(metal, -0.19, 0, -0.19, 0.38, 0.04, 0.38);
      caja(metal, -0.02, 0, -0.02, 0.04, 1.62, 0.04);
      volumen(0xf1ad37, 0, 0, [
        [1.36, 0.34, 0.34],
        [1.68, 0.17, 0.17],
        [1.68, 0, 0],
      ]);
      ovalo(0xffedb5, 0, 1.37, 0, 0.085, 0.09, 0.085);
    });
    modelo('plant', () => {
      volumen(0xbe5830, 0, 0, [
        [0, 0.16, 0.16],
        [0.38, 0.22, 0.22],
        [0.38, 0, 0],
      ]);
      for (let i = 0; i < 9; i++) {
        const [x, , z] = posicion(i * 137, 0.3);
        volumen(
          i % 2 ? 0x30654b : 0x688743,
          0,
          0,
          [
            [0.34, 0.025, 0.025],
            [0.65 + i * 0.05, 0.09, 0.085, x * 0.65, z * 0.65],
            [0.74 + i * 0.07, 0, 0, x, z],
          ],
          7,
        );
      }
    });
  }
  return { datos: new Float32Array(vertices), personaje, fin, rangos, cortes, cabeza };
}

// El eje Z crece hacia el fondo del decorado. La cámara orbita manteniendo el punto de mira.
const vertice = `#version 300 es
layout(location=0) in vec3 punto;
layout(location=1) in vec3 color;
uniform vec3 ojo, luz, mirada;
uniform vec4 modelo;
uniform bool interprete;
uniform ivec4 cortes;
uniform int cabeza;
uniform vec4 izq, der;
uniform vec3 gesto;
uniform vec3 vestuario;
mat2 rotar(float a){float c=cos(a), s=sin(a);return mat2(c,s,-s,c);}
vec3 articular(vec3 p){
  bool izquierda=gl_VertexID<cortes.y;
  vec4 ang=izquierda?izq:der;
  if(gl_VertexID>=cabeza){
    p.y-=1.46;
    p.yz=rotar(gesto.y)*p.yz;
    p.xz=rotar(gesto.x)*p.xz;
    p.y+=1.46;
  }else if(gl_VertexID<cortes.w){
    if(gl_VertexID<(izquierda?cortes.x:cortes.z)){
      vec2 cadera=vec2(.89,0.);
      vec2 rodilla=cadera+rotar(ang.x)*vec2(-.41,0.);
      if(p.y<.18){
        // El calzado permanece horizontal durante el apoyo.
        vec2 pie=rodilla+rotar(ang.y)*vec2(-.42,0.);
        p.yz=pie+p.yz-vec2(.06,0.);
      }else if(p.y<.65){
        p.yz=rodilla+rotar((ang.x+ang.y)*.5)*(p.yz-vec2(.48,0.));
      }
    }else{
      vec2 hombro=vec2(1.33,0.);
      vec2 codo=vec2(1.08,0.);
      if(p.y<1.08){
        p.x-=sign(p.x)*min(1.,(1.08-p.y)/.29)*gesto.z*.43;
        p.yz=codo+rotar(ang.w)*(p.yz-codo);
      }
      p.yz=hombro+rotar(ang.z)*(p.yz-hombro);
    }
  }
  p.y-=gesto.z;
  return p;
}
uniform float focal;
uniform bool sombra;
out vec3 mundo, base;
void main(){
  vec3 local=interprete?articular(punto):punto;
  mundo = vec3(modelo.z*local.x-modelo.w*local.z, length(modelo.zw)*local.y,
               modelo.w*local.x+modelo.z*local.z).xyz + vec3(modelo.x,0.,modelo.y);
  if(sombra) mundo = vec3(mundo.xz-mundo.y*luz.xz/luz.y,0.005).xzy;
  vec3 frente=normalize(mirada);
  vec3 derecha=normalize(cross(vec3(0.,1.,0.),frente));
  vec3 arriba=cross(frente,derecha);
  vec3 v=mundo-ojo;
  float z=dot(v,frente);
  gl_Position=vec4(dot(v,derecha)*focal/18.,dot(v,arriba)*focal/10.125,1.001*z-.1,z);
  base=color;
  if(interprete && distance(color,vec3(52.,99.,120.)/255.)<.001)base=vestuario;
}`;
const fragmento = `#version 300 es
precision highp float;
in vec3 mundo, base;
uniform vec3 luz;
uniform float relleno;
uniform bool sombra;
uniform float indice;
out vec4 pixel;
void main(){
  if(indice>=0.) { pixel=vec4(indice/255.,1.,0.,1.); return; }
  vec3 normal=normalize(cross(dFdy(mundo),dFdx(mundo)));
  vec3 foco=normalize(luz);
  float incidencia=max(0.,dot(normal,foco));
  // Aproximación de la sombra de la nariz sobre la mejilla, sin mapa de sombras.
  vec3 nariz=vec3(0.,1.548,-.127)-mundo;
  float t=dot(nariz,foco);
  if(t>0.012 && t<0.09 && mundo.z<-.07) {
    float radio=length((nariz-t*foco)*vec3(1.,.72,1.));
    incidencia*=smoothstep(.009,.021,radio);
  }
  vec3 ambiente=vec3(.18,.22,.29)+relleno*vec3(.67,.68,.72);
  vec3 luzDia=vec3(1.,.92,.78)*incidencia;
  vec3 color=sombra ? vec3(.79,.70,.59)*ambiente : base*(ambiente+luzDia);
  pixel=vec4(mix(color,vec3(.97,.82,.59),smoothstep(3.,35.,length(mundo))*.6),1.);
}`;

export function crearVisor(canvas: HTMLCanvasElement, libre = false) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: true });
  if (!gl) return null;
  const programa = gl.createProgram();
  if (!programa) return null;
  for (const [tipo, codigo] of [
    [gl.VERTEX_SHADER, vertice],
    [gl.FRAGMENT_SHADER, fragmento],
  ] as const) {
    const shader = gl.createShader(tipo);
    if (!shader) return null;
    gl.shaderSource(shader, codigo);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(programa);
  if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) return null;
  gl.useProgram(programa);
  const { datos, personaje, fin, rangos, cortes, cabeza } = escena(libre);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
  for (const atributo of [0, 1]) {
    gl.enableVertexAttribArray(atributo);
    gl.vertexAttribPointer(atributo, 3, gl.FLOAT, false, 24, 12 * atributo);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.97, 0.84, 0.65, 1);
  const parametro = (nombre: string) => gl.getUniformLocation(programa, nombre);
  const ojo = parametro('ojo'),
    focal = parametro('focal'),
    mirada = parametro('mirada'),
    modelo = parametro('modelo'),
    indice = parametro('indice'),
    luz = parametro('luz'),
    relleno = parametro('relleno'),
    sombra = parametro('sombra'),
    interprete = parametro('interprete'),
    izq = parametro('izq'),
    der = parametro('der'),
    gesto = parametro('gesto'),
    vestuario = parametro('vestuario');
  gl.uniform4iv(parametro('cortes'), cortes);
  gl.uniform1i(parametro('cabeza'), cabeza);
  const telas = [
    [52, 99, 120],
    [162, 52, 36],
    [40, 100, 64],
    [222, 166, 60],
  ];
  return (
    f: number,
    d: number,
    h: number,
    objetivo: number,
    angulo: number,
    direccion: number,
    intensidad: number,
    destinoX = 0,
    decorado?: Decorado,
    pulsacion?: [number, number],
  ) => {
    const [x, , z] = posicion(angulo, d);
    const [lx, , lz] = posicion(angulo + direccion, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const cam = decorado?.cam;
    gl.uniform3f(ojo, cam?.x ?? x, h, cam?.z ?? z);
    gl.uniform1f(focal, f);
    if (cam)
      gl.uniform3f(mirada, Math.sin(cam.giro * rad), Math.tan(cam.tilt * rad), Math.cos(cam.giro * rad));
    else gl.uniform3f(mirada, destinoX - x, objetivo - h, -z);
    gl.uniform3f(luz, lx, 0.62, lz);
    gl.uniform1f(relleno, intensidad / 100);
    gl.uniform1f(indice, pulsacion ? 0 : -1);
    gl.uniform1i(sombra, 0);
    gl.uniform4f(modelo, 0, 0, 1, 0);
    gl.uniform1i(interprete, 0);
    if (!decorado) {
      gl.drawArrays(gl.TRIANGLES, 0, fin);
      gl.uniform1i(sombra, 1);
      gl.drawArrays(gl.TRIANGLES, 0, personaje);
      return;
    }
    // Una sola copia de cada malla en la GPU para todas las instancias y sus sombras.
    gl.drawArrays(gl.TRIANGLES, personaje, fin - personaje);
    const poses = decorado.objetos.map((o) => (o.tipo === 'actor' ? postura(o) : null));
    for (const pase of pulsacion ? [0] : [0, 1]) {
      gl.uniform1i(sombra, pase);
      for (const [i, o] of decorado.objetos.entries()) {
        if (pulsacion) gl.uniform1f(indice, i + 1);
        const a = o.giro * rad,
          k = o.escala / 100;
        gl.uniform4f(modelo, o.x, o.z, k * Math.cos(a), k * Math.sin(a));
        const pose = poses[i];
        gl.uniform1i(interprete, pose ? 1 : 0);
        if (pose) {
          gl.uniform4fv(izq, pose.izq);
          gl.uniform4fv(der, pose.der);
          gl.uniform3f(gesto, (o.mirada ?? 0) * rad, (o.barbilla ?? 0) * rad, pose.baja);
          const [r, g, b] = telas[o.traje ?? 0];
          gl.uniform3f(vestuario, r / 255, g / 255, b / 255);
        }
        gl.drawArrays(gl.TRIANGLES, ...rangos[o.tipo]);
      }
    }
    // Solo al pulsar. El búfer de profundidad descarta objetos que tapa el decorado.
    if (pulsacion) {
      const pixel = new Uint8Array(4);
      gl.readPixels(pulsacion[0], pulsacion[1], 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[1] === 255 && pixel[2] === 0 && pixel[0] <= decorado.objetos.length ? pixel[0] - 1 : -1;
    }
  };
}
