"use client";

import { Check, Circle, Play } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface VersusBattleListProps {
  challengePool: string[];
  solvedIds: string[];
  currentId: string | null;
  /** Omitted once the player has finished */
  onSelect?: (id: string) => void;
}

export function VersusBattleList({
  challengePool,
  solvedIds,
  currentId,
  onSelect,
}: VersusBattleListProps) {
  return (
    <div className="h-full flex flex-col bg-zinc-950 border-r border-zinc-800">
      <div className="p-3 border-b border-zinc-800">
        <h2 className="text-sm font-semibold text-white">Battles</h2>
        <p className="text-xs text-zinc-500 mt-1">Same for every player</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {challengePool.map((id, index) => {
            const isSolved = solvedIds.includes(id);
            const isCurrent = id === currentId;
            const Icon = isSolved ? Check : isCurrent ? Play : Circle;

            return (
              <button
                key={id}
                onClick={() => onSelect?.(id)}
                disabled={!onSelect || isSolved || isCurrent}
                className={cn(
                  "w-full text-left p-2 rounded-lg border flex items-center gap-2 transition-colors",
                  isSolved
                    ? "bg-green-950/20 border-green-800/30 text-green-300"
                    : isCurrent
                    ? "bg-blue-950/30 border-blue-800/50 text-blue-300"
                    : "bg-zinc-900/40 border-zinc-800/50 text-zinc-300 enabled:hover:bg-zinc-900"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-medium">
                  Battle {index + 1}
                  <span className="block text-[10px] font-normal text-zinc-500">
                    {isSolved ? "Solved" : isCurrent ? "Current" : "Open"}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
