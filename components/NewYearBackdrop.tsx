'use client';

import React from 'react';

const SPARKLES = [
  { top: '6%', left: '12%', size: 3, delay: '0s' },
  { top: '14%', left: '78%', size: 2.5, delay: '0.8s' },
  { top: '22%', left: '34%', size: 2, delay: '1.4s' },
  { top: '10%', left: '56%', size: 3, delay: '0.4s' },
  { top: '28%', left: '88%', size: 2.5, delay: '1.9s' },
  { top: '38%', left: '8%', size: 2, delay: '1.1s' },
  { top: '45%', left: '66%', size: 2.5, delay: '0.3s' },
  { top: '58%', left: '22%', size: 2, delay: '1.6s' },
  { top: '65%', left: '92%', size: 3, delay: '0.7s' },
  { top: '78%', left: '44%', size: 2, delay: '1.3s' },
];

export function NewYearBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Champagne-gold top ambient aurora */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[380px] w-[820px] rounded-full bg-gradient-to-r from-amber-500/15 via-yellow-200/15 to-amber-500/15 blur-[140px]" />

      {/* Lightweight CSS-twinkling stardust particles */}
      {SPARKLES.map((s, idx) => (
        <span
          key={idx}
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animationDelay: s.delay,
          }}
          className="absolute rounded-full bg-amber-200/70 shadow-[0_0_8px_rgba(253,230,138,0.85)] animate-pulse"
        />
      ))}
    </div>
  );
}
