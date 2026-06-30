import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import type { SessionInfo } from "@/lib/types";

export const dynamic = "force-dynamic";

// Lightweight session-status probe for the client UI. Never returns tokens.
export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json<SessionInfo>({ connected: false });
    }
    return NextResponse.json<SessionInfo>({
      connected: true,
      displayName: session.profile.display_name,
      email: session.profile.email,
      expiresAt: session.expiresAt.toISOString(),
    });
  } catch (e) {
    console.error("/api/spotify/me failed:", e);
    return NextResponse.json<SessionInfo>({ connected: false });
  }
}
