CREATE TABLE "person_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"person_id" integer NOT NULL,
	"person_name" text NOT NULL,
	"tmdb_id" integer NOT NULL,
	"kind" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"seen_at" timestamp,
	"emailed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "person_follows" (
	"user_id" text NOT NULL,
	"person_id" integer NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "person_follows_user_id_person_id_pk" PRIMARY KEY("user_id","person_id")
);
--> statement-breakpoint
CREATE TABLE "person_snapshot" (
	"person_id" integer PRIMARY KEY NOT NULL,
	"film_ids" integer[] DEFAULT '{}' NOT NULL,
	"open_ids" integer[] DEFAULT '{}' NOT NULL,
	"checked_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_preferences" ADD COLUMN "releases_email" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "person_alerts" ADD CONSTRAINT "person_alerts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "person_follows" ADD CONSTRAINT "person_follows_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "person_alerts_uq" ON "person_alerts" USING btree ("user_id","person_id","tmdb_id","kind");--> statement-breakpoint
CREATE INDEX "person_alerts_user_idx" ON "person_alerts" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "person_follows_person_idx" ON "person_follows" USING btree ("person_id");