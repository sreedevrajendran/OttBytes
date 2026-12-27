'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, Check, Plus, Sparkles } from 'lucide-react';

interface WatchlistButtonProps {
  isSaved: boolean;
  onToggle: () => void;
  variant?: 'icon' | 'pill';
  ariaLabel?: string;
}

export function WatchlistButton({
  isSaved,
  onToggle,
  variant = 'pill',
  ariaLabel,
}: WatchlistButtonProps) {
  const [animKey, setAnimKey] = useState(0);

  const handleClick = () => {
    if (!isSaved) {
      setAnimKey((k) => k + 1);
    }
    onToggle();
  };

  if (variant === 'icon') {
    return (
      <motion.button
        type="button"
        aria-label={ariaLabel || (isSaved ? 'Remove from My List' : 'Add to My List')}
        whileTap={{ scale: 0.88 }}
        onClick={handleClick}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-visible rounded-lg border border-white/15 bg-white/15 text-white backdrop-blur-md hover:bg-white/25 transition cursor-pointer"
      >
        {/* Expanding Shockwave Ring on Save */}
        <AnimatePresence>
          {animKey > 0 && isSaved && (
            <motion.span
              key={`ring-${animKey}`}
              initial={{ scale: 0.6, opacity: 0.7 }}
              animate={{ scale: 1.75, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-lg border border-white"
            />
          )}
        </AnimatePresence>

        {/* Falling Sparkle dropping into the icon */}
        <AnimatePresence>
          {animKey > 0 && isSaved && (
            <motion.span
              key={`drop-${animKey}`}
              initial={{ y: -22, scale: 0.5, opacity: 0 }}
              animate={{ y: [-22, -4, 2], scale: [0.7, 1.15, 0], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
              className="pointer-events-none absolute z-20 text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>

        {/* Shaking / Morphing Icon */}
        <motion.span
          key={`icon-${animKey}-${isSaved}`}
          animate={
            animKey > 0 && isSaved
              ? {
                  rotate: [0, -18, 15, -10, 6, 0],
                  scale: [1, 1.28, 0.92, 1.12, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 0.48, ease: 'easeOut' }}
          className="relative z-10 flex items-center justify-center"
        >
          {isSaved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
        </motion.span>
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={handleClick}
      className={`relative inline-flex items-center gap-2 overflow-visible rounded-2xl border px-4 py-3 text-sm font-medium backdrop-blur-xl transition cursor-pointer ${
        isSaved
          ? 'border-white/35 bg-white text-zinc-950 shadow-[0_8px_28px_rgba(255,255,255,0.22)]'
          : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
      }`}
    >
      {/* Expanding Pulse Ring */}
      <AnimatePresence>
        {animKey > 0 && isSaved && (
          <motion.span
            key={`pill-ring-${animKey}`}
            initial={{ scale: 0.85, opacity: 0.65 }}
            animate={{ scale: 1.25, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-2xl border border-white"
          />
        )}
      </AnimatePresence>

      {/* Item Dropping Into Bookmark Logo */}
      <span className="relative flex items-center justify-center">
        <AnimatePresence>
          {animKey > 0 && isSaved && (
            <motion.span
              key={`pill-drop-${animKey}`}
              initial={{ y: -20, scale: 0.5, opacity: 0 }}
              animate={{ y: [-20, -2, 2], scale: [0.6, 1.15, 0], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: 'easeInOut' }}
              className="pointer-events-none absolute z-20 text-zinc-950"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </motion.span>
          )}
        </AnimatePresence>

        <motion.span
          key={`pill-icon-${animKey}-${isSaved}`}
          animate={
            animKey > 0 && isSaved
              ? {
                  rotate: [0, -18, 16, -10, 5, 0],
                  scale: [1, 1.32, 0.9, 1.12, 1],
                }
              : { rotate: 0, scale: 1 }
          }
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex items-center justify-center"
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-zinc-950' : ''}`} />
        </motion.span>
      </span>

      <span>{isSaved ? 'In My List' : 'Watchlist'}</span>
    </motion.button>
  );
}
