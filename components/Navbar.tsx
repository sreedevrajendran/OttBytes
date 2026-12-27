'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  Flame,
  Globe,
  Home,
  Search,
  SlidersHorizontal,
  Tv,
  User,
  X,
} from 'lucide-react';
import { PlatformBadge } from '@/components/PlatformBadge';
import { BOTTOM_PILL_SPRING, SPRING_CONFIG } from '@/lib/motion';
import { OTT_PLATFORM_LIST } from '@/lib/ottRedirect';
import {
  LANGUAGE_OPTIONS,
  type LanguageFilter,
  type PlatformFilter,
} from '@/types/movie';

export type NavSection = 'home' | 'new-hot' | 'filters' | 'my-list';
export type ReleaseTab = 'now' | 'upcoming';

interface NavbarProps {
  selectedLanguage: LanguageFilter;
  onSelectLanguage: (lang: LanguageFilter) => void;
  selectedPlatform: PlatformFilter;
  onSelectPlatform: (platform: PlatformFilter) => void;
  releaseTab: ReleaseTab;
  onSelectReleaseTab: (tab: ReleaseTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  savedCount: number;
  isNewYear?: boolean;
  newYearTarget?: number;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export function Navbar({
  selectedLanguage,
  onSelectLanguage,
  selectedPlatform,
  onSelectPlatform,
  releaseTab,
  onSelectReleaseTab,
  searchQuery,
  onSearchChange,
  activeNav,
  onSelectNav,
  savedCount,
  isNewYear = false,
  newYearTarget = 2027,
  searchInputRef,
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavHidden, setIsNavHidden] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 24);

      if (y <= 24) {
        setIsNavHidden(false);
      } else if (y < lastScrollY.current - 4) {
        // Scrolling up -> hide navbar
        setIsNavHidden(true);
      } else if (y > lastScrollY.current + 4) {
        // Scrolling down -> show navbar
        setIsNavHidden(false);
      }

      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchExpanded(true);
        setTimeout(() => searchInputRef.current?.focus(), 60);
      } else if (e.key === 'Escape') {
        if (isProfileOpen) setIsProfileOpen(false);
        if (isSearchExpanded) {
          setIsSearchExpanded(false);
          searchInputRef.current?.blur();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchExpanded, isProfileOpen, searchInputRef]);

  useEffect(() => {
    if (!isProfileOpen && !isSearchExpanded) return;
    const onClickOutside = (e: MouseEvent) => {
      if (
        isProfileOpen &&
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setIsProfileOpen(false);
      }
      if (
        isSearchExpanded &&
        searchPanelRef.current &&
        !searchPanelRef.current.contains(e.target as Node)
      ) {
        setIsSearchExpanded(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [isProfileOpen, isSearchExpanded]);

  const openSearch = () => {
    setIsSearchExpanded(true);
    setTimeout(() => searchInputRef.current?.focus(), 60);
  };

  const dockItems: {
    key: NavSection;
    label: string;
    icon: typeof Home;
    badge?: number;
  }[] = [
    { key: 'home', label: 'Home', icon: Home },
    { key: 'new-hot', label: 'New & Hot', icon: Flame },
    { key: 'filters', label: 'Filter & Browse', icon: SlidersHorizontal },
    {
      key: 'my-list',
      label: 'My List',
      icon: Bookmark,
      badge: savedCount > 0 ? savedCount : undefined,
    },
  ];

  const shouldHideTopNav =
    isNavHidden && !isSearchExpanded && !isProfileOpen && !searchQuery;

  return (
    <>
      {/* Floating Top Pill (Logo + Search + Profile) */}
      <motion.header
        animate={{
          y: shouldHideTopNav ? -90 : 0,
          opacity: shouldHideTopNav ? 0 : 1,
        }}
        transition={SPRING_CONFIG}
        className="sticky top-3 z-40 px-3 pt-[env(safe-area-inset-top)] pointer-events-none"
      >
        <div
          ref={searchPanelRef}
          className="mx-auto max-w-xl pointer-events-auto"
        >
          <div
            className={`flex items-center justify-between gap-2 rounded-full border px-2.5 py-1.5 backdrop-blur-2xl transition-all duration-300 ${
              isNewYear
                ? 'border-amber-300/25 bg-[#141416]/85 shadow-[0_12px_40px_rgba(245,158,11,0.14)]'
                : isScrolled
                ? 'border-white/20 bg-[#0B0B0D]/90 shadow-[0_14px_44px_rgba(0,0,0,0.85)]'
                : 'border-white/15 bg-[#141416]/75 shadow-[0_10px_32px_rgba(0,0,0,0.55)]'
            }`}
          >
            {/* 1. Left: App Name Only (+ subtle New Year badge when active) */}
            <button
              type="button"
              onClick={() => onSelectNav('home')}
              className="flex items-center gap-1.5 shrink-0 rounded-full px-3 py-1 cursor-pointer hover:bg-white/10 transition"
            >
              <span className="text-sm font-bold tracking-tight text-white">
                ottbytes
              </span>
              {isNewYear && (
                <span className="rounded-full border border-amber-300/35 bg-amber-300/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-amber-200">
                  {newYearTarget}
                </span>
              )}
            </button>

            {/* 2. Center: Search Pill */}
            <div className="flex flex-1 justify-center">
              <AnimatePresence mode="wait" initial={false}>
                {isSearchExpanded || searchQuery ? (
                  <motion.div
                    key="search-expanded"
                    initial={{ scale: 0.96, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.96, opacity: 0.8 }}
                    transition={SPRING_CONFIG}
                    className="relative flex h-8 w-full items-center"
                  >
                    <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-300" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Search movies..."
                      aria-label="Search movies"
                      className="h-8 w-full rounded-full border border-white/20 bg-white/10 pl-8 pr-7 text-xs text-white placeholder:text-zinc-400 focus:border-white/40 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange('');
                        setIsSearchExpanded(false);
                      }}
                      aria-label="Clear search"
                      className="absolute right-1.5 rounded-full p-1 text-zinc-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </motion.div>
                ) : (
                  <button
                    type="button"
                    onClick={openSearch}
                    className="flex h-8 w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-3 text-xs text-zinc-300 hover:bg-white/15 hover:text-white transition cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
                    <span className="truncate">Search movies...</span>
                  </button>
                )}
              </AnimatePresence>
            </div>

            {/* 3. Right: Profile Button */}
            <div ref={profileMenuRef} className="relative shrink-0">
              <button
                type="button"
                aria-label="User profile, region, and watchlist"
                aria-expanded={isProfileOpen}
                onClick={() => setIsProfileOpen((prev) => !prev)}
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-[#E50914] to-zinc-800 text-white shadow-md hover:brightness-110 active:scale-95 transition cursor-pointer"
              >
                <User className="h-4 w-4" />
                {savedCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold leading-none text-black">
                    {savedCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={SPRING_CONFIG}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-white/15 bg-[#141416]/95 p-2 shadow-2xl backdrop-blur-xl z-50"
                  >
                    <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
                      <div className="flex items-center gap-2 text-xs text-zinc-300">
                        <Globe className="h-3.5 w-3.5 text-zinc-400" />
                        <span>Streaming Region</span>
                      </div>
                      <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        IN
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        onSelectNav('my-list');
                      }}
                      className="mt-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Bookmark className="h-3.5 w-3.5 text-[#E50914]" />
                        <span>Saved Watchlist</span>
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white">
                        {savedCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileOpen(false);
                        onSelectNav('home');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                      <Tv className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Reset Preferences</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Search-Attached Quick Filter Drawer (appears when Search is clicked) */}
          <AnimatePresence>
            {isSearchExpanded && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="mt-2.5 rounded-2xl border border-white/15 bg-[#141416]/95 p-3 shadow-2xl backdrop-blur-xl space-y-2.5"
              >
                {/* Release & Language Quick Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => onSelectReleaseTab('now')}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition cursor-pointer ${
                      releaseTab === 'now'
                        ? 'bg-white text-black border-white font-semibold'
                        : 'border-white/20 text-zinc-300 hover:border-white/45'
                    }`}
                  >
                    Now Streaming
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectReleaseTab('upcoming')}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition cursor-pointer ${
                      releaseTab === 'upcoming'
                        ? 'bg-white text-black border-white font-semibold'
                        : 'border-white/20 text-zinc-300 hover:border-white/45'
                    }`}
                  >
                    Upcoming
                  </button>
                  {LANGUAGE_OPTIONS.map((lang) => {
                    const isActive = selectedLanguage === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => onSelectLanguage(lang.code)}
                        className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition cursor-pointer ${
                          isActive
                            ? 'bg-white text-black border-white font-semibold'
                            : 'border-white/20 text-zinc-300 hover:border-white/45'
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>

                {/* Logo-Only OTT Platform Filter Strip */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectPlatform('all')}
                    className={`shrink-0 rounded-xl border px-2.5 py-1 text-[11px] transition cursor-pointer ${
                      selectedPlatform === 'all'
                        ? 'bg-white text-black border-white font-semibold'
                        : 'border-white/15 text-zinc-300 hover:border-white/40'
                    }`}
                  >
                    All OTT
                  </button>
                  {OTT_PLATFORM_LIST.map((platform) => {
                    const isActive = selectedPlatform === platform.key;
                    return (
                      <button
                        key={platform.key}
                        type="button"
                        onClick={() =>
                          onSelectPlatform(isActive ? 'all' : platform.key)
                        }
                        aria-label={platform.name}
                        title={platform.name}
                        className={`shrink-0 rounded-xl transition cursor-pointer ${
                          isActive
                            ? 'ring-2 ring-white bg-white/15'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <PlatformBadge platformKey={platform.key} compact />
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Clean Icon-Only Floating Bottom Pill Bar */}
      <nav
        aria-label="Bottom pill navigation"
        className={`fixed bottom-[calc(0.875rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#141416]/90 backdrop-blur-xl border shadow-2xl px-2 py-1.5 ${
          isNewYear ? 'border-amber-300/25' : 'border-white/10'
        }`}
      >
        <div className="flex items-center gap-1">
          {dockItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.key;
            return (
              <motion.button
                key={item.key}
                type="button"
                aria-label={item.label}
                title={item.label}
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectNav(item.key)}
                className={`relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3.5 transition-all active:scale-95 cursor-pointer ${
                  isActive
                    ? isNewYear
                      ? 'text-amber-200'
                      : 'text-white'
                    : 'text-[#9CA3AF] hover:text-zinc-200'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-pill-active"
                    transition={BOTTOM_PILL_SPRING}
                    className={`absolute inset-0 rounded-full border ${
                      isNewYear
                        ? 'bg-amber-300/15 border-amber-300/35 shadow-[0_2px_14px_rgba(251,191,36,0.2)]'
                        : 'bg-white/15 border-white/20 shadow-[0_2px_14px_rgba(255,255,255,0.12)]'
                    }`}
                  />
                )}
                <motion.span
                  key={item.key === 'my-list' ? `mylist-${savedCount}` : item.key}
                  animate={
                    item.key === 'my-list' && savedCount > 0
                      ? {
                          rotate: [0, -16, 14, -8, 4, 0],
                          scale: [1, 1.25, 0.95, 1.1, 1],
                        }
                      : undefined
                  }
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="relative z-10 flex items-center justify-center"
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                </motion.span>
                {item.badge !== undefined && (
                  <span className="absolute top-1.5 right-1.5 z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold leading-none text-black">
                    {item.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
