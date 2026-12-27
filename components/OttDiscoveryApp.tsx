'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import { Bookmark, Film, RotateCcw } from 'lucide-react';
import { HeroSpotlight } from '@/components/HeroSpotlight';
import { MovieCard } from '@/components/MovieCard';
import { MovieDetailModal } from '@/components/MovieDetailModal';
import { MovieRow } from '@/components/MovieRow';
import { Navbar, type NavSection, type ReleaseTab } from '@/components/Navbar';
import { NewYearBackdrop } from '@/components/NewYearBackdrop';
import { PlatformBadge } from '@/components/PlatformBadge';
import { getNewYearTargetYear, isNewYearWindow } from '@/lib/festiveTheme';
import { SPRING_CONFIG } from '@/lib/motion';
import { OTT_PLATFORM_LIST, OTT_PLATFORMS } from '@/lib/ottRedirect';
import {
  TASTE_STORAGE_KEY,
  createEmptyTasteProfile,
  getSuggestedMovies,
  loadTasteProfile,
  recordMovieTaste,
  recordSearchTaste,
  type TasteProfile,
} from '@/lib/recommendations';
import {
  fetchIndianOttMovies,
  getInitialCatalog,
  isTmdbConfigured,
  searchTmdbMovies,
} from '@/lib/tmdb';
import {
  LANGUAGE_OPTIONS,
  type LanguageCode,
  type LanguageFilter,
  type Movie,
  type PlatformFilter,
} from '@/types/movie';

interface SelectedMovieState {
  movie: Movie;
  layoutPrefix: string;
}

const LANGUAGE_ROW_CONFIG: {
  code: LanguageCode;
  title: string;
  subtitle: string;
}[] = [
  {
    code: 'ml',
    title: 'Latest in Malayalam',
    subtitle: 'Critically acclaimed hits from Mollywood on OTT',
  },
  {
    code: 'ta',
    title: 'Trending in Tamil',
    subtitle: 'Top Kollywood blockbusters & thrillers streaming now',
  },
  {
    code: 'hi',
    title: 'New on OTT — Hindi',
    subtitle: 'Popular Bollywood & indie originals across India',
  },
  {
    code: 'te',
    title: 'Blockbusters in Telugu',
    subtitle: 'Pan-India spectacles & Tollywood favorites',
  },
  {
    code: 'kn',
    title: 'Spotlight: Kannada',
    subtitle: 'Sandalwood gems streaming in HD',
  },
  {
    code: 'bn',
    title: 'Acclaimed in Bengali',
    subtitle: 'Handpicked stories from Bengal',
  },
  {
    code: 'mr',
    title: 'Featured in Marathi',
    subtitle: 'Award-winning Marathi cinema on OTT',
  },
  {
    code: 'en',
    title: 'Global English Picks',
    subtitle: 'International blockbusters streaming in India',
  },
];

const WATCHLIST_KEY = 'cinestream_saved_ids';

export function OttDiscoveryApp() {
  const [movies, setMovies] = useState<Movie[]>(() => getInitialCatalog());
  const [isLoading, setIsLoading] = useState<boolean>(() => isTmdbConfigured());

  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageFilter>('all');
  const [selectedPlatform, setSelectedPlatform] =
    useState<PlatformFilter>('all');
  const [releaseTab, setReleaseTab] = useState<ReleaseTab>('now');
  const [searchQuery, setSearchQuery] = useState('');
  const [liveSearchResults, setLiveSearchResults] = useState<Movie[]>([]);
  const [isSearchingTmdb, setIsSearchingTmdb] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [selected, setSelected] = useState<SelectedMovieState | null>(null);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [tasteProfile, setTasteProfile] = useState<TasteProfile>(() =>
    createEmptyTasteProfile()
  );
  const [suggestionTick, setSuggestionTick] = useState(0);
  const [isNewYear, setIsNewYear] = useState(false);
  const [newYearTarget, setNewYearTarget] = useState(2027);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const swipeStartRef = useRef<{ x: number; y: number; inScroller: boolean } | null>(null);
  const navHistoryRef = useRef<NavSection[]>(['home']);

  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsNewYear(isNewYearWindow(now));
    setNewYearTarget(getNewYearTargetYear(now));

    try {
      const raw = window.localStorage.getItem(WATCHLIST_KEY);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSavedIds(JSON.parse(raw) as number[]);
      }
    } catch {
      // Ignore storage errors
    }
    setTasteProfile(loadTasteProfile());
  }, []);

  useEffect(() => {
    if (!isTmdbConfigured()) return;
    let active = true;

    fetchIndianOttMovies()
      .then((res) => {
        if (!active) return;
        setMovies(res.movies);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const trackTaste = (movie: Movie, weight: number) => {
    setTasteProfile((prev) => {
      const next = recordMovieTaste(prev, movie, weight);
      try {
        window.localStorage.setItem(TASTE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const applyNavState = (nav: NavSection) => {
    setActiveNav(nav);
    if (nav === 'home') {
      setSelectedLanguage('all');
      setSelectedPlatform('all');
      setReleaseTab('now');
      setSearchQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (nav === 'new-hot') {
      setSelectedLanguage('all');
      setSelectedPlatform('all');
      setReleaseTab('upcoming');
      setSearchQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (nav === 'filters') {
      setReleaseTab('now');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (nav === 'my-list') {
      setSearchQuery('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goBackInApp = () => {
    if (selected) {
      setSelected(null);
      return true;
    }
    if (searchQuery.trim().length > 0) {
      setSearchQuery('');
      return true;
    }
    if (navHistoryRef.current.length > 1) {
      navHistoryRef.current.pop();
      const prevNav = navHistoryRef.current[navHistoryRef.current.length - 1] || 'home';
      applyNavState(prevNav);
      return true;
    }
    if (activeNav !== 'home' || selectedLanguage !== 'all' || selectedPlatform !== 'all') {
      navHistoryRef.current = ['home'];
      applyNavState('home');
      return true;
    }
    return false;
  };

  useEffect(() => {
    // Seed initial history state so Back button stays in-app
    if (typeof window !== 'undefined' && !window.history.state?.ottbytes) {
      window.history.replaceState({ ottbytes: 'home' }, '');
    }

    const onPopState = () => {
      if (selected) {
        setSelected(null);
        return;
      }
      if (searchQuery.trim().length > 0) {
        setSearchQuery('');
        return;
      }
      if (navHistoryRef.current.length > 1) {
        navHistoryRef.current.pop();
        const prevNav = navHistoryRef.current[navHistoryRef.current.length - 1] || 'home';
        applyNavState(prevNav);
        return;
      }
      if (activeNav !== 'home') {
        navHistoryRef.current = ['home'];
        applyNavState('home');
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [selected, searchQuery, activeNav]);

  const openMovieModal = (movie: Movie, layoutPrefix: string) => {
    trackTaste(movie, 1);
    setSelected({ movie, layoutPrefix });
    if (typeof window !== 'undefined') {
      window.history.pushState({ ottbytes: 'modal', movieId: movie.id }, '');
    }
  };

  const closeMovieModal = () => {
    setSelected(null);
    if (typeof window !== 'undefined' && window.history.state?.ottbytes === 'modal') {
      window.history.back();
    }
  };

  const toggleSaveMovie = (movieId: number) => {
    const isCurrentlySaved = savedIds.includes(movieId);
    if (!isCurrentlySaved) {
      const found = movies.find((m) => m.id === movieId);
      if (found) trackTaste(found, 3);
    }
    setSavedIds((prev) => {
      const next = prev.includes(movieId)
        ? prev.filter((id) => id !== movieId)
        : [...prev, movieId];
      try {
        window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleSelectNav = (nav: NavSection) => {
    if (nav !== activeNav) {
      navHistoryRef.current = [...navHistoryRef.current.slice(-10), nav];
      if (typeof window !== 'undefined') {
        window.history.pushState({ ottbytes: 'nav', nav }, '');
      }
    }
    applyNavState(nav);
  };

  // Rotate Suggested For You every 20s so picks stay fresh
  useEffect(() => {
    const timer = setInterval(() => {
      setSuggestionTick((t) => t + 1);
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) return;

    let active = true;
    const timer = setTimeout(() => {
      // Record taste from local search matches immediately
      const lower = q.toLowerCase();
      const localHits = movies.filter((m) =>
        [m.title, m.languageLabel, ...m.genres]
          .join(' ')
          .toLowerCase()
          .includes(lower)
      );
      if (localHits.length > 0) {
        setTasteProfile((prev) => {
          const next = recordSearchTaste(prev, q, localHits);
          try {
            window.localStorage.setItem(TASTE_STORAGE_KEY, JSON.stringify(next));
          } catch {
            // Ignore storage errors
          }
          return next;
        });
      }

      setIsSearchingTmdb(true);
      searchTmdbMovies(q)
        .then((results) => {
          if (!active) return;
          setLiveSearchResults(results);
          if (results.length > 0) {
            setTasteProfile((prev) => {
              const next = recordSearchTaste(prev, q, results);
              try {
                window.localStorage.setItem(
                  TASTE_STORAGE_KEY,
                  JSON.stringify(next)
                );
              } catch {
                // Ignore storage errors
              }
              return next;
            });
          }
        })
        .finally(() => {
          if (active) setIsSearchingTmdb(false);
        });
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchQuery, movies]);

  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const localMatches = movies.filter((movie) => {
      if (activeNav === 'my-list') {
        return savedIds.includes(movie.id);
      }
      if (activeNav === 'new-hot' || releaseTab === 'upcoming') {
        if (!movie.isUpcoming) return false;
      } else if (releaseTab === 'now' && activeNav === 'filters') {
        if (movie.isUpcoming) return false;
      }
      if (selectedLanguage !== 'all' && movie.language !== selectedLanguage) {
        return false;
      }
      if (
        selectedPlatform !== 'all' &&
        !movie.platforms.some((p) => p.key === selectedPlatform)
      ) {
        return false;
      }
      if (query) {
        const haystack = [
          movie.title,
          movie.originalTitle || '',
          movie.languageLabel,
          ...movie.genres,
          ...movie.cast.map((c) => c.name),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    if (query.length < 2 || liveSearchResults.length === 0) {
      return localMatches;
    }

    const seen = new Set(localMatches.map((m) => m.id));
    const extraMatches = liveSearchResults.filter((m) => {
      if (seen.has(m.id)) return false;
      if (selectedLanguage !== 'all' && m.language !== selectedLanguage) {
        return false;
      }
      if (
        selectedPlatform !== 'all' &&
        !m.platforms.some((p) => p.key === selectedPlatform)
      ) {
        return false;
      }
      return true;
    });

    return [...localMatches, ...extraMatches];
  }, [
    movies,
    liveSearchResults,
    activeNav,
    savedIds,
    releaseTab,
    selectedLanguage,
    selectedPlatform,
    searchQuery,
  ]);

  const featuredMovies = useMemo(() => {
    const pool = filteredMovies.length > 0 ? filteredMovies : movies;
    const hasTaste =
      Object.keys(tasteProfile.genreWeights).length > 0 || savedIds.length > 0;

    if (hasTaste) {
      return getSuggestedMovies(pool, tasteProfile, savedIds, 10).suggestions;
    }

    const latestSorted = [...pool].sort(
      (a, b) => b.releaseYear - a.releaseYear || b.rating - a.rating
    );
    return latestSorted.slice(0, 10);
  }, [filteredMovies, movies, tasteProfile, savedIds]);

  const activeHeroMovie = featuredMovies[0];

  const { suggestions: suggestedMovies, subtitle: suggestedSubtitle } = useMemo(
    () =>
      getSuggestedMovies(
        movies.filter((m) => !m.isUpcoming),
        tasteProfile,
        savedIds,
        10,
        suggestionTick
      ),
    [movies, tasteProfile, savedIds, suggestionTick]
  );

  const upcomingMovies = useMemo(
    () => movies.filter((m) => m.isUpcoming),
    [movies]
  );

  const newYearPicks = useMemo(() => {
    const celebratoryGenres = new Set([
      'Comedy',
      'Adventure',
      'Action',
      'Sci-Fi',
      'Music',
      'Family',
      'Sports',
    ]);
    return movies
      .filter(
        (m) =>
          !m.isUpcoming &&
          m.genres.some((g) => celebratoryGenres.has(g))
      )
      .sort((a, b) => b.rating - a.rating || b.releaseYear - a.releaseYear)
      .slice(0, 10);
  }, [movies]);

  const isFiltered =
    selectedLanguage !== 'all' ||
    selectedPlatform !== 'all' ||
    releaseTab === 'upcoming' ||
    searchQuery.trim().length > 0;

  const showGrid =
    activeNav === 'new-hot' ||
    activeNav === 'filters' ||
    activeNav === 'my-list' ||
    isFiltered;

  return (
    <MotionConfig reducedMotion="user">
      <div
        onTouchStart={(e) => {
          const t = e.touches[0];
          const target = e.target as HTMLElement | null;
          const inScroller = Boolean(target?.closest('.overflow-x-auto'));
          if (t) {
            swipeStartRef.current = { x: t.clientX, y: t.clientY, inScroller };
          }
        }}
        onTouchEnd={(e) => {
          const start = swipeStartRef.current;
          const t = e.changedTouches[0];
          swipeStartRef.current = null;
          if (!start || !t) return;
          // Allow left-edge back swipe anywhere, or general right swipe outside horizontal carousels
          const isLeftEdge = start.x <= 36;
          if (start.inScroller && !isLeftEdge) return;
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (dx > 80 && Math.abs(dx) > Math.abs(dy) * 1.5) {
            goBackInApp();
          }
        }}
        className="relative min-h-screen bg-[#0B0B0D] text-zinc-50 pb-28"
      >
        {isNewYear && <NewYearBackdrop />}

        {/* Subtle Top Ambient Backdrop Glow */}
        {activeHeroMovie && (
          <div
            className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 h-[420px] w-[780px] rounded-full blur-[160px] opacity-20 transition-colors duration-700"
            style={{ backgroundColor: activeHeroMovie.ambientColor }}
          />
        )}

        <Navbar
          selectedLanguage={selectedLanguage}
          onSelectLanguage={setSelectedLanguage}
          selectedPlatform={selectedPlatform}
          onSelectPlatform={setSelectedPlatform}
          releaseTab={releaseTab}
          onSelectReleaseTab={setReleaseTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          savedCount={savedIds.length}
          isNewYear={isNewYear}
          newYearTarget={newYearTarget}
          searchInputRef={searchInputRef}
        />

        <main className="relative z-10">
          {!isFiltered &&
            activeNav !== 'my-list' &&
            activeNav !== 'filters' &&
            featuredMovies.length > 0 && (
            <HeroSpotlight
              movies={featuredMovies}
              savedIds={savedIds}
              onToggleSave={toggleSaveMovie}
              isNewYear={isNewYear}
              newYearTarget={newYearTarget}
              onSelectMovie={(movie) => openMovieModal(movie, 'hero')}
            />
          )}

          {isLoading && (
            <div className="mx-auto max-w-7xl px-6 py-2 text-xs text-zinc-400">
              Syncing latest India OTT catalog…
            </div>
          )}

          {showGrid ? (
            <section className="mx-auto max-w-7xl px-3 sm:px-6 py-4">
              {activeNav === 'filters' && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING_CONFIG}
                  className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] via-[#121216]/90 to-[#0B0B0D]/95 p-5 sm:p-7 shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
                >
                  {/* Top Specular Edge Highlight */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

                  {/* Ambient Accent Glow */}
                  <div
                    className="pointer-events-none absolute -top-24 right-10 h-56 w-56 rounded-full blur-[110px] opacity-25 transition-colors duration-500"
                    style={{
                      backgroundColor:
                        selectedPlatform !== 'all'
                          ? OTT_PLATFORMS[selectedPlatform]?.brandColor
                          : '#E50914',
                    }}
                  />

                  <div className="relative z-10 space-y-6">
                    {/* Top Row: Title + Segmented Release Switcher */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                          Explore Catalog
                        </p>
                        <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-white">
                          Discover by Platform &amp; Language
                        </h2>
                      </div>

                      {/* Prime Video / Apple TV+ Segmented Control */}
                      <div className="inline-flex self-start sm:self-auto items-center rounded-full border border-white/10 bg-black/50 p-1 backdrop-blur-xl">
                        {(
                          [
                            { key: 'now', label: 'Now Streaming' },
                            { key: 'upcoming', label: 'Upcoming' },
                          ] as const
                        ).map((tab) => {
                          const isActive = releaseTab === tab.key;
                          return (
                            <button
                              key={tab.key}
                              type="button"
                              onClick={() => setReleaseTab(tab.key)}
                              className={`relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                isActive
                                  ? 'text-black'
                                  : 'text-zinc-400 hover:text-white'
                              }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="filterReleaseSegment"
                                  transition={SPRING_CONFIG}
                                  className="absolute inset-0 rounded-full bg-white shadow-sm"
                                />
                              )}
                              <span className="relative z-10">{tab.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Streaming Channels Row (Prime Video Channels Style) */}
                    <div>
                      <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Streaming Channels
                      </p>
                      <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                        <button
                          type="button"
                          onClick={() => setSelectedPlatform('all')}
                          className={`flex h-12 shrink-0 items-center justify-center rounded-2xl border px-4 text-xs font-semibold transition-all cursor-pointer active:scale-95 ${
                            selectedPlatform === 'all'
                              ? 'border-white bg-white text-black shadow-[0_6px_24px_rgba(255,255,255,0.2)]'
                              : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.09] hover:border-white/25'
                          }`}
                        >
                          All Channels
                        </button>
                        {OTT_PLATFORM_LIST.map((platform) => {
                          const isActive = selectedPlatform === platform.key;
                          return (
                            <button
                              key={platform.key}
                              type="button"
                              onClick={() =>
                                setSelectedPlatform(
                                  isActive ? 'all' : platform.key
                                )
                              }
                              aria-label={platform.name}
                              title={platform.name}
                              style={
                                isActive
                                  ? {
                                      boxShadow: `0 8px 28px -4px ${platform.brandColor}66`,
                                      borderColor: `${platform.brandColor}aa`,
                                    }
                                  : undefined
                              }
                              className={`relative flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl border transition-all cursor-pointer active:scale-95 ${
                                isActive
                                  ? 'bg-white/15 scale-[1.03]'
                                  : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.09] hover:border-white/25'
                              }`}
                            >
                              <PlatformBadge platformKey={platform.key} />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Language Pills Row */}
                    <div>
                      <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                        Audio Language
                      </p>
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {LANGUAGE_OPTIONS.map((lang) => {
                          const isActive = selectedLanguage === lang.code;
                          return (
                            <button
                              key={lang.code}
                              type="button"
                              onClick={() => setSelectedLanguage(lang.code)}
                              className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-all cursor-pointer active:scale-95 ${
                                isActive
                                  ? 'border-white bg-white text-black font-semibold shadow-[0_4px_18px_rgba(255,255,255,0.2)]'
                                  : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.09] hover:border-white/25 hover:text-white'
                              }`}
                            >
                              {lang.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                    {activeNav === 'my-list'
                      ? 'My List'
                      : activeNav === 'filters'
                      ? 'Filter & Browse'
                      : releaseTab === 'upcoming' || activeNav === 'new-hot'
                      ? 'New & Upcoming on OTT'
                      : isFiltered
                      ? 'Filtered Results'
                      : 'All OTT Movies'}
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400">
                    Showing {filteredMovies.length}{' '}
                    {filteredMovies.length === 1 ? 'title' : 'titles'}
                    {isSearchingTmdb ? ' • Searching TMDB…' : ''}
                  </p>
                </div>
                {isFiltered && (
                  <button
                    type="button"
                    onClick={() => handleSelectNav('home')}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/15 transition cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Clear filters</span>
                  </button>
                )}
              </div>

              {filteredMovies.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={SPRING_CONFIG}
                  className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] py-16 px-6 text-center backdrop-blur-xl"
                >
                  {activeNav === 'my-list' ? (
                    <Bookmark className="h-10 w-10 text-zinc-500 mb-3" />
                  ) : (
                    <Film className="h-10 w-10 text-zinc-500 mb-3" />
                  )}
                  <h3 className="text-base font-semibold text-white">
                    {activeNav === 'my-list'
                      ? 'Your list is empty'
                      : 'No matching OTT titles found'}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400 max-w-md">
                    {activeNav === 'my-list'
                      ? 'Open any movie and tap Watchlist to save it to My List.'
                      : 'Try switching pills, clearing your search query, or selecting All Platforms.'}
                  </p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-5">
                  {filteredMovies.map((movie) => (
                    <MovieCard
                      key={`grid-${movie.id}`}
                      movie={movie}
                      layoutPrefix="grid"
                      onSelect={(m) => openMovieModal(m, 'grid')}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <div className="space-y-2">
              {isNewYear && newYearPicks.length > 0 && (
                <MovieRow
                  rowId="row-new-year"
                  title={`New Year ${newYearTarget} Picks For You`}
                  subtitle={`Celebratory blockbusters & crowd-pleasing hits to ring in ${newYearTarget}`}
                  movies={newYearPicks}
                  onSelectMovie={(m) => openMovieModal(m, 'row-new-year')}
                />
              )}
              <MovieRow
                rowId="row-suggested"
                title="Suggested For You"
                subtitle={suggestedSubtitle}
                movies={suggestedMovies}
                onSelectMovie={(m) => openMovieModal(m, 'row-suggested')}
              />
              <MovieRow
                rowId="row-upcoming"
                title="Upcoming on OTT (In Theatres Now)"
                subtitle="Films currently running in theatres & upcoming — not yet on OTT"
                movies={upcomingMovies}
                onSeeAll={() => handleSelectNav('new-hot')}
                onSelectMovie={(m) => openMovieModal(m, 'row-upcoming')}
              />
              {LANGUAGE_ROW_CONFIG.map((row) => {
                const rowMovies = filteredMovies.filter(
                  (m) => m.language === row.code && !m.isUpcoming
                );
                return (
                  <MovieRow
                    key={row.code}
                    rowId={`row-${row.code}`}
                    title={row.title}
                    subtitle={row.subtitle}
                    movies={rowMovies}
                    onSelectMovie={(m) => openMovieModal(m, `row-${row.code}`)}
                  />
                );
              })}
            </div>
          )}
        </main>

        <MovieDetailModal
          movie={selected?.movie ?? null}
          layoutPrefix={selected?.layoutPrefix ?? 'grid'}
          isSaved={selected ? savedIds.includes(selected.movie.id) : false}
          isNewYear={isNewYear}
          onToggleSave={toggleSaveMovie}
          onClose={closeMovieModal}
        />
      </div>
    </MotionConfig>
  );
}
