"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, X } from "lucide-react";
import { AuthButton } from "@/components/auth/AuthButton";
import { DailyBattleCarousel } from "@/components/daily/DailyBattleCarousel";
import { PageContainer } from "@/components/common";

// Links can put anything in the URL, so only show messages from this list
const AUTH_ERRORS: Record<string, string> = {
  sign_in_required: "Please sign in to see your profile.",
  unable_to_create_user:
    "Verify your email address on GitHub, then sign in again.",
  access_denied: "Sign-in was cancelled.",
};

// Separate component for auth error handling that uses useSearchParams
function AuthErrorBanner() {
  const [authError, setAuthError] = useState<string | null>(null);
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("auth_error") ?? searchParams.get("error");
    if (code) {
      setAuthError(AUTH_ERRORS[code] ?? "Sign-in failed. Please try again.");
      // Clean up URL by removing the error params
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [searchParams]);

  if (!authError) return null;

  return (
    <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg flex items-center justify-between">
      <div className="flex items-center gap-3 text-red-200">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <span>{authError}</span>
      </div>
      <button
        onClick={() => setAuthError(null)}
        className="text-red-300 hover:text-red-100 transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

export default function Dashboard() {
  return (
    <PageContainer withScrollArea>
      {/* Auth Error Banner - wrapped in Suspense for useSearchParams */}
      <Suspense fallback={null}>
        <AuthErrorBanner />
      </Suspense>
      <div className="w-full flex justify-end">
        <AuthButton />
      </div>

      {/* Header */}
      <div className="mb-16 text-center space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tight text-white">
          Bug Battle <span className="text-emerald-400">Arena</span>
        </h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
          Learn React, HTML, CSS, JavaScript, machine learning and security
          <br />
          by fixing broken code. Alone, or against others.
        </p>
        {/* Link to Tracks Page */}
        <div className="flex justify-center gap-4 pt-4">
          <Link href="/tracks">
            <Button>Browse Learning Tracks</Button>
          </Link>
          <Link href="/versus">
            <Button variant="secondary">Play Versus</Button>
          </Link>
        </div>
      </div>

      {/* Daily Challenge Carousel */}
      <DailyBattleCarousel />
    </PageContainer>
  );
}
