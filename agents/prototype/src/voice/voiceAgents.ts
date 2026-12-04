/**
 * Per-agent voice-enabled flags.
 *
 * This is a voice-layer map only. It does NOT change the agent registry,
 * the registry import, or any pilot tool grants — voice on/off is a
 * separate concern from whether an agent exists or what tools it may call.
 *
 * Default: only the 3 pilots are voice-enabled — AIX-MASTER-001 (the
 * Master Orchestrator) plus AIX-RND-S01 and AIX-SAL-S01. Every other
 * agent (all 647 generated agents) is voice-disabled by default.
 * "AIX-MASTER + the 3 pilots" in the founder's brief is the same set:
 * the Master IS one of the 3 pilots (see PILOT_IDS in agents/registry.ts).
 *
 * The map is in-memory in this prototype: toggles made through
 * setVoiceEnabled apply for the running process. Persisting toggles to
 * the database is a site-panel step (see voice-management-spec.md);
 * until then, a restart restores the defaults below.
 */
import { PILOT_IDS } from "../agents/registry";

/** Agents voice-enabled by default. */
export const DEFAULT_VOICE_ENABLED_AGENTS: readonly string[] = PILOT_IDS;

const voiceEnabled = new Map<string, boolean>();
for (const id of PILOT_IDS) voiceEnabled.set(id, true);

/** Is this agent allowed to receive voice commands? Unknown IDs: false. */
export function isVoiceEnabled(agentId: string): boolean {
  return voiceEnabled.get(agentId) === true;
}

/** Enable voice for one agent (founder / site-panel toggle). */
export function setVoiceEnabled(agentId: string, enabled: boolean): void {
  voiceEnabled.set(agentId, enabled);
}

/** Enable voice for one agent. Alias kept for the panel API wording. */
export function enableVoiceForAgent(agentId: string): void {
  setVoiceEnabled(agentId, true);
}

/** Disable voice for one agent. */
export function disableVoiceForAgent(agentId: string): void {
  setVoiceEnabled(agentId, false);
}

/** All agents currently voice-enabled (the 3 pilots by default). */
export function listVoiceEnabledAgents(): string[] {
  return [...voiceEnabled.entries()]
    .filter(([, enabled]) => enabled)
    .map(([id]) => id)
    .sort();
}

/** Reset the map to the defaults (used by tests). */
export function resetVoiceAgents(): void {
  voiceEnabled.clear();
  for (const id of PILOT_IDS) voiceEnabled.set(id, true);
}
