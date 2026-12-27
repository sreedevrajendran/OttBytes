import { MOCK_MOVIES } from '@/data/mockMovies';
import latestTmdbSnapshot from '@/data/latestTmdbMovies.json';
import {
  OTT_PLATFORMS,
  TMDB_PROVIDER_TO_PLATFORM,
} from '@/lib/ottRedirect';
import {
  LANGUAGE_LABELS,
  type CastMember,
  type LanguageCode,
  type Movie,
  type OTTProvider,
  type PlatformKey,
} from '@/types/movie';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const SUPPORTED_LANGUAGES: LanguageCode[] = [
  'ml',
  'ta',
  'hi',
  'te',
  'kn',
  'bn',
  'mr',
  'en',
];

const LANGUAGE_AMBIENT_COLORS: Record<LanguageCode, string> = {
  ml: '#10b981',
  ta: '#ef4444',
  hi: '#e11d48',
  te: '#d97706',
  kn: '#0284c7',
  bn: '#7c3aed',
  mr: '#0ea5e9',
  en: '#f97316',
};

interface TMDBDiscoverItem {
  id: number;
  title: string;
  original_title?: string;
  original_language: string;
  release_date?: string;
  vote_average: number;
  vote_count?: number;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  genre_ids?: number[];
}

interface TMDBProviderEntry {
  provider_id: number;
  provider_name: string;
}

interface TMDBMovieDetails extends TMDBDiscoverItem {
  runtime: number | null;
  genres?: { id: number; name: string }[];
  credits?: {
    cast?: {
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }[];
  };
  videos?: {
    results?: {
      key: string;
      site: string;
      type: string;
    }[];
  };
  'watch/providers'?: {
    results?: {
      IN?: {
        link?: string;
        flatrate?: TMDBProviderEntry[];
      };
    };
  };
}

export function getInitialCatalog(): Movie[] {
  const synced = (latestTmdbSnapshot as { movies?: Movie[] }).movies || [];
  const seen = new Set<number>();
  const combined: Movie[] = [];

  for (const movie of [...synced, ...MOCK_MOVIES]) {
    if (!seen.has(movie.id)) {
      seen.add(movie.id);
      combined.push(movie);
    }
  }
  return combined;
}

export function isTmdbConfigured(): boolean {
  const key = process.env.NEXT_PUBLIC_TMDB_API_KEY;
  return Boolean(key && key.trim().length > 0 && key !== 'your_tmdb_api_key_here');
}

function getApiKey(): string {
  return (process.env.NEXT_PUBLIC_TMDB_API_KEY || '').trim();
}

function mapProviders(
  title: string,
  flatrate?: TMDBProviderEntry[]
): OTTProvider[] {
  if (!flatrate || flatrate.length === 0) return [];

  const seen = new Set<PlatformKey>();
  const mapped: OTTProvider[] = [];

  for (const entry of flatrate) {
    const key = TMDB_PROVIDER_TO_PLATFORM[entry.provider_id];
    if (key && !seen.has(key)) {
      seen.add(key);
      const config = OTT_PLATFORMS[key];
      mapped.push({
        key,
        name: config.name,
        deepLinkUrl: config.buildSearchUrl(title),
      });
    }
  }

  return mapped;
}

function mapTmdbDetailsToMovie(
  details: TMDBMovieDetails,
  allowWithoutOtt = false
): Movie | null {
  const rawLang = details.original_language as LanguageCode;
  const lang: LanguageCode = SUPPORTED_LANGUAGES.includes(rawLang)
    ? rawLang
    : 'en';

  const platforms = mapProviders(
    details.title,
    details['watch/providers']?.results?.IN?.flatrate
  );

  // Skip titles that have no flatrate OTT presence in India when discovering
  if (platforms.length === 0 && !allowWithoutOtt) return null;

  const cast: CastMember[] = (details.credits?.cast || [])
    .slice(0, 10)
    .map((member) => ({
      id: member.id,
      name: member.name,
      character: member.character || 'Cast',
      profilePath: member.profile_path
        ? `${TMDB_IMAGE_BASE}/w185${member.profile_path}`
        : null,
    }));

  const trailer = details.videos?.results?.find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
  );

  const releaseYear = details.release_date
    ? Number(details.release_date.slice(0, 4)) || 2024
    : 2024;

  return {
    id: details.id,
    title: details.title,
    originalTitle: details.original_title,
    releaseYear,
    runtimeMinutes: details.runtime ?? null,
    genres: (details.genres || []).slice(0, 3).map((g) => g.name),
    language: lang,
    languageLabel: LANGUAGE_LABELS[lang],
    rating: Number((details.vote_average || 0).toFixed(1)),
    voteCount: details.vote_count,
    overview:
      details.overview ||
      'No synopsis available for this title yet.',
    posterUrl: details.poster_path
      ? `${TMDB_IMAGE_BASE}/w500${details.poster_path}`
      : null,
    backdropUrl: details.backdrop_path
      ? `${TMDB_IMAGE_BASE}/w1280${details.backdrop_path}`
      : null,
    ambientColor: LANGUAGE_AMBIENT_COLORS[lang],
    isUpcoming: platforms.length === 0,
    expectedOttDate:
      platforms.length === 0 ? 'Not on India OTT yet' : undefined,
    cast,
    platforms,
    trailerUrl: trailer
      ? `https://www.youtube.com/watch?v=${trailer.key}`
      : null,
  };
}

async function fetchDiscoverForLanguage(
  lang: LanguageCode,
  apiKey: string
): Promise<TMDBDiscoverItem[]> {
  const params = new URLSearchParams({
    api_key: apiKey,
    watch_region: 'IN',
    with_watch_monetization_types: 'flatrate',
    with_original_language: lang,
    sort_by: 'popularity.desc',
    include_adult: 'false',
    page: '1',
  });

  const res = await fetch(`${TMDB_BASE_URL}/discover/movie?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`TMDB discover failed (${res.status}) for ${lang}`);
  }
  const data = (await res.json()) as { results?: TMDBDiscoverItem[] };
  return (data.results || []).slice(0, 12);
}

export async function fetchMovieDetails(
  movieId: number,
  allowWithoutOtt = false
): Promise<Movie | null> {
  if (!isTmdbConfigured()) {
    return MOCK_MOVIES.find((m) => m.id === movieId) ?? null;
  }

  const apiKey = getApiKey();
  const params = new URLSearchParams({
    api_key: apiKey,
    append_to_response: 'credits,videos,watch/providers',
  });

  const res = await fetch(
    `${TMDB_BASE_URL}/movie/${movieId}?${params.toString()}`
  );
  if (!res.ok) return null;
  const details = (await res.json()) as TMDBMovieDetails;
  return mapTmdbDetailsToMovie(details, allowWithoutOtt);
}

export async function searchTmdbMovies(query: string): Promise<Movie[]> {
  const trimmed = query.trim();
  if (!trimmed || !isTmdbConfigured()) return [];

  try {
    const apiKey = getApiKey();
    const params = new URLSearchParams({
      api_key: apiKey,
      query: trimmed,
      include_adult: 'false',
      page: '1',
    });

    const res = await fetch(`${TMDB_BASE_URL}/search/movie?${params.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: TMDBDiscoverItem[] };
    const topIds = (data.results || []).slice(0, 10).map((item) => item.id);

    const details = await Promise.all(
      topIds.map((id) => fetchMovieDetails(id, true))
    );
    return details.filter((m): m is Movie => m !== null);
  } catch {
    return [];
  }
}

export async function fetchIndianOttMovies(): Promise<{
  movies: Movie[];
  source: 'tmdb' | 'mock';
}> {
  const baseCatalog = getInitialCatalog();
  if (!isTmdbConfigured()) {
    return { movies: baseCatalog, source: 'mock' };
  }

  try {
    const apiKey = getApiKey();
    const discoverBatches = await Promise.all(
      SUPPORTED_LANGUAGES.map((lang) => fetchDiscoverForLanguage(lang, apiKey))
    );

    const existingIds = new Set(baseCatalog.map((m) => m.id));
    const newIds = Array.from(
      new Set(discoverBatches.flat().map((item) => item.id))
    )
      .filter((id) => !existingIds.has(id))
      .slice(0, 40);

    const detailResults = await Promise.all(
      newIds.map((id) => fetchMovieDetails(id))
    );

    const freshMovies = detailResults.filter(
      (movie): movie is Movie => movie !== null
    );

    const merged = [...freshMovies, ...baseCatalog];
    return { movies: merged, source: 'tmdb' };
  } catch (error) {
    console.warn('TMDB fetch failed, falling back to local catalog:', error);
    return { movies: baseCatalog, source: 'mock' };
  }
}
