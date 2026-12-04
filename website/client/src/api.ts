// Plain fetch RPC client. Types come straight from `server/src/actions.ts` —
// zero @hatch/space-sdk dependency, zero runtime codegen.

import type { Actions } from "../../server/src/actions";

type ActionsMap = typeof Actions;

export type ApiRequest<
  T extends Record<string, { request: { _input: unknown } }>,
  K extends keyof T,
> = T[K]["request"]["_input"];

export type ApiResponse<
  T extends Record<string, (...args: never[]) => Promise<unknown>>,
  K extends keyof T,
> = Awaited<ReturnType<T[K]>>;

export type ActionClient<
  T extends Record<
    string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { request: { _input: any }; handler: (ctx: any, args: any) => Promise<any> }
  >,
> = {
  [K in keyof T]: (args: T[K]["request"]["_input"]) => ReturnType<T[K]["handler"]>;
};

export const api = new Proxy(
  {},
  {
    get(_target, prop: string) {
      return async (args: unknown) => {
        const res = await fetch("/actions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: prop, args: args ?? {} }),
        });
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          throw new Error(data.error || `Request failed (${res.status})`);
        }
        return data;
      };
    },
  },
) as ActionClient<ActionsMap>;

export async function fileToBase64(
  file: File,
): Promise<{ mimeType: string; dataBase64: string }> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return {
    mimeType: file.type || "application/octet-stream",
    dataBase64: btoa(binary),
  };
}
