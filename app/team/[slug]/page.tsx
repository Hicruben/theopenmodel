import Link from "next/link";
import { notFound } from "next/navigation";
import { LEAGUES, clubBySlug, leagueClubs, topTeams, flagUrl } from "@/lib/data";
import { matchProb } from "@/lib/model";
import { seasonOdds } from "@/lib/season";
import { seasonMovement } from "@/lib/movement";
import { SeasonOutlook } from "../../components/SeasonOutlook";
import { eloHistory, sparkPath } from "@/lib/history";
import { pct, shade } from "@/lib/ui";
import { keyPlayers } from "@/lib/players";
import { clubFixtures } from "@/lib/fixtures";
import { clubScheduleDifficulty } from "@/lib/schedule";
import { clubLiveStanding } from "@/lib/form";
import { latestNews, timeAgo } from "@/lib/news";
import { Crest } from "../../components/Crest";
import { MatchCard } from "../../components/MatchCard";
import { FollowClubButton } from "../../components/FollowClubButton";

export function generateStaticParams() {
  // Every club that appears in a league table gets a page.
  return LEAGUES.flatMap((l) => leagueClubs(l)).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const club = clubBySlug(slug);
  if (!club) return {};
  const league = LEAGUES.find((l) => l.country === club.country);
  const leagueOdds = league ? seasonOdds(league.slug, leagueClubs(league)) : [];
  const odds = leagueOdds.find((o) => o.slug === club.slug);
  const rank = leagueOdds.findIndex((o) => o.slug === club.slug) + 1;
  const nowIso = new Date().toISOString();
  const nextFx = clubFixtures(club.slug).find((f) => f.date > nowIso);
  let nextSnippet = "";
  if (nextFx) {
    const p = matchProb(nextFx.home.elo, nextFx.away.elo);
    const isHome = nextFx.home.slug === club.slug;
    const opp = isHome ? nextFx.away.club : nextFx.home.club;
    const winPct = Math.round((isHome ? p.home : p.away) * 100);
    nextSnippet = ` Next match ${isHome ? "vs" : "at"} ${opp} (${winPct}% win chance).`;
  }
  const outlookSnippet = odds && rank > 0
    ? ` Projected finish #${rank} (${odds.avgPts.toFixed(0)} pts), title ${pct(odds.title)}, top-4 ${pct(odds.top4)}.`
    : "";
  return {
    title: `${club.club} Predictions, Next Match & 2026–27 Title Odds`,
    description: `${club.club} 2026–27 supercomputer forecast (Elo ${club.elo}).${nextSnippet}${outlookSnippet} Fair odds & win probabilities updated daily.`,
    alternates: { canonical: `/team/${club.slug}/` },
  };
}

const BUILT = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const club = clubBySlug(slug);
  if (!club) notFound();
  const league = LEAGUES.find((l) => l.country === club.country);
  const clubs = league ? leagueClubs(league) : [];
  const leagueOdds = league ? seasonOdds(league.slug, clubs) : [];
  const odds = leagueOdds.find((o) => o.slug === club.slug);
  const rank = leagueOdds.findIndex((o) => o.slug === club.slug) + 1;
  const rivals = (clubs.length ? clubs : topTeams(10)).filter((c) => c.slug !== club.slug);
  const hist = eloHistory(club.slug);
  const spark = sparkPath(hist);
  const schedDiff = clubScheduleDifficulty(club.slug, 5);
  const liveRow = league ? clubLiveStanding(league.slug, club.club) : null;
  const ticks: { x: number; label: string }[] = [];
  if (hist.length > 1) {
    const step = (640 - 12) / (hist.length - 1);
    let prev = "";
    hist.forEach((pt, i) => {
      const y = pt.date.slice(0, 4);
      if (y !== prev) { if (prev) ticks.push({ x: 6 + i * step, label: y }); prev = y; }
    });
  }

  return (
    <main className="wrap">
      <section>
        <p className="crumbs">
          <Link href="/">Home</Link> › {league ? <Link href={`/league/${league.slug}/`}>{league.name}</Link> : club.country} › {club.club}
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "10px 0 4px", flexWrap: "wrap" }}>
          <Crest club={club.club} slug={club.slug} size="xl" />
          <div>
            <h1 className="pagetitle" style={{ margin: 0 }}>{club.club}</h1>
            <p className="updated" style={{ margin: "3px 0 0", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {league && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img className="flag" src={flagUrl(league.flagCode, 20)} width={15} height={11} alt="" />
              )}
              {league?.name ?? club.country}
              {rank > 0 && <> · forecast {rank}{rank === 1 ? "st" : rank === 2 ? "nd" : rank === 3 ? "rd" : "th"} of {leagueOdds.length}</>}
              {" "}· updated {BUILT}
            </p>
          </div>
          <FollowClubButton slug={club.slug} clubName={club.club} />
        </div>
        <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: "10px 0 0" }} className="tnum">
          <b>Elo {club.elo}</b>
          <span style={{ color: "var(--muted)" }}> — team strength from ClubElo, the input the season simulation runs on</span>
        </p>
        {liveRow && (
          <div className="team-ledger-bar tnum" aria-label="Current season table standing and recent form">
            <div className="team-ledger-cell">
              <small>Live table</small>
              <strong className="is-accent">#{liveRow.pos}</strong>
            </div>
            <div className="team-ledger-cell">
              <small>Points ({liveRow.played} played)</small>
              <strong>{liveRow.pts}</strong>
            </div>
            <div className="team-ledger-cell">
              <small>W–D–L · GD</small>
              <strong>
                {liveRow.won}–{liveRow.draw}–{liveRow.lost}{" "}
                <span style={{ fontSize: 16, color: "var(--muted)", fontWeight: 500 }}>
                  ({liveRow.gd >= 0 ? `+${liveRow.gd}` : liveRow.gd})
                </span>
              </strong>
            </div>
            <div className="team-ledger-cell">
              <small>Last {liveRow.form.length} matches</small>
              <span className="form-pips" style={{ marginTop: 4 }}>
                {liveRow.form.map((fm, idx) => (
                  <span
                    key={`${fm.date}-${idx}`}
                    className={`form-pip ${fm.outcome === "W" ? "is-w" : fm.outcome === "L" ? "is-l" : "is-d"}`}
                    title={`${fm.date}: ${fm.isHome ? "vs" : "@"} ${fm.opponent} (${fm.gf}–${fm.ga})`}
                  >
                    {fm.outcome}
                  </span>
                ))}
              </span>
            </div>
          </div>
        )}
        {schedDiff && schedDiff.fixtures.length > 0 && (
          <div className="panel" style={{ marginTop: 18 }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
              <span className="eyebrow plain">Next {schedDiff.fixtures.length} fixtures difficulty · Avg opp Elo {schedDiff.avgOppElo}</span>
              <Link href="/tools/schedule/" className="mono" style={{ fontSize: 11, color: "var(--accent)", textDecoration: "none" }}>
                Compare all 96 clubs →
              </Link>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {schedDiff.fixtures.map((fx) => (
                <Link
                  key={fx.matchSlug}
                  href={`/match/${fx.matchSlug}/`}
                  className="mono tnum"
                  style={{
                    fontSize: 11.5,
                    padding: "6px 10px",
                    borderRadius: 2,
                    border: `1px solid ${fx.tier >= 5 ? "var(--loss)" : fx.tier === 4 ? "var(--accent)" : fx.tier <= 1 ? "var(--win)" : "var(--rule-strong)"}`,
                    background: "var(--paper)",
                    color: fx.tier >= 5 ? "var(--loss)" : fx.tier === 4 ? "var(--accent)" : fx.tier <= 1 ? "var(--win)" : "var(--ink)",
                    textDecoration: "none",
                  }}
                >
                  {fx.isHome ? "H" : "A"} · {fx.opponent} <span style={{ color: "var(--muted)" }}>({fx.date})</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {odds && league && (
        <SeasonOutlook
          club={club.club}
          odds={odds}
          movement={seasonMovement(league.slug, club.slug, { title: odds.title, top4: odds.top4, releg: odds.releg, xPts: odds.avgPts, elo: club.elo })}
          leagueSlug={league.slug}
          leagueName={league.name}
        />
      )}

      {spark.d && (
        <div className="panel" style={{ marginTop: 20 }}>
          <div className="chart-meta">
            <span className="eyebrow plain">Elo rating since 2020</span>
            <span className="mono tnum" style={{ fontSize: 11, color: "var(--muted)" }}>
              range {spark.min}–{spark.max} · {hist.length} rating periods · source: ClubElo
            </span>
          </div>
          <svg viewBox="0 0 640 178" style={{ width: "100%", height: "auto", marginTop: 14, display: "block" }} role="img"
            aria-label={`${club.club} Elo trend since 2020`}>
            {[0, 0.33, 0.66, 1].map((f) => (
              <line key={f} x1="6" x2="634" y1={6 + f * 148} y2={6 + f * 148} stroke="var(--rule)" strokeWidth="1" />
            ))}
            <text className="axis-label" x="6" y={12}>{spark.max}</text>
            <text className="axis-label" x="6" y={158}>{spark.min}</text>
            {ticks.map((t) => (
              <g key={t.label}>
                <line x1={t.x} x2={t.x} y1="6" y2="154" stroke="var(--rule)" strokeWidth="1" strokeDasharray="2 4" />
                <text className="axis-label" x={t.x + 4} y="172">{t.label}</text>
              </g>
            ))}
            <path d={spark.d} fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
            <circle cx={spark.last.x} cy={spark.last.y} r="3.5" fill="var(--accent)" />
            <text className="axis-label" x={Math.min(spark.last.x + 8, 596)} y={Math.max(spark.last.y + 3, 12)} style={{ fontWeight: 600, fill: "var(--accent-ink)" }}>
              {club.elo}
            </text>
          </svg>
        </div>
      )}

      {latestNews(4, [club.club]).length > 0 && (
        <section data-reveal>
          <div className="lg-head" style={{ marginTop: 34 }}>
            <h2>In the news</h2>
            <span className="updated">headlines link out · sources credited</span>
          </div>
          <div className="grid cols-2" style={{ marginTop: 14 }}>
            {latestNews(4, [club.club]).map((i) => (
              <a key={i.link} href={i.link} target="_blank" rel="noopener nofollow" className="panel panel-link"
                style={{ padding: "14px 16px", display: "grid", gridTemplateColumns: i.img ? "92px 1fr" : "1fr", gap: 14, alignItems: "center" }}>
                {i.img && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={i.img} alt="" width={92} height={64} loading="lazy"
                    style={{ width: 92, height: 64, objectFit: "cover", borderRadius: 9, border: "1px solid var(--rule)", background: "var(--panel-2)" }} />
                )}
                <span>
                  <span style={{ fontSize: 14, fontWeight: 600, display: "block", lineHeight: 1.4 }}>{i.title}</span>
                  <span className="mono" style={{ fontSize: 10.5, color: "var(--muted)" }}>{i.src} · {timeAgo(i.date)} ↗</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {clubFixtures(club.slug, 3).length > 0 && (
        <section data-reveal>
          <div className="lg-head" style={{ marginTop: 34 }}>
            <h2>Next up</h2>
            <span className="updated">2026-27 fixtures · model odds</span>
          </div>
          <div className="grid cols-3" style={{ marginTop: 14 }}>
            {clubFixtures(club.slug, 3).map((f) => <MatchCard key={f.id} f={f} />)}
          </div>
        </section>
      )}

      {keyPlayers(club.apiId).length > 0 && (
        <section data-reveal>
          <div className="lg-head" style={{ marginTop: 34 }}>
            <h2>The squad&apos;s spine</h2>
            <span className="updated">2026-27 squad · API-Football</span>
          </div>
          <div className="players" style={{ marginTop: 14 }}>
            {keyPlayers(club.apiId).map((p) => (
              <div key={p.name} className="playercard">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="face" src={p.photo} alt={p.name} loading="lazy" />
                <div className="nm">{p.name}</div>
                <div className="meta">{p.position}{p.number ? ` · #${p.number}` : ""}{p.age ? ` · ${p.age}y` : ""}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {rivals.length > 0 && (
        <>
          <div className="lg-head" style={{ marginTop: 34 }}>
            <h2>2026-27, opponent by opponent</h2>
            {league && <Link href={`/league/${league.slug}/table/`} style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--accent)" }}>Full {league.name} table →</Link>}
          </div>
          <div style={{ marginTop: 12, overflowX: "auto" }}>
            <table className="data forecast">
              <thead>
                <tr>
                  <th>Opponent</th>
                  <th className="r">Elo</th>
                  <th className="c" style={{ width: 90 }} title={`${club.club} win probability at home`}>Win at home</th>
                  <th className="c" style={{ width: 76 }} title="Draw probability at home">Draw</th>
                  <th className="c" style={{ width: 90 }} title={`${club.club} win probability away`}>Win away</th>
                  <th className="r" title="Expected goals for the home fixture">xG (home)</th>
                </tr>
              </thead>
              <tbody>
                {rivals.map((r) => {
                  const home = matchProb(club.elo, r.elo);
                  const away = matchProb(r.elo, club.elo);
                  return (
                    <tr key={r.slug}>
                      <td>
                        <Link href={`/team/${r.slug}/`} style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
                          <Crest club={r.club} slug={r.slug} size="sm" />{r.club}
                        </Link>
                      </td>
                      <td className="num r" style={{ color: "var(--muted)" }}>{r.elo}</td>
                      <td className="num" style={shade(home.home, "green")}>{pct(home.home)}</td>
                      <td className="num" style={shade(home.draw, "gold")}>{pct(home.draw)}</td>
                      <td className="num" style={shade(away.away, "green")}>{pct(away.away)}</td>
                      <td className="num r" style={{ color: "var(--ink-soft)" }}>{home.xgHome.toFixed(2)}–{home.xgAway.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="foot-src">
              Elo difference → expected goals → Dixon-Coles scoreline grid. Home advantage +65 Elo.{" "}
              <Link href="/methodology/">Method →</Link>
            </p>
          </div>
        </>
      )}
    </main>
  );
}
