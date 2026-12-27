export type LanguageCode = 'ml' | 'ta' | 'hi' | 'te' | 'kn' | 'bn' | 'mr' | 'en';

export type LanguageFilter = 'all' | LanguageCode;

export type PlatformKey =
  | 'netflix'
  | 'prime'
  | 'hotstar'
  | 'sonyliv'
  | 'zee5'
  | 'manoramamax'
  | 'sunnxt'
  | 'aha'
  | 'hoichoi'
  | 'appletv';

export type PlatformFilter = 'all' | PlatformKey;

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface OTTProvider {
  key: PlatformKey;
  name: string;
  deepLinkUrl: string;
}

export interface Movie {
  id: number;
  title: string;
  originalTitle?: string;
  releaseYear: number;
  runtimeMinutes: number | null;
  genres: string[];
  language: LanguageCode;
  languageLabel: string;
  rating: number;
  voteCount?: number;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  ambientColor: string;
  cast: CastMember[];
  platforms: OTTProvider[];
  trailerUrl?: string | null;
  isFeatured?: boolean;
  isUpcoming?: boolean;
  expectedOttDate?: string;
  ottReleaseNote?: string;
}

export interface LanguageOption {
  code: LanguageFilter;
  label: string;
  nativeLabel?: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'all', label: 'All Languages' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
];

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  ml: 'Malayalam',
  ta: 'Tamil',
  hi: 'Hindi',
  te: 'Telugu',
  kn: 'Kannada',
  bn: 'Bengali',
  mr: 'Marathi',
  en: 'English',
};
