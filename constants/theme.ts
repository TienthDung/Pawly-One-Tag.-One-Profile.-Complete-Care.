import { Platform, TextStyle } from 'react-native';

/**
 * Pawly Apple HIG Design System Tokens (React Native + TypeScript).
 * Strictly follows iOS semantic color hierarchy, >= 44pt touch targets,
 * clean contrast, and non-bleeding native shadows.
 */
export const PawlyColors = {
  // Brand Orange Accent
  primary: '#F59245',
  primaryPressed: '#D97224',
  primarySoft: '#F9B27A',
  primaryTintLight: 'rgba(245, 146, 69, 0.14)',
  primaryTintDark: 'rgba(245, 146, 69, 0.22)',
  primary50: '#FFF4EB',
  primary100: '#FDE6D4',
  primary200: '#FBD2B2',
  primary300: '#F8BC8C',
  primary400: '#F6A566',
  primary500: '#E67C2E',
  primary700: '#B85A18',
  primaryTextOn: '#FFFFFF',

  // iOS Grouped Semantic Light Palette
  background: '#F2F2F7',
  systemBackground: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#EFEFF4',
  surfaceWarm: '#FFF6EE',
  border: 'rgba(60, 60, 67, 0.12)',
  borderWarm: 'rgba(245, 146, 69, 0.34)',

  // Text & Ink
  inkDark: '#1C1C1E',
  textPrimary: '#1C1C1E',
  textSecondary: '#636366',
  textMuted: '#8E8E93',
  neutral20: '#F2F2F7',
  neutral30: '#E5E5EA',
  neutral40: '#D1D1D6',
  neutral50: '#AEAEB2',

  // Semantic Status (always paired with icon + text label)
  lostBg: 'rgba(255, 59, 48, 0.12)',
  lostText: '#D70015',
  lostBorder: '#FF3B30',
  vetVerifiedBg: 'rgba(52, 199, 89, 0.13)',
  vetVerifiedText: '#1F8A3B',
  ownerEnteredText: '#636366',
  warningBg: 'rgba(255, 149, 0, 0.14)',
  warningText: '#B86200',
  infoBg: 'rgba(0, 122, 255, 0.12)',
  infoText: '#0066D6',

  // Pet Identity Accents
  petAccents: {
    bo: '#F59245',
    mit: '#34C759',
    soc: '#AF52DE',
    corgi: '#F59245',
    golden: '#34C759',
    poodle: '#AF52DE',
    cat: '#007AFF',
  },
  accentPalette: ['#F59245', '#34C759', '#AF52DE', '#007AFF', '#FF2D55', '#5AC8FA'],
} as const;

export const PawlyLayout = {
  minTouchTarget: 44,
  tabletBreakpoint: 768,
  maxContentWidth: 680,
  maxSheetWidth: 540,
  horizontalGutter: 16,
  tabletGutter: 24,
} as const;

export const PawlyRadius = {
  sm: 10,
  md: 12,
  card: 14,
  cardLg: 16,
  lg: 20,
  sheet: 28,
  pill: 999,
} as const;

export const PawlySpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/**
 * Apple HIG Semantic Typography Scale.
 * Uses Regular/Medium/Semibold/Bold only (no Ultralight/Thin/Light).
 */
export const PawlyTypography: Record<string, TextStyle> = {
  largeTitle: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.4 },
  title1: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.3 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.25 },
  title3: { fontSize: 19, lineHeight: 24, fontWeight: '600', letterSpacing: -0.2 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.15 },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400', letterSpacing: -0.1 },
  callout: { fontSize: 15, lineHeight: 20, fontWeight: '500', letterSpacing: -0.1 },
  subheadline: { fontSize: 14, lineHeight: 19, fontWeight: '400' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  caption1: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  caption2: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.1 },
};

export const PawlyShadow = {
  // Content-layer cards in iOS InsetGrouped style stay flat and crisp without heavy shadows
  card: Platform.select({
    web: {} as object,
    ios: {},
    android: { elevation: 0 },
  }),
  floating: Platform.select({
    web: {
      boxShadow: '0px 10px 28px rgba(28, 28, 30, 0.14)',
    } as object,
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 18,
    },
    android: {
      elevation: 6,
    },
  }),
} as const;

/**
 * Kept for temporary compatibility while Clusters 2–4 migrate to PawlyPrimitives.
 */
export const LiquidGlassStyles = {
  bar: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0.5,
    borderColor: PawlyColors.border,
  },
  onOrange: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    borderWidth: 0.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  searchPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 0.5,
    borderColor: PawlyColors.border,
  },
  card: {
    backgroundColor: '#FFFFFF',
  },
} as const;

export function getPawlyPalette(mode: 'light' | 'dark' = 'light') {
  if (mode === 'dark') {
    return {
      mode: 'dark' as const,
      background: '#000000',
      systemBackground: '#000000',
      surface: '#1C1C1C',
      surfaceMuted: '#262626',
      surfaceWarm: 'rgba(245, 146, 69, 0.16)',
      border: 'rgba(255, 255, 255, 0.10)',
      separator: 'rgba(255, 255, 255, 0.10)',
      textPrimary: '#FFFFFF',
      textSecondary: '#A8A8AD',
      textMuted: '#787880',
      inkDark: '#FFFFFF',
      primary: PawlyColors.primary,
      primaryPressed: PawlyColors.primaryPressed,
      primary50: 'rgba(245, 146, 69, 0.18)',
      lostBg: 'rgba(255, 69, 58, 0.18)',
      lostText: '#FF6961',
      lostBorder: '#FF453A',
      vetVerifiedBg: 'rgba(48, 209, 88, 0.18)',
      vetVerifiedText: '#30D158',
      chromeBg: 'rgba(28, 28, 28, 0.94)',
      chromeBorder: 'rgba(255, 255, 255, 0.10)',
    };
  }
  return {
    mode: 'light' as const,
    background: PawlyColors.background,
    systemBackground: PawlyColors.systemBackground,
    surface: PawlyColors.surface,
    surfaceMuted: PawlyColors.surfaceMuted,
    surfaceWarm: PawlyColors.surfaceWarm,
    border: PawlyColors.border,
    separator: PawlyColors.border,
    textPrimary: PawlyColors.textPrimary,
    textSecondary: PawlyColors.textSecondary,
    textMuted: PawlyColors.textMuted,
    inkDark: PawlyColors.inkDark,
    primary: PawlyColors.primary,
    primaryPressed: PawlyColors.primaryPressed,
    primary50: PawlyColors.primary50,
    lostBg: PawlyColors.lostBg,
    lostText: PawlyColors.lostText,
    lostBorder: PawlyColors.lostBorder,
    vetVerifiedBg: PawlyColors.vetVerifiedBg,
    vetVerifiedText: PawlyColors.vetVerifiedText,
    chromeBg: 'rgba(255, 255, 255, 0.94)',
    chromeBorder: 'rgba(60, 60, 67, 0.12)',
  };
}

export const PawlyTheme = {
  colors: PawlyColors,
  layout: PawlyLayout,
  radius: PawlyRadius,
  spacing: PawlySpacing,
  typography: PawlyTypography,
  shadow: PawlyShadow,
  glass: LiquidGlassStyles,
} as const;

export default PawlyTheme;
