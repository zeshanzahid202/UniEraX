ALTER TABLE `settings` ADD `pending_passcode_hash` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD `pending_passcode_effective_at` integer DEFAULT 0 NOT NULL;
