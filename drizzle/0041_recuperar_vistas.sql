-- Antes, volver a marcar pendiente conservaba los visionados y las valoraciones
-- pero excluía la película del catálogo de vistas. No inventamos fechas.
UPDATE "user_films" AS f
SET "status" = 'seen', "watch_again" = true
WHERE f."status" = 'want' AND (
  f."rating" IS NOT NULL OR f."favorite" OR f."note" ~ '[^[:space:]]'
  OR EXISTS (SELECT 1 FROM "user_viewings" AS v
    WHERE v."user_id" = f."user_id" AND v."tmdb_id" = f."tmdb_id")
);