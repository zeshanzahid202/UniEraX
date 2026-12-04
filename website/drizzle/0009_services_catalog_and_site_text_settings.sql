CREATE TABLE `services` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `slug` text NOT NULL,
  `title` text NOT NULL,
  `category` text DEFAULT 'General' NOT NULL,
  `tagline` text DEFAULT '' NOT NULL,
  `description` text DEFAULT '' NOT NULL,
  `includes` text DEFAULT '[]' NOT NULL,
  `image_key` text DEFAULT '' NOT NULL,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `is_published` integer DEFAULT true NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `services_slug_unique` ON `services` (`slug`);
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN `hero_heading` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN `hero_sub` text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE `settings` ADD COLUMN `site_tagline` text DEFAULT '' NOT NULL;
--> statement-breakpoint
CREATE TABLE `research_collaborators` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `role` text DEFAULT '' NOT NULL,
  `focus` text DEFAULT '' NOT NULL,
  `status` text DEFAULT 'invited' NOT NULL,
  `note` text DEFAULT '' NOT NULL,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
