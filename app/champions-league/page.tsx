import Link from "next/link";
import { uclData, uclSlug, uclTitleShares } from "@/lib/ucl";
import { matchProb, marketProbs } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct, shade } from "@/lib/ui";
import { Kickoff } from "../components/Kickoff";

export const metadata = {
  title: "Champions League Supercomputer 2026–27 — Predictions, Standings & Title Odds",
  description:
    "Daily updated UEFA Champions League 2026–27 supercomputer predictions: Elo → Dixon-Coles match win probabilities, Over 2.5 goals, fair odds, and 36-club league-phase standings.",
  alternates: { canonical: "/champions-league/" },
};

function formatStage(stage: string, matchday: number | null): string {
  if (stage === "LEAGUE_STAGE" && matchday) return `League Phase · MD ${matchday}`;
  return stage.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function ChampionsLeaguePage() {
  const data = uclData();
  if (!data) {
    return (
      <main className="wrap" style={{ paddingBlock: 60 }}>
        <h1>UEFA Champions League 2026–27</h1>
        <p className="pagedesc">Champions League data refreshes on the next daily build.</p>
      </main>
    );
  }

  const shares = uclTitleShares(data.standings);
  const nowIso = new Date().toISOString();
  const upcoming = data.matches.filter((m) => m.status !== "FINISHED" && m.date > nowIso).slice(0, 18);
  const recent = data.matches.filter((m) => m.status === "FINISHED" && m.score).slice(-10).reverse();

  const sortedByTitle = [...data.standings].sort((a, b) => (shares.get(b.id) ?? 0) - (shares.get(a.id) ?? 0));
  const favourite = sortedByTitle[0];
  const eighth = data.standings[7];
  const nextDate = upcoming[0]?.date.slice(0, 10) ?? "TBA";

  return (
    <main className="scenario-page">
      <div className="wrap">
        <p className="crumbs"><Link href="/">Home</Link> › <Link href="/leagues/">Leagues</Link> › Champions League</p>
        <div className="scenario-page-intro">
          <p className="tool-kicker">UEFA Champions League · 2026–27 Supercomputer</p>
          <h1>Europe&apos;s biggest nights.<br />Scored by pure math.</h1>
          <p>
            Every 2026–27 UEFA Champions League club rated by live ClubElo and projected with our
            Elo → Dixon-Coles match engine. Updated daily with official fixtures, win probabilities,
            fair odds, and the 36-club league-phase table.
          </p>
        </div>
      </div>

      <section className="scenario-stage" style={{ paddingTop: 36 }}>
        <div className="wrap">
          <div className="ucl-kpi-strip">
            {favourite && (
              <div className="ucl-kpi">
                <span className="ucl-kpi-kicker">Model title favourite</span>
                <strong className="ucl-kpi-main tnum">
                  {favourite.name} <em>{pct(shares.get(favourite.id) ?? 0)}</em>
                </strong>
                <span className="ucl-kpi-sub tnum">
                  ClubElo {favourite.elo} · Table #{favourite.pos} ({favourite.pts} pts)
                </span>
              </div>
            )}
            <div className="ucl-kpi">
              <span className="ucl-kpi-kicker">Next matchday slate</span>
              <strong className="ucl-kpi-main tnum">
                {upcoming.length} <em>matches</em>
              </strong>
              <span className="ucl-kpi-sub tnum">
                Next kickoff {nextDate} · 36 clubs tracked
              </span>
            </div>
            {eighth && (
              <div className="ucl-kpi">
                <span className="ucl-kpi-kicker">Top-8 automatic R16 line</span>
                <strong className="ucl-kpi-main tnum">
                  {eighth.pts} <em>pts</em>
                </strong>
                <span className="ucl-kpi-sub tnum">
                  8th: {eighth.name} ({eighth.played} played · GD {eighth.gd >= 0 ? `+${eighth.gd}` : eighth.gd})
                </span>
              </div>
            )}
          </div>

          {upcoming.length > 0 && (
            <>
              <div className="ucl-section-head">
                <h2>Upcoming Champions League forecasts</h2>
                <span>Elo → Dixon-Coles probabilities &amp; break-even fair odds</span>
              </div>
              <div className="ucl-match-grid">
                {upcoming.map((m) => {
                  const p = matchProb(m.home.elo, m.away.elo);
                  const mk = marketProbs(m.home.elo, m.away.elo);
                  const topP = Math.max(p.home, p.draw, p.away);
                  const lean = p.home >= p.away && p.home >= p.draw ? m.home.name : p.away >= p.home && p.away >= p.draw ? m.away.name : "Draw";
                  return (
                    <Link
                      key={m.id}
                      href={`/champions-league/${uclSlug(m)}/`}
                      className="ucl-matchcard"
                      style={{ textDecoration: "none", color: "inherit", display: "block" }}
                    >
                      <div className="mc-top mono">
                        <span>{formatStage(m.stage, m.matchday)}</span>
                        <Kickoff iso={m.date} locale="en-GB" />
                      </div>
                      <div className="mc-teams">
                        <span className="mc-team">
                          {m.home.crest && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={m.home.crest} width={24} height={24} alt="" style={{ objectFit: "contain" }} />
                          )}
                          {m.home.name}
                        </span>
                        <span className="mc-vs mono">vs</span>
                        <span className="mc-team away">
                          {m.away.name}
                          {m.away.crest && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={m.away.crest} width={24} height={24} alt="" style={{ objectFit: "contain" }} />
                          )}
                        </span>
                      </div>
                      <div className="probbar" style={{ height: 8 }} aria-hidden>
                        <span className="h" style={{ width: `${(p.home * 100).toFixed(1)}%` }} />
                        <span className="d" style={{ width: `${(p.draw * 100).toFixed(1)}%` }} />
                        <span className="a" style={{ width: `${(p.away * 100).toFixed(1)}%` }} />
                      </div>
                      <div className="mc-odds mono tnum">
                        <span><small>Home</small><b style={{ color: "var(--accent)" }}>{(p.home * 100).toFixed(0)}%</b></span>
                        <span><small>Draw</small><b style={{ color: "var(--ink-soft)" }}>{(p.draw * 100).toFixed(0)}%</b></span>
                        <span><small>Away</small><b style={{ color: "var(--loss)" }}>{(p.away * 100).toFixed(0)}%</b></span>
                      </div>
                      <div className="ucl-matchcard-foot tnum">
                        <span>Lean: <b>{lean}</b> (Fair {fairOdds(topP)})</span>
                        <span>O2.5 {pct(mk.over25)} · BTTS {pct(mk.btts)}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </>
          )}

          <div className="ucl-section-head">
            <h2>League-phase table &amp; title share</h2>
            <span>36 clubs · Elo-weighted knockout projection</span>
          </div>
          <div className="panel tight" style={{ overflowX: "auto" }}>
            <table className="data">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Club</th>
                  <th className="r">P</th>
                  <th className="r">W–D–L</th>
                  <th className="r">GD</th>
                  <th className="r">Pts</th>
                  <th className="r">Elo</th>
                  <th className="c">Title share</th>
                  <th>Form</th>
                </tr>
              </thead>
              <tbody>
                {data.standings.map((row) => {
                  const zoneClass = row.pos <= 8 ? "ucl-zone-r16" : row.pos <= 24 ? "ucl-zone-po" : "ucl-zone-out";
                  const share = shares.get(row.id) ?? 0;
                  const pips = row.form ? row.form.split(",").slice(-5) : [];
                  return (
                    <tr key={row.id} className={zoneClass}>
                      <td className="num" style={{ color: "var(--muted)" }}>{row.pos}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 9, fontWeight: 600 }}>
                          {row.crest && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={row.crest} width={18} height={18} alt="" style={{ objectFit: "contain" }} />
                          )}
                          {row.name}
                        </span>
                      </td>
                      <td className="num r" style={{ color: "var(--muted)" }}>{row.played}</td>
                      <td className="num r mono" style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>{row.won}–{row.draw}–{row.lost}</td>
                      <td className="num r">{row.gd >= 0 ? `+${row.gd}` : row.gd}</td>
                      <td className="num r"><b>{row.pts}</b></td>
                      <td className="num r" style={{ color: "var(--muted)" }}>{Math.round(row.elo)}</td>
                      <td className="num c" style={share > 0 ? shade(share * 3.2, "gold") : undefined}>
                        {share > 0.004 ? pct(share) : "—"}
                      </td>
                      <td>
                        <span className="form-pips">
                          {pips.map((ch, idx) => (
                            <span
                              key={idx}
                              className={`form-pip ${ch === "W" ? "is-w" : ch === "L" ? "is-l" : "is-d"}`}
                            >
                              {ch}
                            </span>
                          ))}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="ucl-zone-legend">
            <span><i style={{ background: "var(--win)" }} /> Top 8 — Round of 16</span>
            <span><i style={{ background: "var(--accent)" }} /> 9th–24th — Knockout Play-offs</span>
            <span><i style={{ background: "var(--loss)" }} /> 25th–36th — Eliminated</span>
          </div>

          {recent.length > 0 && (
            <div style={{ marginTop: 44 }}>
              <div className="ucl-section-head">
                <h2>Latest Champions League results</h2>
                <span>last 10 completed matches</span>
              </div>
              <div className="panel tight" style={{ overflowX: "auto" }}>
                <table className="data">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Match</th>
                      <th className="c">Score</th>
                      <th className="r">Pre-match model lean</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((m) => {
                      const p = matchProb(m.home.elo, m.away.elo);
                      const lean = p.home >= p.away && p.home >= p.draw ? `${m.home.name} ${pct(p.home)}` : p.away >= p.home && p.away >= p.draw ? `${m.away.name} ${pct(p.away)}` : `Draw ${pct(p.draw)}`;
                      return (
                        <tr key={m.id}>
                          <td className="num" style={{ color: "var(--muted)", fontSize: 11.5 }}>{m.date.slice(0, 10)}</td>
                          <td>
                            <Link href={`/champions-league/${uclSlug(m)}/`}>
                              <b>{m.home.name}</b> <span style={{ color: "var(--muted)" }}>vs</span> <b>{m.away.name}</b>
                            </Link>
                          </td>
                          <td className="num c mono"><b>{m.score?.h}–{m.score?.a}</b></td>
                          <td className="num r mono" style={{ fontSize: 11.5, color: "var(--ink-soft)" }}>{lean}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="scenario-foot wrap mono">
        <span>Data: football-data.org + ClubElo</span>
        <span>Updated daily · {data.updated.slice(0, 10)}</span>
        <Link href="/predictions/today/">See domestic predictions ↗</Link>
      </div>
    </main>
  );
}
