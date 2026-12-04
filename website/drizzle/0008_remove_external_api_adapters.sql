DELETE FROM `api_connections` WHERE `provider` LIKE 'Optional adapter%';
--> statement-breakpoint
UPDATE `api_connections` SET `purpose` = 'This registry itself: every own API + own local engine with honest status — never returns key values (registry §3.9)' WHERE `name` = 'Connections Registry API' AND `purpose` LIKE '%optional adapter%';
--> statement-breakpoint
UPDATE `api_connections` SET `notes` = 'NOT AVAILABLE IN INDEPENDENT MODE: this data lives in other companies'' private crawl indexes and cannot be reproduced locally at any honest quality. LOCAL ALTERNATIVE: local Lighthouse performance/SEO audits + firecrawl-local site crawls + SearXNG research on UniEraX''s own stack. Never faked, never silently proxied to a paid service.' WHERE `name` = 'Keyword Rankings & Backlink Database' AND `notes` LIKE '%optional adapter below%';
--> statement-breakpoint
UPDATE `api_connections` SET `notes` = 'NOT AVAILABLE IN INDEPENDENT MODE as a free service. LOCAL ALTERNATIVE: self-hosted SearXNG + firecrawl-local + the maps scraper engines cover research and lead finding at $0.' WHERE `name` = 'Paid SERP Fidelity (SerpAPI / Brave Search class)' AND `notes` LIKE '%optional adapter below%';
--> statement-breakpoint
UPDATE `api_connections` SET `notes` = 'Own repos (AGPL-3.0 / Apache 2.0). No LLM API key: sellbird runs on his Claude/ChatGPT plan via CLI; sending via his own mailboxes (OAuth/SMTP). Setup required — available, not connected. Team: Lead Sending.' WHERE `name` = 'Outreach Engines — sellbird + OpenOutreach (own repos)' AND `notes` LIKE '%BetterContact adapter%';
--> statement-breakpoint
UPDATE `api_connections` SET `notes` = 'Designed in the registry §3 — next in the own-API build order after the knowledge base. Sending uses the founder''s own connected mailboxes; the approval rule stays.' WHERE `name` = 'Leads Store & Outreach API (own design)' AND `notes` LIKE '%Gmail accounts%';
