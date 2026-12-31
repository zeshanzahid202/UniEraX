// Local replacement for @hatch/space-sdk on the server side.
// Provides the same defineAction / Ctx / ActionsModule contract using Zod
// and Drizzle ORM (bun:sqlite), with zero external runtime dependencies.

import { z } from "zod";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";

export { z };

export interface BlobsStore {
  put(key: string, data: Uint8Array, opts?: { contentType?: string }): Promise<void>;
  getUrl(key: string): Promise<string>;
  delete(key: string): Promise<void>;
}

export interface Ctx {
  db<TSchema extends Record<string, unknown>>(): BunSQLiteDatabase<TSchema>;
  blobs: BlobsStore;
  inference: {
    complete(prompt: string, opts?: { schema?: z.ZodTypeAny; timeout_secs?: number }): Promise<string>;
  };
  invalidateQueries(): void;
  isAdminAuthenticated?: boolean;
  clientIp?: string;
}

export interface ActionDefinition<
  Req extends z.ZodTypeAny = z.ZodTypeAny,
  Res extends z.ZodTypeAny = z.ZodTypeAny,
> {
  description: string;
  request: Req;
  response: Res;
  handler: (ctx: Ctx, args: z.infer<Req>) => Promise<z.infer<Res>>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ActionsModule = Record<string, ActionDefinition<any, any>>;

export function defineAction<Req extends z.ZodTypeAny, Res extends z.ZodTypeAny>(
  def: ActionDefinition<Req, Res>,
): ActionDefinition<Req, Res> {
  return def;
}
