#!/usr/bin/env node
// Fetch 2026-27 UEFA Champions League standings & upcoming matches from football-data.org (free tier)
// and join every club with ClubElo ratings from data/clubelo-latest.csv.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const TOKEN = process.env.FOOTBALL_DATA_TOKEN?.trim();
const SEASON = Number(process.env.FIXTURES_SEASON ?? 2026);
const BASE = "https://api.football-data.org/v4";

if (!TOKEN) {
  console.log("ℹ FOOTBALL_DATA_TOKEN not set — skipping UCL fetch");
  process.exit(0);
}

const ALIASES = {
  "manchester city fc": "man city",
  "arsenal fc": "arsenal",
  "liverpool fc": "liverpool",
  "chelsea fc": "chelsea",
  "aston villa fc": "aston villa",
  "tottenham hotspur fc": "tottenham",
  "newcastle united fc": "newcastle",
  "real madrid cf": "real madrid",
  "fc barcelona": "barcelona",
  "club atletico de madrid": "atletico",
  "athletic club": "bilbao",
  "villarreal cf": "villarreal",
  "girona fc": "girona",
  "fc bayern munchen": "bayern",
  "borussia dortmund": "dortmund",
  "bayer 04 leverkusen": "leverkusen",
  "rb leipzig": "rb leipzig",
  "vfb stuttgart": "stuttgart",
  "eintracht frankfurt": "frankfurt",
  "fc internazionale milano": "inter",
  "ac milan": "milan",
  "juventus fc": "juventus",
  "atalanta bc": "atalanta",
  "ssc napoli": "napoli",
  "bologna fc 1909": "bologna",
  "as roma": "roma",
  "paris saint germain fc": "paris sg",
  "as monaco fc": "monaco",
  "lille osc": "lille",
  "olympique de marseille": "marseille",
  "stade brestois 29": "brest",
  "sporting clube de portugal": "sporting",
  "sl benfica": "benfica",
  "fc porto": "porto",
  "psv": "psv",
  "feyenoord rotterdam": "feyenoord",
  "afc ajax": "ajax",
  "celtic fc": "celtic",
  "club brugge kv": "brugge",
  "galatasaray sk": "galatasaray",
  "fk shakhtar donetsk": "shakhtar",
  "gnk dinamo zagreb": "dinamo zagreb",
  "sk sturm graz": "sturm graz",
  "ac sparta praha": "sparta praha",
  "sk slavia praha": "slavia praha",
  "fc red bull salzburg": "salzburg",
  "bsc young boys": "young boys",
  "fk crvena zvezda": "crvena zvezda",
  "olympiacos fc": "olympiakos",
};

function norm(s) {
  const n = String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ALIASES[n] || n;
}

const root = process.cwd();
const eloPath = join(root, "data", "clubelo-latest.csv");
const eloRows = existsSync(eloPath)
  ? readFileSync(eloPath, "utf8").trim().split("\n").slice(1).map((line) => {
      const c = line.split(",");
      return { club: c[1], country: c[2], elo: Math.round(Number(c[4])) };
    }).filter((r) => r.club && r.elo > 0)
  : [];

const STOP = new Set(["fc", "cf", "sc", "ac", "as", "sv", "rc", "sk", "fk", "kv", "afc", "ssc", "sl", "bsc", "gnk", "de", "la", "le", "club", "real", "sporting", "athletic", "atletico", "stade", "olympique", "borussia", "1909", "04", "29"]);

function lookupElo(name, shortName) {
  const queries = [norm(name), norm(shortName)].filter(Boolean);
  for (const q of queries) {
    const exact = eloRows.find((r) => norm(r.club) === q);
    if (exact) return exact.elo;
  }
  for (const q of queries) {
    const sub = eloRows.find((r) => {
      const rn = norm(r.club);
      return q.length >= 4 && (rn.includes(q) || q.includes(rn));
    });
    if (sub) return sub.elo;
  }
  for (const q of queries) {
    const toks = q.split(" ").filter((t) => t.length >= 4 && !STOP.has(t));
    if (!toks.length) continue;
    const tokHit = eloRows.find((r) => {
      const rToks = new Set(norm(r.club).split(" ").filter((t) => t.length >= 4 && !STOP.has(t)));
      return toks.some((t) => rToks.has(t));
    });
    if (tokHit) return tokHit.elo;
  }
  return 1680; // sensible European qualification fallback
}

async function fetchJson(path) {
  const res = await fetch(`${BASE}${path}`, { headers: { "X-Auth-Token": TOKEN } });
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`);
  return res.json();
}

const standingsRaw = await fetchJson(`/competitions/CL/standings?season=${SEASON}`);
await new Promise((r) => setTimeout(r, 700));
const matchesRaw = await fetchJson(`/competitions/CL/matches?season=${SEASON}`);

const totalTable = (standingsRaw.standings || []).find((s) => s.type === "TOTAL")?.table || [];
const standings = totalTable.map((row) => {
  const name = row.team?.shortName || row.team?.name || "";
  const fullName = row.team?.name || name;
  return {
    pos: row.position,
    id: row.team?.id,
    name,
    fullName,
    tla: row.team?.tla || "",
    crest: row.team?.crest || "",
    played: row.playedGames,
    won: row.won,
    draw: row.draw,
    lost: row.lost,
    gf: row.goalsFor,
    ga: row.goalsAgainst,
    gd: row.goalDifference,
    pts: row.points,
    form: row.form || "",
    elo: lookupElo(fullName, name),
  };
});

const matches = (matchesRaw.matches || [])
  .filter((m) => m.homeTeam?.name && m.awayTeam?.name && m.utcDate)
  .map((m) => {
    const hName = m.homeTeam.shortName || m.homeTeam.name;
    const aName = m.awayTeam.shortName || m.awayTeam.name;
    return {
      id: m.id,
      date: m.utcDate.replace(/Z$/, "+00:00"),
      stage: m.stage || "",
      matchday: m.matchday ?? null,
      status: m.status,
      home: {
        id: m.homeTeam.id,
        name: hName,
        fullName: m.homeTeam.name,
        crest: m.homeTeam.crest || "",
        elo: lookupElo(m.homeTeam.name, hName),
      },
      away: {
        id: m.awayTeam.id,
        name: aName,
        fullName: m.awayTeam.name,
        crest: m.awayTeam.crest || "",
        elo: lookupElo(m.awayTeam.name, aName),
      },
      score: m.status === "FINISHED" && m.score?.fullTime?.home != null
        ? { h: m.score.fullTime.home, a: m.score.fullTime.away }
        : null,
    };
  })
  .sort((a, b) => a.date.localeCompare(b.date));

const out = {
  updated: new Date().toISOString(),
  season: SEASON,
  standings,
  matches,
};

writeFileSync(join(root, "data", "ucl-2026.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`✓ data/ucl-2026.json written (${standings.length} standings rows, ${matches.length} matches)`);
