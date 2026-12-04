/** Human-readable error formatting. pg connection failures surface as an
 *  AggregateError with an empty message — unwrap it so the founder sees
 *  the real cause (e.g. ECONNREFUSED). */
export function formatError(err: unknown): string {
  if (err instanceof AggregateError) {
    const parts = (err.errors as unknown[]).map((e) =>
      e instanceof Error ? `${e.name}: ${e.message}` : String(e),
    );
    return `AggregateError: ${parts.join("; ") || "connection failed"}`;
  }
  if (err instanceof Error) return err.message || err.name;
  return String(err);
}
