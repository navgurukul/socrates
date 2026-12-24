CREATE TABLE "ai_usage" (
	"user_id" uuid NOT NULL,
	"endpoint" text NOT NULL,
	"window_start" timestamp DEFAULT now() NOT NULL,
	"count" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "ai_usage_user_id_endpoint_pk" PRIMARY KEY("user_id","endpoint")
);
--> statement-breakpoint
ALTER TABLE "versus_participants" ADD COLUMN "team" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "versus_participants" ADD COLUMN "solve_times" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "versus_rooms" ADD COLUMN "mode" text DEFAULT 'open' NOT NULL;--> statement-breakpoint
ALTER TABLE "versus_rooms" ADD COLUMN "category" text;--> statement-breakpoint
ALTER TABLE "versus_rooms" ADD COLUMN "battle_count" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "ai_usage" ADD CONSTRAINT "ai_usage_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;