#!/usr/bin/env node
/**
 * Syncs comprehensive OTT releases in India (IN) across Malayalam, Tamil, Hindi,
 * Telugu, Kannada, Bengali, Marathi, and English from TMDB into
 * data/latestTmdbMovies.json (combining popular + latest + upcoming).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, '.env.local');
const OUT_PATH = path.join(ROOT, 'data', 'latestTmdbMovies.json');

function loadEnvKey() {
  if (process.env.NEXT_PUBLIC_TMDB_API_KEY) {
    return process.env.NEXT_PUBLIC_TMDB_API_KEY.trim();
  }
  if (fs.existsSync(ENV_PATH)) {
    const raw = fs.readFileSync(ENV_PATH, 'utf8');
    const match = raw.match(/^NEXT_PUBLIC_TMDB_API_KEY=(.+)$/m);
    if (match?.[1]) return match[1].trim();
  }
  return '';
}

const API_KEY = loadEnvKey();
if (!API_KEY) {
  console.error('Missing NEXT_PUBLIC_TMDB_API_KEY in environment or .env.local');
  process.exit(1);
}

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';

const LANGUAGES = [
  { code: 'ml', label: 'Malayalam', color: '#10b981' },
  { code: 'ta', label: 'Tamil', color: '#ef4444' },
  { code: 'hi', label: 'Hindi', color: '#e11d48' },
  { code: 'te', label: 'Telugu', color: '#d97706' },
  { code: 'kn', label: 'Kannada', color: '#0284c7' },
  { code: 'bn', label: 'Bengali', color: '#7c3aed' },
  { code: 'mr', label: 'Marathi', color: '#0ea5e9' },
  { code: 'en', label: 'English', color: '#f97316' },
];

const PROVIDER_MAP = {
  8: { key: 'netflix', name: 'Netflix', search: (t) => `https://www.netflix.com/search?q=${encodeURIComponent(t)}` },
  119: { key: 'prime', name: 'Amazon Prime Video', search: (t) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(t)}` },
  9: { key: 'prime', name: 'Amazon Prime Video', search: (t) => `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(t)}` },
  122: { key: 'hotstar', name: 'JioHotstar', search: (t) => `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(t)}` },
  2336: { key: 'hotstar', name: 'JioHotstar', search: (t) => `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(t)}` },
  237: { key: 'sonyliv', name: 'SonyLIV', search: (t) => `https://www.sonyliv.com/search/${encodeURIComponent(t)}` },
  232: { key: 'zee5', name: 'ZEE5', search: (t) => `https://www.zee5.com/search?q=${encodeURIComponent(t)}` },
  482: { key: 'manoramamax', name: 'manoramaMAX', search: (t) => `https://www.manoramamax.com/search?q=${encodeURIComponent(t)}` },
  484: { key: 'manoramamax', name: 'manoramaMAX', search: (t) => `https://www.manoramamax.com/search?q=${encodeURIComponent(t)}` },
  309: { key: 'sunnxt', name: 'Sun NXT', search: (t) => `https://www.sunnxt.com/search?q=${encodeURIComponent(t)}` },
  532: { key: 'aha', name: 'aha', search: (t) => `https://www.aha.video/search?q=${encodeURIComponent(t)}` },
  315: { key: 'hoichoi', name: 'hoichoi', search: (t) => `https://www.hoichoi.tv/search?q=${encodeURIComponent(t)}` },
  350: { key: 'appletv', name: 'Apple TV+', search: (t) => `https://tv.apple.com/in/search?term=${encodeURIComponent(t)}` },
};

async function fetchJson(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 350 * attempt));
    }
  }
}

async function discoverLanguage(lang, sortBy, page = 1) {
  const params = new URLSearchParams({
    api_key: API_KEY,
    watch_region: 'IN',
    with_watch_monetization_types: 'flatrate',
    with_original_language: lang.code,
    sort_by: sortBy,
    include_adult: 'false',
    page: String(page),
  });
  if (sortBy === 'primary_release_date.desc') {
    params.set('vote_count.gte', '3');
  }
  const data = await fetchJson(`${TMDB_BASE}/discover/movie?${params.toString()}`);
  return (data.results || []).slice(0, 15).map((item) => ({ ...item, _lang: lang }));
}

async function fetchTheatricalAndUpcoming(endpoint, page = 1) {
  const params = new URLSearchParams({
    api_key: API_KEY,
    region: 'IN',
    page: String(page),
  });
  const data = await fetchJson(`${TMDB_BASE}/movie/${endpoint}?${params.toString()}`);
  const langMap = new Map(LANGUAGES.map((l) => [l.code, l]));
  return (data.results || [])
    .filter((item) => langMap.has(item.original_language))
    .map((item) => ({
      ...item,
      _lang: langMap.get(item.original_language),
      _theatricalEndpoint: endpoint,
    }));
}

async function fetchDetails(id, lang, allowTheatricalUpcoming = false, theatricalEndpoint = null) {
  const params = new URLSearchParams({
    api_key: API_KEY,
    append_to_response: 'credits,videos,watch/providers',
  });
  const d = await fetchJson(`${TMDB_BASE}/movie/${id}?${params.toString()}`);
  const flatrate = d['watch/providers']?.results?.IN?.flatrate || [];

  const seen = new Set();
  const platforms = [];
  for (const p of flatrate) {
    const mapped = PROVIDER_MAP[p.provider_id];
    if (mapped && !seen.has(mapped.key)) {
      seen.add(mapped.key);
      platforms.push({
        key: mapped.key,
        name: mapped.name,
        deepLinkUrl: mapped.search(d.title),
      });
    }
  }

  const isNotOnOttYet = platforms.length === 0;
  if (isNotOnOttYet && !allowTheatricalUpcoming) return null;

  const cast = (d.credits?.cast || []).slice(0, 10).map((c) => ({
    id: c.id,
    name: c.name,
    character: c.character || 'Cast',
    profilePath: c.profile_path ? `${TMDB_IMG}/w185${c.profile_path}` : null,
  }));

  const trailer = d.videos?.results?.find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
  );

  const isUpcoming = isNotOnOttYet;
  const expectedOttDate = isUpcoming
    ? theatricalEndpoint === 'now_playing'
      ? 'In Theatres • OTT Soon'
      : 'Upcoming Theatrical'
    : undefined;

  return {
    id: d.id,
    title: d.title,
    originalTitle: d.original_title,
    releaseYear: d.release_date ? Number(d.release_date.slice(0, 4)) || 2026 : 2026,
    runtimeMinutes: d.runtime ?? null,
    genres: (d.genres || []).slice(0, 3).map((g) => g.name),
    language: lang.code,
    languageLabel: lang.label,
    rating: Number((d.vote_average || 0).toFixed(1)),
    voteCount: d.vote_count || 0,
    overview: d.overview || 'No synopsis available.',
    posterUrl: d.poster_path ? `${TMDB_IMG}/w500${d.poster_path}` : null,
    backdropUrl: d.backdrop_path ? `${TMDB_IMG}/w1280${d.backdrop_path}` : null,
    ambientColor: lang.color,
    isUpcoming,
    expectedOttDate,
    ottReleaseNote: isUpcoming
      ? expectedOttDate
      : `New on ${platforms[0].name}`,
    cast,
    platforms,
    trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null,
  };
}

async function main() {
  const discovered = [];
  for (const l of LANGUAGES) {
    const [pop, latest] = await Promise.all([
      discoverLanguage(l, 'popularity.desc', 1),
      discoverLanguage(l, 'primary_release_date.desc', 1),
    ]);
    discovered.push(...pop, ...latest);
  }

  const theatrical = [
    ...(await fetchTheatricalAndUpcoming('now_playing', 1)),
    ...(await fetchTheatricalAndUpcoming('now_playing', 2)),
    ...(await fetchTheatricalAndUpcoming('upcoming', 1)),
  ];

  const uniqueById = new Map();
  for (const item of discovered) {
    if (!uniqueById.has(item.id)) {
      uniqueById.set(item.id, { lang: item._lang, allowTheatrical: false, endpoint: null });
    }
  }
  for (const item of theatrical) {
    if (!uniqueById.has(item.id)) {
      uniqueById.set(item.id, {
        lang: item._lang,
        allowTheatrical: true,
        endpoint: item._theatricalEndpoint,
      });
    }
  }

  const entries = Array.from(uniqueById.entries());
  const movies = [];

  // Process in chunks of 12 to avoid ECONNRESET
  for (let i = 0; i < entries.length; i += 12) {
    const chunk = entries.slice(i, i + 12);
    const res = await Promise.all(
      chunk.map(([id, meta]) =>
        fetchDetails(id, meta.lang, meta.allowTheatrical, meta.endpoint).catch((err) => {
          console.warn(`Skipped movie ${id}: ${err.message}`);
          return null;
        })
      )
    );
    for (const m of res) {
      if (m) movies.push(m);
    }
  }

  if (movies.length > 0) {
    movies.slice(0, 10).forEach((m) => {
      m.isFeatured = true;
    });
  }

  const payload = {
    syncedAt: new Date().toISOString(),
    region: 'IN',
    count: movies.length,
    movies,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n');
  console.log(`Synced ${movies.length} India OTT movies to ${path.relative(ROOT, OUT_PATH)} at ${payload.syncedAt}`);
}

main().catch((err) => {
  console.error('OTT sync failed:', err);
  process.exit(1);
});
