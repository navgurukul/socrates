"use client";

import { useState } from "react";
import { Check, Copy, Crown, LogOut, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  leaveRoom,
  startMatch,
  switchTeam,
  toggleReady,
  type VersusRoomState,
} from "@/lib/actions/versus";
import { usePrepareEditor } from "@/hooks/usePrepareEditor";
import { getCategory } from "@/lib/content/categories";
import {
  VERSUS_MODES,
  isTeamMode,
  startBlocker,
  teamName,
} from "@/lib/versus/modes";
import { PlayerAvatar } from "./PlayerAvatar";

interface VersusLobbyProps {
  state: VersusRoomState;
  notify: () => void;
  onLeave: () => void;
}

export function VersusLobby({ state, notify, onLeave }: VersusLobbyProps) {
  const [isBusy, setIsBusy] = useState(false);
  // Done here so nobody loses match time to installing packages
  const preparation = usePrepareEditor();
  const isPreparing = preparation === "preparing";
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { roomId, mode, players, me, hostUserId } = state;
  const isHost = hostUserId === me.userId;
  const myTeam = players.find((p) => p.userId === me.userId)?.team;
  const blocker = startBlocker(
    mode,
    players.map((p) => ({
      team: p.team,
      ready: p.status === "ready" || p.userId === hostUserId,
    }))
  );

  const run = async (
    action: () => Promise<{ success: true } | { error: string }>
  ) => {
    setIsBusy(true);
    setError(null);
    try {
      const result = await action();
      if ("error" in result) setError(result.error);
      notify();
      return !("error" in result);
    } catch {
      setError("Connection problem. Please try again.");
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(state.joinCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy. Select the code and copy it instead.");
    }
  };

  const handleLeave = async () => {
    if (await run(() => leaveRoom(roomId))) onLeave();
  };

  const settings = [
    VERSUS_MODES[mode].label,
    (state.category && getCategory(state.category)?.label) || "All topics",
    `${state.battleCount} ${state.battleCount === 1 ? "battle" : "battles"}`,
    `${state.timeLimit / 60} minutes`,
  ];

  return (
    <main className="min-h-screen bg-zinc-950">
      <div className="max-w-3xl mx-auto p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">Versus Lobby</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLeave}
            disabled={isBusy}
            className="text-zinc-400 hover:text-red-400"
          >
            <LogOut className="w-4 h-4" />
            Leave
          </Button>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
          <div>
            <p className="text-xs text-zinc-500 mb-1">Room code</p>
            <p className="text-3xl font-mono font-bold text-white tracking-widest">
              {state.joinCode}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {settings.map((setting) => (
            <Badge key={setting} variant="secondary" className="px-3 py-1.5">
              {setting}
            </Badge>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
          {VERSUS_MODES[mode].teams.map((size, team) => {
            const members = players.filter((p) => p.team === team);
            return (
              <section
                key={team}
                className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4"
              >
                <div className="flex items-center justify-between mb-3 h-8">
                  <h2 className="font-semibold text-white">
                    {isTeamMode(mode) ? teamName(team) : "Players"}
                    <span className="ml-2 text-sm font-normal text-zinc-500">
                      {members.length}/{size}
                    </span>
                  </h2>
                  {team !== myTeam && members.length < size && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => run(() => switchTeam(roomId, team))}
                    >
                      Switch here
                    </Button>
                  )}
                </div>

                <ul className="space-y-2">
                  {members.map((player) => {
                    const host = player.userId === hostUserId;
                    return (
                      <li key={player.userId} className="flex items-center gap-3">
                        <PlayerAvatar {...player} />
                        <span className="text-sm text-zinc-200 truncate">
                          {player.username}
                          {player.userId === me.userId && (
                            <span className="text-zinc-500"> (You)</span>
                          )}
                        </span>
                        {host ? (
                          <span className="ml-auto flex items-center gap-1 text-xs text-yellow-500">
                            <Crown className="w-4 h-4" /> Host
                          </span>
                        ) : (
                          <span
                            className={
                              player.status === "ready"
                                ? "ml-auto text-xs text-emerald-400"
                                : "ml-auto text-xs text-zinc-500"
                            }
                          >
                            {player.status === "ready" ? "Ready" : "Not ready"}
                          </span>
                        )}
                      </li>
                    );
                  })}
                  {members.length === 0 && (
                    <li className="text-sm text-zinc-500">
                      Waiting for players
                    </li>
                  )}
                </ul>
              </section>
            );
          })}
        </div>

        {preparation === "failed" && (
          <p role="alert" className="text-amber-400 text-sm text-center">
            Your editor couldn&apos;t be prepared. You can still play, but reload
            this page first to avoid a slow start.
          </p>
        )}
        {error && (
          <p role="alert" className="text-red-400 text-sm text-center">
            {error}
          </p>
        )}

        {isHost ? (
          <Button
            size="lg"
            onClick={() => run(() => startMatch(roomId))}
            disabled={isBusy || isPreparing || blocker !== null}
            className="w-full"
          >
            <Play className="w-5 h-5" />
            {isPreparing
              ? "Preparing your editor..."
              : blocker ?? "Start match"}
          </Button>
        ) : (
          <Button
            size="lg"
            onClick={() => run(() => toggleReady(roomId))}
            disabled={isBusy || (isPreparing && me.status !== "ready")}
            variant={me.status === "ready" ? "secondary" : "default"}
            className="w-full"
          >
            {me.status === "ready"
              ? "Ready (click to undo)"
              : isPreparing
              ? "Preparing your editor..."
              : "I'm ready"}
          </Button>
        )}
      </div>
    </main>
  );
}
