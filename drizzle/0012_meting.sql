CREATE TABLE "body_compositions" (
	"profile_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"fat_kg" numeric(5, 2),
	"lean_kg" numeric(5, 2),
	"muscle_kg" numeric(5, 2),
	"water_l" numeric(5, 2),
	"visceral" numeric(4, 1),
	CONSTRAINT "body_compositions_profile_id_local_date_pk" PRIMARY KEY("profile_id","local_date")
);
--> statement-breakpoint
ALTER TABLE "body_compositions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "visceral_goal" numeric(4, 1);--> statement-breakpoint
ALTER TABLE "body_compositions" ADD CONSTRAINT "body_compositions_profile_id_user_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;