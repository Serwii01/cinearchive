import { inicio, leerProyecto } from '../montaje';
import { crearVisor, inicioPlato, limitar, limites, MAX_PIEZAS, type Decorado, type Pieza } from './plato3d';
import {
  FPS,
  MAX_MARCAS,
  instante,
  fotograma,
  paso,
  leerToma,
  apuntar,
  mirar,
  sentar,
  type Transicion,
} from './secuencia';

export function puntoPlano(x: number, y: number) {
  return { x: limitar('x', 12 * x - 6), z: limitar('z', 3 - 11 * y) };
}

export function montar(root: HTMLElement) {
  const el = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
  const planta = el('planta'),
    lista = el<HTMLSelectElement>('seleccion'),
    canvas = root.querySelector('canvas')!;
  const paleta = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-crear]'));
  const estado = el('estado'),
    clave = 'cine:plato:' + root.dataset.key;
  let toma = [paso()],
    indice = 0,
    activo = -1;
  try {
    toma = leerToma(localStorage.getItem(clave) || '');
  } catch {}
  let escena = toma[0].plato;
  // Las piezas conservan su identidad al duplicar una marca o borrar otra pieza.
  const identificar = () => crypto.getRandomValues(new Uint32Array(3)).join('-');
  for (const p of toma) for (const o of p.plato.objetos) o.id ??= identificar();
  const anterior: string[] = [],
    siguiente: string[] = [];
  const foto = () => JSON.stringify(toma);
  let base = foto();
  function persistir() {
    try {
      localStorage.setItem(clave, base);
      estado.textContent = estado.dataset.ok!;
    } catch {
      estado.textContent = estado.dataset.error!;
    }
  }
  function guardar() {
    const actual = foto();
    if (actual !== base) {
      anterior.push(base);
      if (anterior.length > 60) anterior.shift();
      siguiente.length = 0;
      base = actual;
      persistir();
    }
  }
  function confirmar() {
    guardar();
    tabla();
  }
  function recuperar(de: string[], a: string[]) {
    const s = de.pop();
    if (!s) return;
    a.push(base);
    base = s;
    toma = JSON.parse(s);
    persistir();
    editar(Math.min(indice, toma.length - 1));
  }
  let visor = crearVisor(canvas, true);
  function pintar(punto?: [number, number]) {
    const c = escena.cam;
    canvas.hidden = !visor;
    el('sin-gl').hidden = !!visor;
    el<HTMLButtonElement>('png').disabled = !visor;
    el<HTMLButtonElement>('enviar-plano').disabled = !visor;
    return visor?.(c.lens, 1, c.height, 0, 0, c.direction, c.fill, 0, escena, punto);
  }
  let raf = 0;
  function actualizar() {
    const c = escena.cam;
    const px = 10 * (c.x + 6),
      py = 10 * (3 - c.z),
      angulo = (c.giro * Math.PI) / 180;
    const campo = Math.atan(18 / c.lens);
    const extremo = (a: number) => px + 200 * Math.sin(a) + ' ' + (py - 200 * Math.cos(a));
    el('cono').setAttribute('d', `M${px} ${py}L${extremo(angulo - campo)}L${extremo(angulo + campo)}Z`);
    el('eje').setAttribute('d', `M${px} ${py}L${extremo(angulo)}`);
    el('optica').textContent =
      Math.round(c.lens * 10) / 10 + ' mm · ' + Math.round((campo * 360) / Math.PI) + '°';
    planta.querySelectorAll('button').forEach((b, i) => {
      const o = i === 0 ? c : escena.objetos[i - 1];
      b.style.left = ((o.x + 6) / 12) * 100 + '%';
      b.style.top = ((3 - o.z) / 11) * 100 + '%';
      b.style.setProperty('--giro', o.giro + (i ? 180 : 0) + 'deg');
      b.setAttribute('aria-pressed', String(activo === i - 1));
    });
    const recorrido = toma.map(({ plato }, j) => {
      const p = plato.cam;
      return (j && toma[j - 1].modo !== 'cut' ? 'L' : 'M') + 10 * (p.x + 6) + ' ' + 10 * (3 - p.z);
    });
    el('trayecto').setAttribute('d', recorrido.join(' '));
    el('lineas-mirada').setAttribute(
      'd',
      escena.objetos
        .filter((o) => o.tipo === 'actor')
        .map((o) => {
          const a = ((o.giro + (o.mirada ?? 0)) * Math.PI) / 180;
          return (
            'M' + (o.x + 6) * 10 + ' ' + (3 - o.z) * 10 + 'l' + Math.sin(a) * 16 + ' ' + Math.cos(a) * 16
          );
        })
        .join(' '),
    );
    if (vista) {
      cancelAnimationFrame(raf);
      raf = 0;
      pintar();
      return;
    }
    const o = escena.objetos[activo] ?? c;
    const personaje = escena.objetos[activo]?.tipo === 'actor';
    el('interprete').hidden = !personaje;
    el('ir-interprete').hidden = !personaje;
    if (personaje) {
      const actor = escena.objetos[activo];
      el('levantar').hidden = !actor.asiento;
      root
        .querySelectorAll<HTMLButtonElement>('[data-traje]')
        .forEach((b) =>
          b.setAttribute('aria-pressed', String(Number(b.dataset.traje) === (actor.traje ?? 0))),
        );
    }
    root.querySelectorAll<HTMLElement>('[data-param]').forEach((f) => {
      const k = f.dataset.param as keyof typeof limites;
      f.hidden = k === 'mirada' || k === 'barbilla' ? !personaje : !(k in o);
      if (f.hidden) return;
      const input = f.querySelector('input')!,
        output = f.querySelector('output')!;
      input.value = String((o as Record<string, number | string>)[k] ?? 0);
      output.value = input.value + output.dataset.unit;
    });
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0;
        pintar();
      });
  }
  function elegir(i: number) {
    activo = i;
    lista.value = String(i);
    el('acciones').hidden = i < 0;
    if (escena.objetos[i]?.tipo === 'actor') {
      for (const id of ['towards', 'sitting']) {
        const select = el<HTMLSelectElement>(id);
        select.length = 1;
        for (const item of Array.from(lista.options)) {
          const k = Number(item.value),
            o = escena.objetos[k];
          if (
            k === i ||
            (id === 'sitting' &&
              (o?.tipo !== 'chair' ||
                escena.objetos.some((p, j) => j !== i && p.asiento && p.x === o.x && p.z === o.z)))
          )
            continue;
          select.add(new Option(item.text, item.value));
        }
        select.disabled = select.length === 1;
      }
    }
    actualizar();
  }
  function seleccionar(i: number) {
    planta.querySelectorAll('button').forEach((b) => b.remove());
    lista.replaceChildren();
    const lleno = escena.objetos.length >= MAX_PIEZAS;
    paleta.forEach((b) => (b.disabled = lleno));
    el<HTMLButtonElement>('duplicar').disabled = lleno;
    el('tope').hidden = !lleno;
    el('cantidad').textContent = escena.objetos.length + ' / ' + MAX_PIEZAS;
    for (let n = -1; n < escena.objetos.length; n++) {
      const nombre =
        n < 0
          ? lista.dataset.cam!
          : n +
            1 +
            ' / ' +
            paleta.find((b) => b.dataset.crear === escena.objetos[n].tipo)!.lastElementChild!.textContent;
      lista.add(new Option(nombre, String(n)));
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = n < 0 ? '◉' : String(n + 1);
      b.title = nombre;
      b.setAttribute('aria-label', nombre);
      b.onclick = () => elegir(n);
      b.onpointerdown = (e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        elegir(n);
        b.setPointerCapture(e.pointerId);
        const o = escena.objetos[n] ?? escena.cam;
        const { x, z } = o,
          r = planta.getBoundingClientRect();
        b.onpointermove = (m) => {
          if (!b.hasPointerCapture(m.pointerId)) return;
          o.x = limitar('x', x + (12 * (m.clientX - e.clientX)) / r.width);
          o.z = limitar('z', z - (11 * (m.clientY - e.clientY)) / r.height);
          actualizar();
        };
        b.onlostpointercapture = () => {
          b.onpointermove = null;
          confirmar();
        };
      };
      b.onkeydown = (e) => {
        if (!['ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
        e.preventDefault();
        elegir(n);
        const o = escena.objetos[n] ?? escena.cam;
        const paso = e.shiftKey ? 0.5 : 0.1;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
          o.x = limitar('x', o.x + (e.key === 'ArrowLeft' ? -paso : paso));
        else o.z = limitar('z', o.z + (e.key === 'ArrowUp' ? paso : -paso));
        actualizar();
        confirmar();
      };
      planta.append(b);
    }
    elegir(i);
  }
  function agregar(tipo: Pieza, p?: { x: number; z: number }) {
    if (escena.objetos.length >= MAX_PIEZAS) return;
    if (!p) {
      // Dejar accesibles las marcas anteriores al añadir varios elementos seguidos.
      for (let j = 0; j < 40; j++) {
        const x = ((j % 7) - 3) * 0.8,
          z = -1.4 - Math.floor(j / 7) * 0.9;
        if ([escena.cam, ...escena.objetos].every((o) => Math.hypot(o.x - x, o.z - z) > 0.7)) {
          p = { x: limitar('x', x), z: limitar('z', z) };
          break;
        }
      }
    }
    escena.objetos.push({ id: identificar(), tipo, giro: 0, escala: 100, ...(p ?? { x: 0, z: 0 }) });
    seleccionar(escena.objetos.length - 1);
    confirmar();
  }
  paleta.forEach((b) => {
    const tipo = b.dataset.crear as Pieza;
    b.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      b.setPointerCapture(e.pointerId);
      const guia = document.createElement('span');
      guia.className = 'fixed z-50 pointer-events-none bg-ochre px-2 py-1 text-on-accent';
      guia.textContent = b.textContent;
      b.onpointermove = (m) => {
        if (!b.hasPointerCapture(m.pointerId) || Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 5)
          return;
        guia.style.left = m.clientX + 'px';
        guia.style.top = m.clientY + 'px';
        guia.style.transform = 'translate(-50%,-110%)';
        if (!guia.isConnected) root.append(guia);
      };
      b.onpointerup = (m) => {
        if (!guia.isConnected) return;
        const r = planta.getBoundingClientRect();
        if (m.clientX >= r.left && m.clientX <= r.right && m.clientY >= r.top && m.clientY <= r.bottom)
          agregar(tipo, puntoPlano((m.clientX - r.left) / r.width, (m.clientY - r.top) / r.height));
      };
      b.onlostpointercapture = () => {
        guia.remove();
        b.onpointermove = null;
        b.onpointerup = null;
      };
    };
    b.onclick = (e) => {
      const r = b.getBoundingClientRect();
      if (
        !e.detail ||
        (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
      )
        agregar(tipo);
    };
  });
  lista.onchange = () => elegir(Number(lista.value));
  root.querySelectorAll<HTMLInputElement>('[data-param] input[type=range]').forEach((input) => {
    const k = input.id.slice(4) as keyof typeof limites;
    input.oninput = () => {
      const o = escena.objetos[activo] ?? escena.cam;
      if (k in o || (escena.objetos[activo]?.tipo === 'actor' && (k === 'mirada' || k === 'barbilla')))
        (o as Record<string, number | string>)[k] = limitar(k, input.valueAsNumber);
      actualizar();
    };
    input.onchange = confirmar;
  });
  for (const id of ['towards', 'sitting']) {
    const select = el<HTMLSelectElement>(id);
    select.onchange = () => {
      if (!select.value) return;
      (id === 'towards' ? mirar : sentar)(escena, activo, Number(select.value));
      select.value = '';
      actualizar();
      confirmar();
    };
  }
  el('levantar').onclick = () => {
    const o = escena.objetos[activo],
      a = (o.giro * Math.PI) / 180;
    o.asiento = 0;
    o.x = limitar('x', o.x + (0.48 * Math.sin(a) * o.escala) / 100);
    o.z = limitar('z', o.z - (0.48 * Math.cos(a) * o.escala) / 100);
    actualizar();
    confirmar();
  };
  root.querySelectorAll<HTMLButtonElement>('[data-traje]').forEach(
    (b) =>
      (b.onclick = () => {
        escena.objetos[activo].traje = Number(b.dataset.traje);
        actualizar();
        confirmar();
      }),
  );
  el('centrar').onclick = () => elegir(-1);
  el('duplicar').onclick = () => {
    if (escena.objetos.length >= MAX_PIEZAS) return;
    const o = escena.objetos[activo];
    escena.objetos.push({ ...o, id: identificar(), x: limitar('x', o.x + (o.x > 4.5 ? -1 : 1)) });
    seleccionar(escena.objetos.length - 1);
    confirmar();
  };
  el('retirar').onclick = () => {
    escena.objetos.splice(activo, 1);
    seleccionar(-1);
    confirmar();
  };
  el('undo').onclick = () => recuperar(anterior, siguiente);
  el('redo').onclick = () => recuperar(siguiente, anterior);
  el('reiniciar').onclick = () => {
    escena = toma[indice].plato = inicioPlato();
    for (const o of escena.objetos) o.id = identificar();
    seleccionar(-1);
    confirmar();
  };
  root.querySelector<HTMLInputElement>('input[type=checkbox]')!.onchange = (e) =>
    el('marco').classList.toggle('guias', (e.target as HTMLInputElement).checked);
  canvas.onpointerdown = (e) => {
    if (!visor || !e.isPrimary || e.button !== 0) return;
    const r = canvas.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width,
      v = (e.clientY - r.top) / r.height;
    const i = pintar([Math.floor(u * canvas.width), canvas.height - 1 - Math.floor(v * canvas.height)]) ?? -1;
    pintar();
    elegir(i);
    canvas.setPointerCapture(e.pointerId);
    const c = escena.cam,
      o = escena.objetos[i],
      inicial = { ...(o ?? c) };
    const a = (c.giro * Math.PI) / 180,
      cos = Math.cos(a),
      sin = Math.sin(a);
    const profundidad = Math.max(0.5, (inicial.x - c.x) * sin + (inicial.z - c.z) * cos);
    const { giro, tilt } = c;
    canvas.onpointermove = (m) => {
      if (!canvas.hasPointerCapture(m.pointerId)) return;
      const dx = (m.clientX - e.clientX) / r.width,
        dy = (m.clientY - e.clientY) / r.height;
      if (o) {
        // Desplazamiento en los ejes de la cámara, manteniendo el apoyo en el suelo.
        const lateral = (dx * 36 * profundidad) / c.lens,
          fondo = -dy * profundidad;
        o.x = limitar('x', inicial.x + lateral * cos + fondo * sin);
        o.z = limitar('z', inicial.z - lateral * sin + fondo * cos);
      } else {
        c.giro = limitar('giro', giro - (Math.atan((dx * 36) / c.lens) * 180) / Math.PI);
        c.tilt = limitar('tilt', tilt + (Math.atan((dy * 20.25) / c.lens) * 180) / Math.PI);
      }
      actualizar();
    };
    canvas.onlostpointercapture = () => {
      canvas.onpointermove = null;
      confirmar();
    };
  };
  const enviar = el<HTMLButtonElement>('enviar-plano');
  enviar.onclick = () => {
    const mensaje = el('envio-plano');
    try {
      if (!visor || grabador) return;
      const key = 'cine:mesa:' + enviar.dataset.mesa;
      const raw = localStorage.getItem(key);
      const project = raw ? leerProyecto(raw) : inicio();
      const position = Number(el<HTMLSelectElement>('plano-destino').value);
      const shot = project.shots[position];
      if (shot.image && !confirm(enviar.dataset.confirm)) return;
      pintar();
      const mini = document.createElement('canvas');
      mini.width = 800;
      mini.height = 450;
      mini.getContext('2d')!.drawImage(canvas, 0, 0, 800, 450);
      shot.image = mini.toDataURL('image/jpeg', 0.8);
      const text = JSON.stringify(project);
      leerProyecto(text);
      localStorage.setItem(key, text);
      mensaje.textContent = enviar.dataset.ok + ' · 0' + (position + 1);
    } catch {
      mensaje.textContent = enviar.dataset.error!;
    }
  };
  el('png').onclick = () => {
    pintar();
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'cinearchive.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    });
  };
  const boton = (id: string) => el<HTMLButtonElement>(id);
  const cursor = el<HTMLInputElement>('cursor-toma'),
    duracion = el<HTMLSelectElement>('duracion-toma'),
    curva = el<HTMLSelectElement>('curva');
  const marcas = el('marcas'),
    rodar = boton('rodar'),
    video = boton('video'),
    aviso = el('exportacion');
  const formato =
    typeof MediaRecorder !== 'undefined' && typeof canvas.captureStream === 'function'
      ? ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((m) => MediaRecorder.isTypeSupported(m))
      : undefined;
  let original: typeof toma | null = null;
  let retorno = 0,
    seleccionPrevia = -1;
  let reloj = 0,
    vista = false,
    grabador: MediaRecorder | null = null,
    cancelar = false;
  const total = () => instante(toma);
  function tiempo(n: number) {
    cursor.value = String(n);
    const tc = (f: number) => [Math.floor(f / FPS), f % FPS].map((k) => String(k).padStart(2, '0')).join(':');
    el('codigo').textContent = tc(n) + ' / ' + tc(total()) + ' · 24 fps';
    const actual = toma.findLastIndex((_, j) => instante(toma, j) <= n);
    marcas
      .querySelectorAll('button')
      .forEach((b, j) => b.toggleAttribute('data-cursor', vista && j === actual));
    boton('anterior').disabled = !n || !!grabador;
    boton('posterior').disabled = n === total() || !!grabador;
  }
  function interfaz() {
    el('mesa-direccion').inert = vista;
    canvas.inert = vista;
    el('ayuda-toma').hidden = vista || toma.length > 1;
    el('operaciones').hidden = vista;
    boton('editar').hidden = !vista || !!grabador;
    boton('anadir-marca').disabled = vista || toma.length === MAX_MARCAS;
    boton('quitar-marca').disabled = vista || toma.length === 1;
    boton('demo-toma').hidden = vista || toma.length > 1;
    boton('dialogo').hidden = vista;
    el('ir-interprete').hidden = vista || escena.objetos[activo]?.tipo !== 'actor';
    boton('undo').disabled = vista || !anterior.length;
    boton('redo').disabled = vista || !siguiente.length;
    boton('reiniciar').disabled = vista;
    el('tramo').hidden = vista || indice === toma.length - 1;
    el('transporte').hidden = toma.length < 2;
    rodar.textContent = reloj ? rodar.dataset.pause! : rodar.dataset.play!;
    rodar.disabled = cursor.disabled = !!grabador;
    enviar.disabled = !visor || !!grabador;
    marcas.inert = !!grabador || !!original;
    video.hidden = !formato || !visor;
    video.textContent = grabador ? video.dataset.cancel! : video.dataset.save! + ' ↓';
    marcas
      .querySelectorAll('button')
      .forEach((b, j) => b.setAttribute('aria-pressed', String(!vista && j === indice)));
  }
  // Solo hay ocho miniaturas. Se vuelven a dibujar al editar una marca, nunca durante la reproducción.
  let miniaturas = new Map<string, HTMLCanvasElement>();
  function tabla() {
    const desplazamiento = marcas.scrollLeft;
    const nuevas = new Map<string, HTMLCanvasElement>();
    const copias = new Map<string, HTMLCanvasElement>();
    let ultimoPlano: Decorado | undefined;
    marcas.replaceChildren();
    toma.forEach(({ plato }, j) => {
      const b = document.createElement('button');
      b.textContent = '0' + (j + 1) + ' · ' + plato.cam.lens + ' mm';
      if (visor) {
        const plano = JSON.stringify(plato);
        const id = j + plano;
        let mini = miniaturas.get(id);
        if (!mini) {
          mini = document.createElement('canvas');
          mini.width = 208;
          mini.height = 117;
          // Al duplicar una marca basta copiar su miniatura. Cada botón
          // necesita su propio canvas, pero no otro renderizado en WebGL.
          const copia = copias.get(plano);
          if (!copia) {
            const c = plato.cam;
            visor(c.lens, 1, c.height, 0, 0, c.direction, c.fill, 0, plato);
            ultimoPlano = plato;
          }
          mini.getContext('2d')?.drawImage(copia ?? canvas, 0, 0, 208, 117);
        }
        copias.set(plano, mini);
        nuevas.set(id, mini);
        b.prepend(mini);
      }
      b.setAttribute('aria-label', marcas.dataset.label + ' ' + (j + 1) + ' · ' + plato.cam.lens + ' mm');
      b.onclick = () => editar(j);
      marcas.append(b);
    });
    miniaturas = nuevas;
    // Si la última miniatura ya dejó en pantalla la marca activa, no
    // repetir el dibujo pendiente. Si no hubo miniaturas nuevas, actualizar()
    // ya se encarga del visor en el próximo fotograma.
    if (ultimoPlano) {
      cancelAnimationFrame(raf);
      raf = 0;
      if (ultimoPlano !== escena) pintar();
    }
    marcas.scrollLeft = desplazamiento;
    const activa = marcas.children[indice] as HTMLElement;
    const borde = activa.getBoundingClientRect(),
      contenedor = marcas.getBoundingClientRect();
    if (borde.right > contenedor.right) marcas.scrollLeft += borde.right - contenedor.right;
    if (borde.left < contenedor.left) marcas.scrollLeft -= contenedor.left - borde.left;
    cursor.max = String(total());
    duracion.value = String(toma[indice].segundos);
    curva.value = toma[indice].modo;
    tiempo(instante(toma, indice));
    interfaz();
  }
  function parar() {
    cancelAnimationFrame(reloj);
    reloj = 0;
    if (grabador && grabador.state !== 'inactive') grabador.stop();
    interfaz();
  }
  function editar(j: number) {
    parar();
    if (original) {
      toma = original;
      original = null;
      j = retorno;
      activo = seleccionPrevia;
    }
    vista = false;
    indice = j;
    escena = toma[j].plato;
    seleccionar(Math.min(activo, escena.objetos.length - 1));
    tabla();
  }
  function mostrar(n: number) {
    const previo = escena;
    vista = true;
    escena = fotograma(toma, n);
    if (
      previo.objetos.length !== escena.objetos.length ||
      previo.objetos.some((o, j) => o.tipo !== escena.objetos[j].tipo)
    )
      seleccionar(-1);
    else actualizar();
    tiempo(n);
  }
  function reproducir() {
    const desde = grabador || !vista || cursor.valueAsNumber >= total() ? 0 : cursor.valueAsNumber;
    let inicio: number | undefined;
    mostrar(desde);
    function avanzar(t: number) {
      inicio ??= t;
      const n = Math.min(total(), desde + Math.floor(((t - inicio) * FPS) / 1000));
      if (cursor.valueAsNumber !== n) mostrar(n);
      // El último fotograma también tiene que llegar al codificador.
      if (n === total() && t - inicio >= ((total() - desde + 1) * 1000) / FPS) {
        parar();
        return;
      }
      reloj = requestAnimationFrame(avanzar);
    }
    reloj = requestAnimationFrame(avanzar);
    interfaz();
  }
  function buscar(n: number) {
    parar();
    mostrar(Math.max(0, Math.min(total(), n)));
    interfaz();
  }
  cursor.oninput = () => buscar(cursor.valueAsNumber);
  boton('anterior').onclick = () => buscar(cursor.valueAsNumber - 1);
  boton('posterior').onclick = () => buscar(cursor.valueAsNumber + 1);
  boton('editar').onclick = () => editar(indice);
  rodar.onclick = () => (reloj ? parar() : reproducir());
  boton('anadir-marca').onclick = () => {
    toma.splice(indice + 1, 0, structuredClone(toma[indice]));
    guardar();
    editar(indice + 1);
  };
  boton('quitar-marca').onclick = () => {
    toma.splice(indice, 1);
    guardar();
    editar(Math.min(indice, toma.length - 1));
  };
  duracion.onchange = () => {
    toma[indice].segundos = Number(duracion.value);
    confirmar();
  };
  curva.onchange = () => {
    toma[indice].modo = curva.value as Transicion;
    confirmar();
  };
  boton('ir-interprete').onclick = () => {
    el('interprete').scrollIntoView({ block: 'start' });
    el('towards').focus({ preventScroll: true });
  };
  boton('apuntar').onclick = () => {
    apuntar(escena, activo);
    elegir(-1);
    confirmar();
  };
  function reservarToma() {
    original = toma;
    retorno = indice;
    seleccionPrevia = activo;
    indice = 0;
  }
  boton('dialogo').onclick = () => {
    const a = inicioPlato();
    Object.assign(a.cam, { x: -0.5, z: -5, lens: 30, height: 1.2, tilt: -4 });
    a.objetos = [
      { tipo: 'actor', x: -2.7, z: 0, giro: 90, escala: 100 },
      { tipo: 'chair', x: -0.8, z: 0, giro: 55, escala: 100 },
      { tipo: 'actor', x: 1.25, z: 0.3, giro: -48, escala: 100, traje: 1 },
      { tipo: 'chair', x: 1.25, z: 0.3, giro: -48, escala: 100 },
      { tipo: 'table', x: 0.2, z: -0.65, giro: 0, escala: 80 },
    ];
    sentar(a, 2, 3);
    mirar(a, 2, 0);
    const b = structuredClone(a);
    b.objetos[0].x = -0.8;
    b.cam.x = 0.1;
    mirar(b, 2, 0);
    const c = structuredClone(b);
    sentar(c, 0, 1);
    mirar(c, 0, 2);
    mirar(c, 2, 0);
    const d = structuredClone(c);
    d.cam.lens = 55;
    d.cam.tilt = -1;
    mirar(d, 2, -1);
    reservarToma();
    toma = [paso(a), { ...paso(b), segundos: 1 }, paso(c), paso(d)];
    vista = true;
    seleccionar(-1);
    tabla();
    reproducir();
  };
  boton('demo-toma').onclick = () => {
    const a = inicioPlato();
    a.cam.x = -0.7;
    a.cam.height = 1.35;
    a.cam.tilt = 0;
    a.cam.lens = 40;
    const b = structuredClone(a);
    b.cam.z = -2.5;
    b.cam.lens = 20;
    reservarToma();
    toma = [paso(a), paso(b)];
    vista = true;
    seleccionar(-1);
    tabla();
    reproducir();
  };
  video.onclick = () => {
    if (grabador) {
      cancelar = true;
      parar();
      return;
    }
    if (!formato || !visor) return;
    parar();
    cancelar = false;
    let stream: MediaStream | undefined;
    let espera = 0;
    const fin = () => {
      clearTimeout(espera);
      stream?.getTracks().forEach((t) => t.stop());
      grabador = null;
      aviso.textContent = '';
      interfaz();
      tiempo(cursor.valueAsNumber);
    };
    try {
      stream = canvas.captureStream(FPS);
      const rec = new MediaRecorder(stream, { mimeType: formato, videoBitsPerSecond: 4000000 });
      const partes: Blob[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) partes.push(e.data);
      };
      rec.onerror = () => {
        cancelar = true;
        cancelAnimationFrame(reloj);
        reloj = 0;
        fin();
        aviso.textContent = aviso.dataset.fallo!;
        rec.onstop = null;
      };
      rec.onstop = () => {
        fin();
        if (cancelar) return;
        if (!partes.length) {
          aviso.textContent = aviso.dataset.fallo!;
          return;
        }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(partes, { type: rec.mimeType }));
        a.download = 'cinearchive.' + (formato.includes('mp4') ? 'mp4' : 'webm');
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      };
      grabador = rec;
      aviso.textContent = aviso.dataset.rec!;
      // Al arrancar en frío el codificador puede tardar más que una toma
      // corta. Mantener el primer plano hasta que empiece a grabar evita
      // descargar un WebM que solo contiene la cabecera.
      mostrar(0);
      interfaz();
      rec.onstart = () => {
        if (cancelar || rec.state !== 'recording') return;
        clearTimeout(espera);
        cancelAnimationFrame(reloj);
        reproducir();
      };
      rec.start();
      const preparar = () => {
        pintar();
        reloj = requestAnimationFrame(preparar);
      };
      reloj = requestAnimationFrame(preparar);
      espera = window.setTimeout(() => {
        rec.onstop = null;
        suspender();
        fin();
        aviso.textContent = aviso.dataset.fallo!;
      }, 5000);
    } catch {
      fin();
      aviso.textContent = aviso.dataset.fallo!;
    }
  };
  function suspender() {
    cancelar = true;
    parar();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspender();
  });
  window.addEventListener('pagehide', suspender);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    visor = null;
    suspender();
    tabla();
    actualizar();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    visor = crearVisor(canvas, true);
    tabla();
    actualizar();
  });
  seleccionar(-1);
  confirmar();
}
