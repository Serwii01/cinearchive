DROP INDEX "stream_alerts_uq";--> statement-breakpoint
ALTER TABLE "stream_alerts" ADD COLUMN "kind" text DEFAULT 'in' NOT NULL;--> statement-breakpoint
ALTER TABLE "stream_alerts" ADD COLUMN "watch_type" text;--> statement-breakpoint
ALTER TABLE "watch_snapshot" ADD COLUMN "pending_out" integer[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "stream_alerts_uq" ON "stream_alerts" USING btree ("user_id","tmdb_id","region","provider_id","kind");