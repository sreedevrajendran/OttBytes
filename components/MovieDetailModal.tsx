'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, ExternalLink, Play, X } from 'lucide-react';
import { PlatformBadge } from '@/components/PlatformBadge';
import { RatingStar } from '@/components/RatingStar';
import { SafeImage } from '@/components/SafeImage';
import { WatchlistButton } from '@/components/WatchlistButton';
import { SPRING_CONFIG } from '@/lib/motion';
import { OTT_PLATFORMS, handlePlayMovie } from '@/lib/ottRedirect';
import type { Movie } from '@/types/movie';

interface MovieDetailModalProps {
  movie: Movie | null;
  layoutPrefix?: string;
  isSaved: boolean;
  isNewYear?: boolean;
  onToggleSave: (movieId: number) => void;
  onClose: () => void;
}

const detailContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.06,
    },
  },
};

const detailItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING_CONFIG,
  },
};

function formatRuntime(minutes: number | null): string | null {
  if (!minutes) return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
}

export function MovieDetailModal({
  movie,
  isSaved,
  isNewYear = false,
  onToggleSave,
  onClose,
}: MovieDetailModalProps) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!movie) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [movie, onClose]);

  const runtimeLabel = movie ? formatRuntime(movie.runtimeMinutes) : null;

  return (
    <AnimatePresence>
      {movie && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={movie.title}
        >
          {/* Gentle Backdrop Blur + Ambient Radial Tint */}
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xl"
          >
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[520px] w-[620px] rounded-full blur-[160px] opacity-25"
              style={{ backgroundColor: movie.ambientColor }}
            />
          </motion.div>

          {/* Smooth Spring Modal Container (supports swipe right / down to go back) */}
          <motion.div
            key={`modal-card-${movie.id}`}
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={SPRING_CONFIG}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
            }}
            onTouchEnd={(e) => {
              const start = touchStartRef.current;
              const t = e.changedTouches[0];
              touchStartRef.current = null;
              if (!start || !t) return;
              const dx = t.clientX - start.x;
              const dy = t.clientY - start.y;
              if (dx > 75 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                onClose();
              }
            }}
            className={`relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border bg-zinc-950/95 shadow-[0_32px_100px_rgba(0,0,0,0.85)] ${
              isNewYear ? 'border-amber-300/25' : 'border-white/15'
            }`}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close movie details"
              className="absolute top-4 right-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-zinc-950/70 text-zinc-200 backdrop-blur-xl hover:bg-white/20 hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Scrollable Body */}
            <div className="overflow-y-auto no-scrollbar">
              {/* Top Full-Bleed Edge-to-Edge Poster / Backdrop */}
              <div className="relative h-72 sm:h-80 md:h-96 w-full shrink-0 overflow-hidden bg-zinc-900">
                <SafeImage
                  src={movie.backdropUrl || movie.posterUrl}
                  alt={movie.title}
                  ambientColor={movie.ambientColor}
                  variant="backdrop"
                  priority
                  className="h-full w-full object-cover object-top"
                />
                <div
                  className="pointer-events-none absolute -bottom-12 left-10 h-40 w-40 rounded-full blur-3xl opacity-45"
                  style={{ backgroundColor: movie.ambientColor }}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/35 to-transparent" />
              </div>

              {/* Staggered Details */}
              <motion.div
                variants={detailContainerVariants}
                initial="hidden"
                animate="visible"
                className="relative -mt-10 sm:-mt-16 px-5 sm:px-8 pb-8"
              >
                <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-start">
                  {/* Floating Poster Thumbnail */}
                  <motion.div
                    variants={detailItemVariants}
                    className="hidden sm:block w-36 md:w-40 shrink-0 overflow-hidden rounded-2xl border border-white/15 shadow-2xl aspect-[2/3] bg-zinc-900"
                  >
                    <SafeImage
                      src={movie.posterUrl}
                      alt={movie.title}
                      ambientColor={movie.ambientColor}
                      variant="poster"
                      subtitle={movie.languageLabel}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>

                  {/* Title & Metadata */}
                  <div className="flex-1 pt-2 sm:pt-10">
                    <motion.div
                      variants={detailItemVariants}
                      className="flex flex-wrap items-center gap-2 mb-2.5"
                    >
                      <span className="rounded-full border border-white/20 px-3 py-0.5 text-xs font-medium text-zinc-200">
                        {movie.languageLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                        <RatingStar className="h-3.5 w-3.5" />
                        {movie.rating.toFixed(1)}
                      </span>
                      <span className="text-xs text-zinc-300 font-medium">
                        {movie.releaseYear}
                      </span>
                      {runtimeLabel && (
                        <span className="inline-flex items-center gap-1 text-xs text-zinc-300">
                          <Clock className="h-3.5 w-3.5 text-zinc-400" />
                          {runtimeLabel}
                        </span>
                      )}
                    </motion.div>

                    <motion.h2
                      variants={detailItemVariants}
                      className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white"
                    >
                      {movie.title}
                    </motion.h2>

                    {movie.originalTitle &&
                      movie.originalTitle !== movie.title && (
                        <motion.p
                          variants={detailItemVariants}
                          className="mt-1 text-sm text-zinc-400"
                        >
                          {movie.originalTitle}
                        </motion.p>
                      )}

                    {/* Genre Tags */}
                    <motion.div
                      variants={detailItemVariants}
                      className="mt-3 flex flex-wrap gap-1.5"
                    >
                      {movie.genres.map((genre) => (
                        <span
                          key={genre}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300"
                        >
                          {genre}
                        </span>
                      ))}
                    </motion.div>

                    {/* OTT Platform Badges */}
                    <motion.div
                      variants={detailItemVariants}
                      className="mt-3.5 flex flex-wrap items-center gap-2"
                    >
                      <span className="text-xs text-zinc-400 mr-1">
                        Streaming in India:
                      </span>
                      {movie.platforms.map((platform) => (
                        <PlatformBadge
                          key={platform.key}
                          platformKey={platform.key}
                        />
                      ))}
                    </motion.div>
                  </div>
                </div>

                {/* Synopsis */}
                <motion.p
                  variants={detailItemVariants}
                  className="mt-6 text-sm sm:text-base text-zinc-200 leading-relaxed"
                >
                  {movie.overview}
                </motion.p>

                {/* Primary OTT Play Buttons + Save to Watchlist */}
                <motion.div
                  variants={detailItemVariants}
                  className="mt-6 flex flex-wrap items-center gap-3"
                >
                  {movie.platforms.map((platform, idx) => {
                    const config = OTT_PLATFORMS[platform.key];
                    const isPrimary = idx === 0;
                    return (
                      <motion.button
                        key={platform.key}
                        type="button"
                        aria-label={`Play on ${config?.name || platform.name}`}
                        title={`Play on ${config?.name || platform.name}`}
                        whileTap={{ scale: 0.96 }}
                        onClick={() =>
                          handlePlayMovie(platform.deepLinkUrl, platform.key)
                        }
                        className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                          isPrimary
                            ? 'bg-white text-zinc-950 hover:bg-zinc-100 shadow-[0_8px_30px_rgba(255,255,255,0.18)]'
                            : 'border border-white/15 bg-white/10 text-white hover:bg-white/20 backdrop-blur-xl'
                        }`}
                      >
                        <Play
                          className={`h-4 w-4 ${
                            isPrimary ? 'fill-zinc-950' : 'fill-white'
                          }`}
                        />
                        <PlatformBadge platformKey={platform.key} compact />
                        <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                      </motion.button>
                    );
                  })}

                  <WatchlistButton
                    isSaved={isSaved}
                    onToggle={() => onToggleSave(movie.id)}
                    variant="pill"
                  />
                </motion.div>

                {/* Cast & Crew Row */}
                {movie.cast.length > 0 && (
                  <motion.div variants={detailItemVariants} className="mt-8">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-3">
                      Cast &amp; Crew
                    </h3>
                    <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
                      {movie.cast.map((actor) => (
                        <div
                          key={actor.id}
                          className="w-28 shrink-0 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 text-center backdrop-blur-md"
                        >
                          <div className="mx-auto h-16 w-16 overflow-hidden rounded-full border border-white/15 bg-zinc-900">
                            <SafeImage
                              src={actor.profilePath}
                              alt={actor.name}
                              variant="avatar"
                              className="h-full w-full object-cover text-base"
                            />
                          </div>
                          <p className="mt-2 text-xs font-semibold text-white line-clamp-1">
                            {actor.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-400 line-clamp-1">
                            {actor.character}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
