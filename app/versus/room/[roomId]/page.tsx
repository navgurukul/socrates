import { redirect } from "next/navigation";
import { VersusRoom } from "@/components/versus/VersusRoom";
import { getRoomState } from "@/lib/actions/versus";

interface Props {
  params: Promise<{ roomId: string }>;
}

export default async function VersusRoomPage({ params }: Props) {
  const { roomId } = await params;
  const state = await getRoomState(roomId);

  // Signed out, unknown room, or not one of its players
  if ("error" in state) redirect("/versus");

  return <VersusRoom initialState={state} />;
}
