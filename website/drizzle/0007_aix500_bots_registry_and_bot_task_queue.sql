CREATE TABLE `bots` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `registry_id` text NOT NULL,
  `name` text NOT NULL,
  `department_code` text DEFAULT '' NOT NULL,
  `department_name` text DEFAULT '' NOT NULL,
  `team_id` text DEFAULT '' NOT NULL,
  `team_name` text DEFAULT '' NOT NULL,
  `level` text DEFAULT 'specialist' NOT NULL,
  `reports_to` text DEFAULT '' NOT NULL,
  `direct_reports` text DEFAULT '[]' NOT NULL,
  `expertise_target` text DEFAULT '' NOT NULL,
  `model_route` text DEFAULT '' NOT NULL,
  `registry_status` text DEFAULT 'draft_unvalidated' NOT NULL,
  `enabled` integer DEFAULT false NOT NULL,
  `knowledge_base_refs` text DEFAULT '[]' NOT NULL,
  `requested_tools` text DEFAULT '[]' NOT NULL,
  `granted_tools` text DEFAULT '[]' NOT NULL,
  `human_approval_required_for` text DEFAULT '[]' NOT NULL,
  `system_prompt` text DEFAULT '' NOT NULL,
  `evaluation_criteria` text DEFAULT '[]' NOT NULL,
  `sort_order` integer DEFAULT 0 NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bots_registry_id_unique` ON `bots` (`registry_id`);
--> statement-breakpoint
CREATE TABLE `bot_tasks` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `bot_registry_id` text,
  `scope` text DEFAULT 'master' NOT NULL,
  `department_code` text DEFAULT '' NOT NULL,
  `team_id` text DEFAULT '' NOT NULL,
  `command` text NOT NULL,
  `source` text DEFAULT 'text' NOT NULL,
  `status` text DEFAULT 'pending_approval' NOT NULL,
  `decision_note` text DEFAULT '' NOT NULL,
  `result_note` text DEFAULT '' NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
