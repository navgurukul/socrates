"use client";

import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getBattleNotes } from "@/lib/content/notes";
import { getNextChallengeId } from "@/lib/content/registry";
import { useAuthContext } from "@/providers/AuthProvider";

interface SuccessDialogProps {
  challengeId: string;
  isDaily: boolean;
  isOpen: boolean;
  onClose: () => void;
}

export function SuccessDialog({
  challengeId,
  isDaily,
  isOpen,
  onClose,
}: SuccessDialogProps) {
  const { user, loading, signInWithGithub } = useAuthContext();
  const lesson = getBattleNotes(challengeId)?.lesson;
  const nextId = isDaily ? null : getNextChallengeId(challengeId);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-zinc-900 border-zinc-800 text-white sm:max-w-md">
        <DialogHeader className="items-center text-center sm:text-center">
          <Trophy className="w-10 h-10 text-emerald-400" />
          <DialogTitle className="text-2xl">Bug fixed!</DialogTitle>
          <DialogDescription className="text-zinc-400">
            {isDaily
              ? "Come back tomorrow for the next daily battle."
              : "All tests pass."}
          </DialogDescription>
        </DialogHeader>

        {lesson && (
          <div className="rounded-lg bg-zinc-800/60 p-4 text-sm leading-relaxed text-zinc-300 [&_code]:text-emerald-300">
            <p className="mb-1 font-medium text-white">What to remember</p>
            <ReactMarkdown>{lesson}</ReactMarkdown>
          </div>
        )}

        {!user && !loading && (
          <div className="text-center text-sm text-zinc-400">
            <Button
              variant="link"
              onClick={signInWithGithub}
              className="text-amber-400"
            >
              Sign in with GitHub
            </Button>
            <p>Then press Run once more to save this win.</p>
          </div>
        )}

        <DialogFooter className="sm:justify-center">
          <Button
            variant="ghost"
            onClick={onClose}
            className="text-zinc-300 hover:bg-zinc-800 hover:text-white"
          >
            Stay here
          </Button>
          <Button
            asChild
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            <Link href={nextId ? `/battle/${nextId}` : isDaily ? "/" : "/tracks"}>
              {nextId ? "Next battle" : isDaily ? "Back to home" : "Browse tracks"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
