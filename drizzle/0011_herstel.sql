CREATE TABLE "watch_days" (
	"profile_id" uuid NOT NULL,
	"local_date" date NOT NULL,
	"deep_min" smallint,
	"light_min" smallint,
	"rem_min" smallint,
	"awake_min" smallint,
	"sleep_start" bigint,
	"sleep_end" bigint,
	"breaths" numeric(4, 1),
	"stress" smallint,
	"stress_high_min" smallint,
	"battery" jsonb,
	CONSTRAINT "watch_days_profile_id_local_date_pk" PRIMARY KEY("profile_id","local_date")
);
--> statement-breakpoint
ALTER TABLE "watch_days" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "watch_days" ADD CONSTRAINT "watch_days_profile_id_user_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."user_profiles"("id") ON DELETE cascade ON UPDATE no action;