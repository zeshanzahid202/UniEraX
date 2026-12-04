CREATE TABLE `agents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`division` text NOT NULL,
	`skill` text NOT NULL DEFAULT '',
	`mandate` text NOT NULL DEFAULT '',
	`status` text DEFAULT 'ready' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `agents_code_unique` ON `agents` (`code`);
--> statement-breakpoint
CREATE TABLE `agent_tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`agent_id` integer,
	`division` text DEFAULT '' NOT NULL,
	`command` text NOT NULL,
	`source` text DEFAULT 'text' NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`result_note` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
