import Link from "next/link";
import { allScheduleDifficulty } from "@/lib/schedule";
import { ScheduleDifficultyTable } from "../../components/ScheduleDifficultyTable";

export const metadata = {
  title: "Premier League & Europe Fixture Difficulty (Next 5 Games) — Easiest Runs",
  description:
    "Who has the easiest and hardest next 5 matches? Live strength-of-schedule tracker for all 96 clubs in the Premier League, La Liga, Serie A, Bundesliga and Ligue 1 — built for FPL and form checks.",
  alternates: { canonical: "/tools/schedule/" },
};

export default function ScheduleDifficultyPage() {
  const rows = allScheduleDifficulty(5);

  return (
    <main className="scenario-page">
      <div className="wrap">
        <p className="crumbs"><Link href="/tools/">Tools</Link> › Fixture difficulty</p>
        <div className="scenario-page-intro">
          <p className="tool-kicker">Strength of schedule · Next 5 matches</p>
          <h1>Who has the easiest run.<br />Who faces a gauntlet.</h1>
          <p>
            Every club&apos;s next five league matches scored by opponent ClubElo strength and adjusted
            for home advantage. Ideal for spotting favourable runs, FPL planning, and contextualising recent form.
          </p>
        </div>
      </div>

      <section className="scenario-stage">
        <div className="wrap">
          <ScheduleDifficultyTable rows={rows} />
        </div>
      </section>

      <div className="scenario-foot wrap mono">
        <span>Updated every morning from ClubElo</span>
        <span>Adjusted for home &amp; away advantage (±32.5 Elo)</span>
        <Link href="/predictions/today/">See today&apos;s match probabilities ↗</Link>
      </div>
    </main>
  );
}
