type Toma = { plano: number; segundos: number };
type Corte = 'A' | 'B';
export function inicial(v: Corte): Toma[] {
  return (v === 'A' ? [0, 1, 2] : [2, 1, 0]).map((plano) => ({ plano, segundos: 2 }));
}
export function valido(x: unknown): x is Toma[] {
  return (
    Array.isArray(x) &&
    x.length === 3 &&
    x.every((t) => t && Number.isInteger(t.segundos) && t.segundos >= 1 && t.segundos <= 6) &&
    [0, 1, 2].every((p) => x.some((t) => t.plano === p))
  );
}
export function mover(t: Toma[], i: number, j: number) {
  const copia = t.slice();
  if (t[i] && t[j]) [copia[i], copia[j]] = [t[j], t[i]];
  return copia;
}
export function duracion(t: Toma[]) {
  return t.reduce((s, x) => s + x.segundos, 0);
}
export function compararCortes(a: Toma[], b: Toma[]) {
  const orden = a.every((t, i) => t.plano === b[i].plano);
  const ritmo = a.every((t, i) => t.segundos === b[i].segundos);
  return orden ? (ritmo ? 'sameCut' : 'rhythmEdit') : ritmo ? 'orderEdit' : 'mixedEdit';
}
export function indiceEn(t: Toma[], s: number) {
  for (const [i, x] of t.entries()) {
    s -= x.segundos;
    if (s < 0) return i;
  }
  return t.length - 1;
}
export function escena(partes: string[]) {
  return partes
    .map((x) => x.trim())
    .filter(Boolean)
    .join('\n\n');
}

export function montarTaller(root: HTMLElement) {
  const get = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const clave = 'cine:taller:' + root.dataset.key + ':' + root.dataset.type;
  const aviso = get('#privacidad');
  const fallo = () => {
    aviso.textContent = aviso.dataset.error!;
  };
  let previo: unknown;
  try {
    previo = JSON.parse(sessionStorage.getItem(clave) ?? 'null');
  } catch {
    fallo();
  }
  function guardar(valor: unknown) {
    try {
      if (valor === null) sessionStorage.removeItem(clave);
      else sessionStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      fallo();
    }
  }
  if (root.dataset.type === 'script') {
    const campos = Array.from(root.querySelectorAll('textarea'));
    const vista = get('#texto-escena'),
      descargar = get<HTMLButtonElement>('#descargar'),
      borrar = get<HTMLButtonElement>('#borrar-escena');
    function pintar(cambio = false) {
      const partes = campos.map((c) => c.value);
      const texto = escena(partes);
      vista.textContent = texto || vista.dataset.empty!;
      get('#escritas').textContent = partes.filter((s) => s.trim()).length + ' / 3';
      descargar.disabled = !texto;
      borrar.disabled = !partes.some(Boolean);
      if (cambio) guardar(borrar.disabled ? null : partes);
    }
    campos.forEach((c, i) => {
      if (Array.isArray(previo) && typeof previo[i] === 'string') c.value = previo[i].slice(0, c.maxLength);
      c.oninput = () => pintar(true);
    });
    borrar.onclick = () => {
      if (!window.confirm(borrar.dataset.confirm)) return;
      campos.forEach((c) => (c.value = ''));
      pintar(true);
      campos[0].focus();
    };
    descargar.onclick = () => {
      const contenido = get('#cabecera-escena').textContent + '\n\n' + vista.textContent + '\n';
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([contenido], { type: 'text/plain;charset=utf-8' }));
      a.download = 'cinearchive-01.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    };
    pintar();
  } else {
    const data = previo as { A?: unknown; B?: unknown; v?: unknown } | null;
    const cortes = { A: valido(data?.A) ? data.A : inicial('A'), B: valido(data?.B) ? data.B : inicial('B') };
    let v: Corte = data?.v === 'B' ? 'B' : 'A';
    const nombres = Array.from(root.querySelectorAll('[data-rotulo]'), (e) => e.textContent!);
    const filas = Array.from(root.querySelectorAll<HTMLElement>('#lista-tomas li'));
    const clips = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-clip]'));
    const historial: { v: Corte; tomas: Toma[] }[] = [];
    const deshacer = get<HTMLButtonElement>('#deshacer');
    function recordar(version: Corte = v) {
      historial.push({ v: version, tomas: cortes[version].map((t) => ({ ...t })) });
      if (historial.length > 30) historial.shift();
      deshacer.disabled = false;
    }
    const cursor = get<HTMLInputElement>('#cursor-montaje'),
      play = get('#play');
    let tiempo = 0,
      frame = 0,
      ambos = false,
      origen = 0;
    function mostrar() {
      const i = indiceEn(cortes[v], tiempo),
        p = cortes[v][i].plano;
      const nombre = v + ' / 0' + (i + 1) + ' · ' + nombres[p];
      if (get('#nombre-plano').textContent !== nombre) {
        get('#fotograma').setAttribute('href', '#plano-' + p);
        get('#nombre-plano').textContent = nombre;
        filas.forEach((fila, j) => fila.setAttribute('aria-current', String(i === j)));
        clips.forEach((clip, j) => clip.setAttribute('aria-current', String(i === j)));
      }
      get('#aguja').style.left = (100 * tiempo) / Number(cursor.max) + '%';
      cursor.value = String(tiempo);
      get('#tiempo').textContent = tiempo.toFixed(1) + ' / ' + cursor.max + ' s';
    }
    function actualizar(i = 0, guardarCambios = true) {
      tiempo = duracion(cortes[v].slice(0, i));
      cursor.max = String(duracion(cortes[v]));
      get('#copiar span').textContent = v === 'A' ? 'B' : 'A';
      const lectura = get('[data-lectura="' + compararCortes(cortes.A, cortes.B) + '"]').textContent;
      if (get('#lectura-montaje').textContent !== lectura) get('#lectura-montaje').textContent = lectura;
      for (const k of ['A', 'B'] as const) {
        get('[data-version=' + k + ']').setAttribute('aria-pressed', String(k === v));
        get('[data-resumen=' + k + ']').textContent = cortes[k]
          .map((t) => nombres[t.plano] + ' (' + t.segundos + ' s)')
          .join(' → ');
      }
      filas.forEach((fila, j) => {
        const t = cortes[v][j];
        const clip = clips[j];
        clip.style.flexGrow = String(t.segundos);
        clip.querySelector('use')!.setAttribute('href', '#plano-' + t.plano);
        clip.querySelector('span')!.textContent = t.segundos + 's';
        clip.setAttribute('aria-label', nombres[t.plano] + ' · ' + t.segundos + ' s');
        fila.querySelector('[data-name]')!.textContent = nombres[t.plano];
        fila.querySelector('input')!.value = String(t.segundos);
        fila.querySelector('output')!.textContent = t.segundos + ' s';
      });
      if (guardarCambios) guardar({ ...cortes, v });
      mostrar();
    }
    function pausa() {
      cancelAnimationFrame(frame);
      frame = 0;
      ambos = false;
      play.textContent = play.dataset.play!;
    }
    function avanzar(ahora: number) {
      tiempo = Math.max(0, (ahora - origen) / 1000);
      if (tiempo >= Number(cursor.max)) {
        if (ambos && v === 'A') {
          v = 'B';
          actualizar();
          origen = ahora;
        } else {
          tiempo = Number(cursor.max);
          mostrar();
          pausa();
          return;
        }
      }
      mostrar();
      frame = requestAnimationFrame(avanzar);
    }
    function reproducir() {
      if (tiempo >= Number(cursor.max)) tiempo = 0;
      origen = performance.now() - tiempo * 1000;
      play.textContent = play.dataset.pause!;
      frame = requestAnimationFrame(avanzar);
    }
    play.onclick = () => (frame ? pausa() : reproducir());
    get('#ambos').onclick = () => {
      pausa();
      v = 'A';
      actualizar();
      ambos = true;
      reproducir();
    };
    get('#inicio').onclick = () => {
      pausa();
      tiempo = 0;
      mostrar();
    };
    cursor.oninput = () => {
      pausa();
      tiempo = cursor.valueAsNumber;
      mostrar();
    };
    for (const k of ['A', 'B'] as const)
      get('[data-version=' + k + ']').onclick = () => {
        pausa();
        v = k;
        actualizar();
      };
    get('#restaurar').onclick = () => {
      pausa();
      recordar();
      cortes[v] = inicial(v);
      actualizar();
    };
    get('#copiar').onclick = () => {
      pausa();
      const destino = v === 'A' ? 'B' : 'A';
      recordar(destino);
      cortes[destino] = cortes[v].map((t) => ({ ...t }));
      v = destino;
      actualizar();
    };
    deshacer.onclick = () => {
      const anterior = historial.pop();
      if (!anterior) return;
      pausa();
      v = anterior.v;
      cortes[v] = anterior.tomas;
      deshacer.disabled = !historial.length;
      actualizar();
    };
    filas.forEach((fila, i) => {
      const rango = fila.querySelector('input')!;
      // Un arrastre completo equivale a una sola edición.
      let ajustando = false;
      rango.onchange = rango.onblur = () => {
        ajustando = false;
      };
      rango.oninput = () => {
        pausa();
        if (!ajustando) recordar();
        ajustando = true;
        cortes[v][i].segundos = rango.valueAsNumber;
        actualizar(i);
      };
      clips[i].onclick = fila.querySelector<HTMLButtonElement>('[data-view]')!.onclick = () => {
        pausa();
        actualizar(i, false);
      };
      fila.querySelectorAll<HTMLButtonElement>('[data-move]').forEach((btn) => {
        const j = i + Number(btn.dataset.move);
        btn.disabled = !filas[j];
        btn.onclick = () => {
          pausa();
          recordar();
          cortes[v] = mover(cortes[v], i, j);
          actualizar(j);
          filas[j].querySelector<HTMLButtonElement>('[data-view]')!.focus();
        };
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pausa();
    });
    window.addEventListener('pagehide', pausa);
    actualizar(0, false);
  }
  root.hidden = false;
  document.getElementById('ir-taller')?.removeAttribute('hidden');
  if (location.hash === '#prueba' || location.hash === '#taller')
    document.querySelector(location.hash)?.scrollIntoView();
}
