import Link from "next/link";
import Leaderboard from "@/components/Leaderboard";

export default function LeaderboardPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight">
            Leader<span className="text-electric">board</span>
          </h1>
          <p className="text-sm text-ink-faint">
            permanent scores · no account needed
          </p>
        </div>
        <Link
          href="/"
          className="rounded-md border border-ink px-3 py-1.5 text-sm font-bold hover:bg-ink hover:text-cream"
        >
          ← back to typing
        </Link>
      </div>
      <Leaderboard />
    </main>
  );
}
