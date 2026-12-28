import { Trophy } from "lucide-react";
import type { VersusPlayer, VersusRoomState } from "@/lib/actions/versus";
import { cn } from "@/lib/utils";
import { isTeamMode, teamName } from "@/lib/versus/modes";
import { PlayerAvatar } from "./PlayerAvatar";

export function formatMatchTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Ranked sides: one block per team, or one per player in an open battle. */
export function Standings({ state }: { state: VersusRoomState }) {
  const teams = isTeamMode(state.mode);
  const sides = new Map<string, VersusPlayer[]>();
  for (const player of state.players) {
    const key = teams ? teamName(player.team) : player.userId;
    sides.set(key, [...(sides.get(key) ?? []), player]);
  }

  return (
    <ol className="space-y-2">
      {[...sides].map(([key, players]) => {
        const { rank, solved, totalTimeMs } = players[0];
        const isMine = players.some((p) => p.userId === state.me.userId);

        return (
          <li
            key={key}
            className={cn(
              "rounded-lg border p-3",
              isMine
                ? "bg-blue-950/30 border-blue-800/50"
                : "bg-zinc-900/60 border-zinc-800"
            )}
          >
            <div className="flex items-center gap-2 text-sm">
              {rank === 1 && solved > 0 ? (
                <Trophy className="w-4 h-4 text-yellow-400" aria-label="Rank 1" />
              ) : (
                <span className="text-zinc-500 font-mono">#{rank}</span>
              )}
              {teams && (
                <span className="font-semibold text-white whitespace-nowrap">
                  {key}
                </span>
              )}
              {solved > 0 && (
                <span className="font-mono text-xs text-zinc-400">
                  {formatMatchTime(totalTimeMs)}
                </span>
              )}
              <span className="ml-auto text-emerald-400 font-medium whitespace-nowrap">
                {solved} solved
              </span>
            </div>

            {players.map((player) => (
              <div key={player.userId} className="flex items-center gap-2 mt-2">
                <PlayerAvatar {...player} />
                <span className="text-sm text-zinc-200 truncate">
                  {player.username}
                  {player.userId === state.me.userId && (
                    <span className="text-zinc-500"> (You)</span>
                  )}
                </span>
                {teams && (
                  <span className="ml-auto text-xs text-zinc-500 whitespace-nowrap">
                    {player.ownSolved}
                  </span>
                )}
              </div>
            ))}
          </li>
        );
      })}
    </ol>
  );
}
