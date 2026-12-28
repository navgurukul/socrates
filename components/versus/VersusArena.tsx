"use client";

import { useCallback, useEffect, useState } from "react";
import { Hourglass } from "lucide-react";
import { BattleArenaContent } from "@/components/arena/BattleArenaContent";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { BattleProvider } from "@/contexts/BattleContext";
import {
  submitChallengeResult,
  submitMatch,
  type VersusRoomState,
} from "@/lib/actions/versus";
import { VersusBattleList } from "./VersusBattleList";
import { VersusHeader } from "./VersusHeader";
import { VersusLiveLeaderboard } from "./VersusLiveLeaderboard";

interface VersusArenaProps {
  state: VersusRoomState;
  notify: () => void;
  refresh: () => void;
}

/** Counts down between refreshes from the time left on the server's clock. */
function useCountdown(remainingMs: number | null, onExpire: () => void) {
  const [seconds, setSeconds] = useState(Math.ceil((remainingMs ?? 0) / 1000));

  useEffect(() => {
    const endsAt = performance.now() + (remainingMs ?? 0);
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - performance.now()) / 1000));
      setSeconds(left);
      // Keep asking until the server closes the match
      if (left === 0) onExpire();
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [remainingMs, onExpire]);

  return seconds;
}

export function VersusArena({ state, notify, refresh }: VersusArenaProps) {
  const { roomId, challengePool, me } = state;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const seconds = useCountdown(state.remainingMs, refresh);

  // Stay on the chosen battle until it is solved, then move to the next one
  const isOpen = (id: string) => !me.solvedIds.includes(id);
  const currentId =
    selectedId && isOpen(selectedId)
      ? selectedId
      : challengePool.find(isOpen) ?? null;

  const send = useCallback(
    async (action: () => Promise<{ success: true } | { error: string }>) => {
      try {
        const result = await action();
        setError("error" in result ? result.error : null);
      } catch {
        setError("Connection problem. Press Run again to resend your result.");
      }
      notify();
    },
    [notify]
  );

  const handleSolved = useCallback(() => {
    if (currentId) send(() => submitChallengeResult(roomId, currentId));
  }, [roomId, currentId, send]);

  const isPlaying = me.status === "playing" && currentId !== null;

  return (
    <div className="h-screen flex flex-col bg-zinc-950">
      <VersusHeader
        remainingSeconds={seconds}
        solvedCount={me.solvedIds.length}
        totalBattles={challengePool.length}
        onEarlySubmit={
          isPlaying ? () => send(() => submitMatch(roomId)) : undefined
        }
      />
      {error && (
        <p role="alert" className="px-4 py-2 text-sm text-red-400 bg-red-950/30">
          {error}
        </p>
      )}

      <ResizablePanelGroup direction="horizontal" className="flex-1 min-h-0">
        <ResizablePanel defaultSize={13} minSize={10} maxSize={20}>
          <VersusBattleList
            challengePool={challengePool}
            solvedIds={me.solvedIds}
            currentId={isPlaying ? currentId : null}
            onSelect={isPlaying ? setSelectedId : undefined}
          />
        </ResizablePanel>

        <ResizableHandle className="bg-zinc-800" />

        <ResizablePanel defaultSize={69} minSize={50}>
          {isPlaying ? (
            <BattleProvider
              challengeId={currentId}
              source="versus"
              isVersusMode
              onVersusComplete={handleSolved}
            >
              <div className="h-full [&>main]:h-full">
                <BattleArenaContent />
              </div>
            </BattleProvider>
          ) : (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-6">
              <Hourglass className="w-8 h-8 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">
                You&apos;re done
              </h2>
              <p className="text-sm text-zinc-400 max-w-sm">
                Results appear when the other players finish or the time runs
                out.
              </p>
            </div>
          )}
        </ResizablePanel>

        <ResizableHandle className="bg-zinc-800" />

        <ResizablePanel defaultSize={18} minSize={14} maxSize={25}>
          <VersusLiveLeaderboard state={state} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
