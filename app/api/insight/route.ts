import { z } from "zod";
import { enforceAiRateLimit, readAiBody } from "@/lib/ai/guard";
import { createLearningInsight } from "@/lib/ai/insights";
import { getCurrentUser } from "@/lib/auth/get-user";
import { isKnownChallenge } from "@/lib/content/known";

export const maxDuration = 30;

const insightRequest = z.object({
  challengeId: z.string().refine(isKnownChallenge),
  attemptCount: z.number().int().min(1).max(1000),
  trace: z.object({
    startedAt: z.number(),
    completedAt: z.number().optional(),
    // Only the kind of each event is used
    events: z.array(z.object({ type: z.string() })).max(5000),
  }),
});

/**
 * POST /api/insight
 *
 * Called after a win. Turns the debug trace into a learning insight that the
 * tutor can recall later.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await readAiBody(req);
  if ("response" in parsed) return parsed.response;
  const request = insightRequest.safeParse(parsed.body);
  if (!request.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const limited = await enforceAiRateLimit(user.id, "insight");
  if (limited) return limited;

  // Best effort: a failure here must not get in the way of a finished battle.
  // createLearningInsight logs the reason; clients don't get the details.
  const result = await createLearningInsight({
    userId: user.id,
    ...request.data,
  });
  return Response.json(
    result.success
      ? { ok: true, insightId: result.insightId }
      : { ok: true, warning: "Insight not created" }
  );
}
