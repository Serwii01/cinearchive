import { languages, defaultLang, type Lang } from '../i18n/ui';

/**
 * Textos y maquetación de los correos transaccionales (verificar la cuenta,
 * restablecer la contraseña). SOLO SERVIDOR.
 *
 * Los correos se escriben en el idioma desde el que se pidieron: Better Auth nos
 * pasa la petición original, y de ahí sale el idioma (primero el prefijo de la
 * URL de la página, que es el que el usuario eligió de verdad; si no, el
 * Accept-Language del navegador).
 */

const LANGS = Object.keys(languages) as Lang[];

/** Idioma de un correo a partir de la petición que lo provocó. */
export function langFromRequest(request?: Request | null): Lang {
  if (!request) return defaultLang;
  // 1. El prefijo de la página desde la que se envió el formulario (/eu/register).
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      const seg = new URL(referer).pathname.split('/').filter(Boolean)[0];
      if (seg && (LANGS as string[]).includes(seg)) return seg as Lang;
      // Sin prefijo = castellano, que es el idioma por defecto y no lo lleva.
      if (new URL(referer).pathname.startsWith('/')) return defaultLang;
    } catch {
      /* referer ilegible: seguimos con el Accept-Language */
    }
  }
  // 2. El idioma del navegador, si coincide con alguno de los nuestros.
  const accept = request.headers.get('accept-language') ?? '';
  for (const trozo of accept.split(',')) {
    const code = trozo.split(';')[0].trim().toLowerCase().slice(0, 2);
    if ((LANGS as string[]).includes(code)) return code as Lang;
  }
  return defaultLang;
}

/**
 * Cambia a dónde vuelve el usuario tras pulsar el enlace de confirmación.
 *
 * Better Auth arma el enlace apuntando a «/» salvo que el cliente diga otra
 * cosa; aquí lo redirigimos a la página /verify del idioma del correo, que es la
 * que sabe explicar tanto el «listo» como el «este enlace ha caducado».
 */
export function withCallback(url: string, path: string): string {
  try {
    const u = new URL(url);
    u.searchParams.set('callbackURL', path);
    return u.toString();
  } catch {
    return url;
  }
}

interface Copy {
  /** Asunto del correo. */
  subject: string;
  /** Titular dentro del correo. */
  title: string;
  /** Párrafo de entrada. */
  intro: string;
  /** Texto del botón. */
  cta: string;
  /** Aviso bajo el botón (caducidad). */
  note: string;
  /** Qué hacer si no fue el usuario quien lo pidió. */
  ignore: string;
  /** Pie: el enlace en texto, por si el botón no funciona. */
  fallback: string;
}

const VERIFY: Record<Lang, Copy> = {
  es: {
    subject: 'Confirma tu correo — Cine Archive',
    title: 'Confirma tu correo',
    intro: 'Ya casi está. Pulsa el botón para confirmar que este correo es tuyo y terminar de crear tu cuenta en Cine Archive.',
    cta: 'Confirmar mi correo',
    note: 'El enlace caduca en 24 horas.',
    ignore: 'Si no has creado ninguna cuenta, ignora este correo: sin confirmar, la cuenta no sirve para nada.',
    fallback: 'Si el botón no funciona, copia esta dirección en tu navegador:',
  },
  en: {
    subject: 'Confirm your email — Cine Archive',
    title: 'Confirm your email',
    intro: 'Almost there. Press the button to confirm this address is yours and finish creating your Cine Archive account.',
    cta: 'Confirm my email',
    note: 'The link expires in 24 hours.',
    ignore: 'If you did not create an account, ignore this message: without confirmation the account is useless.',
    fallback: 'If the button does not work, copy this address into your browser:',
  },
  gl: {
    subject: 'Confirma o teu correo — Cine Archive',
    title: 'Confirma o teu correo',
    intro: 'Xa case está. Preme o botón para confirmar que este correo é teu e rematar de crear a túa conta en Cine Archive.',
    cta: 'Confirmar o meu correo',
    note: 'A ligazón caduca en 24 horas.',
    ignore: 'Se non creaches ningunha conta, ignora este correo: sen confirmar, a conta non serve para nada.',
    fallback: 'Se o botón non funciona, copia este enderezo no teu navegador:',
  },
  eu: {
    subject: 'Berretsi zure helbide elektronikoa — Cine Archive',
    title: 'Berretsi zure helbide elektronikoa',
    intro: 'Ia amaitu duzu. Sakatu botoia helbide hau zurea dela berresteko eta Cine Archiveko kontua sortzen amaitzeko.',
    cta: 'Berretsi nire helbidea',
    note: 'Esteka 24 orduan iraungitzen da.',
    ignore: 'Konturik sortu ez baduzu, ez ikusi egin mezu honi: berretsi gabe, kontuak ez du ezertarako balio.',
    fallback: 'Botoiak funtzionatzen ez badu, kopiatu helbide hau nabigatzailean:',
  },
  ca: {
    subject: 'Confirma el teu correu — Cine Archive',
    title: 'Confirma el teu correu',
    intro: 'Ja gairebé hi som. Prem el botó per confirmar que aquest correu és teu i acabar de crear el teu compte a Cine Archive.',
    cta: 'Confirmar el meu correu',
    note: "L'enllaç caduca al cap de 24 hores.",
    ignore: 'Si no has creat cap compte, ignora aquest correu: sense confirmar, el compte no serveix de res.',
    fallback: 'Si el botó no funciona, copia aquesta adreça al teu navegador:',
  },
};

const RESET: Record<Lang, Copy> = {
  es: {
    subject: 'Restablecer tu contraseña — Cine Archive',
    title: 'Nueva contraseña',
    intro: 'Has pedido restablecer la contraseña de tu cuenta en Cine Archive. Pulsa el botón para crear una nueva.',
    cta: 'Crear una contraseña nueva',
    note: 'El enlace caduca en 1 hora y solo sirve una vez.',
    ignore: 'Si no has sido tú, ignora este correo: tu contraseña sigue siendo la misma.',
    fallback: 'Si el botón no funciona, copia esta dirección en tu navegador:',
  },
  en: {
    subject: 'Reset your password — Cine Archive',
    title: 'New password',
    intro: 'You asked to reset the password of your Cine Archive account. Press the button to create a new one.',
    cta: 'Create a new password',
    note: 'The link expires in 1 hour and works only once.',
    ignore: 'If this was not you, ignore this message: your password has not changed.',
    fallback: 'If the button does not work, copy this address into your browser:',
  },
  gl: {
    subject: 'Restablecer o teu contrasinal — Cine Archive',
    title: 'Novo contrasinal',
    intro: 'Pediches restablecer o contrasinal da túa conta en Cine Archive. Preme o botón para crear un novo.',
    cta: 'Crear un contrasinal novo',
    note: 'A ligazón caduca nunha hora e só serve unha vez.',
    ignore: 'Se non fuches ti, ignora este correo: o teu contrasinal segue sendo o mesmo.',
    fallback: 'Se o botón non funciona, copia este enderezo no teu navegador:',
  },
  eu: {
    subject: 'Berrezarri zure pasahitza — Cine Archive',
    title: 'Pasahitz berria',
    intro: 'Cine Archiveko zure kontuaren pasahitza berrezartzeko eskatu duzu. Sakatu botoia berri bat sortzeko.',
    cta: 'Sortu pasahitz berria',
    note: 'Esteka ordubetean iraungitzen da eta behin bakarrik balio du.',
    ignore: 'Zu izan ez bazara, ez ikusi egin mezu honi: zure pasahitza berdin jarraitzen du.',
    fallback: 'Botoiak funtzionatzen ez badu, kopiatu helbide hau nabigatzailean:',
  },
  ca: {
    subject: 'Restablir la teva contrasenya — Cine Archive',
    title: 'Nova contrasenya',
    intro: 'Has demanat restablir la contrasenya del teu compte a Cine Archive. Prem el botó per crear-ne una de nova.',
    cta: 'Crear una contrasenya nova',
    note: "L'enllaç caduca al cap d'una hora i només serveix una vegada.",
    ignore: 'Si no has estat tu, ignora aquest correu: la teva contrasenya continua sent la mateixa.',
    fallback: 'Si el botó no funciona, copia aquesta adreça al teu navegador:',
  },
};

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Maqueta el correo con la misma cara que la web (tinta, ocre, tipografía de
 * sistema con serif). Todo en estilos en línea y tablas: es lo único que
 * respetan los clientes de correo. Colores fijos, sin modo oscuro: Gmail y
 * Outlook no entienden las variables CSS.
 */
function layout(c: Copy, url: string, list: string[] = []): string {
  const u = esc(url);
  const items = list.length
    ? `<ul style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.6">${list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
    : '';
  return `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f9f9f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;border:1px solid #000;background:#fff">
    <tr><td style="border-bottom:1px solid #000;padding:16px 24px">
      <span style="font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:.01em">Cine Archive</span>
    </td></tr>
    <tr><td style="padding:24px">
      <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:400;line-height:1.2">${esc(c.title)}</h1>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6">${esc(c.intro)}</p>
      ${items}
      <p style="margin:0 0 20px">
        <a href="${u}" style="display:inline-block;background:#eab308;color:#1a1a1a;text-decoration:none;padding:12px 20px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;border:1px solid #000">${esc(c.cta)}</a>
      </p>
      <p style="margin:0 0 8px;font-size:13px;color:#555">${esc(c.note)}</p>
      <p style="margin:0;font-size:13px;color:#555">${esc(c.ignore)}</p>
    </td></tr>
    <tr><td style="border-top:1px solid #000;padding:16px 24px;font-size:12px;color:#666;word-break:break-all">
      ${esc(c.fallback)}<br /><a href="${u}" style="color:#6b4e07">${u}</a>
    </td></tr>
  </table>
</body></html>`;
}

function plain(c: Copy, url: string, list: string[] = []): string {
  const items = list.length ? `\n\n${list.map((l) => `- ${l}`).join('\n')}` : '';
  return `${c.title}\n\n${c.intro}${items}\n\n${url}\n\n${c.note}\n${c.ignore}`;
}

export interface BuiltEmail {
  subject: string;
  html: string;
  text: string;
}

const build = (c: Copy, url: string): BuiltEmail => ({ subject: c.subject, html: layout(c, url), text: plain(c, url) });

/** Correo de confirmación de la cuenta. */
export const verificationEmail = (lang: Lang, url: string): BuiltEmail => build(VERIFY[lang] ?? VERIFY[defaultLang], url);

/** Correo de restablecimiento de contraseña. */
export const resetEmail = (lang: Lang, url: string): BuiltEmail => build(RESET[lang] ?? RESET[defaultLang], url);

/** Correo de prueba del panel: confirma que Resend y el remitente funcionan. */
export function testEmail(siteUrl: string): BuiltEmail {
  const c: Copy = {
    subject: 'Prueba de envío — Cine Archive',
    title: 'El correo funciona',
    intro: 'Si lees esto, la clave de Resend y el remitente están bien configurados: los correos de confirmación de cuenta y de contraseña saldrán sin problema.',
    cta: 'Ir a Cine Archive',
    note: `Enviado desde ${siteUrl}.`,
    ignore: 'Este correo lo ha pedido un administrador desde el panel.',
    fallback: 'Dirección del sitio:',
  };
  return build(c, siteUrl);
}

type AlertCopy = Omit<Copy, 'subject'> & {
  subject: (n: number) => string;
  /** Solo salidas (9-12-2026): asunto, titular y entrada propios. */
  subjectOut: (n: number) => string;
  titleOut: string;
  introOut: string;
  /** Llegan unas y se van otras en el mismo correo. */
  introMix: string;
  /** «ya no está en Netflix». */
  gone: (plataformas: string) => string;
  /** Cómo se ve al llegar, si no es por suscripción. */
  free: string;
  ads: string;
};

const STREAM_ALERT: Record<Lang, AlertCopy> = {
  es: {
    subject: (n) => (n === 1 ? 'Una película que tienes pendiente ya está en tu plataforma' : `${n} películas que tienes pendientes ya están en tus plataformas`),
    title: 'Ya puedes verla',
    intro: 'De tu lista de pendientes, esto acaba de llegar a una plataforma de tu país:',
    cta: 'Ver mis avisos',
    note: 'Los datos de dónde ver son de JustWatch y pueden cambiar.',
    ignore: 'Puedes dejar de recibir estos correos en tu cuenta, en «Avisos de plataformas».',
    fallback: 'Si el botón no funciona, copia esta dirección en tu navegador:',
    subjectOut: (n) => (n === 1 ? 'Una película que tienes pendiente ha dejado tu plataforma' : `${n} películas que tienes pendientes han dejado tus plataformas`),
    titleOut: 'Ya no está donde estaba',
    introOut: 'De tu lista de pendientes, esto ha dejado una plataforma de tu país:',
    introMix: 'De tu lista de pendientes, esto ha llegado a una plataforma de tu país o se ha ido de ella:',
    gone: (p) => `ya no está en ${p}`,
    free: 'gratis',
    ads: 'gratis con anuncios',
  },
  en: {
    subject: (n) => (n === 1 ? 'A film on your watchlist is now on your platform' : `${n} films on your watchlist are now on your platforms`),
    title: 'You can watch it now',
    intro: 'From your watchlist, this has just arrived on a platform in your country:',
    cta: 'See my alerts',
    note: 'Where-to-watch data comes from JustWatch and may change.',
    ignore: 'You can stop these emails from your account, under “Platform alerts”.',
    fallback: 'If the button does not work, copy this address into your browser:',
    subjectOut: (n) => (n === 1 ? 'A film on your watchlist has left your platform' : `${n} films on your watchlist have left your platforms`),
    titleOut: 'No longer where it was',
    introOut: 'From your watchlist, this has left a platform in your country:',
    introMix: 'From your watchlist, this has arrived on a platform in your country or left it:',
    gone: (p) => `no longer on ${p}`,
    free: 'free',
    ads: 'free with ads',
  },
  gl: {
    subject: (n) => (n === 1 ? 'Unha película que tes pendente xa está na túa plataforma' : `${n} películas que tes pendentes xa están nas túas plataformas`),
    title: 'Xa podes vela',
    intro: 'Da túa lista de pendentes, isto acaba de chegar a unha plataforma do teu país:',
    cta: 'Ver os meus avisos',
    note: 'Os datos de onde ver son de JustWatch e poden cambiar.',
    ignore: 'Podes deixar de recibir estes correos na túa conta, en «Avisos de plataformas».',
    fallback: 'Se o botón non funciona, copia este enderezo no teu navegador:',
    subjectOut: (n) => (n === 1 ? 'Unha película que tes pendente deixou a túa plataforma' : `${n} películas que tes pendentes deixaron as túas plataformas`),
    titleOut: 'Xa non está onde estaba',
    introOut: 'Da túa lista de pendentes, isto deixou unha plataforma do teu país:',
    introMix: 'Da túa lista de pendentes, isto chegou a unha plataforma do teu país ou marchou dela:',
    gone: (p) => `xa non está en ${p}`,
    free: 'de balde',
    ads: 'de balde con anuncios',
  },
  eu: {
    subject: (n) => (n === 1 ? 'Zain duzun film bat zure plataforman dago jada' : `Zain dituzun ${n} film zure plataformetan daude jada`),
    title: 'Orain ikus dezakezu',
    intro: 'Zure zain-zerrendatik, hau zure herrialdeko plataforma batera iritsi berri da:',
    cta: 'Ikusi nire abisuak',
    note: 'Non ikusi datuak JustWatchenak dira eta alda daitezke.',
    ignore: 'Zure kontuan, «Plataformen abisuak» atalean, utz diezaiokezu mezu hauek jasotzeari.',
    fallback: 'Botoiak funtzionatzen ez badu, kopiatu helbide hau nabigatzailean:',
    subjectOut: (n) => (n === 1 ? 'Zain duzun film batek zure plataforma utzi du' : `Zain dituzun ${n} filmek zure plataformak utzi dituzte`),
    titleOut: 'Ez dago lehen zegoen lekuan',
    introOut: 'Zure zain-zerrendatik, honek zure herrialdeko plataforma bat utzi du:',
    introMix: 'Zure zain-zerrendatik, hau zure herrialdeko plataforma batera iritsi da edo handik joan da:',
    gone: (p) => `jada ez dago ${p}-n`,
    free: 'doan',
    ads: 'doan, iragarkiekin',
  },
  ca: {
    subject: (n) => (n === 1 ? 'Una pel·lícula que tens pendent ja és a la teva plataforma' : `${n} pel·lícules que tens pendents ja són a les teves plataformes`),
    title: 'Ja la pots veure',
    intro: 'De la teva llista de pendents, això acaba d’arribar a una plataforma del teu país:',
    cta: 'Veure els meus avisos',
    note: 'Les dades d’on veure-la són de JustWatch i poden canviar.',
    ignore: 'Pots deixar de rebre aquests correus al teu compte, a «Avisos de plataformes».',
    fallback: 'Si el botó no funciona, copia aquesta adreça al teu navegador:',
    subjectOut: (n) => (n === 1 ? 'Una pel·lícula que tens pendent ha deixat la teva plataforma' : `${n} pel·lícules que tens pendents han deixat les teves plataformes`),
    titleOut: 'Ja no és on era',
    introOut: 'De la teva llista de pendents, això ha deixat una plataforma del teu país:',
    introMix: 'De la teva llista de pendents, això ha arribat a una plataforma del teu país o se n’ha anat:',
    gone: (p) => `ja no és a ${p}`,
    free: 'gratis',
    ads: 'gratis amb anuncis',
  },
};

export interface AlertLlegada {
  title: string;
  provider: string;
  /** 'sub', 'free' o 'ads'; null en avisos antiguos. */
  type?: string | null;
}

/** Junta las plataformas de cada película en una sola línea, en el orden de llegada. */
function porPelicula<T extends { title: string }>(items: T[], texto: (x: T) => string): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const x of items) m.set(x.title, [...(m.get(x.title) ?? []), texto(x)]);
  return m;
}

/**
 * Correo de avisos de plataformas: una línea por película. Lo que llega
 * («Título — Filmin», «Título — RTVE Play (gratis)») y lo que se va
 * («Título — ya no está en Netflix»), en un mismo correo.
 */
export function streamAlertEmail(lang: Lang, llegadas: AlertLlegada[], idas: { title: string; provider: string }[], url: string): BuiltEmail {
  const a = STREAM_ALERT[lang] ?? STREAM_ALERT[defaultLang];
  const tipo = (t?: string | null) => (t === 'free' ? ` (${a.free})` : t === 'ads' ? ` (${a.ads})` : '');
  const entran = porPelicula(llegadas, (x) => x.provider + tipo(x.type));
  const salen = porPelicula(idas, (x) => x.provider);
  const lines = [
    ...[...entran].map(([t, ps]) => `${t} — ${ps.join(', ')}`),
    ...[...salen].map(([t, ps]) => `${t} — ${a.gone(ps.join(', '))}`),
  ];
  const soloSalen = entran.size === 0;
  const c: Copy = {
    ...a,
    subject: soloSalen ? a.subjectOut(salen.size) : a.subject(entran.size),
    title: soloSalen ? a.titleOut : a.title,
    intro: soloSalen ? a.introOut : salen.size ? a.introMix : a.intro,
  };
  return { subject: c.subject, html: layout(c, url, lines), text: plain(c, url, lines) };
}

type PersonCopy = Omit<Copy, 'subject'> & {
  subject: (n: number) => string;
  /** «Nombre: Título (2027)» */
  nueva: (persona: string, titulo: string) => string;
  /** «Nombre: Título, ya en Cine abierto» */
  abierta: (persona: string, titulo: string) => string;
};

const PERSON_ALERT: Record<Lang, PersonCopy> = {
  es: {
    subject: (n) => (n === 1 ? 'Novedades de alguien a quien sigues' : `${n} novedades de gente a la que sigues`),
    title: 'Lo nuevo de quien sigues',
    intro: 'Películas nuevas de las personas que sigues, o suyas que ya se pueden ver enteras en Cine abierto:',
    cta: 'Ver mis avisos',
    note: 'Las filmografías son de TMDB y pueden cambiar.',
    ignore: 'Puedes dejar de recibir estos correos en tu cuenta, en «Avisos de plataformas», o dejar de seguir a alguien desde su ficha.',
    fallback: 'Si el botón no funciona, copia esta dirección en tu navegador:',
    nueva: (p, t) => `${p}: ${t}`,
    abierta: (p, t) => `${p}: ${t}, ya en Cine abierto`,
  },
  en: {
    subject: (n) => (n === 1 ? 'News from someone you follow' : `${n} updates from people you follow`),
    title: 'New from people you follow',
    intro: 'New films from the people you follow, or films of theirs you can now watch in full on Open Cinema:',
    cta: 'See my alerts',
    note: 'Filmographies come from TMDB and may change.',
    ignore: 'You can stop these emails from your account, under “Platform alerts”, or unfollow someone from their page.',
    fallback: 'If the button does not work, copy this address into your browser:',
    nueva: (p, t) => `${p}: ${t}`,
    abierta: (p, t) => `${p}: ${t}, now on Open Cinema`,
  },
  gl: {
    subject: (n) => (n === 1 ? 'Novidades de alguén a quen segues' : `${n} novidades de xente á que segues`),
    title: 'O novo de quen segues',
    intro: 'Películas novas das persoas que segues, ou súas que xa se poden ver enteiras en Cine aberto:',
    cta: 'Ver os meus avisos',
    note: 'As filmografías son de TMDB e poden cambiar.',
    ignore: 'Podes deixar de recibir estes correos na túa conta, en «Avisos de plataformas», ou deixar de seguir a alguén desde a súa ficha.',
    fallback: 'Se o botón non funciona, copia este enderezo no teu navegador:',
    nueva: (p, t) => `${p}: ${t}`,
    abierta: (p, t) => `${p}: ${t}, xa en Cine aberto`,
  },
  eu: {
    subject: (n) => (n === 1 ? 'Jarraitzen duzun norbaiten berritasunak' : `Jarraitzen dituzunen ${n} berritasun`),
    title: 'Jarraitzen dituzunen berria',
    intro: 'Jarraitzen dituzun pertsonen film berriak, edo haienak Zinema irekian osorik ikus daitezkeenak:',
    cta: 'Ikusi nire abisuak',
    note: 'Filmografiak TMDBrenak dira eta alda daitezke.',
    ignore: 'Zure kontuan, «Plataformen abisuak» atalean, utz diezaiokezu mezu hauek jasotzeari, edo norbait jarraitzeari utzi haren fitxatik.',
    fallback: 'Botoiak funtzionatzen ez badu, kopiatu helbide hau nabigatzailean:',
    nueva: (p, t) => `${p}: ${t}`,
    abierta: (p, t) => `${p}: ${t}, orain Zinema irekian`,
  },
  ca: {
    subject: (n) => (n === 1 ? 'Novetats d’algú que segueixes' : `${n} novetats de gent que segueixes`),
    title: 'El nou de qui segueixes',
    intro: 'Pel·lícules noves de les persones que segueixes, o seves que ja es poden veure senceres a Cinema obert:',
    cta: 'Veure els meus avisos',
    note: 'Les filmografies són de TMDB i poden canviar.',
    ignore: 'Pots deixar de rebre aquests correus al teu compte, a «Avisos de plataformes», o deixar de seguir algú des de la seva fitxa.',
    fallback: 'Si el botó no funciona, copia aquesta adreça al teu navegador:',
    nueva: (p, t) => `${p}: ${t}`,
    abierta: (p, t) => `${p}: ${t}, ja a Cinema obert`,
  },
};

/** Correo de personas seguidas: una línea por película («Nombre: Título (2027)»). */
export function personAlertEmail(lang: Lang, items: { person: string; title: string; year: string; open: boolean }[], url: string): BuiltEmail {
  const a = PERSON_ALERT[lang] ?? PERSON_ALERT[defaultLang];
  const lines = items.map((i) => {
    const titulo = i.year ? `${i.title} (${i.year})` : i.title;
    return i.open ? a.abierta(i.person, titulo) : a.nueva(i.person, titulo);
  });
  const c: Copy = { ...a, subject: a.subject(lines.length) };
  return { subject: c.subject, html: layout(c, url, lines), text: plain(c, url, lines) };
}

type FollowCopy = Omit<Copy, 'subject' | 'intro'> & {
  subject: (quien: string, pide: boolean) => string;
  intro: (pide: boolean) => string;
};

const FOLLOW: Record<Lang, FollowCopy> = {
  es: {
    subject: (q, pide) => (pide ? `${q} quiere seguirte en Cine Archive` : `${q} ha empezado a seguirte en Cine Archive`),
    title: 'Tienes un seguidor nuevo',
    intro: (pide) => (pide ? 'Tu perfil es privado, así que te pide permiso para seguirte:' : 'Ha empezado a seguirte:'),
    cta: 'Ver mis notificaciones',
    note: 'Desde tus notificaciones puedes ver su perfil y, si te lo ha pedido, aceptarlo o rechazarlo.',
    ignore: 'Puedes dejar de recibir estos correos en tu cuenta, en «Preferencias».',
    fallback: 'Si el botón no funciona, copia esta dirección en tu navegador:',
  },
  en: {
    subject: (q, pide) => (pide ? `${q} wants to follow you on Cine Archive` : `${q} started following you on Cine Archive`),
    title: 'You have a new follower',
    intro: (pide) => (pide ? 'Your profile is private, so they are asking to follow you:' : 'They started following you:'),
    cta: 'See my notifications',
    note: 'From your notifications you can see their profile and, if they asked, accept or decline.',
    ignore: 'You can stop these emails from your account, under “Preferences”.',
    fallback: 'If the button does not work, copy this address into your browser:',
  },
  gl: {
    subject: (q, pide) => (pide ? `${q} quere seguirte en Cine Archive` : `${q} comezou a seguirte en Cine Archive`),
    title: 'Tes un seguidor novo',
    intro: (pide) => (pide ? 'O teu perfil é privado, así que che pide permiso para seguirte:' : 'Comezou a seguirte:'),
    cta: 'Ver as miñas notificacións',
    note: 'Desde as túas notificacións podes ver o seu perfil e, se cho pediu, aceptalo ou rexeitalo.',
    ignore: 'Podes deixar de recibir estes correos na túa conta, en «Preferencias».',
    fallback: 'Se o botón non funciona, copia este enderezo no teu navegador:',
  },
  eu: {
    subject: (q, pide) => (pide ? `${q}-k Cine Archiven jarraitu nahi zaitu` : `${q} Cine Archiven jarraitzen hasi zaizu`),
    title: 'Jarraitzaile berri bat duzu',
    intro: (pide) => (pide ? 'Zure profila pribatua da, beraz zu jarraitzeko baimena eskatzen dizu:' : 'Jarraitzen hasi zaizu:'),
    cta: 'Ikusi nire jakinarazpenak',
    note: 'Zure jakinarazpenetatik bere profila ikus dezakezu eta, eskatu badizu, onartu edo baztertu.',
    ignore: 'Zure kontuan, «Hobespenak» atalean, utz diezaiokezu mezu hauek jasotzeari.',
    fallback: 'Botoiak funtzionatzen ez badu, kopiatu helbide hau nabigatzailean:',
  },
  ca: {
    subject: (q, pide) => (pide ? `${q} et vol seguir a Cine Archive` : `${q} ha començat a seguir-te a Cine Archive`),
    title: 'Tens un seguidor nou',
    intro: (pide) => (pide ? 'El teu perfil és privat, així que et demana permís per seguir-te:' : 'Ha començat a seguir-te:'),
    cta: 'Veure les meves notificacions',
    note: 'Des de les teves notificacions pots veure el seu perfil i, si t’ho ha demanat, acceptar-lo o rebutjar-lo.',
    ignore: 'Pots deixar de rebre aquests correus al teu compte, a «Preferències».',
    fallback: 'Si el botó no funciona, copia aquesta adreça al teu navegador:',
  },
};

/** Correo de «alguien te sigue» (o te pide seguirte, si tu perfil es privado). */
export function followEmail(lang: Lang, quien: { name: string; username: string }, pide: boolean, url: string): BuiltEmail {
  const a = FOLLOW[lang] ?? FOLLOW[defaultLang];
  const c: Copy = { ...a, subject: a.subject(quien.name || `@${quien.username}`, pide), intro: a.intro(pide) };
  const lines = [`${quien.name} (@${quien.username})`];
  return { subject: c.subject, html: layout(c, url, lines), text: plain(c, url, lines) };
}

/* ------------------------------------------------------------------ *
 * Foro: te responden o te mencionan (lib/forummail.ts)
 * ------------------------------------------------------------------ */

type ForumCopy = Omit<Copy, 'subject' | 'title' | 'intro'> & {
  subject: (quien: string, hilo: string, mencion: boolean) => string;
  title: (mencion: boolean) => string;
  intro: (quien: string, hilo: string, mencion: boolean) => string;
};

const FORUM: Record<Lang, ForumCopy> = {
  es: {
    subject: (q, h, m) => (m ? `${q} te ha mencionado en «${h}»` : `${q} te ha respondido en «${h}»`),
    title: (m) => (m ? 'Te han mencionado en el foro' : 'Tienes una respuesta en el foro'),
    intro: (q, h, m) => (m ? `${q} te ha nombrado en la conversación «${h}»:` : `${q} ha contestado en la conversación «${h}»:`),
    cta: 'Ver la conversación',
    note: 'Si llegan más respuestas en el mismo hilo en la próxima media hora, no te mandamos otro correo: las verás todas al entrar.',
    ignore: 'Puedes dejar de recibir estos correos en tu cuenta, en «Preferencias».',
    fallback: 'Si el botón no funciona, copia esta dirección en tu navegador:',
  },
  en: {
    subject: (q, h, m) => (m ? `${q} mentioned you in “${h}”` : `${q} replied to you in “${h}”`),
    title: (m) => (m ? 'You were mentioned in the forum' : 'You have a reply in the forum'),
    intro: (q, h, m) => (m ? `${q} mentioned you in the conversation “${h}”:` : `${q} replied in the conversation “${h}”:`),
    cta: 'See the conversation',
    note: 'If more replies arrive in the same thread in the next half hour, we won’t send another email: you’ll see them all when you visit.',
    ignore: 'You can stop these emails from your account, under “Preferences”.',
    fallback: 'If the button does not work, copy this address into your browser:',
  },
  gl: {
    subject: (q, h, m) => (m ? `${q} mencionoute en «${h}»` : `${q} respondeuche en «${h}»`),
    title: (m) => (m ? 'Mencionáronte no foro' : 'Tes unha resposta no foro'),
    intro: (q, h, m) => (m ? `${q} nomeoute na conversa «${h}»:` : `${q} contestou na conversa «${h}»:`),
    cta: 'Ver a conversa',
    note: 'Se chegan máis respostas no mesmo fío na próxima media hora, non che mandamos outro correo: verás todas ao entrar.',
    ignore: 'Podes deixar de recibir estes correos na túa conta, en «Preferencias».',
    fallback: 'Se o botón non funciona, copia este enderezo no teu navegador:',
  },
  eu: {
    subject: (q, h, m) => (m ? `${q}(e)k aipatu zaitu «${h}» harian` : `${q}(e)k erantzun dizu «${h}» harian`),
    title: (m) => (m ? 'Foroan aipatu zaituzte' : 'Erantzun bat duzu foroan'),
    intro: (q, h, m) => (m ? `${q}(e)k aipatu zaitu «${h}» elkarrizketan:` : `${q}(e)k erantzun du «${h}» elkarrizketan:`),
    cta: 'Ikusi elkarrizketa',
    note: 'Hurrengo ordu erdian hari berean erantzun gehiago iristen badira, ez dizugu beste mezurik bidaliko: sartzean guztiak ikusiko dituzu.',
    ignore: 'Zure kontuan, «Hobespenak» atalean, utz diezaiokezu mezu hauek jasotzeari.',
    fallback: 'Botoiak funtzionatzen ez badu, kopiatu helbide hau nabigatzailean:',
  },
  ca: {
    subject: (q, h, m) => (m ? `${q} t’ha mencionat a «${h}»` : `${q} t’ha respost a «${h}»`),
    title: (m) => (m ? 'T’han mencionat al fòrum' : 'Tens una resposta al fòrum'),
    intro: (q, h, m) => (m ? `${q} t’ha anomenat a la conversa «${h}»:` : `${q} ha contestat a la conversa «${h}»:`),
    cta: 'Veure la conversa',
    note: 'Si arriben més respostes al mateix fil la propera mitja hora, no t’enviem un altre correu: les veuràs totes en entrar.',
    ignore: 'Pots deixar de rebre aquests correus al teu compte, a «Preferències».',
    fallback: 'Si el botó no funciona, copia aquesta adreça al teu navegador:',
  },
};

/** Correo de «te han respondido» o «te han mencionado» en el foro, con el comienzo del mensaje. */
export function forumEmail(lang: Lang, quien: { name: string; username: string }, hilo: string, extracto: string, mencion: boolean, url: string): BuiltEmail {
  const a = FORUM[lang] ?? FORUM[defaultLang];
  const q = quien.name || `@${quien.username}`;
  const c: Copy = { ...a, subject: a.subject(q, hilo, mencion), title: a.title(mencion), intro: a.intro(`${q} (@${quien.username})`, hilo, mencion) };
  const lines = extracto ? [`«${extracto}»`] : [];
  return { subject: c.subject, html: layout(c, url, lines), text: plain(c, url, lines) };
}

/* ------------------------------------------------------------------ *
 * Boletín de novedades (lib/newsletter.ts)
 * ------------------------------------------------------------------ */

const NEWS_FOOTER: Record<Lang, { why: string; unsubscribe: string; prefs: string }> = {
  es: { why: 'Te llega porque tienes cuenta en Cine Archive.', unsubscribe: 'Darme de baja de las novedades', prefs: 'O cámbialo en tu cuenta' },
  en: { why: 'You are getting this because you have a Cine Archive account.', unsubscribe: 'Unsubscribe from news', prefs: 'Or change it in your account' },
  gl: { why: 'Chégache porque tes conta en Cine Archive.', unsubscribe: 'Darme de baixa das novidades', prefs: 'Ou cámbiao na túa conta' },
  eu: { why: 'Cine Archiven kontua duzulako jasotzen duzu.', unsubscribe: 'Berritasunetatik baja eman', prefs: 'Edo aldatu zure kontuan' },
  ca: { why: 'Et arriba perquè tens compte a Cine Archive.', unsubscribe: 'Donar-me de baixa de les novetats', prefs: 'O canvia-ho al teu compte' },
};

/** Pie del correo de estrenos de los domingos: la baja quita solo ese. */
const RELEASES_FOOTER: Record<Lang, { why: string; unsubscribe: string; prefs: string }> = {
  es: { why: 'Te llega cada domingo porque tienes cuenta en Cine Archive.', unsubscribe: 'No quiero los estrenos de los domingos', prefs: 'O cámbialo en tu cuenta' },
  en: { why: 'You get this every Sunday because you have a Cine Archive account.', unsubscribe: 'Stop the Sunday releases email', prefs: 'Or change it in your account' },
  gl: { why: 'Chégache cada domingo porque tes conta en Cine Archive.', unsubscribe: 'Non quero as estreas dos domingos', prefs: 'Ou cámbiao na túa conta' },
  eu: { why: 'Igandero jasotzen duzu Cine Archiven kontua duzulako.', unsubscribe: 'Ez ditut igandeetako estreinaldiak nahi', prefs: 'Edo aldatu zure kontuan' },
  ca: { why: 'T’arriba cada diumenge perquè tens compte a Cine Archive.', unsubscribe: 'No vull les estrenes dels diumenges', prefs: 'O canvia-ho al teu compte' },
};

export interface NewsletterParts {
  subject: string;
  preheader: string;
  title: string;
  intro: string;
  items: { title: string; text: string; url: string }[];
  outro: string;
}

/**
 * El boletín: misma cara que el resto de correos, una lista de novedades con
 * su enlace cada una y, al pie, por qué llega y la baja en un clic (que además
 * va en la cabecera List-Unsubscribe: ver lib/newsletter.ts).
 */
export function newsletterEmail(
  lang: Lang,
  n: NewsletterParts,
  unsubscribeUrl: string,
  accountUrl: string,
  pie: 'news' | 'releases' = 'news',
): BuiltEmail {
  const pies = pie === 'releases' ? RELEASES_FOOTER : NEWS_FOOTER;
  const f = pies[lang] ?? pies[defaultLang];
  const items = n.items
    .map(
      (i) => `<tr><td style="padding:0 0 18px">
        <a href="${esc(i.url)}" style="font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#1a1a1a;text-decoration:underline">${esc(i.title)}</a>
        <p style="margin:6px 0 0;font-size:15px;line-height:1.6">${esc(i.text)}</p>
      </td></tr>`,
    )
    .join('');
  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#f9f9f9;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a">
  <span style="display:none;max-height:0;overflow:hidden">${esc(n.preheader)}</span>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;border:1px solid #000;background:#fff">
    <tr><td style="border-bottom:1px solid #000;padding:16px 24px">
      <span style="font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:.01em">Cine Archive</span>
    </td></tr>
    <tr><td style="padding:24px">
      <h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:400;line-height:1.2">${esc(n.title)}</h1>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.6">${esc(n.intro)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table>
      <p style="margin:8px 0 0;font-size:15px;line-height:1.6">${esc(n.outro)}</p>
    </td></tr>
    <tr><td style="border-top:1px solid #000;padding:16px 24px;font-size:12px;color:#666;line-height:1.6">
      ${esc(f.why)}<br />
      <a href="${esc(unsubscribeUrl)}" style="color:#6b4e07">${esc(f.unsubscribe)}</a> · <a href="${esc(accountUrl)}" style="color:#6b4e07">${esc(f.prefs)}</a>
    </td></tr>
  </table>
</body></html>`;
  const text = `${n.title}\n\n${n.intro}\n\n${n.items.map((i) => `${i.title}\n${i.text}\n${i.url}`).join('\n\n')}\n\n${n.outro}\n\n--\n${f.why}\n${f.unsubscribe}: ${unsubscribeUrl}\n${f.prefs}: ${accountUrl}`;
  return { subject: n.subject, html, text };
}
