'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { PlatformBadge } from '@/components/PlatformBadge';
import { RatingStar } from '@/components/RatingStar';
import { SafeImage } from '@/components/SafeImage';
import { WatchlistButton } from '@/components/WatchlistButton';
import { handlePlayMovie } from '@/lib/ottRedirect';
import type { Movie } from '@/types/movie';

interface HeroSpotlightProps {
  movies: Movie[];
  savedIds: number[];
  onToggleSave: (movieId: number) => void;
  onSelectMovie: (movie: Movie) => void;
  isNewYear?: boolean;
  newYearTarget?: number;
}

const AUTO_ADVANCE_MS = 4500;

export function HeroSpotlight({
  movies,
  savedIds,
  onToggleSave,
  onSelectMovie,
  isNewYear = false,
  newYearTarget = 2027,
}: HeroSpotlightProps) {
  const slides = movies.slice(0, 10);
  const slideCount = slides.length;

  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  const safeIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  const scrollToSlide = useCallback(
    (index: number) => {
      const container = scrollerRef.current;
      if (!container || slideCount === 0) return;
      const targetIndex = ((index % slideCount) + slideCount) % slideCount;
      container.scrollTo({
        left: targetIndex * container.clientWidth,
        behavior: 'smooth',
      });
      setActiveIndex(targetIndex);
    },
    [slideCount]
  );

  // Pause auto-scroll when browser tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.visibilityState === 'hidden');
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Auto-advance every 4.5s
  useEffect(() => {
    if (isPaused || isTabHidden || slideCount <= 1) return;
    const timer = setInterval(() => {
      scrollToSlide(safeIndex + 1);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [isPaused, isTabHidden, slideCount, safeIndex, scrollToSlide]);

  // Sync active index on manual horizontal swipe
  const handleScroll = () => {
    const container = scrollerRef.current;
    if (!container || container.clientWidth === 0) return;
    const idx = Math.round(container.scrollLeft / container.clientWidth);
    if (idx !== safeIndex && idx >= 0 && idx < slideCount) {
      setActiveIndex(idx);
    }
  };

  if (slideCount === 0) return null;

  const isEffectivelyPaused = isPaused || isTabHidden;

  return (
    <section
      aria-label="Featured OTT Releases"
      className="relative -mt-[56px] w-full overflow-hidden bg-[#0B0B0D]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onPointerDown={() => setIsPaused(true)}
      onPointerUp={() => setIsPaused(false)}
    >
      {/* Horizontal Snap-Scrolling Full-Bleed Carousel */}
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex h-[65vh] min-h-[430px] max-h-[540px] w-full snap-x snap-mandatory overflow-x-auto no-scrollbar scroll-smooth"
      >
        {slides.map((movie) => {
          const primaryPlatform = movie.platforms[0];
          const isSaved = savedIds.includes(movie.id);
          const primaryGenre = movie.genres[0] || 'Feature';

          return (
            <div
              key={movie.id}
              className="relative h-full w-full shrink-0 snap-center overflow-hidden"
            >
              {/* Full-Bleed Edge-to-Edge Poster / Backdrop */}
              <SafeImage
                src={movie.backdropUrl || movie.posterUrl}
                alt={movie.title}
                ambientColor={movie.ambientColor}
                variant="backdrop"
                className="h-full w-full object-cover object-top"
              />

              {/* Multi-Stop Bottom-to-Top Gradient into #0B0B0D */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-[#0B0B0D]/80 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent" />

              {/* Centered JioHotstar Content Stack (Bottom-Aligned) */}
              <div className="absolute inset-x-0 bottom-12 z-10 flex flex-col items-center px-4 text-center">
                {isNewYear && (
                  <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-300/15 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200 backdrop-blur-md">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                    Happy New Year {newYearTarget}
                  </span>
                )}
                {/* Frosted-Glass OTT Logo Badge */}
                {primaryPlatform && (
                  <button
                    type="button"
                    onClick={() => onSelectMovie(movie)}
                    aria-label={primaryPlatform.name}
                    className="mb-3 inline-flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                  >
                    <PlatformBadge platformKey={primaryPlatform.key} />
                  </button>
                )}

                {/* Bold Centered Movie Title */}
                <h1
                  onClick={() => onSelectMovie(movie)}
                  className="max-w-xl text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight cursor-pointer"
                >
                  {movie.title}
                </h1>

                {/* Dot-Separated Metadata Line */}
                <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-zinc-300">
                  <span>
                    {movie.releaseYear} • {movie.languageLabel} • {primaryGenre}{' '}
                    •
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RatingStar className="h-3.5 w-3.5" />
                    {movie.rating.toFixed(1)}
                  </span>
                </p>

                {/* Action Row */}
                <div className="mt-4 flex w-full max-w-sm mx-auto items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (primaryPlatform) {
                        handlePlayMovie(
                          primaryPlatform.deepLinkUrl,
                          primaryPlatform.key
                        );
                      } else {
                        onSelectMovie(movie);
                      }
                    }}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-black hover:bg-zinc-200 active:scale-[0.98] transition cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-black" />
                    <span>{primaryPlatform ? 'Watch Now' : 'Notify Me'}</span>
                    {primaryPlatform && (
                      <PlatformBadge
                        platformKey={primaryPlatform.key}
                        compact
                      />
                    )}
                  </button>

                  <WatchlistButton
                    isSaved={isSaved}
                    onToggle={() => onToggleSave(movie.id)}
                    variant="icon"
                    ariaLabel={
                      isSaved
                        ? `Remove ${movie.title} from My List`
                        : `Add ${movie.title} to My List`
                    }
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Centered Expanding Pill Pagination Dots */}
      {slideCount > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
          {slides.map((item, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Go to ${item.title}`}
                onClick={() => scrollToSlide(idx)}
                className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-[22px] bg-white/30' : 'w-1.5 bg-white/35'
                }`}
              >
                {isActive && (
                  <motion.span
                    key={`hero-dot-${safeIndex}-${isEffectivelyPaused}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isEffectivelyPaused ? 0.35 : 1 }}
                    transition={{
                      duration: isEffectivelyPaused
                        ? 0.2
                        : AUTO_ADVANCE_MS / 1000,
                      ease: 'linear',
                    }}
                    className="absolute inset-0 origin-left rounded-full bg-white"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
