import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Lightweight optimistic auth gate. Better Auth manages session lifecycle and
// refresh on its own (via /api/auth/*), so middleware only does a fast cookie
// presence check to keep unauthenticated users out of protected sections.
// /versus is open: it explains the modes and asks to sign in, and each room
// checks its own players.
// Authoritative checks still happen server-side via getCurrentUser().
const PROTECTED_PREFIXES = ["/profile", "/leaderboard"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (!isProtected) return NextResponse.next();

  const sessionCookie = getSessionCookie(request);
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/?auth_error=sign_in_required", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api/auth (Better Auth endpoints)
     * - _next/static, _next/image (build assets)
     * - favicon.ico and image files
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
