import { handleVercelAction } from "../website/server/src/vercel-handler";

export function POST(request: Request) {
  return handleVercelAction(request);
}
