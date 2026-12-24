"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";

/** Shows hints one at a time, from vague to specific. */
export function BattleHints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0);

  return (
    <section className="mt-8 border-t border-zinc-800 pt-4" aria-live="polite">
      <ol className="space-y-2">
        {hints.slice(0, shown).map((hint, i) => (
          <li
            key={i}
            className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-zinc-300 [&_code]:text-amber-300"
          >
            <span className="font-medium text-amber-400">Hint {i + 1}</span>
            <ReactMarkdown>{hint}</ReactMarkdown>
          </li>
        ))}
      </ol>

      {shown < hints.length && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setShown(shown + 1)}
          className="mt-2 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
        >
          <Lightbulb className="h-4 w-4" />
          {shown === 0 ? "Show a hint" : "Show the next hint"}
        </Button>
      )}
    </section>
  );
}
