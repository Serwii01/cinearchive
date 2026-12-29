import {
  pgTable,
  text,
  boolean,
  timestamp,
  integer,
  serial,
  real,
  date,
  jsonb,
  primaryKey,
  pgEnum,
  customType,
  index,
  uniqueIndex,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

/** Tipo `bytea` de Postgres (Drizzle no lo trae de serie). Guarda/lee Buffer. */
const bytea = customType<{ data: Buffer; notNull: false; default: false }>({
  dataType() {
    return 'bytea';
  },
});

/* ------------------------------------------------------------------ *
 * Tablas de Better Auth (email+contraseña y OAuth Google/GitHub).
 * Los nombres y columnas siguen el esquema por defecto de Better Auth.
 * ------------------------------------------------------------------ */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  // Última vez que el usuario usó la app (visita autenticada). Se actualiza con
  // throttle desde el middleware; sobrevive a la caducidad de las sesiones.
  lastSeenAt: timestamp('last_seen_at'),
});

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expires_at').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at'),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Tablas de la aplicación.
 * ------------------------------------------------------------------ */

/** Cache server-side de las respuestas de TMDB y OMDb (nunca expone claves). */
export const filmsCache = pgTable(
  'films_cache',
  {
    tmdbId: integer('tmdb_id').primaryKey(),
    tmdb: jsonb('tmdb').notNull(),
    omdb: jsonb('omdb'),
    /**
     * Dónde ver, por región ISO ({ ES: {...}, US: {...} }). Los datos son de
     * JustWatch y llegan dentro de la propia ficha de TMDB, así que se refrescan
     * solos con ella: no necesitan marca de tiempo ni TTL propios.
     */
    providers: jsonb('providers'),
    /**
     * El título en los cinco idiomas ({ es, en, gl, eu, ca }; ver lib/titles).
     * `tmdb` guarda la ficha en el idioma de la última visita, así que su
     * título no sirve para listas que se leen en otro idioma.
     */
    titles: jsonb('titles'),
    /**
     * Cuándo se pidieron las notas de OMDb. Antes se medía con `fetchedAt`,
     * que se renueva en cada visita: las fichas visitadas a menudo no
     * refrescaban nunca sus notas.
     */
    omdbFetchedAt: timestamp('omdb_fetched_at'),
    wikidata: jsonb('wikidata'),
    wikidataFetchedAt: timestamp('wikidata_fetched_at'),
    fetchedAt: timestamp('fetched_at').notNull().defaultNow(),
  },
  (t) => ({
    // El sitemap de fichas pide las N más recientes de toda la tabla: sin índice,
    // eso es leerla entera y ordenarla en cada petición del rastreador.
    fetchedIdx: index('films_cache_fetched_idx').on(t.fetchedAt),
  }),
);

/** Películas añadidas al catálogo de la filmoteca desde el panel de administración. */
export const extraFilms = pgTable('extra_films', {
  tmdbId: integer('tmdb_id').primaryKey(),
  title: text('title').notNull(),
  originalTitle: text('original_title').notNull().default(''),
  director: text('director'),
  year: integer('year'),
  country: text('country'),
  runtimeMin: integer('runtime_min'),
  language: text('language'),
  addedBy: text('added_by'),
  addedAt: timestamp('added_at').notNull().defaultNow(),
});

/**
 * Estado de visionado de una película. 'favorite' se conserva en el enum por
 * compatibilidad histórica, pero ya no se usa: favorita es un flag propio
 * (columna `favorite`), independiente del estado, para poder tener una película
 * a la vez vista/pendiente y favorita.
 */
export const filmStatus = pgEnum('film_status', ['want', 'seen', 'favorite']);

/** Watchlist + favoritos + valoraciones + notas (una fila por usuario y película). */
export const userFilms = pgTable(
  'user_films',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    tmdbId: integer('tmdb_id').notNull(),
    status: filmStatus('status').notNull().default('want'),
    // Una intención de volver a verla no cambia la fecha ni la condición de vista.
    watchAgain: boolean('watch_again').notNull().default(false),
    /** Favorita: flag independiente del estado (una película valorada puede ser favorita a la vez). */
    favorite: boolean('favorite').notNull().default(false),
    // Estrellas de ½ en ½ (0,5 a 5), nullable. Es `real` y no un entero de
    // medias estrellas para que el número guardado sea el que se ve; 0,5 es
    // exacto en coma flotante, así que no hay redondeos.
    rating: real('rating'),
    note: text('note'),
    // Fecha en que se escribió la reseña (nota o valoración) por última vez.
    // Null si la película nunca ha tenido reseña (solo estado). Distinta de
    // updatedAt, que también cambia al mover la película entre listas.
    reviewedAt: timestamp('reviewed_at'),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.tmdbId] }),
    // La watchlist y el perfil público piden "las películas de este usuario, de
    // más reciente a más antigua". La PK ordena por tmdb_id, así que sin este
    // índice Postgres tiene que ordenar en memoria toda la colección del usuario.
    userUpdatedIdx: index('user_films_user_updated_idx').on(t.userId, t.updatedAt),
    // Reseñas del perfil público: solo las que tienen fecha de reseña.
    userReviewedIdx: index('user_films_user_reviewed_idx').on(t.userId, t.reviewedAt),
    // La nota de la comunidad en la ficha y el orden del sitemap agrupan por
    // película; la PK empieza por el usuario y no sirve para eso.
    tmdbIdx: index('user_films_tmdb_idx').on(t.tmdbId),
  }),
);

/** Listas personalizadas del usuario (p. ej. "Para ver con amigos", "Cine de terror"). */
export const userLists = pgTable(
  'user_lists',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description'),
    // Opt-in: solo las listas marcadas como públicas aparecen en el perfil público.
    isPublic: boolean('is_public').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    // Todas las consultas son "las listas de este usuario, por antigüedad".
    userIdx: index('user_lists_user_idx').on(t.userId, t.createdAt),
  }),
);

/** Películas dentro de una lista personalizada (una fila por lista y película). */
export const userListFilms = pgTable(
  'user_list_films',
  {
    listId: text('list_id')
      .notNull()
      .references(() => userLists.id, { onDelete: 'cascade' }),
    tmdbId: integer('tmdb_id').notNull(),
    position: integer('position'),
    addedAt: timestamp('added_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.listId, t.tmdbId] }),
    // El detalle de la lista muestra las películas en el orden en que se añadieron.
    listAddedIdx: index('user_list_films_list_added_idx').on(t.listId, t.addedAt),
  }),
);

/**
 * Diario de visionados: una fila por cada vez que el usuario ve una película.
 * user_films guarda una sola fila por película (estado, nota, reseña), así que
 * no podía decir «la he visto tres veces» ni en qué fechas; de aquí salen el
 * diario y «Tu año en cine».
 */
export const userViewings = pgTable(
  'user_viewings',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    tmdbId: integer('tmdb_id').notNull(),
    /** El día, sin hora: un visionado no tiene huso horario. */
    watchedOn: date('watched_on', { mode: 'string' }).notNull(),
    rewatch: boolean('rewatch').notNull().default(false),
    /** La nota de ese visionado, si se dio (Letterboxd la guarda por entrada). */
    rating: real('rating'),
    /** 'manual' | 'letterboxd'. */
    source: text('source').notNull().default('manual'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    // Una película no se ve dos veces el mismo día a efectos del diario, y así
    // reimportar Letterboxd no duplica nada.
    uniq: uniqueIndex('user_viewings_user_film_day_uq').on(t.userId, t.tmdbId, t.watchedOn),
    // El diario y el resumen anual piden «los visionados de este usuario por fecha».
    userDayIdx: index('user_viewings_user_day_idx').on(t.userId, t.watchedOn),
  }),
);

/** Preferencias de perfil; alimentan las recomendaciones. */
export const userPreferences = pgTable('user_preferences', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  locale: text('locale').notNull().default('es'),
  favoriteGenres: integer('favorite_genres').array().notNull().default([]),
  favoriteDirectors: text('favorite_directors').array().notNull().default([]),
  /**
   * Directores favoritos elegidos con el buscador: [{ id, name }] de TMDB. Con el
   * id no hay que adivinar quién es «Ozu» o «Tarkovski» al recomendar (la
   * búsqueda por nombre devolvía a una actriz y a un poeta). favoriteDirectors
   * se mantiene con los nombres, por compatibilidad.
   */
  favoritePeople: jsonb('favorite_people').$type<{ id: number; name: string }[]>().notNull().default([]),
  theme: text('theme').notNull().default('light'),
  privacy: jsonb('privacy').notNull().default({}),
  /**
   * Para los avisos de «ya está en tu plataforma»: el país donde mira cine y
   * las plataformas que tiene (ids de TMDB). Sin plataformas elegidas avisa de
   * cualquiera con suscripción o gratis.
   */
  watchRegion: text('watch_region').notNull().default('ES'),
  watchProviders: integer('watch_providers').array().notNull().default([]),
  /** Además del aviso en la web, un correo. Desactivado salvo que lo pida. */
  alertsEmail: boolean('alerts_email').notNull().default(true),
  /** Correo cuando alguien empieza a seguirte o te pide seguirte. Apagado por defecto. */
  followEmail: boolean('follow_email').notNull().default(true),
  /** Correo cuando responden en el foro a tus hilos o mensajes, o te mencionan. Apagado por defecto. */
  forumEmail: boolean('forum_email').notNull().default(true),
  /**
   * Novedades de Cine Archive por correo (lib/newsletter.ts). Encendido por
   * defecto para las cuentas que ya existían (16-11-2026, decisión de Sergio:
   * clientes con servicio parecido, art. 21.2 LSSI), con baja en un clic en
   * cada correo y aquí. Quien no tiene fila de preferencias cuenta como sí.
   */
  newsEmail: boolean('news_email').notNull().default(true),
  /**
   * Correo de los domingos con los estrenos en cines de la semana
   * (lib/estrenosmail.ts, 9-12-2026). Mismo criterio que las novedades:
   * encendido salvo que se apague, con baja en un clic que solo quita este.
   */
  releasesEmail: boolean('releases_email').notNull().default(true),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/**
 * Personas que sigue cada usuario (botón «Seguir» en su ficha, 9-12-2026).
 * El nombre se guarda para pintar la lista sin preguntar a TMDB.
 */
export const personFollows = pgTable(
  'person_follows',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    personId: integer('person_id').notNull(),
    name: text('name').notNull(),
    /** Foto y oficio de TMDB, para la lista «Figuras» del perfil sin pedir a TMDB
     *  cada vez. Se guardan al seguir y personjob.ts los pone al día. */
    profilePath: text('profile_path'),
    department: text('department'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.personId] }),
    personIdx: index('person_follows_person_idx').on(t.personId),
  }),
);

/**
 * Foto de la filmografía de cada persona seguida (lib/personjob.ts): qué
 * películas tenía y cuáles estaban en Cine abierto la última vez. Lo que
 * aparece de nuevo es un aviso para quien la sigue.
 */
export const personSnapshot = pgTable('person_snapshot', {
  personId: integer('person_id').primaryKey(),
  filmIds: integer('film_ids').array().notNull().default([]),
  openIds: integer('open_ids').array().notNull().default([]),
  checkedAt: timestamp('checked_at').notNull().defaultNow(),
});

/** Avisos de personas seguidas: 'new' (película nueva) u 'open' (ya en Cine abierto). */
export const personAlerts = pgTable(
  'person_alerts',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    personId: integer('person_id').notNull(),
    personName: text('person_name').notNull(),
    tmdbId: integer('tmdb_id').notNull(),
    kind: text('kind').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    seenAt: timestamp('seen_at'),
    emailedAt: timestamp('emailed_at'),
  },
  (t) => ({
    uniq: uniqueIndex('person_alerts_uq').on(t.userId, t.personId, t.tmdbId, t.kind),
    userIdx: index('person_alerts_user_idx').on(t.userId, t.createdAt),
  }),
);

/** Reto anual: cuántas películas quiere ver el usuario ese año. */
export const userGoals = pgTable(
  'user_goals',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    year: integer('year').notNull(),
    target: integer('target').notNull(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.year] }),
  }),
);

/**
 * Lo último que se vio en «dónde ver» de una película y región (solo
 * suscripción, gratis y con anuncios). Es la foto contra la que se compara
 * cada día para saber qué plataforma es NUEVA. No sirve films_cache: una
 * visita a la ficha la refresca y el cambio pasaría sin aviso.
 */
export const watchSnapshot = pgTable(
  'watch_snapshot',
  {
    tmdbId: integer('tmdb_id').notNull(),
    region: text('region').notNull(),
    providerIds: integer('provider_ids').array().notNull().default([]),
    /**
     * Plataformas que faltaron en la última comprobación pero siguen en
     * providerIds: JustWatch a veces pierde una plataforma un día y la recupera
     * al siguiente. Solo si falta dos veces seguidas se da por ida y se avisa
     * (streamalerts.ts compareSnapshot).
     */
    pendingOut: integer('pending_out').array().notNull().default([]),
    checkedAt: timestamp('checked_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.tmdbId, t.region] }),
    checkedIdx: index('watch_snapshot_checked_idx').on(t.checkedAt),
  }),
);

/**
 * El nombre en alfabeto latino de las personas que TMDB tiene en su escritura
 * original (ver lib/names.ts). Se busca una vez por persona en TMDB y
 * Wikidata; `latin` es null si no se encontró ninguno, para no volver a
 * preguntar en cada visita.
 */
export const personNames = pgTable('person_names', {
  personId: integer('person_id').primaryKey(),
  latin: text('latin'),
  checkedAt: timestamp('checked_at').notNull().defaultNow(),
});

/** Avisos de «una película que tienes pendiente ha llegado a una plataforma». */
export const streamAlerts = pgTable(
  'stream_alerts',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    tmdbId: integer('tmdb_id').notNull(),
    region: text('region').notNull(),
    providerId: integer('provider_id').notNull(),
    providerName: text('provider_name').notNull(),
    providerLogo: text('provider_logo'),
    /** 'in': ha llegado a la plataforma; 'out': se ha ido (9-12-2026). */
    kind: text('kind').notNull().default('in'),
    /** Cómo se ve al llegar: 'sub', 'free' o 'ads' (null en los avisos de antes). */
    watchType: text('watch_type'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    /** Cuándo lo vio en Notificaciones; null = nuevo. */
    seenAt: timestamp('seen_at'),
    /** Cuándo salió en un correo; null = aún no (o no quiere correo). */
    emailedAt: timestamp('emailed_at'),
  },
  (t) => ({
    // Si una plataforma quita la película y la vuelve a poner, no se avisa dos
    // veces de cada cosa: una llegada y una salida por plataforma como mucho.
    uniq: uniqueIndex('stream_alerts_uq').on(t.userId, t.tmdbId, t.region, t.providerId, t.kind),
    userIdx: index('stream_alerts_user_idx').on(t.userId, t.createdAt),
  }),
);

/* ------------------------------------------------------------------ *
 * Capa social: perfiles públicos, seguidores y solicitudes.
 * ------------------------------------------------------------------ */

/** Perfil público del usuario (username, bio, privacidad, avatar). */
export const profile = pgTable('profile', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  /** Username canónico en minúsculas (único, sin distinguir mayúsculas). Se muestra con @. */
  username: text('username').notNull().unique(),
  bio: text('bio'),
  /** Username de Instagram (sin @); la URL se construye al mostrarlo. */
  instagram: text('instagram'),
  /** Privado por defecto: solo seguidores aceptados ven la actividad. */
  isPrivate: boolean('is_private').notNull().default(true),
  /** Foto de perfil guardada como bytes (validada y limitada en tamaño). */
  avatar: bytea('avatar'),
  avatarType: text('avatar_type'), // image/jpeg | image/png | image/webp
  avatarUpdatedAt: timestamp('avatar_updated_at'),
  /** Última vez que el usuario abrió sus notificaciones (para marcar lo "nuevo"). */
  notificationsSeenAt: timestamp('notifications_seen_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/** Estado de una relación de seguimiento. */
export const followStatus = pgEnum('follow_status', ['pending', 'accepted']);

/** Seguimiento entre usuarios. En perfiles públicos nace 'accepted'; en privados 'pending'. */
export const follows = pgTable(
  'follows',
  {
    followerId: text('follower_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    followingId: text('following_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    status: followStatus('status').notNull().default('pending'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.followerId, t.followingId] }),
    // Búsquedas por "a quién sigo yo" y "quién me sigue" (+estado): sin estos
    // índices la PK compuesta no cubre los filtros por una sola columna.
    followingIdx: index('follows_following_idx').on(t.followingId, t.status),
    followerIdx: index('follows_follower_idx').on(t.followerId, t.status),
  }),
);

/**
 * «Me gusta» en reseñas. Una reseña es la fila de user_films de su autor con
 * nota, así que se identifica por (autor, película). Si el autor la borra, se
 * borran también sus «me gusta» (api/me/films).
 */
export const reviewLikes = pgTable(
  'review_likes',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    authorId: text('author_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    tmdbId: integer('tmdb_id').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.authorId, t.tmdbId] }),
    // Contar los de una reseña y avisar a su autor de los nuevos.
    targetIdx: index('review_likes_target_idx').on(t.authorId, t.tmdbId),
    authorDateIdx: index('review_likes_author_date_idx').on(t.authorId, t.createdAt),
  }),
);

/** «Me gusta» en listas públicas. */
export const listLikes = pgTable(
  'list_likes',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    listId: text('list_id')
      .notNull()
      .references(() => userLists.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.listId] }),
    listIdx: index('list_likes_list_idx').on(t.listId, t.createdAt),
  }),
);

export type User = typeof user.$inferSelect;
export type UserFilm = typeof userFilms.$inferSelect;
export type UserPreferences = typeof userPreferences.$inferSelect;
export type FilmCache = typeof filmsCache.$inferSelect;
export type ExtraFilm = typeof extraFilms.$inferSelect;
export type UserList = typeof userLists.$inferSelect;
export type UserListFilm = typeof userListFilms.$inferSelect;
export type Profile = typeof profile.$inferSelect;
export type Follow = typeof follows.$inferSelect;

/* ------------------------------------------------------------------ *
 * Etiquetas de usuario: las define el administrador («Fundador», «Crítica
 * invitada», lo que quiera) y se las pone a quien quiera. Se enseñan junto al
 * nombre en el perfil público, en las reseñas y en la cuenta.
 * ------------------------------------------------------------------ */

export const badges = pgTable('badges', {
  id: serial('id').primaryKey(),
  /** Texto tal cual se enseña. Único: dos etiquetas iguales serían una. */
  name: text('name').notNull().unique(),
  /** Estilo de la pastilla: 'ochre' (acento), 'ink' (tinta) u 'outline' (solo borde). */
  color: text('color').notNull().default('ochre'),
  /** Qué significa; sale como tooltip. */
  description: text('description'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

/* ------------------------------------------------------------------ *
 * Contadores del sitio. Una fila por contador: hoy solo «visits», que
 * arrancó con las 30.800 visitas que traía la analítica anterior.
 * ------------------------------------------------------------------ */

export const siteCounters = pgTable('site_counters', {
  /** Nombre del contador. Hoy: 'visits'. */
  key: text('key').primaryKey(),
  /** Acumulado. Se suma con UPDATE … value = value + n, nunca se recalcula. */
  value: integer('value').notNull().default(0),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const userBadges = pgTable(
  'user_badges',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    badgeId: integer('badge_id')
      .notNull()
      .references(() => badges.id, { onDelete: 'cascade' }),
    grantedAt: timestamp('granted_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.badgeId] }),
  }),
);

/* ------------------------------------------------------------------ *
 * Foro: hilos de conversación y cineclub (16-11-2026)
 * ------------------------------------------------------------------ */

/**
 * Un hilo del foro. `category` es una de FORUM_CATEGORIES (lib/forum.ts).
 * `lastPostAt` y `replies` se mantienen al responder: la portada del foro los
 * ordena y cuenta sin recorrer las respuestas. Borrar es ocultar (`hidden`):
 * lo hace el autor o un administrador, y así no se rompen los enlaces.
 */
export const forumThreads = pgTable(
  'forum_threads',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    category: text('category').notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    /** Película de la que se habla (opcional): enlaza el hilo con su ficha. */
    tmdbId: integer('tmdb_id'),
    replies: integer('replies').notNull().default(0),
    /** Votos a favor (forum_votes), guardados aquí para ordenar sin contar. */
    score: integer('score').notNull().default(0),
    hidden: boolean('hidden').notNull().default(false),
    /** Última edición de su autor (null: nunca); la página dice «editado». */
    editedAt: timestamp('edited_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    lastPostAt: timestamp('last_post_at').notNull().defaultNow(),
  },
  (t) => ({
    // La portada del foro: lo último con movimiento, por categoría o todo.
    lastIdx: index('forum_threads_last_idx').on(t.lastPostAt),
    catIdx: index('forum_threads_cat_idx').on(t.category, t.lastPostAt),
  }),
);

/**
 * Respuestas de un hilo. `parentId` es la respuesta a la que contesta (null:
 * al hilo); así la conversación se ramifica como en un foro y no se pierde a
 * quién se responde. Siempre del mismo hilo (lo comprueba lib/forum.ts).
 */
export const forumPosts = pgTable(
  'forum_posts',
  {
    id: serial('id').primaryKey(),
    threadId: integer('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    parentId: integer('parent_id').references((): AnyPgColumn => forumPosts.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    /** Votos a favor (forum_votes), guardados aquí para ordenar sin contar. */
    score: integer('score').notNull().default(0),
    hidden: boolean('hidden').notNull().default(false),
    /** Última edición de su autor (null: nunca); la página dice «editado». */
    editedAt: timestamp('edited_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    threadIdx: index('forum_posts_thread_idx').on(t.threadId, t.id),
    // Avisos: «quién ha respondido a mis mensajes».
    parentIdx: index('forum_posts_parent_idx').on(t.parentId),
  }),
);

/**
 * Votos a favor en el foro: uno por persona y mensaje. `kind` dice si
 * `targetId` es un hilo ('thread') o una respuesta ('post'). No lleva clave
 * ajena porque apunta a dos tablas; ocultar un mensaje no borra sus votos.
 */
export const forumVotes = pgTable(
  'forum_votes',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    targetId: integer('target_id').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.kind, t.targetId] }),
    targetIdx: index('forum_votes_target_idx').on(t.kind, t.targetId),
  }),
);

/**
 * Denuncias de mensajes del foro (17-11-2026). Una por persona y mensaje; las
 * revisa un administrador en /foro/moderacion. `resolution`: 'hidden' (se
 * ocultó), 'dismissed' (no pasa nada) o 'banned' (oculto y autor bloqueado).
 */
export const forumReports = pgTable(
  'forum_reports',
  {
    id: serial('id').primaryKey(),
    reporterId: text('reporter_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    targetId: integer('target_id').notNull(),
    reason: text('reason').notNull(),
    note: text('note'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    resolvedAt: timestamp('resolved_at'),
    resolvedBy: text('resolved_by'),
    resolution: text('resolution'),
  },
  (t) => ({
    unica: uniqueIndex('forum_reports_unica').on(t.reporterId, t.kind, t.targetId),
    pendientes: index('forum_reports_pending_idx').on(t.resolvedAt, t.createdAt),
  }),
);

/** Cuentas que no pueden escribir en el foro (leer, sí). Las pone un administrador. */
export const forumBans = pgTable('forum_bans', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  byId: text('by_id'),
  reason: text('reason'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

/**
 * Qué cita cada mensaje (`[[kind:ref]]`, lib/forumbody.ts), para saber desde
 * una ficha qué conversaciones hablan de ella. `postId` null: el mensaje que
 * abre el hilo. Se rehace al publicar y al editar.
 */
export const forumCites = pgTable(
  'forum_cites',
  {
    id: serial('id').primaryKey(),
    threadId: integer('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    postId: integer('post_id').references(() => forumPosts.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    ref: text('ref').notNull(),
  },
  (t) => ({
    refIdx: index('forum_cites_ref_idx').on(t.kind, t.ref),
    threadIdx: index('forum_cites_thread_idx').on(t.threadId),
  }),
);

/** Hilos que sigue cada persona: se apunta sola al abrir uno o responder en él. */
export const forumSubscriptions = pgTable(
  'forum_subscriptions',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    threadId: integer('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.threadId] }),
    threadIdx: index('forum_subscriptions_thread_idx').on(t.threadId),
  }),
);

/** Última vez que alguien abrió cada hilo: para «3 nuevas» y la marca de lo no leído. */
export const forumReads = pgTable(
  'forum_reads',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    threadId: integer('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    readAt: timestamp('read_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.threadId] }),
  }),
);

/**
 * Avisos del foro, uno por persona y mensaje: 'reply' (contestan a tu hilo o
 * a un mensaje tuyo), 'mention' (te nombran con @) o 'follow' (algo nuevo en
 * un hilo que sigues). Se guardan al publicar (antes salían de una consulta,
 * que con menciones y hilos seguidos ya no se sostenía).
 */
export const forumNotifications = pgTable(
  'forum_notifications',
  {
    id: serial('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind').notNull(),
    threadId: integer('thread_id')
      .notNull()
      .references(() => forumThreads.id, { onDelete: 'cascade' }),
    postId: integer('post_id').references(() => forumPosts.id, { onDelete: 'cascade' }),
    actorId: text('actor_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    userIdx: index('forum_notifications_user_idx').on(t.userId, t.createdAt),
  }),
);

/**
 * Mensajes del chat de una sesión del cineclub. `session` es la clave de la
 * sesión (lib/cineclub.ts: día y película), no una fila: las sesiones salen de
 * un calendario, no de la base de datos.
 */
export const cineclubMessages = pgTable(
  'cineclub_messages',
  {
    id: serial('id').primaryKey(),
    session: text('session').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    hidden: boolean('hidden').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    // El chat pide «lo de esta sesión desde el último id que tengo».
    sessionIdx: index('cineclub_messages_session_idx').on(t.session, t.id),
  }),
);

/**
 * Qué número del boletín le ha llegado a quién. Sirve para no mandar dos veces
 * el mismo si el envío se corta y se vuelve a lanzar (lib/newsletter.ts).
 */
export const newsletterSends = pgTable(
  'newsletter_sends',
  {
    issue: text('issue').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    sentAt: timestamp('sent_at').notNull().defaultNow(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.issue, t.userId] }) }),
);

/**
 * Correos escritos desde /admin con la plantilla del boletín (16-11-2026). El
 * texto va en `copy`, por idioma (el castellano es obligatorio; el resto cae
 * en él). El id es el que se apunta en newsletter_sends: un correo no le llega
 * dos veces a nadie aunque se envíe en varias tandas.
 */
export const newsletterIssues = pgTable('newsletter_issues', {
  id: text('id').primaryKey(),
  copy: jsonb('copy').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/**
 * Resultado de cada reto diario de los juegos, con cuenta (lib/partidas.ts).
 * Uno por persona, juego y día: cuenta el primero, como en el navegador. De
 * aquí salen las cifras, las insignias y la clasificación con la gente que se
 * sigue, en /games. Sin cuenta, todo sigue en el navegador como siempre.
 */
export const gameResults = pgTable(
  'game_results',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    /** fotograma, reparto, cronologia, anyo o nota. */
    game: text('game').notNull(),
    /** Número de reto (lib/games.ts, dayNumber). */
    day: integer('day').notNull(),
    solved: boolean('solved').notNull(),
    /** Intentos (fotograma, reparto, cronología), puntos (año) o racha (nota). */
    score: integer('score').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.game, t.day] }),
    // La clasificación lee los últimos días de varias personas a la vez.
    dayIdx: index('game_results_day_idx').on(t.day),
  }),
);

// Las claves de lección son estables entre idiomas. Una fila por lección iniciada,
// sin almacenar ejercicios, contenido de las tomas ni historial de navegación.
export const learningProgress = pgTable(
  'learning_progress',
  {
    userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
    lesson: text('lesson').notNull(),
    completed: boolean('completed').notNull().default(false),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.userId, t.lesson] }) }),
);

// Último reto por modalidad. La siguiente jornada reemplaza el estado anterior.
export const gameProgress = pgTable('game_progress', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  game: text('game').notNull(),
  day: integer('day').notNull(),
  revision: integer('revision').notNull(),
  state: jsonb('state').notNull(),
  done: boolean('done').notNull(),
}, (t) => ({ pk: primaryKey({ columns: [t.userId, t.game] }) }));
