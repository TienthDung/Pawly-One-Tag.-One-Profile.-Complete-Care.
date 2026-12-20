import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Image,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { ArrowRight, HeartPulse, ShieldCheck, Users } from 'lucide-react-native';
import { getPawlyPalette, PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

const BANNER_1 = require('@/assets/images/Banner1.png');
const BANNER_2 = require('@/assets/images/Banner2.png');
const BANNER_3 = require('@/assets/images/Banner3.png');

const AUTO_SLIDE_MS = 6000;
const SLIDE_COUNT = 4;
const CARD_HEIGHT = 136;

interface HomeHeroCarouselProps {
  /** Slide 0: the existing Protected / Pets Synced status card */
  statusCard: React.ReactNode;
}

/**
 * Swipeable Hero Carousel on Homepage:
 * - Slide 0: Live Protected / Pets Synced status card
 * - Slide 1: Banner1 — Family Care Sync (warm cream split layout)
 * - Slide 2: Banner2 — Multi-Pet Health Passport (bottom panoramic illustration)
 * - Slide 3: Banner3 — Smart Tag & Lost Mode (peach gradient peeking dog)
 * Auto-advances every 6 seconds and supports manual horizontal swiping.
 */
export function HomeHeroCarousel({ statusCard }: HomeHeroCarouselProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = themeMode === 'dark';
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [cardWidth, setCardWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const isDraggingRef = useRef(false);
  const indexRef = useRef(0);
  indexRef.current = activeIndex;

  const goToSlide = (nextIdx: number) => {
    setActiveIndex(nextIdx);
    if (cardWidth > 0) {
      scrollRef.current?.scrollTo({
        x: nextIdx * cardWidth,
        animated: true,
      });
    }
  };

  useEffect(() => {
    if (cardWidth <= 0) return;
    const timer = setInterval(() => {
      if (isDraggingRef.current) return;
      const next = (indexRef.current + 1) % SLIDE_COUNT;
      goToSlide(next);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardWidth, activeIndex]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - cardWidth) > 1) {
      setCardWidth(w);
    }
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    isDraggingRef.current = false;
    if (cardWidth <= 0) return;
    const nextIdx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
    const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, nextIdx));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  };

  const handleScrollEndDrag = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (cardWidth <= 0) return;
    const nextIdx = Math.round(e.nativeEvent.contentOffset.x / cardWidth);
    const clamped = Math.max(0, Math.min(SLIDE_COUNT - 1, nextIdx));
    if (Platform.OS === 'web') {
      isDraggingRef.current = false;
      setActiveIndex(clamped);
    }
  };

  const openRoute = (href: Href) => {
    triggerHaptic('light');
    router.push(href);
  };

  return (
    <View style={styles.root} onLayout={handleLayout}>
      {cardWidth > 0 ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={cardWidth}
          snapToAlignment="start"
          scrollEventThrottle={16}
          onScrollBeginDrag={() => {
            isDraggingRef.current = true;
          }}
          onScrollEndDrag={handleScrollEndDrag}
          onMomentumScrollEnd={handleMomentumEnd}
          contentContainerStyle={{ width: cardWidth * SLIDE_COUNT }}
        >
          {/* Slide 0: Protected / Pets Synced Card */}
          <View style={{ width: cardWidth, paddingHorizontal: 16 }}>{statusCard}</View>

          {/* Slide 1: Banner1 — Family Care Sync */}
          <View style={{ width: cardWidth, paddingHorizontal: 16 }}>
            <Pressable
              onPress={() => openRoute('/(tabs)/care')}
              style={[
                styles.bannerCard,
                styles.banner1Card,
                isDark && { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <LinearGradient
                colors={isDark ? ['#1C1C1C', '#2B1F16'] : ['#FFFFFF', '#FFF5EA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.banner1TextCol}>
                <View style={styles.kickerRow}>
                  <Users
                    size={12.5}
                    color={isDark ? PawlyColors.primary : PawlyColors.primaryPressed}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={[
                      styles.kickerText,
                      { color: isDark ? PawlyColors.primary : PawlyColors.primaryPressed },
                    ]}
                  >
                    Family Care
                  </Text>
                </View>
                <Text
                  style={[
                    styles.bannerTitleDark,
                    isDark && { color: palette.textPrimary },
                  ]}
                >
                  Care Together
                </Text>
                <Text
                  style={[
                    styles.bannerSubDark,
                    isDark && { color: palette.textSecondary },
                  ]}
                  numberOfLines={2}
                >
                  Share feeding & walks in real time
                </Text>
                <View style={[styles.ctaPill, styles.ctaPillRow]}>
                  <Text style={styles.ctaPillText}>Explore Care</Text>
                  <ArrowRight size={12.5} color="#FFFFFF" strokeWidth={2.6} />
                </View>
              </View>

              <Image
                source={BANNER_1}
                style={styles.banner1Image}
                resizeMode="contain"
              />
            </Pressable>
          </View>

          {/* Slide 2: Banner2 — Multi-Pet Health Passport (panoramic bottom strip) */}
          <View style={{ width: cardWidth, paddingHorizontal: 16 }}>
            <Pressable
              onPress={() => openRoute('/(tabs)/health')}
              style={[
                styles.bannerCard,
                styles.banner2Card,
                isDark && { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <LinearGradient
                colors={isDark ? ['#1C1C1C', '#302016'] : ['#FFFFFF', '#FDEBD9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.banner2TopRow}>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.kickerRow}>
                    <HeartPulse
                      size={12.5}
                      color={isDark ? PawlyColors.primary : PawlyColors.primaryPressed}
                      strokeWidth={2.4}
                    />
                    <Text
                      style={[
                        styles.kickerText,
                        { color: isDark ? PawlyColors.primary : PawlyColors.primaryPressed },
                      ]}
                    >
                      Health Vault
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.bannerTitleDark,
                      isDark && { color: palette.textPrimary },
                    ]}
                  >
                    Every Pet. One App.
                  </Text>
                </View>
                <View
                  style={[
                    styles.banner2Badge,
                    isDark && { backgroundColor: 'rgba(245, 146, 69, 0.2)' },
                  ]}
                >
                  <ArrowRight
                    size={14}
                    color={isDark ? PawlyColors.primary : PawlyColors.primaryPressed}
                    strokeWidth={2.5}
                  />
                </View>
              </View>

              <Image
                source={BANNER_2}
                style={styles.banner2Image}
                resizeMode="contain"
              />
            </Pressable>
          </View>

          {/* Slide 3: Banner3 — Smart Tag & Lost Mode (peeking corgi/shiba) */}
          <View style={{ width: cardWidth, paddingHorizontal: 16 }}>
            <Pressable
              onPress={() => openRoute('/(tabs)/safety')}
              style={[
                styles.bannerCard,
                styles.banner3Card,
                isDark && { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <LinearGradient
                colors={isDark ? ['#1C1C1C', '#342214'] : ['#FFF6EE', '#FFDDC0']}
                start={{ x: 0, y: 0.2 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.banner3TextCol}>
                <View style={styles.kickerRow}>
                  <ShieldCheck
                    size={13}
                    color={isDark ? PawlyColors.primary : PawlyColors.primaryPressed}
                    strokeWidth={2.4}
                  />
                  <Text
                    style={[
                      styles.kickerText,
                      { color: isDark ? PawlyColors.primary : PawlyColors.primaryPressed },
                    ]}
                  >
                    Smart Tag Safety
                  </Text>
                </View>
                <Text
                  style={[
                    styles.bannerTitleDark,
                    isDark && { color: palette.textPrimary },
                  ]}
                >
                  Instant Lost Mode
                </Text>
                <Text
                  style={[
                    styles.bannerSubDark,
                    isDark && { color: palette.textSecondary },
                  ]}
                  numberOfLines={2}
                >
                  One tap locks GPS & collar alerts
                </Text>
                <View style={styles.ctaPill}>
                  <Text style={styles.ctaPillText}>Open Safety</Text>
                </View>
              </View>

              <Image
                source={BANNER_3}
                style={styles.banner3Image}
                resizeMode="contain"
              />
            </Pressable>
          </View>
        </ScrollView>
      ) : (
        <View style={{ paddingHorizontal: 16 }}>{statusCard}</View>
      )}

      {/* Minimal Pagination Dots */}
      <View style={styles.dotsRow}>
        {Array.from({ length: SLIDE_COUNT }).map((_, idx) => {
          const active = idx === activeIndex;
          return (
            <Pressable
              key={idx}
              onPress={() => {
                triggerHaptic('selection');
                goToSlide(idx);
              }}
              hitSlop={6}
              accessibilityLabel={`Slide ${idx + 1}`}
            >
              <View style={[styles.dot, active ? styles.dotActive : styles.dotInactive]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
    gap: 8,
  },
  bannerCard: {
    height: CARD_HEIGHT,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  // Banner 1: Warm Cream Split
  banner1Card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
  },
  banner1TextCol: {
    flex: 1,
    gap: 3,
    paddingRight: 118,
    zIndex: 2,
  },
  banner1Image: {
    position: 'absolute',
    right: -6,
    bottom: -4,
    width: 146,
    height: 138,
  },
  // Banner 2: Soft Mint Panoramic
  banner2Card: {
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  banner2TopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  banner2Badge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner2Image: {
    position: 'absolute',
    left: 6,
    right: 6,
    bottom: -4,
    width: '96%',
    height: 86,
  },
  // Banner 3: Warm Peach Peeking Dog
  banner3Card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
  },
  banner3TextCol: {
    flex: 1,
    gap: 3,
    paddingRight: 110,
    zIndex: 2,
  },
  banner3Image: {
    position: 'absolute',
    right: -12,
    bottom: -14,
    width: 140,
    height: 152,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  kickerText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  bannerTitleDark: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: '#1E1D20',
  },
  bannerTitleGreen: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.35,
    color: '#184A33',
  },
  bannerSubDark: {
    fontSize: 12,
    lineHeight: 16,
    color: '#5E5C60',
    fontWeight: '500',
  },
  ctaInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  ctaTextOrange: {
    fontSize: 12,
    fontWeight: '700',
    color: PawlyColors.primary,
  },
  ctaPillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctaPill: {
    alignSelf: 'flex-start',
    marginTop: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: PawlyColors.primary,
  },
  ctaPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
  dotActive: {
    width: 18,
    backgroundColor: '#FFFFFF',
  },
  dotInactive: {
    width: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.48)',
  },
});

export default HomeHeroCarousel;
