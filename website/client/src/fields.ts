// Local replacement for `@hatch/space-sdk/fields` macro.
// Provides HTML input constraint attributes matching the server Zod schemas.

import type { InputHTMLAttributes } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement & HTMLTextAreaElement>;

const FIELD_MAP: Record<string, Record<string, FieldProps>> = {
  submitInquiry: {
    name: { required: true, minLength: 1, maxLength: 80 },
    email: { required: true, type: "email", maxLength: 120 },
    subject: { maxLength: 120 },
    message: { required: true, minLength: 1, maxLength: 2000 },
  },
  joinWaitlist: {
    name: { required: true, minLength: 1, maxLength: 80 },
    email: { required: true, type: "email", maxLength: 120 },
    note: { maxLength: 400 },
  },
  bookMeeting: {
    name: { required: true, minLength: 1, maxLength: 80 },
    email: { required: true, type: "email", maxLength: 120 },
    date: { required: true, type: "date" },
    topic: { required: true, minLength: 1, maxLength: 120 },
    notes: { maxLength: 1000 },
  },
  upsertProduct: {
    name: { required: true, maxLength: 120 },
    slug: { required: true, maxLength: 80 },
    tagline: { maxLength: 200 },
    category: { maxLength: 80 },
    audience: { maxLength: 160 },
    price_label: { maxLength: 80 },
    sort_order: { inputMode: "numeric" },
    description: { maxLength: 2000 },
  },
  upsertService: {
    title: { required: true, maxLength: 120 },
    slug: { required: true, maxLength: 80 },
    category: { maxLength: 80 },
    tagline: { maxLength: 200 },
    sort_order: { inputMode: "numeric" },
    description: { maxLength: 2000 },
  },
  upsertCollaborator: {
    name: { required: true, maxLength: 120 },
    role: { maxLength: 120 },
    focus: { maxLength: 200 },
    sort_order: { inputMode: "numeric" },
    note: { maxLength: 2000 },
  },
  upsertApiConnection: {
    name: { required: true, maxLength: 120 },
    provider: { maxLength: 120 },
    base_url: { maxLength: 240 },
    docs_url: { maxLength: 240 },
    purpose: { maxLength: 240 },
    notes: { maxLength: 1000 },
  },
  upsertResearchField: {
    name: { required: true, maxLength: 120 },
    family: { maxLength: 80 },
    sort_order: { inputMode: "numeric" },
    description: { maxLength: 1000 },
  },
  upsertTeamMember: {
    name: { required: true, maxLength: 120 },
    slug: { required: true, maxLength: 80 },
    role: { maxLength: 120 },
    division: { maxLength: 120 },
    sort_order: { inputMode: "numeric" },
    bio: { maxLength: 2000 },
  },
  upsertAnnouncement: {
    title: { required: true, maxLength: 160 },
    body: { maxLength: 2000 },
  },
  updateSettings: {
    announcement_bar: { maxLength: 240 },
    site_tagline: { maxLength: 160 },
    hero_heading: { maxLength: 160 },
    hero_sub: { maxLength: 400 },
  },
  setFounderPasscode: {
    passcode: { required: true, minLength: 4, maxLength: 64 },
  },
  requestPasscodeReset: {
    founder_name: { required: true, maxLength: 120 },
    email: { required: true, type: "email", maxLength: 160 },
    new_passcode: { required: true, minLength: 4, maxLength: 64 },
  },
  getQSafeBlueprint: {
    passcode: { required: true, minLength: 1, maxLength: 64 },
  },
  listResearchFields: {
    passcode: { required: true, minLength: 1, maxLength: 64 },
  },
  submitResearchSubmission: {
    name: { required: true, maxLength: 120 },
    email: { required: true, type: "email", maxLength: 160 },
    title: { required: true, maxLength: 200 },
    summary: { maxLength: 4000 },
  },
  updateResearchSubmission: {
    founder_note: { maxLength: 4000 },
  },
  issueAgentCommand: {
    command: { required: true, maxLength: 2000 },
  },
  setAgentTaskStatus: {
    result_note: { maxLength: 1000 },
  },
  updateAgentTraining: {
    knowledge: { maxLength: 4000 },
    custom_instructions: { maxLength: 4000 },
  },
  issueBotCommand: {
    command: { required: true, maxLength: 2000 },
  },
  listBots: {
    search: { maxLength: 120 },
  },
  setBotTaskStatus: {
    result_note: { maxLength: 1000 },
  },
  decideBotTask: {
    note: { maxLength: 1000 },
  },
  submitVoiceCommand: {
    transcript: { required: true, maxLength: 2000 },
  },
};

export function actionFields<TModule extends Record<string, unknown> = Record<string, unknown>>() {
  return new Proxy(FIELD_MAP, {
    get(target, actionName: string) {
      return (
        target[actionName] ??
        new Proxy(
          {},
          {
            get() {
              return {};
            },
          },
        )
      );
    },
  }) as { [K in keyof TModule]: Record<string, FieldProps> };
}
