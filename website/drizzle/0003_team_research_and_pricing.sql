ALTER TABLE `products` ADD COLUMN `price_label` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE `team_members` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `slug` text NOT NULL,
  `name` text NOT NULL,
  `role` text NOT NULL,
  `division` text DEFAULT '' NOT NULL,
  `bio` text DEFAULT '' NOT NULL,
  `is_founder` integer DEFAULT false NOT NULL,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `is_published` integer DEFAULT true NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `team_members_slug_unique` ON `team_members` (`slug`);
--> statement-breakpoint
CREATE TABLE `research_fields` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `family` text DEFAULT '' NOT NULL,
  `description` text DEFAULT '' NOT NULL,
  `status` text DEFAULT 'proposed' NOT NULL,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `research_fields_name_unique` ON `research_fields` (`name`);
