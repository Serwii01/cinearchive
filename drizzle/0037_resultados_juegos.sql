CREATE TABLE "game_results" (
	"user_id" text NOT NULL,
	"game" text NOT NULL,
	"day" integer NOT NULL,
	"solved" boolean NOT NULL,
	"score" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "game_results_user_id_game_day_pk" PRIMARY KEY("user_id","game","day")
);
--> statement-breakpoint
ALTER TABLE "game_results" ADD CONSTRAINT "game_results_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "game_results_day_idx" ON "game_results" USING btree ("day");