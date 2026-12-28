"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useVersusChannel } from "@/hooks/useVersusChannel";
import { getRoomState, type VersusRoomState } from "@/lib/actions/versus";
import { VersusLobby } from "./VersusLobby";
import { VersusArena } from "./VersusArena";
import { VersusResults } from "./VersusResults";

/** Keeps the room moving when realtime is down or a message is missed. */
const POLL_MS = 8000;

export function VersusRoom({ initialState }: { initialState: VersusRoomState }) {
  const router = useRouter();
  const [state, setState] = useState(initialState);
  const { roomId, status } = state;

  // Only the newest request may update the view
  const requestRef = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++requestRef.current;
    try {
      const next = await getRoomState(roomId);
      if (request === requestRef.current && !("error" in next)) setState(next);
    } catch (error) {
      console.warn("[Versus] could not refresh room:", error);
    }
  }, [roomId]);

  const notify = useVersusChannel(roomId, refresh);

  useEffect(() => {
    if (status === "finished") return;
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [status, refresh]);

  const leave = () => router.push("/versus");

  if (status === "waiting") {
    return <VersusLobby state={state} notify={notify} onLeave={leave} />;
  }
  if (status === "in_progress") {
    return <VersusArena state={state} notify={notify} refresh={refresh} />;
  }
  return <VersusResults state={state} onLeave={leave} />;
}
