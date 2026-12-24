import Ably from "ably";
import { getRoomState } from "@/lib/actions/versus";
import { getCurrentUser } from "@/lib/auth/get-user";

// Issues a short-lived Ably token so the secret API key never reaches the
// browser. The token only works on the channel of a room the user is in.
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const roomId = new URL(req.url).searchParams.get("roomId") ?? "";
  const room = await getRoomState(roomId);
  if ("error" in room) {
    return Response.json({ error: "Not in this room" }, { status: 403 });
  }

  const apiKey = process.env.ABLY_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Ably not configured" }, { status: 500 });
  }

  const tokenRequest = await new Ably.Rest(apiKey).auth.createTokenRequest({
    clientId: user.id,
    capability: { [`versus:${room.roomId}`]: ["subscribe", "publish"] },
  });
  return Response.json(tokenRequest);
}
