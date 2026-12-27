'use client';

import React, { useState } from 'react';
import { Film } from 'lucide-react';

interface SafeImageProps {
  src: string | null;
  alt: string;
  className?: string;
  ambientColor?: string;
  variant?: 'poster' | 'backdrop' | 'avatar';
  subtitle?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  ambientColor = '#6366f1',
  variant = 'poster',
  subtitle,
  priority = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    if (variant === 'avatar') {
      const initials = alt
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');

      return (
        <div
          className={`flex items-center justify-center bg-gradient-to-br from-white/15 to-white/5 text-white/80 font-semibold select-none ${className}`}
          aria-label={alt}
        >
          {initials || '?'}
        </div>
      );
    }

    return (
      <div
        className={`relative overflow-hidden flex flex-col justify-end p-4 pb-12 select-none ${className}`}
        style={{
          background: `radial-gradient(circle at 28% 20%, ${ambientColor}55 0%, ${ambientColor}18 42%, #09090b 95%), linear-gradient(160deg, #18181b 0%, #09090b 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full blur-3xl opacity-45"
          style={{ backgroundColor: ambientColor }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:18px_18px] opacity-35" />

        {variant === 'poster' && (
          <div className="relative z-10 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/75 backdrop-blur-md border border-white/10">
              <Film className="h-3 w-3" />
              <span>{subtitle || 'OTT'}</span>
            </div>
            <p className="text-base sm:text-lg font-semibold tracking-tight text-white/95 line-clamp-3 leading-snug">
              {alt}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
