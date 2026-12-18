import { Platform } from 'react-native';

export const PawlyColors = {
  // Primary Orange Scale (Main active softened to #F7A464 for comfortable viewing)
  primary: '#F7A464',
  primaryPressed: '#F59245',
  primary50: '#FDE9DA',
  primary100: '#FCDBC1',
  primary200: '#FAC9A2',
  primary300: '#F8B683',
  primary400: '#F7A464',
  primary500: '#F59245',

  // Neutral Scale (10% -> 50%)
  neutral10: '#FFFFFF',
  neutral20: '#F5F4F6',
  neutral30: '#E7E6EA',
  neutral40: '#D6D5DC',
  neutral50: '#888789',

  // Semantic Aliases
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: '#F5F4F6',
  surfaceWarm: '#FDE9DA',
  border: '#E7E6EA',
  borderWarm: '#FAC9A2',

  // Gradients
  gradient: ['#F7A464', '#F8B683', '#FCDBC1', '#FFFFFF'] as const,
  splashGradient: ['#FDE9DA', '#F8B683', '#F7A464'] as const,
  primarySoft: '#FDE9DA',
  primaryTextOn: '#FFFFFF',
  inkDark: '#1E1D20',

  // Typography
  textPrimary: '#1E1D20',
  textSecondary: '#68676B',
  textMuted: '#888789',

  // Semantic Status ONLY
  vetVerifiedBg: '#EBFBEE',
  vetVerifiedText: '#2B8A3E',
  ownerEnteredBg: '#F5F4F6',
  ownerEnteredText: '#68676B',
  lostBg: '#FFF0F0',
  lostBorder: '#E5484D',
  lostText: '#E5484D',

  // Multi-Pet Identification Accents
  petAccents: {
    bo: '#F7A464',
    mit: '#F59245',
    soc: '#F8B683',
  },
  accentPalette: ['#F7A464', '#F59245', '#F8B683', '#FAC9A2', '#1E1D20', '#888789'] as const,
} as const;

export const PawlyRadius = {
  sm: 12,
  md: 16,
  card: 22,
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

export const LiquidGlassStyles = {
  bar: Platform.select({
    web: {
      backgroundImage:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.85), rgba(253, 233, 218, 0.55))',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.7)',
      WebkitBackdropFilter: 'blur(16px)',
      backdropFilter: 'blur(16px)',
      boxShadow: '0px 10px 28px rgba(30, 29, 32, 0.09)',
    } as object,
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderWidth: 1,
      borderColor: '#E7E6EA',
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.09,
      shadowRadius: 16,
      elevation: 6,
    },
  }),
  onOrange: Platform.select({
    web: {
      backgroundImage:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.34), rgba(255, 255, 255, 0.14))',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.48)',
      WebkitBackdropFilter: 'blur(14px)',
      backdropFilter: 'blur(14px)',
      boxShadow: '0px 6px 16px rgba(30, 29, 32, 0.08)',
    } as object,
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.24)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.48)',
    },
  }),
  searchPill: Platform.select({
    web: {
      backgroundImage:
        'linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(255, 255, 255, 0.88))',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.85)',
      WebkitBackdropFilter: 'blur(14px)',
      backdropFilter: 'blur(14px)',
      boxShadow: '0px 8px 22px rgba(30, 29, 32, 0.08)',
    } as object,
    default: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#E7E6EA',
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 4,
    },
  }),
  card: Platform.select({
    web: {
      backgroundImage:
        'linear-gradient(145deg, rgba(255, 255, 255, 0.94), rgba(253, 233, 218, 0.36))',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.85)',
      WebkitBackdropFilter: 'blur(16px)',
      backdropFilter: 'blur(16px)',
      boxShadow: '0px 10px 26px rgba(30, 29, 32, 0.08)',
    } as object,
    default: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#E7E6EA',
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 4,
    },
  }),
} as const;

export const PawlyShadow = {
  card: Platform.select({
    web: {
      boxShadow: '0px 8px 24px rgba(30, 29, 32, 0.08)',
    } as object,
    default: {
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 14,
      elevation: 4,
    },
  }),
  floating: Platform.select({
    web: {
      boxShadow: '0px 12px 28px rgba(30, 29, 32, 0.16)',
    } as object,
    default: {
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.16,
      shadowRadius: 18,
      elevation: 7,
    },
  }),
} as const;

export function getPawlyPalette(mode: 'light' | 'dark' = 'light') {
  if (mode === 'dark') {
    return {
      mode: 'dark' as const,
      background: '#0E0E11',
      surface: '#17171C',
      surfaceMuted: '#222228',
      surfaceWarm: 'rgba(247, 164, 100, 0.16)',
      border: '#2B2B34',
      textPrimary: '#F5F4F6',
      textSecondary: '#A8A7AE',
      textMuted: '#78777E',
      inkDark: '#F5F4F6',
      primary: PawlyColors.primary,
      primaryPressed: PawlyColors.primaryPressed,
      primary50: 'rgba(247, 164, 100, 0.16)',
      lostBg: 'rgba(229, 72, 77, 0.14)',
      lostText: '#FF7D85',
      lostBorder: PawlyColors.lostBorder,
      vetVerifiedBg: 'rgba(43, 138, 62, 0.16)',
      vetVerifiedText: '#6CE085',
    };
  }
  return {
    mode: 'light' as const,
    background: PawlyColors.background,
    surface: PawlyColors.surface,
    surfaceMuted: PawlyColors.surfaceMuted,
    surfaceWarm: PawlyColors.surfaceWarm,
    border: PawlyColors.border,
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
  };
}

export const PawlyTheme = {
  colors: PawlyColors,
  radius: PawlyRadius,
  spacing: PawlySpacing,
  shadow: PawlyShadow,
  glass: LiquidGlassStyles,
} as const;

export default PawlyTheme;
