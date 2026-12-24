"use client";

import { useCallback } from "react";
import { signIn, signOut as baSignOut, useSession } from "@/lib/auth-client";

export interface AuthUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

interface UseAuthReturn {
  user: AuthUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  signInWithGithub: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const { data: session, isPending } = useSession();
  // The server only accepts verified emails, so don't show others as signed in
  const user: AuthUser | null = session?.user.emailVerified
    ? { ...session.user, image: session.user.image ?? null }
    : null;

  const signOut = useCallback(async () => {
    await baSignOut();
    // Pages rendered on the server still show the old account
    window.location.href = "/";
  }, []);

  const signInWithGithub = useCallback(async () => {
    // Better Auth redirects the browser to GitHub, then back here.
    await signIn.social({
      provider: "github",
      // Come back to the battle or room they were on
      callbackURL: window.location.pathname + window.location.search,
      errorCallbackURL: "/",
    });
  }, []);

  return { user, loading: isPending, signOut, signInWithGithub };
}
