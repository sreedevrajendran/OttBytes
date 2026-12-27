import type { LanguageCode, Movie, PlatformKey } from '@/types/movie';

export interface TasteProfile {
  genreWeights: Record<string, number>;
  languageWeights: Partial<Record<LanguageCode, number>>;
  platformWeights: Partial<Record<PlatformKey, number>>;
  interactedIds: number[];
  recentSearches: string[];
}

export const TASTE_STORAGE_KEY = 'cinestream_taste_profile';

export function createEmptyTasteProfile(): TasteProfile {
  return {
    genreWeights: {},
    languageWeights: {},
    platformWeights: {},
    interactedIds: [],
    recentSearches: [],
  };
}

export function loadTasteProfile(): TasteProfile {
  if (typeof window === 'undefined') return createEmptyTasteProfile();
  try {
    const raw = window.localStorage.getItem(TASTE_STORAGE_KEY);
    if (!raw) return createEmptyTasteProfile();
    const parsed = JSON.parse(raw) as Partial<TasteProfile>;
    return {
      genreWeights: parsed.genreWeights || {},
      languageWeights: parsed.languageWeights || {},
      platformWeights: parsed.platformWeights || {},
      interactedIds: parsed.interactedIds || [],
      recentSearches: parsed.recentSearches || [],
    };
  } catch {
    return createEmptyTasteProfile();
  }
}

export function recordMovieTaste(
  profile: TasteProfile,
  movie: Movie,
  weight: number
): TasteProfile {
  const genreWeights = { ...profile.genreWeights };
  for (const genre of movie.genres) {
    genreWeights[genre] = (genreWeights[genre] || 0) + weight;
  }

  const languageWeights = { ...profile.languageWeights };
  languageWeights[movie.language] =
    (languageWeights[movie.language] || 0) + weight;

  const platformWeights = { ...profile.platformWeights };
  for (const p of movie.platforms) {
    platformWeights[p.key] = (platformWeights[p.key] || 0) + weight * 0.5;
  }

  const interactedIds = profile.interactedIds.includes(movie.id)
    ? profile.interactedIds
    : [...profile.interactedIds.slice(-30), movie.id];

  return {
    ...profile,
    genreWeights,
    languageWeights,
    platformWeights,
    interactedIds,
  };
}

export function recordSearchTaste(
  profile: TasteProfile,
  query: string,
  matchedMovies: Movie[]
): TasteProfile {
  const clean = query.trim().toLowerCase();
  if (clean.length < 2) return profile;

  let updated: TasteProfile = {
    ...profile,
    recentSearches: [
      clean,
      ...profile.recentSearches.filter((q) => q !== clean),
    ].slice(0, 8),
  };

  for (const movie of matchedMovies.slice(0, 4)) {
    updated = recordMovieTaste(updated, movie, 1.5);
  }

  return updated;
}

export function getSuggestedMovies(
  movies: Movie[],
  profile: TasteProfile,
  savedIds: number[],
  limit = 10,
  rotationOffset = 0
): {
  suggestions: Movie[];
  subtitle: string;
} {
  const hasTaste =
    Object.keys(profile.genreWeights).length > 0 ||
    savedIds.length > 0 ||
    profile.recentSearches.length > 0;

  if (!hasTaste) {
    const topPool = [...movies]
      .sort((a, b) => b.rating - a.rating || b.releaseYear - a.releaseYear)
      .slice(0, Math.min(24, movies.length));

    const shift = topPool.length > 0 ? rotationOffset % topPool.length : 0;
    const rotated = [...topPool.slice(shift), ...topPool.slice(0, shift)];

    return {
      suggestions: rotated.slice(0, limit),
      subtitle: 'Top-rated picks across languages — tap or search to personalize',
    };
  }

  const scored = movies.map((movie) => {
    let score = movie.rating * 0.4;

    for (const genre of movie.genres) {
      score += (profile.genreWeights[genre] || 0) * 2.2;
    }
    score += (profile.languageWeights[movie.language] || 0) * 1.8;
    for (const p of movie.platforms) {
      score += (profile.platformWeights[p.key] || 0) * 0.8;
    }

    // Boost titles matching recent searches
    const titleLower = movie.title.toLowerCase();
    for (const q of profile.recentSearches) {
      if (
        titleLower.includes(q) ||
        movie.genres.some((g) => g.toLowerCase().includes(q)) ||
        movie.languageLabel.toLowerCase().includes(q)
      ) {
        score += 3.0;
      }
    }

    if (movie.releaseYear >= 2025) score += 1.2;
    if (!savedIds.includes(movie.id)) score += 0.6;

    return { movie, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Rotate through top 20 personalized candidates so suggestions stay fresh
  const topCandidates = scored.slice(0, Math.min(20, scored.length)).map((s) => s.movie);
  const shift = topCandidates.length > limit ? rotationOffset % (topCandidates.length - limit + 1) : 0;
  const suggestions = topCandidates.slice(shift, shift + limit);

  const topGenres = Object.entries(profile.genreWeights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([g]) => g);

  const latestSearch = profile.recentSearches[0];
  const subtitle = latestSearch
    ? `Updated from your search "${latestSearch}" & ${topGenres[0] || 'top'} picks`
    : topGenres.length > 0
    ? `Tailored to your picks in ${topGenres.join(' & ')}`
    : 'Personalized picks based on your watchlist & activity';

  return {
    suggestions,
    subtitle,
  };
}
