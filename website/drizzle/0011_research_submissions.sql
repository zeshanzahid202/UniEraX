CREATE TABLE `research_submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`field_name` text DEFAULT '' NOT NULL,
	`title` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`file_name` text DEFAULT '' NOT NULL,
	`file_blob_key` text DEFAULT '' NOT NULL,
	`file_mime` text DEFAULT '' NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`founder_note` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
