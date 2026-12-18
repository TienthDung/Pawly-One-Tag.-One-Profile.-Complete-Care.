import { Platform } from 'react-native';

export const PawlyColors = {
  // User-Specified Main & Primary Orange Scale (Light -> Dark)
  primary: '#F59245',
  primaryPressed: '#E38034',
  primary50: '#FDE9DA',
  primary100: '#FCDBC1',
  primary200: '#FAC9A2',
  primary300: '#F8B683',
  primary400: '#F7A464',
  primary500: '#F59245',

  // User-Specified Neutral Scale (10% -> 50%)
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
  gradient: ['#F59245', '#F8B683', '#FCDBC1', '#FFFFFF'] as const,
  splashGradient: ['#FDE9DA', '#F8B683', '#F59245'] as const,
  primarySoft: '#FDE9DA',
  primaryTextOn: '#FFFFFF',
  inkDark: '#1E1D20',

  // Typography
  textPrimary: '#1E1D20',
  textSecondary: '#888789',
  textMuted: '#A8A7AC',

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
    bo: '#F59245',
    mit: '#F7A464',
    soc: '#F8B683',
  },
  accentPalette: ['#F59245', '#F7A464', '#F8B683', '#FAC9A2', '#1E1D20', '#888789'] as const,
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
      backgroundColor: 'rgba(255, 255, 255, 0.54)',
      borderWidth: 1.25,
      borderColor: 'rgba(255, 255, 255, 0.82)',
      backdropFilter: 'blur(32px) saturate(210%)',
      boxShadow:
        '0px 14px 36px rgba(30, 29, 32, 0.10), inset 0px 1.5px 1px rgba(255, 255, 255, 0.85), inset 0px -1px 2px rgba(245, 146, 69, 0.10)',
    } as object,
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.72)',
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.88)',
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 20,
      elevation: 8,
    },
  }),
  onOrange: Platform.select({
    web: {
      backgroundColor: 'rgba(255, 255, 255, 0.22)',
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.62)',
      backdropFilter: 'blur(24px) saturate(200%)',
      boxShadow:
        'inset 0px 1.5px 1px rgba(255, 255, 255, 0.72), 0px 8px 20px rgba(245, 146, 69, 0.18)',
    } as object,
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.26)',
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.65)',
    },
  }),
  searchPill: Platform.select({
    web: {
      backgroundColor: 'rgba(255, 255, 255, 0.30)',
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.68)',
      backdropFilter: 'blur(26px) saturate(200%)',
      boxShadow:
        'inset 0px 1.5px 1px rgba(255, 255, 255, 0.78), 0px 8px 22px rgba(30, 29, 32, 0.06)',
    } as object,
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.38)',
      borderWidth: 1.2,
      borderColor: 'rgba(255, 255, 255, 0.72)',
    },
  }),
  card: Platform.select({
    web: {
      backgroundColor: 'rgba(255, 255, 255, 0.66)',
      borderWidth: 1.25,
      borderColor: 'rgba(255, 255, 255, 0.88)',
      backdropFilter: 'blur(28px) saturate(205%)',
      boxShadow:
        '0px 12px 32px rgba(30, 29, 32, 0.07), inset 0px 1.5px 1px rgba(255, 255, 255, 0.92), inset 0px -1px 2px rgba(245, 146, 69, 0.08)',
    } as object,
    default: {
      backgroundColor: 'rgba(255, 255, 255, 0.85)',
      borderWidth: 1.2,
      borderColor: '#FFFFFF',
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.07,
      shadowRadius: 16,
      elevation: 4,
    },
  }),
} as const;

export const PawlyShadow = {
  card: Platform.select({
    web: {
      boxShadow: '0px 6px 22px rgba(30, 29, 32, 0.05)',
    },
    default: {
      shadowColor: '#1E1D20',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
      elevation: 2,
    },
  }),
  floating: Platform.select({
    web: {
      boxShadow: '0px 10px 26px rgba(245, 146, 69, 0.34)',
    },
    default: {
      shadowColor: '#F59245',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.3,
      shadowRadius: 16,
      elevation: 6,
    },
  }),
} as const;

export const PawlyTheme = {
  colors: PawlyColors,
  radius: PawlyRadius,
  spacing: PawlySpacing,
  shadow: PawlyShadow,
  glass: LiquidGlassStyles,
} as const;

export default PawlyTheme;
