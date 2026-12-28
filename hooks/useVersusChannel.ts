"use client";

import { useCallback, useEffect, useRef } from "react";
import * as Ably from "ably";

const CHANGED = "changed";

/**
 * Realtime link between the players in a room. Messages carry no data: they
 * only say "something changed", and each client then loads the state from the
 * server. A player can't fake scores or end a match by publishing messages.
 *
 * @returns notify - tell everyone (this client included) that the room changed
 */
export function useVersusChannel(roomId: string, onChange: () => void) {
  const channelRef = useRef<Ably.RealtimeChannel | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const client = new Ably.Realtime({
      authUrl: "/api/ably/token",
      authParams: { roomId },
    });
    const channel = client.channels.get(`versus:${roomId}`);
    channelRef.current = channel;

    const logError = (error: unknown) =>
      console.warn("[Versus] realtime unavailable, using polling:", error);
    channel.subscribe(CHANGED, () => onChangeRef.current()).catch(logError);
    // Announce ourselves so players already in the room see us
    channel.publish(CHANGED, null).catch(logError);

    return () => {
      channelRef.current = null;
      client.close();
    };
  }, [roomId]);

  return useCallback(() => {
    // Refresh directly too, so our own view never waits on the round trip
    onChangeRef.current();
    channelRef.current?.publish(CHANGED, null).catch(() => {});
  }, []);
}
