'use client';

import React, { useState } from 'react';
import { OTT_PLATFORMS } from '@/lib/ottRedirect';
import type { PlatformKey } from '@/types/movie';

interface PlatformBadgeProps {
  platformKey: PlatformKey;
  compact?: boolean;
}

export function PlatformBadge({
  platformKey,
  compact = false,
}: PlatformBadgeProps) {
  const config = OTT_PLATFORMS[platformKey];
  const [hasError, setHasError] = useState(false);

  if (!config) return null;

  if (hasError) {
    return (
      <span
        title={config.name}
        aria-label={config.name}
        className={`inline-flex items-center justify-center rounded-lg font-bold text-white ${
          compact ? 'h-5 w-5 text-[10px]' : 'h-7 w-7 text-xs'
        }`}
        style={{ backgroundColor: config.brandColor }}
      >
        {config.shortName.slice(0, 1).toUpperCase()}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={config.logoUrl}
      alt={config.name}
      title={config.name}
      loading="eager"
      decoding="async"
      onError={() => setHasError(true)}
      className={`inline-block shrink-0 rounded-lg object-cover ${
        compact ? 'h-5 w-5' : 'h-7 w-7'
      }`}
    />
  );
}
