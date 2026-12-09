-- Decisión de Sergio (9-12-2026): los avisos de plataformas y personas, los del
-- foro y los de seguidores, encendidos también en las cuentas que ya existían.
-- Hasta hoy venían apagados de serie, así que casi nadie los tenía. El boletín y
-- los estrenos NO se tocan: quien los tiene apagados se dio de baja él mismo.
UPDATE "user_preferences"
   SET "alerts_email" = true, "follow_email" = true, "forum_email" = true, "updated_at" = now()
 WHERE NOT ("alerts_email" AND "follow_email" AND "forum_email");
