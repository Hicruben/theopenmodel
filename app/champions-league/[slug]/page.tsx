import Link from "next/link";
import { notFound } from "next/navigation";
import { uclAllMatches, uclData, uclMatchBySlug, uclSlug } from "@/lib/ucl";
import { matchProb, marketProbs, scoreGrid } from "@/lib/model";
import { fairOdds } from "@/lib/editorial";
import { pct } from "@/lib/ui";
import { Kickoff } from "../../components/Kickoff";
import { MatchOddsChecker } from "../../components/MatchOddsChecker";

export function generateStaticParams() {
  return uclAllMatches().map((m) => ({ slug: m.slug }));
}

function formatStage(stage: string, matchday: number | null): string {
  if (stage === "LEAGUE_STAGE" && matchday) return `League Phase · Matchday ${matchday}`;
  return stage.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = uclMatchBySlug(slug);
  if (!m) return {};
  const p = matchProb(m.home.elo, m.away.elo);
  const mk = marketProbs(m.home.elo, m.away.elo);
  const { top: topScores } = scoreGrid(m.home.elo, m.away.elo);
  const topP = Math.max(p.home, p.draw, p.away);
  const lean = p.home >= p.away && p.home >= p.draw ? m.home.name : p.away >= p.home && p.away >= p.draw ? m.away.name : "Draw";
  const topScore = topScores[0] ? `${topScores[0].h}–${topScores[0].a}` : "1–1";
  const dStr = shortDate(m.date);
  return {
    title: `${m.home.name} vs ${m.away.name} (${dStr}): ${Math.round(topP * 100)}% ${lean}, ${topScore} & UCL Fair Odds`,
    description: `UEFA Champions League statistical prediction for ${m.home.name} vs ${m.away.name} (${dStr}): ${m.home.name} ${pct(p.home)}, Draw ${pct(p.draw)}, ${m.away.name} ${pct(p.away)}. Expected goals ${p.xgHome.toFixed(2)}–${p.xgAway.toFixed(2)}, Over 2.5 ${pct(mk.over25)}, BTTS ${pct(mk.btts)} & break-even fair odds.`,
    alternates: { canonical: `/champions-league/${m.slug}/` },
  };
}

export default async function UclMatchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = uclMatchBySlug(slug);
  if (!m) notFound();

  const data = uclData();
  const p = matchProb(m.home.elo, m.away.elo);
  const mk = marketProbs(m.home.elo, m.away.elo);
  const { top: topScores } = scoreGrid(m.home.elo, m.away.elo);
  const topP = Math.max(p.home, p.draw, p.away);
  const lean = p.home >= p.away && p.home >= p.draw ? m.home.name : p.away >= p.home && p.away >= p.draw ? m.away.name : "Draw";
  const isFinished = m.status === "FINISHED" && m.score !== null;
  const isUpcoming = !isFinished && m.date > new Date().toISOString();

  const homeRow = data?.standings.find((s) => s.id === m.home.id);
  const awayRow = data?.standings.find((s) => s.id === m.away.id);

  const sameMatchday = (data?.matches ?? [])
    .filter((other) => other.id !== m.id && other.stage === m.stage && other.matchday === m.matchday)
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${m.home.name} vs ${m.away.name} — UEFA Champions League`,
    startDate: m.date,
    sport: "Soccer",
    eventStatus: isFinished ? "https://schema.org/EventCompleted" : "https://schema.org/EventScheduled",
    homeTeam: { "@type": "SportsTeam", name: m.home.fullName || m.home.name },
    awayTeam: { "@type": "SportsTeam", name: m.away.fullName || m.away.name },
    competitor: [
      { "@type": "SportsTeam", name: m.home.fullName || m.home.name },
      { "@type": "SportsTeam", name: m.away.fullName || m.away.name },
    ],
  };

  return (
    <main className="wrap" style={{ maxWidth: 1040, paddingBottom: 64 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/">Home</Link> › <Link href="/champions-league/">Champions League</Link> › {m.home.name} vs {m.away.name}
      </p>

      <section className="panel" style={{ marginTop: 10, marginBottom: 24 }}>
        <div className="byline" style={{ justifyContent: "space-between", marginBottom: 14 }}>
          <span className="eyebrow">UEFA Champions League · {formatStage(m.stage, m.matchday)}</span>
          <span className="mono" style={{ fontSize: 11.5, color: "var(--muted)" }}>
            <Kickoff iso={m.date} locale="en-GB" />
          </span>
        </div>

        <h1 className="pagetitle" style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12, margin: "0 0 12px" }}>
          {m.home.crest && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={m.home.crest} width={34} height={34} alt="" style={{ objectFit: "contain" }} />
          )}
          <span>{m.home.name}</span>
          <span style={{ color: "var(--muted)", fontWeight: 400 }}>vs</span>
          <span>{m.away.name}</span>
          {m.away.crest && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={m.away.crest} width={34} height={34} alt="" style={{ objectFit: "contain" }} />
          )}
        </h1>

        {isFinished && m.score && (
          <div
            className="mono tnum"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 12px",
              marginBottom: 14,
              border: "1px solid var(--accent)",
              background: "rgba(255,180,58,.08)",
              fontSize: 12.5,
            }}
          >
            <span style={{ color: "var(--accent)", fontWeight: 600 }}>FULL TIME</span>
            <b>{m.home.name} {m.score.h} – {m.score.a} {m.away.name}</b>
          </div>
        )}

        <p className="pagedesc" style={{ margin: "0 0 18px" }}>
          ClubElo rates <b>{m.home.name}</b> at <b className="mono">{Math.round(m.home.elo)}</b> and{" "}
          <b>{m.away.name}</b> at <b className="mono">{Math.round(m.away.elo)}</b>. After home advantage, the
          Elo → Dixon-Coles model leans <b>{lean}</b> ({pct(topP)}, fair odds <span className="mono">{fairOdds(topP)}</span>)
          with <span className="mono">{(p.xgHome + p.xgAway).toFixed(2)}</span> total expected goals.
        </p>

        <div className="probbar" style={{ height: 11, marginBottom: 14 }} aria-hidden>
          <span className="h" style={{ width: `${(p.home * 100).toFixed(1)}%` }} />
          <span className="d" style={{ width: `${(p.draw * 100).toFixed(1)}%` }} />
          <span className="a" style={{ width: `${(p.away * 100).toFixed(1)}%` }} />
        </div>

        <div className="grid cols-3" style={{ gap: 12 }}>
          <div className="box" style={{ padding: "14px 16px" }}>
            <span className="eyebrow plain">{m.home.name} win</span>
            <strong className="tnum" style={{ display: "block", fontSize: 30, fontFamily: "var(--font-head)", color: "var(--accent)", marginTop: 4 }}>
              {pct(p.home)}
            </strong>
            <span className="mono tnum" style={{ fontSize: 11.5, color: "var(--muted)" }}>
              Fair odds {fairOdds(p.home)} · {p.xgHome.toFixed(2)} xG
            </span>
          </div>
          <div className="box" style={{ padding: "14px 16px" }}>
            <span className="eyebrow plain">Draw</span>
            <strong className="tnum" style={{ display: "block", fontSize: 30, fontFamily: "var(--font-head)", color: "var(--ink-soft)", marginTop: 4 }}>
              {pct(p.draw)}
            </strong>
            <span className="mono tnum" style={{ fontSize: 11.5, color: "var(--muted)" }}>
              Fair odds {fairOdds(p.draw)}
            </span>
          </div>
          <div className="box" style={{ padding: "14px 16px" }}>
            <span className="eyebrow plain">{m.away.name} win</span>
            <strong className="tnum" style={{ display: "block", fontSize: 30, fontFamily: "var(--font-head)", color: "var(--loss)", marginTop: 4 }}>
              {pct(p.away)}
            </strong>
            <span className="mono tnum" style={{ fontSize: 11.5, color: "var(--muted)" }}>
              Fair odds {fairOdds(p.away)} · {p.xgAway.toFixed(2)} xG
            </span>
          </div>
        </div>
      </section>

      <section className="grid cols-2" style={{ gap: 18, marginBottom: 24 }}>
        <div className="panel">
          <span className="eyebrow plain">Goal markets</span>
          <h2 style={{ fontSize: 22, margin: "6px 0 14px" }}>Totals &amp; Both Teams to Score</h2>
          <table className="data">
            <tbody>
              <tr>
                <td>Over 2.5 Goals</td>
                <td className="num r" style={{ color: "var(--accent)", fontWeight: 700 }}>{pct(mk.over25)}</td>
                <td className="num r mono" style={{ color: "var(--muted)" }}>Fair {fairOdds(mk.over25)}</td>
              </tr>
              <tr>
                <td>Under 2.5 Goals</td>
                <td className="num r">{pct(1 - mk.over25)}</td>
                <td className="num r mono" style={{ color: "var(--muted)" }}>Fair {fairOdds(1 - mk.over25)}</td>
              </tr>
              <tr>
                <td>Both Teams to Score (Yes)</td>
                <td className="num r" style={{ color: "var(--accent)", fontWeight: 700 }}>{pct(mk.btts)}</td>
                <td className="num r mono" style={{ color: "var(--muted)" }}>Fair {fairOdds(mk.btts)}</td>
              </tr>
              <tr>
                <td>Both Teams to Score (No)</td>
                <td className="num r">{pct(1 - mk.btts)}</td>
                <td className="num r mono" style={{ color: "var(--muted)" }}>Fair {fairOdds(1 - mk.btts)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="panel">
          <span className="eyebrow plain">Scoreline matrix</span>
          <h2 style={{ fontSize: 22, margin: "6px 0 14px" }}>Most likely exact scores</h2>
          <table className="data">
            <thead>
              <tr>
                <th>Score ({m.home.name}–{m.away.name})</th>
                <th className="r">Probability</th>
                <th className="r">Fair odds</th>
              </tr>
            </thead>
            <tbody>
              {topScores.slice(0, 5).map(({ h, a, p: prob }) => (
                <tr key={`${h}-${a}`}>
                  <td className="mono"><b>{h} – {a}</b></td>
                  <td className="num r" style={{ color: "var(--accent)", fontWeight: 600 }}>{pct(prob)}</td>
                  <td className="num r mono" style={{ color: "var(--muted)" }}>{fairOdds(prob)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {(homeRow || awayRow) && (
        <section style={{ marginBottom: 24 }}>
          <div className="lg-head">
            <h2>UCL league-phase standing &amp; recent form</h2>
            <Link href="/champions-league/">Full 36-club table →</Link>
          </div>
          <div className="form-compare">
            {[
              { label: "Home", row: homeRow, fallbackName: m.home.name },
              { label: "Away", row: awayRow, fallbackName: m.away.name },
            ].map(({ label, row, fallbackName }) => {
              const pips = row?.form ? row.form.split(",").slice(-5) : [];
              return (
                <div key={label} className="form-club-cell">
                  <div className="form-club-head">
                    <span className="form-club-name">{row?.name ?? fallbackName}</span>
                    {row && <span className="form-club-rank tnum">#{row.pos} · {row.pts} pts</span>}
                  </div>
                  {row ? (
                    <>
                      <div className="form-club-stats tnum">
                        <span>{label}</span>
                        <span>Played <b>{row.played}</b></span>
                        <span>W–D–L <b>{row.won}–{row.draw}–{row.lost}</b></span>
                        <span>GD <b>{row.gd >= 0 ? `+${row.gd}` : row.gd}</b></span>
                        <span>Elo <b>{Math.round(row.elo)}</b></span>
                      </div>
                      {pips.length > 0 && (
                        <div className="form-club-foot">
                          <span className="eyebrow plain">Last 5 UCL</span>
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
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="mono" style={{ fontSize: 11.5, color: "var(--muted)", margin: 0 }}>
                      Standings update after matchday completion.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section style={{ marginBottom: 32 }}>
        <MatchOddsChecker
          markets={[
            { id: "home", label: `${m.home.name} win`, prob: p.home },
            { id: "draw", label: "Draw", prob: p.draw },
            { id: "away", label: `${m.away.name} win`, prob: p.away },
            { id: "over25", label: "Over 2.5 goals", prob: mk.over25 },
            { id: "btts", label: "Both teams to score", prob: mk.btts },
          ]}
          defaultId={p.home >= p.away && p.home >= p.draw ? "home" : p.away >= p.home && p.away >= p.draw ? "away" : "draw"}
          isUpcoming={isUpcoming}
          homeClub={m.home.name}
          awayClub={m.away.name}
          homeElo={m.home.elo}
          awayElo={m.away.elo}
        />
      </section>

      {sameMatchday.length > 0 && (
        <section>
          <div className="lg-head">
            <h2>More {formatStage(m.stage, m.matchday)} predictions</h2>
            <Link href="/champions-league/">All UCL matches →</Link>
          </div>
          <div className="grid cols-3">
            {sameMatchday.map((other) => {
              const op = matchProb(other.home.elo, other.away.elo);
              const oTop = Math.max(op.home, op.draw, op.away);
              const oLean = op.home >= op.away && op.home >= op.draw ? other.home.name : op.away >= op.home && op.away >= op.draw ? other.away.name : "Draw";
              return (
                <Link key={other.id} href={`/champions-league/${uclSlug(other)}/`} className="panel panel-link">
                  <span className="eyebrow plain"><Kickoff iso={other.date} locale="en-GB" /></span>
                  <strong style={{ display: "block", fontSize: 17, marginTop: 6, fontFamily: "var(--font-head)" }}>
                    {other.home.name} vs {other.away.name}
                  </strong>
                  <div className="mono tnum" style={{ fontSize: 12, color: "var(--accent)", marginTop: 6 }}>
                    {oLean} {pct(oTop)} · Fair {fairOdds(oTop)}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
