import { Platform } from 'react-native';

export const PawlyColors = {
  // Core Warm Neutral Surfaces (Image 1 & 2 inspired)
  background: '#FFFBF5',
  surface: '#FFFFFF',
  surfaceMuted: '#F5F1EC',
  surfaceWarm: '#FFF0E2',
  border: '#EFE9E2',
  borderWarm: '#FFD8B5',

  // Primary & Dark Espresso Ink
  gradient: ['#FFE0B8', '#FFA066'] as const,
  primary: '#E07A38',
  primaryPressed: '#C96728',
  primarySoft: '#FFF0E2',
  primaryTextOn: '#FFFFFF',
  inkDark: '#1E1B18',

  // Typography
  textPrimary: '#1E1B18',
  textSecondary: '#7A726B',
  textMuted: '#ABA299',

  // Semantic Status ONLY (never decorative)
  vetVerifiedBg: '#EBFBEE',
  vetVerifiedText: '#2B8A3E',
  ownerEnteredBg: '#F5F1EC',
  ownerEnteredText: '#6E655E',
  lostBg: '#FFF0F0',
  lostBorder: '#E5484D',
  lostText: '#E5484D',

  // Multi-Pet Identification Accents (used strictly for pet rings/dots)
  petAccents: {
    bo: '#E07A38',
    mit: '#2A9D8F',
    soc: '#7C6CF0',
  },
  accentPalette: ['#E07A38', '#2A9D8F', '#7C6CF0', '#D97706', '#1E1B18', '#E5484D'] as const,
} as const;

export const PawlyRadius = {
  sm: 10,
  md: 14,
  card: 20,
  cardLg: 26,
  pill: 999,
} as const;

export const PawlySpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const PawlyShadow = {
  card: Platform.select({
    web: {
      boxShadow: '0px 4px 18px rgba(30, 27, 24, 0.05)',
    },
    default: {
      shadowColor: '#1E1B18',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
      elevation: 2,
    },
  }),
  floating: Platform.select({
    web: {
      boxShadow: '0px 10px 24px rgba(30, 27, 24, 0.12)',
    },
    default: {
      shadowColor: '#1E1B18',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 16,
      elevation: 5,
    },
  }),
} as const;

export const PawlyTheme = {
  colors: PawlyColors,
  radius: PawlyRadius,
  spacing: PawlySpacing,
  shadow: PawlyShadow,
} as const;

export default PawlyTheme;
