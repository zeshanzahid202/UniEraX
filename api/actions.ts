export async function POST(request: Request) {
  const { handleVercelAction } = await import("./_handler.mjs");
  return handleVercelAction(request);
}
