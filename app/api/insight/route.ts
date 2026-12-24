import { getCurrentUser } from "@/lib/auth/get-user";
import { enforceAiRateLimit, readAiBody } from "@/lib/ai/guard";
import { createLearningInsight } from "@/lib/ai/insights";
import type { DebugTrace } from "@/lib/store/debugTraceStore";

export const maxDuration = 30;

/**
 * POST /api/insight
 *
 * Triggered when a user wins a battle.
 * Analyzes debug trace and creates a learning insight + embedding.
 */
export async function POST(req: Request) {
  try {
    // 1. Get current user
    const user = await getCurrentUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 2. Parse request body
    const parsed = await readAiBody(req);
    if ("response" in parsed) return parsed.response;
    const { challengeId, trace, attemptCount, code } = parsed.body as unknown as {
      challengeId: string;
      trace: DebugTrace;
      attemptCount: number;
      code: Record<string, string>;
    };

    // 3. Validate required fields
    if (!challengeId || !trace || !attemptCount) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: challengeId, trace, attemptCount",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const limited = await enforceAiRateLimit(user.id, "insight");
    if (limited) return limited;

    // 4. Generate and store insight (best-effort)
    const result = await createLearningInsight({
      userId: user.id,
      challengeId,
      trace,
      attemptCount,
      code,
    });

    if (!result.success) {
      console.error("[Insight API] Failed to create insight:", result.error);
      // Don't fail the request - this is background processing
      return new Response(JSON.stringify({ ok: true, warning: result.error }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ ok: true, insightId: result.insightId }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[Insight API Error]", error);
    // Best-effort endpoint - don't fail the battle completion
    return new Response(
      JSON.stringify({
        ok: true,
        warning: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
}
