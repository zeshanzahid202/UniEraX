ALTER TABLE `bots` ADD COLUMN `voice_enabled` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
CREATE TABLE `voice_commands` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`bot_registry_id` text,
	`transcript` text DEFAULT '' NOT NULL,
	`command_text` text DEFAULT '' NOT NULL,
	`stt_engine` text DEFAULT 'submitted-text' NOT NULL,
	`tts_engine` text DEFAULT 'sherpa-onnx' NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`task_id` integer,
	`error` text DEFAULT '' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
