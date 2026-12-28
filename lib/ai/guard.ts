import "server-only";
import { isOverLimit, type LimitedAction } from "@/lib/rate-limit";

/** Upper bound on a request body, so one call can't burn a huge token count. */
const MAX_BODY_CHARS = 200_000;

/**
 * Read a JSON body with a size cap. Returns an error Response when it is too
 * large or malformed.
 */
export async function readAiBody(
  req: Request
): Promise<{ body: Record<string, unknown> } | { response: Response }> {
  const tooLarge = () =>
    Response.json({ error: "Request too large" }, { status: 413 });

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_CHARS * 4) {
    return { response: tooLarge() };
  }
  const text = await req.text();
  if (text.length > MAX_BODY_CHARS) return { response: tooLarge() };

  try {
    const body: unknown = JSON.parse(text);
    if (typeof body === "object" && body !== null && !Array.isArray(body)) {
      return { body: body as Record<string, unknown> };
    }
  } catch {
    // fall through to the 400 below
  }
  return {
    response: Response.json({ error: "Invalid request body" }, { status: 400 }),
  };
}

/** Returns a 429 Response when the user has used up this hour's requests. */
export async function enforceAiRateLimit(
  userId: string,
  endpoint: Extract<LimitedAction, "chat" | "review" | "insight">
): Promise<Response | null> {
  if (!(await isOverLimit(userId, endpoint))) return null;
  return Response.json(
    { error: "You've hit the hourly AI limit. Please try again later." },
    { status: 429 }
  );
}
