import type { PlatformKey } from '@/types/movie';

export interface OTTPlatformConfig {
  key: PlatformKey;
  name: string;
  shortName: string;
  tmdbProviderId: number;
  logoUrl: string;
  brandColor: string;
  badgeBg: string;
  badgeText: string;
  androidPackage: string;
  playStoreUrl: string;
  appStoreUrl: string;
  buildSearchUrl: (title: string) => string;
}

export const OTT_PLATFORMS: Record<PlatformKey, OTTPlatformConfig> = {
  netflix: {
    key: 'netflix',
    name: 'Netflix',
    shortName: 'Netflix',
    tmdbProviderId: 8,
    logoUrl: 'https://image.tmdb.org/t/p/w154/gkBLKY6aHLKHmlyUlZW21l6hW4X.png',
    brandColor: '#E50914',
    badgeBg: 'bg-[#E50914]/20 border-[#E50914]/40',
    badgeText: 'text-[#ff6b73]',
    androidPackage: 'com.netflix.mediaclient',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.netflix.mediaclient',
    appStoreUrl: 'https://apps.apple.com/in/app/netflix/id363590051',
    buildSearchUrl: (title: string) =>
      `https://www.netflix.com/search?q=${encodeURIComponent(title)}`,
  },
  prime: {
    key: 'prime',
    name: 'Amazon Prime Video',
    shortName: 'Prime Video',
    tmdbProviderId: 119,
    logoUrl: 'https://image.tmdb.org/t/p/w154/hZcSuXWwGHuXFqlxbDa4Vg4ry3S.png',
    brandColor: '#00A8E1',
    badgeBg: 'bg-[#00A8E1]/20 border-[#00A8E1]/40',
    badgeText: 'text-[#5cd1ff]',
    androidPackage: 'com.amazon.avod.thirdpartyclient',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.amazon.avod.thirdpartyclient',
    appStoreUrl:
      'https://apps.apple.com/in/app/amazon-prime-video/id545519333',
    buildSearchUrl: (title: string) =>
      `https://www.primevideo.com/search/ref=atv_nb_sr?phrase=${encodeURIComponent(title)}`,
  },
  hotstar: {
    key: 'hotstar',
    name: 'JioHotstar',
    shortName: 'JioHotstar',
    tmdbProviderId: 2336,
    logoUrl: 'https://image.tmdb.org/t/p/w154/lTVa4HMlQ1geqGOsbjTCTZlUHvH.png',
    brandColor: '#1F80E0',
    badgeBg: 'bg-[#1F80E0]/20 border-[#1F80E0]/40',
    badgeText: 'text-[#74b9ff]',
    androidPackage: 'in.startv.hotstar',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=in.startv.hotstar',
    appStoreUrl: 'https://apps.apple.com/in/app/jiohotstar/id934459219',
    buildSearchUrl: (title: string) =>
      `https://www.hotstar.com/in/explore?search_query=${encodeURIComponent(title)}`,
  },
  sonyliv: {
    key: 'sonyliv',
    name: 'SonyLIV',
    shortName: 'SonyLIV',
    tmdbProviderId: 237,
    logoUrl: 'https://image.tmdb.org/t/p/w154/tacvnnbP2lFnnHE20DfwefuVqZe.png',
    brandColor: '#F59E0B',
    badgeBg: 'bg-[#F59E0B]/20 border-[#F59E0B]/40',
    badgeText: 'text-[#fcd34d]',
    androidPackage: 'com.sonyliv',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.sonyliv',
    appStoreUrl: 'https://apps.apple.com/in/app/sonyliv/id587794258',
    buildSearchUrl: (title: string) =>
      `https://www.sonyliv.com/search/${encodeURIComponent(title)}`,
  },
  zee5: {
    key: 'zee5',
    name: 'ZEE5',
    shortName: 'ZEE5',
    tmdbProviderId: 232,
    logoUrl: 'https://image.tmdb.org/t/p/w154/pfeITyrBqroo4i1L9yuyHOuF8qJ.png',
    brandColor: '#8B5CF6',
    badgeBg: 'bg-[#8B5CF6]/20 border-[#8B5CF6]/40',
    badgeText: 'text-[#c4b5fd]',
    androidPackage: 'com.graymatrix.did',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.graymatrix.did',
    appStoreUrl: 'https://apps.apple.com/in/app/zee5-shows-live-tv-movies/id743691886',
    buildSearchUrl: (title: string) =>
      `https://www.zee5.com/search?q=${encodeURIComponent(title)}`,
  },
  manoramamax: {
    key: 'manoramamax',
    name: 'manoramaMAX',
    shortName: 'manoramaMAX',
    tmdbProviderId: 482,
    logoUrl: 'https://image.tmdb.org/t/p/w154/a6M9cCqPQrvutSwdXGfxRMOXgoD.png',
    brandColor: '#F43F5E',
    badgeBg: 'bg-[#F43F5E]/20 border-[#F43F5E]/40',
    badgeText: 'text-[#fda4af]',
    androidPackage: 'com.mmtv.manoramamax.android',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.mmtv.manoramamax.android',
    appStoreUrl: 'https://apps.apple.com/in/app/manoramamax/id1476442899',
    buildSearchUrl: (title: string) =>
      `https://www.manoramamax.com/search?q=${encodeURIComponent(title)}`,
  },
  sunnxt: {
    key: 'sunnxt',
    name: 'Sun NXT',
    shortName: 'Sun NXT',
    tmdbProviderId: 309,
    logoUrl: 'https://image.tmdb.org/t/p/w154/aOdc0phvarGQPIWe9qTZgKMbuJ1.png',
    brandColor: '#F97316',
    badgeBg: 'bg-[#F97316]/20 border-[#F97316]/40',
    badgeText: 'text-[#fdba74]',
    androidPackage: 'com.suntv.sunnxt',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.suntv.sunnxt',
    appStoreUrl: 'https://apps.apple.com/in/app/sun-nxt/id1244757492',
    buildSearchUrl: (title: string) =>
      `https://www.sunnxt.com/search?q=${encodeURIComponent(title)}`,
  },
  aha: {
    key: 'aha',
    name: 'aha',
    shortName: 'aha',
    tmdbProviderId: 532,
    logoUrl: 'https://image.tmdb.org/t/p/w154/lQfufiZGM4PKayHZrWDADGC1aU3.png',
    brandColor: '#FF6D00',
    badgeBg: 'bg-[#FF6D00]/20 border-[#FF6D00]/40',
    badgeText: 'text-[#ffb74d]',
    androidPackage: 'ahaflix.tv',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=ahaflix.tv',
    appStoreUrl:
      'https://apps.apple.com/in/app/aha-100-local-entertainment/id1488739001',
    buildSearchUrl: (title: string) =>
      `https://www.aha.video/search?q=${encodeURIComponent(title)}`,
  },
  hoichoi: {
    key: 'hoichoi',
    name: 'hoichoi',
    shortName: 'hoichoi',
    tmdbProviderId: 315,
    logoUrl: 'https://image.tmdb.org/t/p/w154/5hRN5rP8flMJ4zE6aVPsBr36Orw.png',
    brandColor: '#E11D48',
    badgeBg: 'bg-[#E11D48]/20 border-[#E11D48]/40',
    badgeText: 'text-[#fda4af]',
    androidPackage: 'com.viewlift.hoichoi',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.viewlift.hoichoi',
    appStoreUrl: 'https://apps.apple.com/in/app/hoichoi/id1277024998',
    buildSearchUrl: (title: string) =>
      `https://www.hoichoi.tv/search?q=${encodeURIComponent(title)}`,
  },
  appletv: {
    key: 'appletv',
    name: 'Apple TV+',
    shortName: 'Apple TV+',
    tmdbProviderId: 350,
    logoUrl: 'https://image.tmdb.org/t/p/w154/aeDW7YrusPzEnc2KJIptzfdxR4F.png',
    brandColor: '#E4E4E7',
    badgeBg: 'bg-white/15 border-white/30',
    badgeText: 'text-white',
    androidPackage: 'com.apple.atve.androidtv.appletv',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=com.apple.atve.androidtv.appletv',
    appStoreUrl: 'https://apps.apple.com/in/app/apple-tv/id1174078549',
    buildSearchUrl: (title: string) =>
      `https://tv.apple.com/in/search?term=${encodeURIComponent(title)}`,
  },
};

export const OTT_PLATFORM_LIST: OTTPlatformConfig[] = Object.values(OTT_PLATFORMS);

export const TMDB_PROVIDER_TO_PLATFORM: Record<number, PlatformKey> = {
  8: 'netflix',
  119: 'prime',
  9: 'prime',
  122: 'hotstar',
  2336: 'hotstar',
  237: 'sonyliv',
  232: 'zee5',
  482: 'manoramamax',
  484: 'manoramamax',
  309: 'sunnxt',
  532: 'aha',
  315: 'hoichoi',
  350: 'appletv',
};

function detectMobilePlatform(): 'android' | 'ios' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  ) {
    return 'ios';
  }
  return 'desktop';
}

function buildAndroidIntentUri(
  movieUrl: string,
  androidPackage: string,
  playStoreUrl: string
): string {
  const cleaned = movieUrl.replace(/^https?:\/\//i, '');
  const scheme = movieUrl.startsWith('http://') ? 'http' : 'https';
  const fallback = encodeURIComponent(playStoreUrl);
  return `intent://${cleaned}#Intent;scheme=${scheme};package=${androidPackage};S.browser_fallback_url=${fallback};end;`;
}

/**
 * Smart cross-platform OTT deep-link & store fallback handler.
 * - Android: launches native app via intent:// URI with S.browser_fallback_url to Play Store.
 * - iOS: opens movie URL and falls back to App Store after ~1.5s if app did not take focus.
 * - Desktop / Web: opens OTT URL in a new tab with noopener,noreferrer.
 */
export function handlePlayMovie(
  movieUrl: string,
  platformKey: PlatformKey
): void {
  if (typeof window === 'undefined') return;

  const platform = OTT_PLATFORMS[platformKey];
  if (!platform) {
    window.open(movieUrl, '_blank', 'noopener,noreferrer');
    return;
  }

  const device = detectMobilePlatform();

  if (device === 'android') {
    const intentUri = buildAndroidIntentUri(
      movieUrl,
      platform.androidPackage,
      platform.playStoreUrl
    );
    window.location.href = intentUri;
    return;
  }

  if (device === 'ios') {
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    const clearFallback = () => {
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', clearFallback);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        clearFallback();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', clearFallback);

    window.location.href = movieUrl;

    fallbackTimer = setTimeout(() => {
      if (!document.hidden) {
        window.location.href = platform.appStoreUrl;
      }
      clearFallback();
    }, 1500);
    return;
  }

  // Desktop / Web (and Tauri webview default external opener)
  window.open(movieUrl, '_blank', 'noopener,noreferrer');
}
