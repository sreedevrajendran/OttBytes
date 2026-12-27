'use client';

import React from 'react';
import { Play } from 'lucide-react';
import { RatingStar } from '@/components/RatingStar';
import { SafeImage } from '@/components/SafeImage';
import { handlePlayMovie } from '@/lib/ottRedirect';
import type { Movie } from '@/types/movie';

interface MovieCardProps {
  movie: Movie;
  onSelect: (movie: Movie) => void;
  layoutPrefix?: string;
}

export function MovieCard({ movie, onSelect }: MovieCardProps) {
  const primaryPlatform = movie.platforms[0];

  return (
    <article
      onClick={() => onSelect(movie)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(movie);
        }
      }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/80 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/30 hover:border-white/30 hover:-translate-y-1 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200"
    >
      {/* Poster Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-950">
        <SafeImage
          src={movie.posterUrl}
          alt={movie.title}
          ambientColor={movie.ambientColor}
          variant="poster"
          subtitle={movie.languageLabel}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
        />

        {/* Top Language Pill */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className="rounded-full border border-white/20 bg-black/60 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-zinc-100">
            {movie.languageLabel}
          </span>
        </div>

        {/* Rating Badge */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/60 px-2 py-0.5 text-[11px] font-medium text-zinc-100">
            <RatingStar className="h-3 w-3" />
            {movie.rating.toFixed(1)}
          </span>
        </div>

        {/* Quick Play Hover Button (Desktop) */}
        {primaryPlatform && (
          <button
            type="button"
            aria-label={`Play ${movie.title} on ${primaryPlatform.name}`}
            onClick={(e) => {
              e.stopPropagation();
              handlePlayMovie(primaryPlatform.deepLinkUrl, primaryPlatform.key);
            }}
            className="hidden sm:flex absolute inset-0 m-auto z-20 h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/55 text-white opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 hover:bg-white hover:text-zinc-950 transition-all duration-200 cursor-pointer"
          >
            <Play className="h-5 w-5 fill-current translate-x-0.5" />
          </button>
        )}

        {/* Bottom Gradient */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
      </div>

      {/* Footer Info */}
      <div className="relative z-10 flex flex-1 flex-col justify-between px-3.5 py-3 bg-zinc-950/90">
        <h3 className="text-sm font-semibold tracking-tight text-white line-clamp-1">
          {movie.title}
        </h3>
        <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
          <span className="font-medium text-zinc-300">
            {movie.isUpcoming
              ? movie.expectedOttDate || 'Coming Soon'
              : `${movie.releaseYear}${movie.runtimeMinutes ? ` · ${movie.runtimeMinutes}m` : ''}`}
          </span>
          <span className="truncate max-w-[45%] text-right">
            {movie.genres[0]}
          </span>
        </div>
      </div>
    </article>
  );
}
