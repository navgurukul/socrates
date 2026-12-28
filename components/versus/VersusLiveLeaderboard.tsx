import { ScrollArea } from "@/components/ui/scroll-area";
import type { VersusRoomState } from "@/lib/actions/versus";
import { Standings } from "./Standings";

export function VersusLiveLeaderboard({ state }: { state: VersusRoomState }) {
  return (
    <div className="h-full flex flex-col bg-zinc-950 border-l border-zinc-800">
      <div className="p-3 border-b border-zinc-800">
        <h2 className="text-sm font-semibold text-white">Live Rankings</h2>
        <p className="text-xs text-zinc-500 mt-1">Most solved, then fastest</p>
      </div>
      <ScrollArea className="flex-1 min-h-0">
        <div className="p-2">
          <Standings state={state} />
        </div>
      </ScrollArea>
    </div>
  );
}
