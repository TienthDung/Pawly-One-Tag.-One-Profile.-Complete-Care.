import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BatteryCharging, Navigation, Radio } from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { getPawlyPalette, PawlyColors, PawlyRadius, PawlyShadow } from '@/constants/theme';
import { PetProfile, usePetStore } from '@/store/usePetStore';

export interface FakePetTelemetry {
  xPercent: number;
  yPercent: number;
  lat: string;
  lng: string;
  areaLabel: string;
  distanceLabel: string;
  updatedLabel: string;
  batteryPct: number;
  signalLabel: string;
}

const PRESET_TELEMETRY: Record<string, FakePetTelemetry> = {
  'pet-bo': {
    xPercent: 32,
    yPercent: 44,
    lat: '10.8038° N',
    lng: '106.7336° E',
    areaLabel: 'Thao Dien Park, District 2',
    distanceLabel: '24m away',
    updatedLabel: 'Live • Just now',
    batteryPct: 92,
    signalLabel: 'Strong BLE + GPS',
  },
  'pet-mit': {
    xPercent: 69,
    yPercent: 30,
    lat: '10.8019° N',
    lng: '106.7364° E',
    areaLabel: 'Xuan Thuy St., Thao Dien',
    distanceLabel: '68m away',
    updatedLabel: 'Updated 1m ago',
    batteryPct: 84,
    signalLabel: 'GPS Lock',
  },
  'pet-soc': {
    xPercent: 56,
    yPercent: 68,
    lat: '10.8054° N',
    lng: '106.7381° E',
    areaLabel: 'Riverside Dog Walk, D2',
    distanceLabel: '110m away',
    updatedLabel: 'Updated 3m ago',
    batteryPct: 76,
    signalLabel: 'Smart Tag Sync',
  },
};

export function getFakePetTelemetry(pet: PetProfile, index = 0): FakePetTelemetry {
  const preset = PRESET_TELEMETRY[pet.id];
  if (preset) {
    return pet.lostMode
      ? {
          ...preset,
          distanceLabel: 'Emergency Beacon Active',
          updatedLabel: 'Live Ping • SOS',
          signalLabel: 'High-Priority GPS',
        }
      : preset;
  }

  const offset = (index % 5) * 9;
  const lat = (10.8025 + index * 0.0014).toFixed(4);
  const lng = (106.7342 + index * 0.0017).toFixed(4);
  return {
    xPercent: 25 + ((offset + 17) % 52),
    yPercent: 28 + ((offset + 23) % 46),
    lat: `${lat}° N`,
    lng: `${lng}° E`,
    areaLabel: 'Thao Dien Residential, D2',
    distanceLabel: `${35 + index * 28}m away`,
    updatedLabel: pet.lostMode ? 'Live Ping • SOS' : 'Updated 2m ago',
    batteryPct: Math.max(62, 90 - index * 7),
    signalLabel: pet.lostMode ? 'High-Priority GPS' : 'Smart Tag Sync',
  };
}

interface AnimatedMapMarkerProps {
  pet: PetProfile;
  telemetry: FakePetTelemetry;
  isFocused: boolean;
  isRinging: boolean;
  interactive: boolean;
  onPress?: () => void;
}

function AnimatedMapMarker({
  pet,
  telemetry,
  isFocused,
  isRinging,
  interactive,
  onPress,
}: AnimatedMapMarkerProps) {
  const pulse = useSharedValue(1);
  const sonar = useSharedValue(0.8);

  useEffect(() => {
    if (pet.lostMode || isFocused || isRinging) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1.45, { duration: isRinging ? 420 : 850 }),
          withTiming(1, { duration: isRinging ? 420 : 850 })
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
          withTiming(2.1, { duration: 680 }),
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
    opacity: isRinging ? 0.45 : pet.lostMode ? 0.36 : isFocused ? 0.28 : 0.16,
  }));

  const sonarStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sonar.value }],
    opacity: isRinging ? 0.35 : 0,
  }));

  const pinColor = pet.lostMode
    ? PawlyColors.lostBorder
    : isFocused
    ? PawlyColors.primaryPressed
    : pet.accentColor;

  return (
    <Pressable
      disabled={!interactive}
      onPress={onPress}
      style={[
        styles.markerAnchor,
        {
          left: `${telemetry.xPercent}%`,
          top: `${telemetry.yPercent}%`,
          zIndex: isFocused || isRinging ? 20 : 10,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.sonarRing,
          { borderColor: pinColor, backgroundColor: pinColor },
          sonarStyle,
        ]}
      />
      <Animated.View
        style={[
          styles.pulseHalo,
          { backgroundColor: pinColor },
          pulseStyle,
        ]}
      />

      <View
        style={[
          styles.markerBubble,
          PawlyShadow.card,
          {
            borderColor: pinColor,
            transform: [{ scale: isFocused ? 1.08 : 0.94 }],
          },
        ]}
      >
        <PetAvatar
          avatarUri={pet.avatarUri}
          presetAvatar={pet.presetAvatar}
          avatarIcon={pet.avatarIcon}
          accentColor={pinColor}
          iconColor={pet.accentColor}
          size={isFocused ? 36 : 30}
          ringWidth={1.8}
          lostMode={pet.lostMode}
        />
      </View>

      <View
        style={[
          styles.markerLabelPill,
          {
            backgroundColor: pet.lostMode ? PawlyColors.lostBorder : '#1E1D20',
          },
        ]}
      >
        <Text style={styles.markerLabelText} numberOfLines={1}>
          {pet.name}
          {pet.lostMode ? ' • LOST' : ''}
        </Text>
      </View>
    </Pressable>
  );
}

interface PetLocationMapProps {
  pets: PetProfile[];
  focusedPetId?: string;
  onSelectPet?: (petId: string) => void;
  ringingPetId?: string | null;
  height?: number;
  showTelemetryFooter?: boolean;
}

/**
 * Simulated Map API canvas for Smart Tag location preview & multi-pet live tracking.
 */
export function PetLocationMap({
  pets,
  focusedPetId,
  onSelectPet,
  ringingPetId = null,
  height = 220,
  showTelemetryFooter = true,
}: PetLocationMapProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = themeMode === 'dark';

  const focusedPet =
    pets.find((p) => p.id === focusedPetId) ?? pets[0];
  const focusedIndex = focusedPet ? pets.findIndex((p) => p.id === focusedPet.id) : 0;
  const focusedTelemetry = focusedPet
    ? getFakePetTelemetry(focusedPet, Math.max(0, focusedIndex))
    : null;

  const mapBg = isDark ? '#151921' : '#EDF2EE';
  const parkFill = isDark ? '#1C2B25' : '#D9ECD9';
  const waterFill = isDark ? '#162738' : '#CFE6F7';
  const blockFill = isDark ? '#1B202A' : '#E3E9E6';
  const mainRoad = isDark ? '#2B3242' : '#FFFFFF';
  const subRoad = isDark ? '#232936' : '#F6F8F7';
  const mapLabel = isDark ? '#7B8598' : '#73827C';

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.mapCanvas,
          {
            height,
            backgroundColor: mapBg,
            borderColor: palette.border,
          },
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 400 240" preserveAspectRatio="none">
          <Rect x="0" y="0" width="400" height="240" fill={mapBg} />

          {/* Urban City Blocks */}
          <Rect x="18" y="16" width="84" height="58" rx="10" fill={blockFill} />
          <Rect x="122" y="16" width="110" height="62" rx="10" fill={blockFill} />
          <Rect x="18" y="152" width="105" height="72" rx="10" fill={blockFill} />
          <Rect x="148" y="154" width="96" height="68" rx="10" fill={blockFill} />

          {/* Parks */}
          <Polygon points="84,82 178,78 188,136 78,140" fill={parkFill} />
          <Rect x="252" y="20" width="88" height="78" rx="14" fill={parkFill} />

          {/* Curved Saigon River */}
          <Path
            d="M 358 -10 C 330 62, 378 128, 300 185 C 258 215, 240 232, 232 252 L 415 252 L 415 -10 Z"
            fill={waterFill}
          />

          {/* Secondary Streets */}
          <Line x1="0" y1="74" x2="360" y2="74" stroke={subRoad} strokeWidth="6" />
          <Line x1="0" y1="146" x2="340" y2="146" stroke={subRoad} strokeWidth="7" />
          <Line x1="112" y1="0" x2="112" y2="240" stroke={subRoad} strokeWidth="6" />
          <Line x1="242" y1="0" x2="242" y2="240" stroke={subRoad} strokeWidth="6" />

          {/* Primary Roads */}
          <Path
            d="M -10 112 Q 150 96 292 126 T 405 110"
            stroke={mainRoad}
            strokeWidth="10"
            fill="none"
          />
          <Line x1="194" y1="0" x2="180" y2="240" stroke={mainRoad} strokeWidth="9" />

          {/* Intersection Accent */}
          <Circle cx="187" cy="109" r="9" fill={mapBg} stroke={mainRoad} strokeWidth="5" />

          {/* Street & Landmark Labels */}
          <SvgText x="92" y="114" fill={mapLabel} fontSize="9.5" fontWeight="700">
            THAO DIEN PARK
          </SvgText>
          <SvgText x="256" y="60" fill={mapLabel} fontSize="9" fontWeight="600">
            XUAN THUY ST.
          </SvgText>
          <SvgText x="280" y="196" fill={mapLabel} fontSize="9" fontWeight="700">
            SAIGON RIVER
          </SvgText>
        </Svg>

        {/* Top-left simulated API live indicator */}
        <View
          style={[
            styles.apiChip,
            {
              backgroundColor: isDark
                ? 'rgba(23, 23, 28, 0.88)'
                : 'rgba(255, 255, 255, 0.92)',
              borderColor: palette.border,
            },
          ]}
        >
          <View
            style={[
              styles.liveDot,
              {
                backgroundColor: focusedPet?.lostMode
                  ? PawlyColors.lostBorder
                  : PawlyColors.vetVerifiedText,
              },
            ]}
          />
          <Text style={[styles.apiChipText, { color: palette.textPrimary }]}>
            Pawly Map
          </Text>
        </View>

        {/* Pet Markers */}
        {pets.map((pet, idx) => {
          const telemetry = getFakePetTelemetry(pet, idx);
          return (
            <AnimatedMapMarker
              key={pet.id}
              pet={pet}
              telemetry={telemetry}
              isFocused={pet.id === focusedPet?.id}
              isRinging={ringingPetId === pet.id}
              interactive={Boolean(onSelectPet) && pets.length > 1}
              onPress={() => onSelectPet?.(pet.id)}
            />
          );
        })}
      </View>

      {showTelemetryFooter && focusedPet && focusedTelemetry && (
        <View
          style={[
            styles.telemetryBar,
            {
              backgroundColor: palette.surfaceMuted,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={styles.telemetryMain}>
            <View style={styles.telemetryTitleRow}>
              <Navigation
                size={14}
                color={
                  focusedPet.lostMode
                    ? palette.lostText
                    : PawlyColors.primaryPressed
                }
              />
              <Text style={[styles.telemetryArea, { color: palette.textPrimary }]} numberOfLines={1}>
                {focusedTelemetry.areaLabel}
              </Text>
            </View>
            <Text style={[styles.telemetryCoords, { color: palette.textSecondary }]}>
              {focusedTelemetry.lat}, {focusedTelemetry.lng} • {focusedTelemetry.distanceLabel}
            </Text>
          </View>

          <View style={styles.telemetryMeta}>
            <View style={styles.metaLine}>
              <Radio size={12} color={palette.vetVerifiedText} />
              <Text style={[styles.metaText, { color: palette.textSecondary }]}>
                {focusedTelemetry.updatedLabel}
              </Text>
            </View>
            <View style={styles.metaLine}>
              <BatteryCharging size={12} color={palette.textSecondary} />
              <Text style={[styles.metaText, { color: palette.textSecondary }]}>
                {focusedTelemetry.batteryPct}%
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  mapCanvas: {
    width: '100%',
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  apiChip: {
    position: 'absolute',
    left: 10,
    top: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
    zIndex: 30,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  apiChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  markerAnchor: {
    position: 'absolute',
    marginLeft: -24,
    marginTop: -24,
    width: 48,
    alignItems: 'center',
  },
  pulseHalo: {
    position: 'absolute',
    top: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  sonarRing: {
    position: 'absolute',
    top: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
  },
  markerBubble: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2.5,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerLabelPill: {
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: PawlyRadius.pill,
  },
  markerLabelText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  telemetryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  telemetryMain: {
    flex: 1,
    gap: 2,
  },
  telemetryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  telemetryArea: {
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
  },
  telemetryCoords: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  telemetryMeta: {
    alignItems: 'flex-end',
    gap: 2,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

export default PetLocationMap;
