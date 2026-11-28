/**
 * El día de hoy en Madrid, AAAA-MM-DD.
 *
 * Es el reloj del contenido programado (artículos con fecha futura): el
 * servidor corre en UTC y, sin esto, un artículo del lunes saldría el domingo
 * a la 1 de la madrugada en invierno, o a las 2 en verano. en-CA da el formato
 * ISO sin tener que montar la fecha a mano.
 */
const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });

export const hoyMadrid = (now: number = Date.now()): string => fmt.format(new Date(now));
