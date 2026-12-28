"use client";

import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VersusRoomState } from "@/lib/actions/versus";
import { Standings } from "./Standings";

interface VersusResultsProps {
  state: VersusRoomState;
  onLeave: () => void;
}

export function VersusResults({ state, onLeave }: VersusResultsProps) {
  const me = state.players.find((p) => p.userId === state.me.userId);
  const anySolved = state.players.some((p) => p.solved > 0);
  const won = anySolved && me?.rank === 1;
  const winners = state.players.filter((p) => p.rank === 1);
  const isDraw =
    anySolved &&
    (state.mode === "open"
      ? winners.length > 1
      : new Set(winners.map((p) => p.team)).size > 1);

  const title = !anySolved
    ? "Time's up"
    : won
    ? isDraw
      ? "It's a draw"
      : "Victory!"
    : "Match complete";

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">
      <div className="w-full max-w-xl space-y-6">
        <div className="text-center space-y-2">
          {won && <Trophy className="w-14 h-14 mx-auto text-yellow-400" />}
          <h1 className="text-3xl font-bold text-white">{title}</h1>
          <p className="text-zinc-400">
            {anySolved
              ? "Final standings"
              : "Nobody solved a battle this time, so there is no winner."}
          </p>
        </div>

        <Standings state={state} />

        <Button onClick={onLeave} className="w-full">
          Play another match
        </Button>
      </div>
    </main>
  );
}
