#!/usr/bin/env node
// Free official schedule & kickoff-time sync from football-data.org (v4 API, Free Forever tier).
// Covers all 5 European leagues (PL, PD, SA, BL1, FL1) using FOOTBALL_DATA_TOKEN.
// Updates kickoff dates/times in data/fixtures-2026.json IN PLACE while preserving our
// existing fixture IDs, team IDs, and historical snapshots.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const TOKEN = process.env.FOOTBALL_DATA_TOKEN?.trim();
const SEASON = Number(process.env.FIXTURES_SEASON ?? 2026);
const BASE = "https://api.football-data.org/v4";

const LEAGUES = [
  { slug: "premier-league", code: "PL" },
  { slug: "la-liga", code: "PD" },
  { slug: "serie-a", code: "SA" },
  { slug: "bundesliga", code: "BL1" },
  { slug: "ligue-1", code: "FL1" },
];

if (!TOKEN) {
  console.log("ℹ FOOTBALL_DATA_TOKEN not set — skipping football-data.org fixture sync");
  process.exit(0);
}

const ALIASES = {
  "manchester united fc": "manchester united",
  "man united": "manchester united",
  "manchester city fc": "manchester city",
  "man city": "manchester city",
  "nottingham forest fc": "nottingham forest",
  "wolverhampton wanderers fc": "wolverhampton",
  "wolves": "wolverhampton",
  "tottenham hotspur fc": "tottenham",
  "brighton hove albion fc": "brighton",
  "west ham united fc": "west ham",
  "newcastle united fc": "newcastle",
  "afc bournemouth": "bournemouth",
  "ipswich town fc": "ipswich",
  "leeds united fc": "leeds",
  "coventry city fc": "coventry",
  "hull city afc": "hull city",
  "sunderland afc": "sunderland",
  "club atletico de madrid": "atletico madrid",
  "athletic club": "athletic club",
  "real sociedad de futbol": "real sociedad",
  "real betis balompie": "real betis",
  "rcd espanyol de barcelona": "espanyol",
  "rayo vallecano de madrid": "rayo vallecano",
  "rc celta de vigo": "celta vigo",
  "deportivo alaves": "alaves",
  "fc internazionale milano": "inter milan",
  "inter": "inter milan",
  "ac milan": "ac milan",
  "hellas verona fc": "verona",
  "fc bayern munchen": "bayern munich",
  "bayer 04 leverkusen": "bayer leverkusen",
  "borussia dortmund": "borussia dortmund",
  "borussia monchengladbach": "borussia monchengladbach",
  "eintracht frankfurt": "eintracht frankfurt",
  "1 fsv mainz 05": "mainz",
  "1 fc union berlin": "union berlin",
  "1 fc koln": "koln",
  "fc st pauli 1910": "st pauli",
  "sv werder bremen": "werder bremen",
  "sc freiburg": "freiburg",
  "vfb stuttgart": "stuttgart",
  "vfl wolfsburg": "wolfsburg",
  "fc augsburg": "augsburg",
  "1 fc heidenheim 1846": "heidenheim",
  "tsg 1899 hoffenheim": "hoffenheim",
  "paris saint germain fc": "paris saint germain",
  "olympique de marseille": "marseille",
  "olympique lyonnais": "lyon",
  "as monaco fc": "monaco",
  "lille osc": "lille",
  "ogc nice": "nice",
  "racing club de lens": "lens",
  "stade rennais fc 1901": "rennes",
  "stade brestois 29": "brest",
  "rc strasbourg alsace": "strasbourg",
  "toulouse fc": "toulouse",
  "fc nantes": "nantes",
  "aj auxerre": "auxerre",
  "angers sco": "angers",
  "le havre ac": "le havre",
};

function norm(name) {
  const s = String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return ALIASES[s] || s;
}

const STOP = new Set([
  "fc", "cf", "sc", "ac", "as", "sv", "rc", "ogc", "aj", "us", "ss", "ud", "cd", "sd",
  "rcd", "ca", "de", "la", "le", "el", "real", "club", "sporting", "athletic", "atletico",
  "stade", "olympique", "borussia", "eintracht", "vfl", "vfb", "tsg", "fsv", "afc", "ssc",
  "acf", "calcio", "1", "04", "05", "98", "1846", "1899", "1901", "1910", "2000", "29",
  "united", "city", "town", "albion", "rovers", "wanderers", "hotspur", "paris", "saint",
]);

function teamMatches(apiName, apiShort, fxName, clubName) {
  const sources = [norm(apiName), norm(apiShort)].filter(Boolean);
  const targets = [norm(fxName), norm(clubName)].filter(Boolean);
  for (const a of sources) {
    for (const b of targets) {
      if (a === b) return true;
      if (a.length >= 4 && (b.includes(a) || a.includes(b))) return true;
    }
  }
  for (const a of sources) {
    const tokA = a.split(" ").filter((t) => t.length >= 3 && !STOP.has(t));
    if (!tokA.length) continue;
    for (const b of targets) {
      const tokB = new Set(b.split(" ").filter((t) => t.length >= 3 && !STOP.has(t)));
      if (tokA.some((t) => tokB.has(t))) return true;
    }
  }
  return false;
}

const root = process.cwd();
const fixturesPath = join(root, "data", "fixtures-2026.json");
const leaguesPath = join(root, "data", "leagues-2026.json");

if (!existsSync(fixturesPath) || !existsSync(leaguesPath)) {
  console.log("ℹ fixtures-2026.json or leagues-2026.json missing — skipping");
  process.exit(0);
}

const fixturesByLeague = JSON.parse(readFileSync(fixturesPath, "utf8"));
const rostersByLeague = JSON.parse(readFileSync(leaguesPath, "utf8"));

let totalUpdated = 0;
let totalMatched = 0;
let totalUnmatched = 0;

for (let li = 0; li < LEAGUES.length; li++) {
  const league = LEAGUES[li];
  if (li > 0) await new Promise((r) => setTimeout(r, 700)); // stay comfortably under 10 req/min

  const url = `${BASE}/competitions/${league.code}/matches?season=${SEASON}`;
  let data;
  try {
    const res = await fetch(url, { headers: { "X-Auth-Token": TOKEN } });
    if (!res.ok) {
      console.warn(`⚠ ${league.slug}: HTTP ${res.status} from football-data.org`);
      continue;
    }
    data = await res.json();
  } catch (err) {
    console.warn(`⚠ ${league.slug}: fetch failed (${err.message})`);
    continue;
  }

  const matches = Array.isArray(data?.matches) ? data.matches : [];
  const fxList = fixturesByLeague[league.slug] || [];
  const clubByApi = new Map((rostersByLeague[league.slug] || []).map((c) => [c.apiId, c.club]));

  let lMatched = 0, lUpdated = 0, lUnmatched = 0;
  for (const m of matches) {
    const utcDate = m.utcDate; // e.g. "2026-12-26T12:30:00Z"
    if (!utcDate || !m.homeTeam?.name || !m.awayTeam?.name) continue;
    // Skip unconfirmed placeholder midnight times (T00:00:00Z) so we don't clobber real slots
    if (utcDate.endsWith("T00:00:00Z")) continue;

    const candidates = fxList.filter((f) =>
      teamMatches(m.homeTeam.name, m.homeTeam.shortName, f.home, clubByApi.get(f.homeId)) &&
      teamMatches(m.awayTeam.name, m.awayTeam.shortName, f.away, clubByApi.get(f.awayId))
    );
    if (!candidates.length) {
      lUnmatched++;
      continue;
    }

    const apiTs = new Date(utcDate).getTime();
    candidates.sort((a, b) =>
      Math.abs(new Date(a.date).getTime() - apiTs) - Math.abs(new Date(b.date).getTime() - apiTs)
    );
    const fx = candidates[0];
    lMatched++;

    // Only update upcoming/recent matches so historical completed match URLs stay immutable.
    const cutoffTs = Date.now() - 24 * 3600_000;
    if (new Date(fx.date).getTime() < cutoffTs && apiTs < cutoffTs) continue;

    // Normalize Z -> +00:00 to match existing fixtures-2026.json convention
    const normalizedIso = utcDate.replace(/Z$/, "+00:00");
    if (fx.date !== normalizedIso) {
      fx.date = normalizedIso;
      lUpdated++;
      totalUpdated++;
    }
  }

  fxList.sort((a, b) => a.date.localeCompare(b.date));
  totalMatched += lMatched;
  totalUnmatched += lUnmatched;
  console.log(`  ${league.slug.padEnd(16)} matched=${lMatched} updated=${lUpdated} unmatched=${lUnmatched}`);
}

if (totalUpdated > 0) {
  writeFileSync(fixturesPath, JSON.stringify(fixturesByLeague, null, 1) + "\n");
  console.log(`✓ fixtures-2026.json updated (${totalUpdated} kickoff times refreshed, matched=${totalMatched}, unmatched=${totalUnmatched})`);
} else {
  console.log(`✓ fixtures-2026.json already up to date (matched=${totalMatched}, unmatched=${totalUnmatched})`);
}
