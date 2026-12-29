CREATE TABLE "game_progress" (
	"user_id" text NOT NULL,
	"game" text NOT NULL,
	"day" integer NOT NULL,
	"revision" integer NOT NULL,
	"state" jsonb NOT NULL,
	"done" boolean NOT NULL,
	CONSTRAINT "game_progress_user_id_game_pk" PRIMARY KEY("user_id","game")
);
--> statement-breakpoint
ALTER TABLE "game_progress" ADD CONSTRAINT "game_progress_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;