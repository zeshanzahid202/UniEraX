import type { ApiResponse } from "./api";
import type { api } from "./api";

export type State = ApiResponse<typeof api, "getState">;
export type Lead = State["leads"][number];
export type Deal = State["deals"][number];
export type Project = State["projects"][number];
export type Task = State["tasks"][number];
export type Invoice = State["invoices"][number];
export type Member = State["members"][number];
export type ApAction = State["autopilot"][number];

export function fmtMoney(minor: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(minor / 100);
  } catch {
    return `${currency} ${(minor / 100).toLocaleString()}`;
  }
}

export function toMinor(major: string): number {
  const n = parseFloat(major);
  if (Number.isNaN(n) || n < 0) return 0;
  return Math.round(n * 100);
}

export function newKey(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${rand}`;
}

export const ROLE_LABELS: Record<string, string> = {
  owner: "Owner / CEO",
  sales_manager: "Sales Manager",
  sales_rep: "Sales Rep",
  project_manager: "Project Manager",
  staff: "Staff",
  finance: "Finance",
  hr_ops: "HR / Operations",
};

export const STAGES = ["discovery", "qualification", "proposal", "negotiation", "won", "lost"] as const;

export function canRecordPayment(role: string): boolean {
  return role === "owner" || role === "finance";
}
export function canDecideAutopilot(role: string): boolean {
  return ["owner", "sales_manager", "project_manager", "finance"].includes(role);
}
export function canSell(role: string): boolean {
  return ["owner", "sales_manager", "sales_rep"].includes(role);
}
export function canDeliver(role: string): boolean {
  return ["owner", "project_manager", "staff"].includes(role);
}
export function canInvoice(role: string): boolean {
  return ["owner", "finance", "sales_manager"].includes(role);
}
