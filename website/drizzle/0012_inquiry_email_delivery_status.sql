ALTER TABLE `inquiries` ADD COLUMN `email_status` text DEFAULT 'not_emailed' NOT NULL;
--> statement-breakpoint
ALTER TABLE `inquiries` ADD COLUMN `emailed_at` integer;
