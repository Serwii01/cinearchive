/**
 * Reglas de las marcas de una película: pendiente / vista / favorita, y la
 * fecha de «cuándo la vi».
 *
 * Viven aquí, y no en el navegador, porque tienen que valer igual desde la
 * interfaz que desde una llamada directa a /api/me/films. Además así se pueden
 * probar sin levantar nada.
 */

export type Estado = 'want' | 'seen';

export interface Marcas {
  watchAgain?: boolean;
  status?: Estado;
  favorite?: boolean;
  /** null = quitar la puntuación; undefined = no se toca. */
  rating?: number | null;
  /** El texto de la reseña; undefined = no se toca. */
  note?: string | null;
}

/** La intención se cambia por sí sola, sin escribir fechas, estrellas ni texto. */
export function cambioCompatible({status, favorite, rating, note, watchAgain, reviewedAt}: Marcas & {reviewedAt?: string | null}): boolean {
  if (watchAgain !== undefined) {
    return [status, favorite, rating, note, reviewedAt].every(value => value === undefined);
  }
  return status !== 'want' || (!favorite && rating == null && !note?.trim() && reviewedAt == null);
}

/**
 * Aplica las dependencias entre las tres marcas.
 *
 *   favorita  ⇒ vista        no se puede tener de favorita algo que no has visto
 *   puntuada  ⇒ vista        puntuar es haberla visto
 *   reseñada  ⇒ vista        escribir una reseña, también (antes la ficha
 *                            mandaba «pendiente» y la reseña quedaba en la lista
 *                            de pendientes y fuera del diario)
 *   pendiente ⇒ no favorita  la misma regla, leída al revés
 *
 * La vuelta NO se cumple a propósito: marcarla como vista no la hace favorita,
 * y esa asimetría es justo lo que se pide.
 *
 * Con estado explícito se respeta la selección. La API solo admite 'want'
 * si aún no está vista. Volver a verla se guarda aparte.
 *
 * Devuelve solo los campos que hay que escribir; los que llegan como
 * `undefined` siguen sin tocarse.
 */
export function aplicarReglas(m: Marcas): Marcas {
  let { status, favorite } = m;
  const puntuada = m.rating !== undefined && m.rating !== null;
  const reseñada = typeof m.note === 'string' && m.note.trim().length > 0;

  if (status === undefined && (favorite === true || puntuada || reseñada)) status = 'seen';
  if (status === 'want') favorite = false;

  return { ...m, status, favorite };
}

/**
 * Convierte el YYYY-MM-DD del formulario en la fecha que se guarda, o null si
 * no vale.
 *
 * Se ancla a las 12:00 UTC en vez de a medianoche: así el día no se desplaza al
 * pasarlo al huso del usuario, que es lo que haría que una película vista
 * «ayer» apareciese como anteayer.
 *
 * No se admiten fechas futuras. El margen de un día no es descuido: a las 00:30
 * en España todavía es el día anterior en UTC, y sin ese margen elegir «hoy» en
 * el calendario daría error un rato cada noche.
 */
export function fechaVista(iso: string, ahora: number = Date.now()): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(`${iso}T12:00:00.000Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso) return null;
  if (d.getTime() > ahora + 24 * 60 * 60 * 1000) return null;
  return d;
}

/** El YYYY-MM-DD que espera un <input type="date"> a partir de lo guardado. */
export function aInputDate(d: Date | string | null | undefined): string {
  if (!d) return '';
  const f = typeof d === 'string' ? new Date(d) : d;
  return Number.isNaN(f.getTime()) ? '' : f.toISOString().slice(0, 10);
}

/**
 * El día de hoy en España, YYYY-MM-DD. Es la fecha que lleva el visionado que
 * se apunta solo al puntuar: a las 00:30 de la noche en Madrid todavía es el
 * día anterior en UTC, y con la fecha UTC la película caería en el día que no es.
 */
export function hoyEnEspana(ahora: Date = new Date()): string {
  // en-CA da justo AAAA-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).format(ahora);
}
