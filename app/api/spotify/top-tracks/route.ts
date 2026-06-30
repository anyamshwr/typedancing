import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/session";
import { getTopTracks } from "@/lib/spotify";

export const dynamic = "force-dynamic";

// Returns the connected user's short_term top tracks ("what you've been looping").
export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "not_connected" }, { status: 401 });
    }
    const tracks = await getTopTracks(session.tokens.accessToken, 5);
    return NextResponse.json({ tracks });
  } catch (e) {
    console.error("/api/spotify/top-tracks failed:", e);
    return NextResponse.json({ error: "spotify_error" }, { status: 502 });
  }
}
