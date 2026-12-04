ALTER TABLE `agents` ADD COLUMN `is_leader` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
ALTER TABLE `agents` ADD COLUMN `reports_to` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `agents` ADD COLUMN `knowledge` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `agents` ADD COLUMN `custom_instructions` text DEFAULT '' NOT NULL;
--> statement-breakpoint
UPDATE `agents` SET `is_leader` = 1 WHERE (`sort_order` - 1) % 10 = 0;
--> statement-breakpoint
UPDATE `agents` SET `reports_to` = 'UXA-' || printf('%03d', ((`sort_order` - 1) / 10) * 10 + 1) WHERE (`sort_order` - 1) % 10 != 0;
