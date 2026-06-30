import { NextResponse, type NextRequest } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { MODES } from "@/lib/modes";
import type { ModeId } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_MODES = new Set<string>(MODES.map((m) => m.id));

// GET /api/leaderboard?mode=time-60  -> top scores, optionally filtered by mode.
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("mode");
  try {
    let query = getServiceClient()
      .from("leaderboard")
      .select("id, display_name, wpm, accuracy, mode, created_at")
      .order("wpm", { ascending: false })
      .limit(100);

    if (mode && VALID_MODES.has(mode)) query = query.eq("mode", mode);

    const { data, error } = await query;
    if (error) throw error;
    return NextResponse.json({ entries: data ?? [] });
  } catch (e) {
    console.error("GET /api/leaderboard failed:", e);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
}

// POST /api/leaderboard  -> submit a completed score. No auth required (decoupled
// from the Spotify session): anyone can type and submit with a display name.
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  const { display_name, wpm, accuracy, mode } = (body ?? {}) as Record<
    string,
    unknown
  >;

  const name = typeof display_name === "string" ? display_name.trim().slice(0, 24) : "";
  const wpmNum = Number(wpm);
  const accNum = Number(accuracy);

  if (
    !name ||
    !Number.isFinite(wpmNum) ||
    wpmNum < 0 ||
    wpmNum > 400 ||
    !Number.isFinite(accNum) ||
    accNum < 0 ||
    accNum > 100 ||
    typeof mode !== "string" ||
    !VALID_MODES.has(mode)
  ) {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }

  try {
    const { data, error } = await getServiceClient()
      .from("leaderboard")
      .insert({
        display_name: name,
        wpm: Math.round(wpmNum),
        accuracy: Math.round(accNum * 10) / 10,
        mode: mode as ModeId,
      })
      .select("id, display_name, wpm, accuracy, mode, created_at")
      .single();

    if (error) throw error;
    return NextResponse.json({ entry: data }, { status: 201 });
  } catch (e) {
    console.error("POST /api/leaderboard failed:", e);
    return NextResponse.json({ error: "db_error" }, { status: 500 });
  }
}
