CREATE TABLE "transfers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"from_source_id" uuid NOT NULL,
	"to_source_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"date" date NOT NULL,
	"note" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_from_source_id_sources_id_fkey" FOREIGN KEY ("from_source_id") REFERENCES "sources"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_to_source_id_sources_id_fkey" FOREIGN KEY ("to_source_id") REFERENCES "sources"("id") ON DELETE RESTRICT;