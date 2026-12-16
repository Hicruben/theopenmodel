import Link from "next/link";

export const metadata = {
  title: "Football predictions explained — win %, fair odds, Over 2.5 & parlays",
  description: "A plain-English guide to football win probabilities, fair odds, expected value (EV), Over 2.5 / BTTS, fixture difficulty and why parlays shrink faster than expected.",
  alternates: { canonical: "/guide/" },
};

export default function Guide() {
  return (
    <main className="wrap prose beginner-guide">
      <p className="crumbs"><Link href="/">Home</Link> › How predictions work</p>
      <h1 className="pagetitle">Football predictions, explained from the beginning</h1>
      <p className="pagedesc">
        You do not need to know football or statistics to use this site. Start with the three
        possible match results, then read each percentage as an estimate rather than a promise.
      </p>

      <h2>1. What can happen in a football match?</h2>
      <p>
        One team plays at its own stadium: the <b>home team</b>. The visiting team is the
        <b> away team</b>. At the end of a normal league match, there are three possible results:
        the home team wins, neither team wins so the match is a <b>draw</b>, or the away team wins.
      </p>

      <div className="beginner-example" aria-label="Example football match probabilities">
        <span><small>Arsenal wins</small><strong>58%</strong></span>
        <span><small>Draw</small><strong>24%</strong></span>
        <span><small>Chelsea wins</small><strong>18%</strong></span>
      </div>

      <h2>2. What do the percentages mean?</h2>
      <p>
        The three numbers always add to 100%. In the example above, 58% means Arsenal would be
        expected to win about 58 times if 100 very similar matches could be played. It does not mean
        Arsenal will definitely win this match. The other 42% covers a draw or a Chelsea win.
      </p>

      <h2>3. How do we compare the teams?</h2>
      <p>
        We keep a running team-strength score based on results. Beating a strong team helps more than
        beating a weak one, and recent results keep the score current. This type of score is called an
        <b> Elo rating</b>. We also allow for the small advantage teams usually get from playing at home.
      </p>

      <h2>4. What does “average simulated goals” mean?</h2>
      <p>
        The model turns the difference in team strength into an average number of goals for each side.
        It then tests many possible scorelines, such as 0–0, 1–0 or 2–1. “1.7 average simulated goals”
        is an average across those imagined replays, not an exact score prediction. It is also different
        from the shot-by-shot expected-goals statistic shown during a live match.
      </p>

      <h2>5. How do season chances work?</h2>
      <p>
        To estimate a club&apos;s chance of winning its league, we replay the remaining season thousands
        of times. If a club finishes first in about 320 of 1,000 simulated seasons, its title chance is
        about 32%. Transfers, injuries and unexpected changes can still move the real season in a
        direction the current numbers do not expect.
      </p>

      <h2>6. What are “fair odds” and expected value (EV)?</h2>
      <p>
        Every probability has a break-even decimal price: <b>Fair Odds = 1 / probability</b>. For
        example, a 50% win chance equals fair odds of <b>2.00</b> with zero bookmaker margin. On every
        match page, you can enter a market price to compare the implied probability against our model
        and check whether the mathematical expected value (EV) is positive or negative.{" "}
        <Link href="/predictions/today/">Try it on today&apos;s matches →</Link>
      </p>

      <h2>7. How do Over 2.5 goals and BTTS probabilities work?</h2>
      <p>
        Because the model calculates a full scoreline probability grid (0–0, 1–0, 2–1, 3–1, etc.),
        adding up all scorelines with 3 or more total goals gives the <b>Over 2.5 goals</b> probability,
        and adding up all scorelines where both teams score at least once gives <b>BTTS</b>.{" "}
        <Link href="/predictions/over-2-5-goals/">See Over 2.5 goals</Link> ·{" "}
        <Link href="/predictions/btts/">See BTTS predictions</Link>.
      </p>

      <h2>8. Why do parlays (accumulators) hit less often than expected?</h2>
      <p>
        When you combine independent matches, probabilities multiply rather than average. Three
        70% favourites feel “safe,” yet <code>0.70 × 0.70 × 0.70 = 34.3%</code> — roughly a 1-in-3
        chance. Our <Link href="/tools/parlay/">Parlay reality check</Link> lets you test any multi-leg
        combination before you assume it is likely.
      </p>

      <h2>9. How are past predictions checked — and what can the model miss?</h2>
      <p>
        We lock predictions in a public Git snapshot before kickoff, compare our top pick against the
        final score (and closing market odds), and keep both hits and misses visible on{" "}
        <Link href="/record/">the public track record</Link>. Football still contains injuries, red
        cards, tactical shifts and luck — use the <b>±100 Elo injury slider</b> on any match page to
        test how team news shifts the numbers, and check upcoming{" "}
        <Link href="/tools/schedule/">fixture difficulty</Link> before judging recent form.
      </p>

      <div className="beginner-guide-actions">
        <Link href="/predictions/today/" className="signal-button">Today&apos;s predictions <span aria-hidden>→</span></Link>
        <Link href="/tools/parlay/" className="text-action">Parlay reality check <span aria-hidden>→</span></Link>
        <Link href="/tools/schedule/" className="text-action">Fixture difficulty <span aria-hidden>→</span></Link>
        <Link href="/methodology/" className="text-action">Technical methodology <span aria-hidden>↗</span></Link>
      </div>
    </main>
  );
}
