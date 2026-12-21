import React, { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AlertTriangle,
  ArrowUp,
  BatteryCharging,
  CornerUpRight,
  ExternalLink,
  Map as MapIcon,
  Navigation,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { getFakePetTelemetry, FakePetTelemetry } from '@/components/PetLocationMap';
import { playSmartTagChime } from '@/components/SmartTagSheet';
import { LostPinOverlay } from '@/components/LostPinModal';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
} from '@/constants/theme';
import { PetProfile, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

const USER_POS = { xPercent: 20, yPercent: 52 };

function toSvgCoords(xPct: number, yPct: number) {
  return {
    x: (xPct / 100) * 400,
    y: (yPct / 100) * 520,
  };
}

function buildStreetRoutePath(target: FakePetTelemetry): {
  pathD: string;
  etaMins: number;
  meters: number;
  nextTurn: string;
} {
  const start = toSvgCoords(USER_POS.xPercent, USER_POS.yPercent);
  const end = toSvgCoords(target.xPercent, target.yPercent);

  const mid1 = { x: start.x, y: 260 };
  const mid2 = { x: end.x, y: 260 };

  const pathD = [
    `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`,
    `L ${mid1.x.toFixed(1)} ${mid1.y.toFixed(1)}`,
    `L ${mid2.x.toFixed(1)} ${mid2.y.toFixed(1)}`,
    `L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
  ].join(' ');

  const dx = Math.abs(end.x - start.x);
  const dy = Math.abs(end.y - start.y);
  const meters = Math.max(18, Math.round((dx + dy) * 0.48));
  const etaMins = Math.max(1, Math.round(meters / 65));
  const turnDir = end.x >= start.x ? 'right' : 'left';
  const nextTurn = `Head north, then turn ${turnDir} toward ${target.areaLabel.split(',')[0]}`;

  return { pathD, etaMins, meters, nextTurn };
}

function MapPetMarker({
  pet,
  telemetry,
  isFocused,
  isRinging,
  onPress,
}: {
  pet: PetProfile;
  telemetry: FakePetTelemetry;
  isFocused: boolean;
  isRinging: boolean;
  onPress: () => void;
}) {
  const pulse = useSharedValue(1);
  const sonar = useSharedValue(0.8);

  useEffect(() => {
    if (pet.lostMode || isFocused || isRinging) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.38, { duration: isRinging ? 420 : 950 }),
          withTiming(1, { duration: isRinging ? 420 : 950 })
        ),
        -1,
        false
      );
    } else {
      pulse.value = withTiming(1, { duration: 180 });
    }
  }, [pet.lostMode, isFocused, isRinging, pulse]);

  useEffect(() => {
    if (isRinging) {
      sonar.value = withRepeat(
        withSequence(
          withTiming(2.15, { duration: 680 }),
          withTiming(0.85, { duration: 10 })
        ),
        -1,
        false
      );
    } else {
      sonar.value = withTiming(0.8, { duration: 150 });
    }
  }, [isRinging, sonar]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: isRinging ? 0.45 : pet.lostMode ? 0.36 : isFocused ? 0.25 : 0.12,
  }));

  const sonarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sonar.value }],
    opacity: isRinging ? 0.35 : 0,
  }));

  const ringColor = pet.lostMode
    ? PawlyColors.lostBorder
    : isFocused
    ? '#FFFFFF'
    : 'rgba(255,255,255,0.92)';

  const haloColor = pet.lostMode
    ? PawlyColors.lostBorder
    : '#007AFF';

  return (
    <Pressable
      onPress={() => {
        triggerHaptic('selection');
        onPress();
      }}
      style={[
        styles.markerAnchor,
        {
          left: `${telemetry.xPercent}%`,
          top: `${telemetry.yPercent}%`,
          zIndex: isFocused || isRinging ? 25 : 12,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Focus ${pet.name} on map`}
    >
      <Animated.View
        style={[
          styles.sonarRing,
          { borderColor: haloColor, backgroundColor: haloColor },
          sonarStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.pulseRing,
          { backgroundColor: haloColor },
          pulseStyle,
        ]}
      />
      <View
        style={[
          styles.pinBubble,
          PawlyShadow.floating,
          {
            backgroundColor: ringColor,
            transform: [{ scale: isFocused ? 1.14 : 0.92 }],
          },
        ]}
      >
        <PetAvatar
          avatarUri={pet.avatarUri}
          presetAvatar={pet.presetAvatar}
          avatarIcon={pet.avatarIcon}
          accentColor={pet.lostMode ? PawlyColors.lostBorder : pet.accentColor}
          size={isFocused ? 46 : 36}
          ringWidth={isFocused ? 2 : 1.5}
        />
      </View>
      <View style={styles.pinPointer} />
    </Pressable>
  );
}

/**
 * Apple Find My iOS Full-Screen Pet Map:
 * - Clean full-bleed map without top "Find My Pet" clutter or unnecessary badges
 * - Top-right Apple Maps stacked capsule (Map Style / Recenter)
 * - Slide-up draggable grouped sheet with pet avatar, location, battery, Play Sound, Directions & Lost Mode
 */
export default function PetFindMyMapScreen() {
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();
  const { petId: initialPetId } = useLocalSearchParams<{ petId?: string }>();

  const { pets, toggleLostMode, settings } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const isDark = settings.themeMode === 'dark';

  const activePets = useMemo(() => pets.filter((p) => !p.archived), [pets]);
  const [focusedPetId, setFocusedPetId] = useState<string>(() => {
    if (initialPetId && activePets.some((p) => p.id === initialPetId)) {
      return initialPetId;
    }
    return activePets[0]?.id ?? 'pet-bo';
  });

  const [ringingPetId, setRingingPetId] = useState<string | null>(null);
  const [directionsActive, setDirectionsActive] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [sheetCollapsed, setSheetCollapsed] = useState(false);
  const [altMapTint, setAltMapTint] = useState(false);

  const ringLoopRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ringTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const capsuleScrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const focusedPet =
    activePets.find((p) => p.id === focusedPetId) ?? activePets[0];
  const focusedIdx = focusedPet
    ? Math.max(0, activePets.findIndex((p) => p.id === focusedPet.id))
    : 0;
  const telemetry = focusedPet
    ? getFakePetTelemetry(focusedPet, focusedIdx)
    : null;

  const routeInfo = useMemo(
    () => (telemetry ? buildStreetRoutePath(telemetry) : null),
    [telemetry]
  );

  // Slide-up sheet geometry (natural content height — zero extra whitespace)
  const safeBottom = Math.max(insets.bottom, 12);
  const sheetTranslateY = useSharedValue(420);
  const sheetScale = useSharedValue(0.96);
  const capsuleTranslateY = useSharedValue(0);
  const capsuleScale = useSharedValue(1);
  const navBannerY = useSharedValue(-160);
  const navSheetY = useSharedValue(260);
  const hasMountedRef = useRef(false);
  const prevDirectionsRef = useRef(false);

  const arrivalTimeLabel = useMemo(() => {
    const mins = routeInfo?.etaMins ?? 2;
    const d = new Date(Date.now() + mins * 60000);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }, [routeInfo?.etaMins]);

  // Owner blue dot pulse
  const userPulse = useSharedValue(1);
  useEffect(() => {
    userPulse.value = withRepeat(
      withSequence(
        withTiming(1.75, { duration: 1400, easing: Easing.out(Easing.cubic) }),
        withTiming(1, { duration: 10 })
      ),
      -1,
      false
    );
  }, [userPulse]);

  const userPulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: userPulse.value }],
    opacity: 2 - userPulse.value,
  }));

  useEffect(() => {
    const smoothIn = Easing.bezier(0.16, 1, 0.3, 1);
    const smoothOut = Easing.out(Easing.cubic);

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      const timer = setTimeout(() => {
        sheetTranslateY.value = withTiming(0, { duration: 340, easing: smoothIn });
        sheetScale.value = withTiming(1, { duration: 340, easing: smoothIn });
      }, 60);
      return () => clearTimeout(timer);
    }

    // Handle Directions <-> Normal transition smoothly
    if (directionsActive !== prevDirectionsRef.current) {
      prevDirectionsRef.current = directionsActive;
      if (directionsActive) {
        // Main sheet/capsule slides down; top banner slides down; nav sheet slides up
        sheetTranslateY.value = withTiming(540, { duration: 260, easing: smoothOut });
        capsuleTranslateY.value = withTiming(180, { duration: 240, easing: smoothOut });
        navBannerY.value = withDelay(40, withTiming(0, { duration: 300, easing: smoothIn }));
        navSheetY.value = withDelay(60, withTiming(0, { duration: 320, easing: smoothIn }));
      } else {
        // Top banner slides UP off screen; nav sheet slides DOWN; main sheet slides UP
        navBannerY.value = withTiming(-160, { duration: 250, easing: smoothOut });
        navSheetY.value = withTiming(260, { duration: 240, easing: smoothOut });
        sheetScale.value = 1;
        capsuleScale.value = 1;
        sheetTranslateY.value = withDelay(70, withTiming(0, { duration: 300, easing: smoothIn }));
        capsuleTranslateY.value = withDelay(70, withTiming(0, { duration: 300, easing: smoothIn }));
      }
      return;
    }

    if (sheetCollapsed) {
      capsuleTranslateY.value = -14;
      capsuleScale.value = 1.03;
      capsuleTranslateY.value = withTiming(0, { duration: 240, easing: smoothIn });
      capsuleScale.value = withTiming(1, { duration: 240, easing: smoothIn });
    } else if (!directionsActive) {
      sheetTranslateY.value = 48;
      sheetScale.value = 0.95;
      sheetTranslateY.value = withTiming(0, { duration: 280, easing: smoothIn });
      sheetScale.value = withTiming(1, { duration: 280, easing: smoothIn });
    }
  }, [
    sheetCollapsed,
    directionsActive,
    sheetTranslateY,
    sheetScale,
    capsuleTranslateY,
    capsuleScale,
    navBannerY,
    navSheetY,
  ]);

  useEffect(() => {
    if (sheetCollapsed && winW > 0) {
      const timer = setTimeout(() => {
        capsuleScrollRef.current?.scrollTo({
          x: focusedIdx * winW,
          animated: false,
        });
      }, 16);
      return () => clearTimeout(timer);
    }
  }, [sheetCollapsed, focusedIdx, winW]);

  const stopRing = () => {
    if (ringLoopRef.current) clearInterval(ringLoopRef.current);
    if (ringTimeoutRef.current) clearTimeout(ringTimeoutRef.current);
    ringLoopRef.current = null;
    ringTimeoutRef.current = null;
    setRingingPetId(null);
  };

  useEffect(() => {
    return () => stopRing();
  }, []);

  const handleToggleRing = () => {
    if (!focusedPet) return;
    if (ringingPetId === focusedPet.id) {
      stopRing();
      return;
    }
    stopRing();
    triggerHaptic('medium');
    setRingingPetId(focusedPet.id);
    playSmartTagChime();
    ringLoopRef.current = setInterval(() => {
      playSmartTagChime();
    }, 1350);
    ringTimeoutRef.current = setTimeout(() => {
      stopRing();
    }, 4500);
  };

  const handleToggleDirections = () => {
    triggerHaptic('selection');
    setDirectionsActive((prev) => !prev);
  };

  const handleOpenExternalMaps = () => {
    if (!telemetry || !focusedPet) return;
    triggerHaptic('light');
    const lat = parseFloat(telemetry.lat) || 10.8038;
    const lng = parseFloat(telemetry.lng) || 106.7336;
    const label = encodeURIComponent(`${focusedPet.name} • ${telemetry.areaLabel}`);
    const url =
      Platform.OS === 'ios'
        ? `http://maps.apple.com/?daddr=${lat},${lng}&q=${label}&dirflg=w`
        : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=walking`;
    Linking.openURL(url).catch(() => {});
  };

  const sheetPanResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, g) =>
          Math.abs(g.dy) > 8 && Math.abs(g.dy) > Math.abs(g.dx) * 1.25,
        onPanResponderRelease: (_evt, g) => {
          if (g.dy > 32 || g.vy > 0.4) {
            triggerHaptic('light');
            setSheetCollapsed(true);
          } else if (g.dy < -32 || g.vy < -0.4) {
            triggerHaptic('light');
            setSheetCollapsed(false);
          }
        },
      }),
    []
  );

  const handleCapsuleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (winW <= 0) return;
    const idx = Math.round(e.nativeEvent.contentOffset.x / winW);
    const clamped = Math.max(0, Math.min(activePets.length - 1, idx));
    const targetPet = activePets[clamped];
    if (targetPet && targetPet.id !== focusedPet?.id) {
      triggerHaptic('selection');
      setFocusedPetId(targetPet.id);
    }
  };

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: sheetTranslateY.value },
      { scale: sheetScale.value },
    ],
  }));

  const capsuleAnimStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: capsuleTranslateY.value },
      { scale: capsuleScale.value },
    ],
  }));

  const navBannerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: navBannerY.value }],
  }));

  const navSheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: navSheetY.value }],
  }));

  // Apple Maps Light / Dark palette
  const mapBg = isDark
    ? altMapTint
      ? '#0D1117'
      : '#12161E'
    : altMapTint
    ? '#E6ECE8'
    : '#F3F2EC';
  const parkFill = isDark ? '#1A2B23' : '#C6E7AC';
  const waterFill = isDark ? '#142638' : '#C6E2F7';
  const blockFill = isDark ? '#1A1F29' : '#EAE9E3';
  const mainRoad = isDark ? '#2B3342' : '#FFFFFF';
  const subRoad = isDark ? '#202633' : '#FFFFFF';
  const mapLabel = isDark ? '#7B869B' : '#7C7A72';

  const isRinging = Boolean(focusedPet && ringingPetId === focusedPet.id);
  const batteryPct = telemetry?.batteryPct ?? 90;
  const batteryColor =
    batteryPct < 10 ? '#FF3B30' : batteryPct < 30 ? '#F5B800' : '#34C759';
  const sheetBg = isDark ? '#1C1C1C' : '#F2F2F7';
  const cardBg = isDark ? '#262626' : '#FFFFFF';
  const capsuleBg = isDark ? 'rgba(28, 28, 28, 0.94)' : 'rgba(255, 255, 255, 0.95)';

  return (
    <View style={[styles.screen, { backgroundColor: mapBg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Full-Screen Apple Maps Vector Canvas */}
      <View style={styles.mapWrap}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 400 520"
          preserveAspectRatio="xMidYMid slice"
        >
          <Rect x="0" y="0" width="400" height="520" fill={mapBg} />

          {/* Urban Blocks */}
          <Rect x="16" y="42" width="88" height="72" rx="12" fill={blockFill} />
          <Rect x="122" y="38" width="114" height="76" rx="12" fill={blockFill} />
          <Rect x="16" y="218" width="96" height="84" rx="12" fill={blockFill} />
          <Rect x="134" y="220" width="102" height="82" rx="12" fill={blockFill} />
          <Rect x="18" y="336" width="108" height="88" rx="12" fill={blockFill} />
          <Rect x="148" y="336" width="112" height="84" rx="12" fill={blockFill} />

          {/* Parks */}
          <Polygon points="82,130 182,126 192,202 74,206" fill={parkFill} />
          <Rect x="252" y="44" width="94" height="96" rx="16" fill={parkFill} />
          <Rect x="272" y="232" width="76" height="72" rx="14" fill={parkFill} />

          {/* River */}
          <Path
            d="M 365 -10 C 335 90, 385 185, 310 278 C 268 330, 245 390, 232 530 L 420 530 L 420 -10 Z"
            fill={waterFill}
          />

          {/* Secondary Streets */}
          <Line x1="0" y1="118" x2="368" y2="118" stroke={subRoad} strokeWidth="6" />
          <Line x1="0" y1="210" x2="352" y2="210" stroke={subRoad} strokeWidth="6" />
          <Line x1="114" y1="0" x2="114" y2="520" stroke={subRoad} strokeWidth="6" />
          <Line x1="244" y1="0" x2="244" y2="520" stroke={subRoad} strokeWidth="6" />
          <Line x1="72" y1="0" x2="72" y2="520" stroke={subRoad} strokeWidth="5" />

          {/* Primary Roads */}
          <Line x1="0" y1="260" x2="340" y2="260" stroke={mainRoad} strokeWidth="11" />
          <Path
            d="M -10 165 Q 152 146 296 178 T 410 160"
            stroke={mainRoad}
            strokeWidth="10"
            fill="none"
          />
          <Line x1="196" y1="0" x2="182" y2="520" stroke={mainRoad} strokeWidth="9" />

          <Circle cx="188" cy="162" r="9" fill={mapBg} stroke={mainRoad} strokeWidth="4.5" />

          {/* Street Labels */}
          <SvgText x="90" y="172" fill={mapLabel} fontSize="9.5" fontWeight="700">
            THAO DIEN PARK
          </SvgText>
          <SvgText x="258" y="96" fill={mapLabel} fontSize="9" fontWeight="600">
            XUAN THUY ST.
          </SvgText>
          <SvgText x="128" y="253" fill={mapLabel} fontSize="9" fontWeight="700">
            NGUYEN VAN HUONG
          </SvgText>

          {/* Active Directions Route Polyline (dotted Google/Apple walking path) */}
          {directionsActive && routeInfo ? (
            <>
              <Path
                d={routeInfo.pathD}
                stroke="#FFFFFF"
                strokeWidth="10"
                strokeDasharray="1 14"
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d={routeInfo.pathD}
                stroke="#1A73E8"
                strokeWidth="7"
                strokeDasharray="1 14"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : null}
        </Svg>

        {/* Owner Blue Pulsing Dot */}
        <View
          pointerEvents="none"
          style={[
            styles.userDotAnchor,
            { left: `${USER_POS.xPercent}%`, top: `${USER_POS.yPercent}%` },
          ]}
        >
          <Animated.View style={[styles.userPulseRing, userPulseStyle]} />
          <View style={styles.userCoreDot} />
        </View>

        {/* Pet Avatar Pins */}
        {activePets.map((pet, idx) => {
          const t = getFakePetTelemetry(pet, idx);
          return (
            <MapPetMarker
              key={pet.id}
              pet={pet}
              telemetry={t}
              isFocused={pet.id === focusedPet?.id}
              isRinging={ringingPetId === pet.id}
              onPress={() => setFocusedPetId(pet.id)}
            />
          );
        })}
      </View>

      {/* Top-Right Apple Find My Stacked Capsule (hidden in Turn-by-Turn mode) */}
      {!directionsActive && (
      <View
        pointerEvents="box-none"
        style={[styles.topRightWrap, { top: Math.max(insets.top, 14) + 8 }]}
      >
        <View
          style={[
            styles.topRightCapsule,
            PawlyShadow.floating,
            { backgroundColor: capsuleBg, borderColor: palette.border },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              setAltMapTint((v) => !v);
            }}
            style={styles.capsuleBtn}
            accessibilityLabel="Switch map style"
          >
            <MapIcon size={19} color={palette.textPrimary} strokeWidth={1.9} />
          </Pressable>
          <View style={[styles.capsuleDivider, { backgroundColor: palette.border }]} />
          <Pressable
            onPress={() => {
              triggerHaptic('light');
              if (focusedPet) setFocusedPetId(focusedPet.id);
            }}
            style={styles.capsuleBtn}
            accessibilityLabel="Recenter map"
          >
            <Navigation size={18} color={palette.textPrimary} strokeWidth={1.9} />
          </Pressable>
        </View>
      </View>
      )}

      {/* Turn-by-Turn Top Banner (slides down on enter, slides up on Exit) */}
      {routeInfo && focusedPet && (
        <Animated.View
          pointerEvents={directionsActive ? 'auto' : 'none'}
          style={[
            styles.navTopBanner,
            PawlyShadow.floating,
            { top: Math.max(insets.top, 14) + 6 },
            navBannerAnimStyle,
          ]}
        >
          <View style={styles.navArrowWrap}>
            <ArrowUp size={24} color="#FFFFFF" strokeWidth={2.6} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.navTopSubtitle}>Towards</Text>
            <Text style={styles.navTopTitle} numberOfLines={1}>
              {telemetry?.areaLabel.split(',')[0] ?? 'Destination'}
            </Text>
          </View>
        </Animated.View>
      )}

      {/* Turn-by-Turn Bottom Container: Recenter & Sound directly above Directions Sheet */}
      {routeInfo && focusedPet && (
        <Animated.View
          pointerEvents={directionsActive ? 'box-none' : 'none'}
          style={[styles.navBottomGroup, navSheetAnimStyle]}
        >
          <View pointerEvents="box-none" style={styles.navQuickControlsRow}>
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                if (focusedPet) setFocusedPetId(focusedPet.id);
              }}
              style={[
                styles.recenterPill,
                PawlyShadow.floating,
                { backgroundColor: cardBg },
              ]}
              accessibilityLabel="Recenter map"
            >
              <Navigation size={15} color="#0C5E4C" fill="#0C5E4C" />
              <Text style={[styles.recenterText, { color: '#0C5E4C' }]}>
                Recenter
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerHaptic('selection');
                setVoiceMuted((v) => !v);
              }}
              style={[
                styles.navCircleBtn,
                PawlyShadow.floating,
                { backgroundColor: cardBg },
              ]}
              accessibilityLabel="Toggle voice guidance"
            >
              {voiceMuted ? (
                <VolumeX size={19} color="#EA3A2E" strokeWidth={2.1} />
              ) : (
                <Volume2 size={19} color={palette.textPrimary} strokeWidth={2.1} />
              )}
            </Pressable>
          </View>

          <View
            style={[
              styles.navBottomSheet,
              PawlyShadow.floating,
              {
                backgroundColor: sheetBg,
                paddingBottom: safeBottom + 6,
              },
            ]}
          >
            <View style={styles.navGrabberWrap}>
              <View
                style={[
                  styles.grabber,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255,255,255,0.24)'
                      : 'rgba(60,60,67,0.24)',
                  },
                ]}
              />
            </View>

            <View style={styles.navBottomContentRow}>
              <Pressable
                onPress={handleOpenExternalMaps}
                style={[styles.navMapsBtn, { backgroundColor: cardBg }]}
                accessibilityLabel="Open in Maps"
              >
                <ExternalLink size={18} color="#1A73E8" strokeWidth={2.2} />
              </Pressable>

              <View style={styles.navEtaCenter}>
                <Text style={[styles.navEtaBold, { color: palette.textPrimary }]}>
                  {routeInfo.etaMins} min
                </Text>
                <Text style={[styles.navEtaMeta, { color: palette.textSecondary }]}>
                  {routeInfo.meters} m • {arrivalTimeLabel}
                </Text>
              </View>

              <Pressable
                onPress={handleToggleDirections}
                style={({ pressed }) => [
                  styles.navExitBtn,
                  pressed && { opacity: 0.85, transform: [{ scale: 0.96 }] },
                ]}
                accessibilityLabel="Exit directions"
              >
                <Text style={styles.navExitText}>Exit</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Apple Find My Bottom UI (stays mounted so slide down/up transitions stay silky smooth) */}
      {focusedPet && telemetry && sheetCollapsed ? (
        <Animated.View
          pointerEvents={directionsActive ? 'none' : 'box-none'}
          style={[
            styles.capsuleCarouselWrap,
            { bottom: safeBottom },
            capsuleAnimStyle,
          ]}
        >
          <ScrollView
            ref={capsuleScrollRef}
            horizontal
            pagingEnabled
            snapToInterval={winW}
            decelerationRate="fast"
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleCapsuleMomentumEnd}
            contentContainerStyle={{ width: winW * activePets.length }}
          >
            {activePets.map((petItem, idx) => {
              const t = getFakePetTelemetry(petItem, idx);
              const pct = t.batteryPct;
              const bColor =
                pct < 10 ? '#FF3B30' : pct < 30 ? '#F5B800' : '#34C759';
              return (
                <View
                  key={petItem.id}
                  style={{ width: winW, paddingHorizontal: 12 }}
                >
                  <View
                    {...sheetPanResponder.panHandlers}
                    style={[
                      styles.capsuleCard,
                      PawlyShadow.floating,
                      { backgroundColor: sheetBg },
                    ]}
                  >
                    <Pressable
                      onPress={() => {
                        triggerHaptic('light');
                        setFocusedPetId(petItem.id);
                        setSheetCollapsed(false);
                      }}
                      style={styles.grabberZone}
                      accessibilityLabel="Expand pet details"
                    >
                      <View
                        style={[
                          styles.grabber,
                          {
                            backgroundColor: isDark
                              ? 'rgba(255,255,255,0.24)'
                              : 'rgba(60,60,67,0.24)',
                          },
                        ]}
                      />
                    </Pressable>

                    <View style={styles.capsuleBodyRow}>
                      <Pressable
                        onPress={() => {
                          triggerHaptic('light');
                          setFocusedPetId(petItem.id);
                          setSheetCollapsed(false);
                        }}
                        style={{ flex: 1, gap: 3 }}
                      >
                        <View style={styles.pillTitleRow}>
                          <PetAvatar
                            avatarUri={petItem.avatarUri}
                            presetAvatar={petItem.presetAvatar}
                            avatarIcon={petItem.avatarIcon}
                            accentColor={
                              petItem.lostMode
                                ? PawlyColors.lostBorder
                                : petItem.accentColor
                            }
                            size={26}
                            ringWidth={1.8}
                            lostMode={petItem.lostMode}
                          />
                          <Text
                            style={[
                              styles.pillPetTitle,
                              { color: palette.textPrimary },
                            ]}
                            numberOfLines={1}
                          >
                            {petItem.name}
                          </Text>
                        </View>

                        <View style={styles.batteryMetaRow}>
                          <Text
                            style={[
                              styles.metaLine,
                              { color: palette.textSecondary },
                            ]}
                            numberOfLines={1}
                          >
                            {t.areaLabel.split(',')[0]} •
                          </Text>
                          <BatteryCharging size={14} color={bColor} />
                          <Text
                            style={[
                              styles.metaLine,
                              { color: bColor, fontWeight: '600' },
                            ]}
                          >
                            {pct}%
                          </Text>
                        </View>
                      </Pressable>

                      <Pressable
                        onPress={() => {
                          triggerHaptic('light');
                          router.back();
                        }}
                        style={({ pressed }) => [
                          styles.closeCircleBtn,
                          { backgroundColor: cardBg },
                          pressed && { opacity: 0.78 },
                        ]}
                        accessibilityLabel="Close map"
                        hitSlop={8}
                      >
                        <X size={18} color={palette.textPrimary} strokeWidth={2.3} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </Animated.View>
      ) : focusedPet && telemetry ? (
        <Animated.View
          pointerEvents={directionsActive ? 'none' : 'auto'}
          style={[
            styles.bottomSheet,
            PawlyShadow.floating,
            {
              backgroundColor: sheetBg,
              paddingBottom: safeBottom,
            },
            sheetAnimStyle,
          ]}
        >
          {/* Grabber + Header */}
          <View {...sheetPanResponder.panHandlers}>
            <Pressable
              onPress={() => {
                triggerHaptic('light');
                setSheetCollapsed(true);
              }}
              style={styles.grabberZone}
              accessibilityLabel="Collapse pet details sheet"
            >
              <View
                style={[
                  styles.grabber,
                  {
                    backgroundColor: isDark
                      ? 'rgba(255,255,255,0.24)'
                      : 'rgba(60,60,67,0.24)',
                  },
                ]}
              />
            </Pressable>

            <View style={styles.sheetHeaderRow}>
              <PetAvatar
                avatarUri={focusedPet.avatarUri}
                presetAvatar={focusedPet.presetAvatar}
                avatarIcon={focusedPet.avatarIcon}
                accentColor={
                  focusedPet.lostMode
                    ? PawlyColors.lostBorder
                    : focusedPet.accentColor
                }
                size={52}
                ringWidth={2.5}
                lostMode={focusedPet.lostMode}
              />

              <View style={{ flex: 1, gap: 3 }}>
                <Text
                  style={[styles.petTitle, { color: palette.textPrimary }]}
                  numberOfLines={1}
                >
                  {focusedPet.name}
                </Text>
                <Text
                  style={[styles.addressLine, { color: palette.textSecondary }]}
                  numberOfLines={1}
                >
                  {telemetry.areaLabel}
                </Text>
                <View style={styles.batteryMetaRow}>
                  <Text style={[styles.metaLine, { color: palette.textMuted }]}>
                    {telemetry.distanceLabel} •
                  </Text>
                  <BatteryCharging size={14} color={batteryColor} />
                  <Text
                    style={[
                      styles.metaLine,
                      { color: batteryColor, fontWeight: '600' },
                    ]}
                  >
                    {telemetry.batteryPct}%
                  </Text>
                </View>
              </View>

              <Pressable
                onPress={() => {
                  triggerHaptic('light');
                  router.back();
                }}
                style={({ pressed }) => [
                  styles.closeCircleBtn,
                  { backgroundColor: cardBg },
                  pressed && { opacity: 0.78 },
                ]}
                accessibilityLabel="Close map"
                hitSlop={8}
              >
                <X size={18} color={palette.textPrimary} strokeWidth={2.3} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={styles.sheetScrollContent}
          >
            {/* 2-Column Apple Find My Action Cards: Play Sound | Directions */}
            <View style={styles.twoColGrid}>
              <SpringPressable
                onPress={handleToggleRing}
                style={[
                  styles.appleActionCard,
                  { backgroundColor: isRinging ? '#5856D6' : cardBg },
                ]}
              >
                <View
                  style={[
                    styles.appleIconCircle,
                    {
                      backgroundColor: isRinging ? '#FFFFFF' : '#5856D6',
                    },
                  ]}
                >
                  {isRinging ? (
                    <Volume2 size={15} color="#5856D6" />
                  ) : (
                    <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
                  )}
                </View>
                <Text
                  style={[
                    styles.appleCardTitle,
                    { color: isRinging ? '#FFFFFF' : palette.textPrimary },
                  ]}
                >
                  Play Sound
                </Text>
                <Text
                  style={[
                    styles.appleCardSub,
                    {
                      color: isRinging
                        ? 'rgba(255,255,255,0.86)'
                        : palette.textMuted,
                    },
                  ]}
                >
                  {isRinging ? 'Ringing...' : 'Off'}
                </Text>
              </SpringPressable>

              <SpringPressable
                onPress={handleToggleDirections}
                style={[
                  styles.appleActionCard,
                  { backgroundColor: directionsActive ? '#007AFF' : cardBg },
                ]}
              >
                <View
                  style={[
                    styles.appleIconCircle,
                    {
                      backgroundColor: directionsActive ? '#FFFFFF' : '#007AFF',
                    },
                  ]}
                >
                  <CornerUpRight
                    size={15}
                    color={directionsActive ? '#007AFF' : '#FFFFFF'}
                    strokeWidth={2.5}
                  />
                </View>
                <Text
                  style={[
                    styles.appleCardTitle,
                    { color: directionsActive ? '#FFFFFF' : palette.textPrimary },
                  ]}
                >
                  Directions
                </Text>
                <Text
                  style={[
                    styles.appleCardSub,
                    {
                      color: directionsActive
                        ? 'rgba(255,255,255,0.88)'
                        : palette.textMuted,
                    },
                  ]}
                >
                  {directionsActive
                    ? `${routeInfo?.etaMins ?? 1} min • ${routeInfo?.meters ?? 24}m`
                    : 'With you'}
                </Text>
              </SpringPressable>
            </View>

            {/* Report Lost Action Card (matches Play Sound / Directions vertical layout without flex: 1 collapse) */}
            <SpringPressable
              onPress={() => {
                if (focusedPet.lostMode) {
                  triggerHaptic('success');
                  toggleLostMode(focusedPet.id, false);
                } else {
                  triggerHaptic('medium');
                  setPinModalVisible(true);
                }
              }}
              style={[
                styles.reportLostActionCard,
                {
                  backgroundColor: focusedPet.lostMode ? '#FF3B30' : cardBg,
                },
              ]}
            >
              <View
                style={[
                  styles.appleIconCircle,
                  {
                    backgroundColor: focusedPet.lostMode ? '#FFFFFF' : '#FF3B30',
                  },
                ]}
              >
                <AlertTriangle
                  size={15}
                  color={focusedPet.lostMode ? '#FF3B30' : '#FFFFFF'}
                  strokeWidth={2.4}
                />
              </View>
              <Text
                style={[
                  styles.appleCardTitle,
                  { color: focusedPet.lostMode ? '#FFFFFF' : palette.textPrimary },
                ]}
              >
                Report Lost
              </Text>
              <Text
                style={[
                  styles.appleCardSub,
                  {
                    color: focusedPet.lostMode
                      ? 'rgba(255,255,255,0.88)'
                      : palette.textMuted,
                  },
                ]}
              >
                {focusedPet.lostMode ? 'On' : 'Off'}
              </Text>
            </SpringPressable>

            {/* Minimal Pet Switcher when household has multiple pets */}
            {activePets.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.petChipRow}
              >
                {activePets.map((p) => {
                  const selected = p.id === focusedPet.id;
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => {
                        triggerHaptic('selection');
                        setFocusedPetId(p.id);
                      }}
                      style={[
                        styles.petChip,
                        {
                          backgroundColor: selected
                            ? PawlyColors.primary
                            : cardBg,
                        },
                      ]}
                    >
                      <PetAvatar
                        avatarUri={p.avatarUri}
                        presetAvatar={p.presetAvatar}
                        avatarIcon={p.avatarIcon}
                        accentColor={selected ? '#FFFFFF' : p.accentColor}
                        size={22}
                        ringWidth={1.5}
                      />
                      <Text
                        style={[
                          styles.petChipText,
                          { color: selected ? '#FFFFFF' : palette.textPrimary },
                        ]}
                      >
                        {p.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </ScrollView>
        </Animated.View>
      ) : null}

      <LostPinOverlay
        visible={pinModalVisible}
        targetLabel={focusedPet?.name}
        onCancel={() => setPinModalVisible(false)}
        onConfirmSuccess={() => {
          if (focusedPet) {
            toggleLostMode(focusedPet.id, true);
          }
          setPinModalVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  mapWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },

  topRightWrap: {
    position: 'absolute',
    right: 16,
    zIndex: 30,
  },
  topRightCapsule: {
    width: 44,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  capsuleBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsuleDivider: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },

  navTopBanner: {
    position: 'absolute',
    left: 14,
    right: 14,
    backgroundColor: '#0C5E4C',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    zIndex: 35,
  },
  navArrowWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTopSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.82)',
  },
  navTopTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  navBottomGroup: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 42,
    gap: 10,
  },
  navQuickControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  navCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recenterPill: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  recenterText: {
    fontSize: 14,
    fontWeight: '700',
  },
  navBottomSheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 8,
    gap: 10,
  },
  navGrabberWrap: {
    alignItems: 'center',
  },
  navBottomContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  navMapsBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navEtaCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 1,
  },
  navEtaBold: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  navEtaMeta: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  navExitBtn: {
    height: 42,
    paddingHorizontal: 22,
    borderRadius: 21,
    backgroundColor: '#EA3A2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navExitText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  userDotAnchor: {
    position: 'absolute',
    width: 24,
    height: 24,
    marginLeft: -12,
    marginTop: -12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 8,
  },
  userPulseRing: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 122, 255, 0.3)',
  },
  userCoreDot: {
    width: 15,
    height: 15,
    borderRadius: 7.5,
    backgroundColor: '#007AFF',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },

  markerAnchor: {
    position: 'absolute',
    width: 66,
    height: 66,
    marginLeft: -33,
    marginTop: -38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sonarRing: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  pinBubble: {
    borderRadius: 28,
    padding: 4,
  },
  pinPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
    marginTop: -2,
  },

  capsuleCarouselWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 40,
  },
  capsuleCard: {
    borderRadius: 34,
    paddingHorizontal: 16,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  capsuleBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bottomSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: PawlyRadius.sheet,
    borderTopRightRadius: PawlyRadius.sheet,
    paddingHorizontal: 16,
    overflow: 'hidden',
    zIndex: 40,
  },
  pillTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pillPetTitle: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  grabberZone: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 14,
  },
  petTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.35,
  },
  addressLine: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  batteryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaLine: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  closeCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sheetScrollContent: {
    gap: 12,
    paddingBottom: 12,
  },
  twoColGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  appleActionCard: {
    flex: 1,
    minHeight: PawlyLayout.minTouchTarget,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  reportLostActionCard: {
    minHeight: PawlyLayout.minTouchTarget,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  appleIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  appleCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  appleCardSub: {
    fontSize: 12.5,
    fontWeight: '500',
  },

  reportLostCard: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  lostCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lostCardHeading: {
    fontSize: 15.5,
    fontWeight: '700',
    letterSpacing: -0.2,
  },

  petChipRow: {
    gap: 8,
    paddingTop: 2,
  },
  petChip: {
    height: 36,
    borderRadius: 18,
    paddingLeft: 6,
    paddingRight: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  petChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
