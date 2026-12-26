CREATE TABLE "recurring_occurrences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"recurring_id" uuid NOT NULL,
	"due_date" date NOT NULL,
	"status" varchar(20) NOT NULL,
	"pending_reason" varchar(40),
	"transaction_id" uuid,
	"transfer_id" uuid
);
--> statement-breakpoint
CREATE TABLE "recurring_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"type" varchar(20) NOT NULL,
	"amount" integer NOT NULL,
	"source_id" uuid NOT NULL,
	"to_source_id" uuid,
	"category_id" uuid,
	"note" text,
	"frequency" varchar(20) NOT NULL,
	"mode" varchar(20) NOT NULL,
	"start_date" date NOT NULL,
	"end" jsonb NOT NULL,
	"status" varchar(20) DEFAULT 'active' NOT NULL,
	"next_due_date" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "recurring_occurrences_rule_due_unique" ON "recurring_occurrences" ("recurring_id","due_date");--> statement-breakpoint
ALTER TABLE "recurring_occurrences" ADD CONSTRAINT "recurring_occurrences_recurring_id_recurring_rules_id_fkey" FOREIGN KEY ("recurring_id") REFERENCES "recurring_rules"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "recurring_occurrences" ADD CONSTRAINT "recurring_occurrences_transaction_id_transactions_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "recurring_occurrences" ADD CONSTRAINT "recurring_occurrences_transfer_id_transfers_id_fkey" FOREIGN KEY ("transfer_id") REFERENCES "transfers"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "recurring_rules" ADD CONSTRAINT "recurring_rules_source_id_sources_id_fkey" FOREIGN KEY ("source_id") REFERENCES "sources"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "recurring_rules" ADD CONSTRAINT "recurring_rules_to_source_id_sources_id_fkey" FOREIGN KEY ("to_source_id") REFERENCES "sources"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "recurring_rules" ADD CONSTRAINT "recurring_rules_category_id_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT;