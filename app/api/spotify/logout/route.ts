import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, destroySession, clearSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

// Disconnect Spotify: delete the server-side token row and clear the cookie.
export async function POST(req: NextRequest) {
  const id = req.cookies.get(SESSION_COOKIE)?.value;
  if (id) {
    try {
      await destroySession(id);
    } catch (e) {
      console.error("Failed to destroy session:", e);
    }
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
