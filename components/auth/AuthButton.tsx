"use client";

import Link from "next/link";
import { useAuthContext } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { LogOut, LogIn, User, Trophy, Swords } from "lucide-react";
import { Spinner } from "../ui/spinner";

export function AuthButton() {
  const { user, loading, signOut, signInWithGithub } = useAuthContext();

  if (loading) {
    return (
      <Button variant="link">
        <Spinner className="w-4 h-4 text-emerald-300" />
      </Button>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Button
          asChild
          variant="link"
          className="text-zinc-400 hover:text-zinc-50"
        >
          <Link href="/versus" aria-label="Versus" title="Versus">
            <Swords className="w-4 h-4" />
          </Link>
        </Button>
        <Button
          asChild
          variant="link"
          className="text-zinc-400 hover:text-zinc-50"
        >
          <Link href="/leaderboard" aria-label="Leaderboard" title="Leaderboard">
            <Trophy className="w-4 h-4" />
          </Link>
        </Button>
        <Button
          asChild
          variant="link"
          className="text-zinc-400 hover:text-zinc-50"
        >
          <Link href="/profile" aria-label="Profile" title="Profile">
            <User className="w-4 h-4" />
          </Link>
        </Button>
        <Button
          onClick={signOut}
          aria-label="Sign out"
          title="Sign out"
          variant="link"
          className="text-zinc-400 hover:text-red-400"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={signInWithGithub}
      variant="link"
      className="text-emerald-300"
    >
      <LogIn className="w-4 h-4" strokeWidth={2.5} />
      Sign in with GitHub
    </Button>
  );
}
