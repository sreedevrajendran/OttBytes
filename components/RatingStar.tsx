'use client';

import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarProps {
  className?: string;
}

export function RatingStar({ className = 'h-3.5 w-3.5' }: RatingStarProps) {
  return (
    <span className="relative inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-125 group-hover:-rotate-12">
      <Star
        className={`${className} fill-amber-300 text-amber-300 drop-shadow-[0_0_6px_rgba(252,211,77,0.75)]`}
      />
    </span>
  );
}
