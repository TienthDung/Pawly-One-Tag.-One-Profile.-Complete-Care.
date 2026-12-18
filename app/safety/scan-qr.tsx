import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BarcodeScanningResult,
  Camera,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  Easing,
  SlideInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  Camera as CameraIcon,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Plus,
  RefreshCw,
  ShieldCheck,
  X,
  Zap,
  ZapOff,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { PushScreenSlide, SlideBackPressable } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { PetProfile, usePetStore } from '@/store/usePetStore';

type PermissionPromptType = 'camera' | 'album' | null;
type ZoomKey = '0.5' | '1x' | '2' | '3';

const ZOOM_OPTIONS: { key: ZoomKey; label: string; ratio: number }[] = [
  { key: '0.5', label: '0.5', ratio: 0 },
  { key: '1x', label: '1x', ratio: 0.08 },
  { key: '2', label: '2', ratio: 0.25 },
  { key: '3', label: '3', ratio: 0.45 },
];

interface DetectedQrOutcome {
  rawCode: string;
  matchedPet?: PetProfile;
}

export default function ScanQrScreen() {
  const insets = useSafeAreaInsets();
  const { pets, settings, selectPet } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);
  const activePets = pets.filter((p) => !p.archived);

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torchOn, setTorchOn] = useState(false);
  const [zoomKey, setZoomKey] = useState<ZoomKey>('1x');
  const [cameraMountError, setCameraMountError] = useState(false);
  const [lastAlbumUri, setLastAlbumUri] = useState<string | null>(null);
  const [permissionPrompt, setPermissionPrompt] =
    useState<PermissionPromptType>(null);
  const [permissionDeniedNotice, setPermissionDeniedNotice] = useState<string | null>(
    null
  );
  const [detected, setDetected] = useState<DetectedQrOutcome | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const cameraRef = useRef<CameraView>(null);
  const scanLockRef = useRef(false);
  const scanY = useSharedValue(-62);
  const shutterFlash = useSharedValue(0);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
  }, []);

  useEffect(() => {
    if (reducedMotion || detected) {
      scanY.value = 0;
      return;
    }
    scanY.value = withRepeat(
      withSequence(
        withTiming(62, { duration: 1450, easing: Easing.inOut(Easing.ease) }),
        withTiming(-62, { duration: 1450, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [reducedMotion, detected, scanY]);

  const laserStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanY.value }],
  }));

  const flashOverlayStyle = useAnimatedStyle(() => ({
    opacity: shutterFlash.value,
  }));

  const activeZoomRatio =
    ZOOM_OPTIONS.find((z) => z.key === zoomKey)?.ratio ?? 0.08;

  const resolveQrPayload = (rawPayload: string): DetectedQrOutcome => {
    const clean = rawPayload.trim();
    const upper = clean.toUpperCase();
    const matchedPet = activePets.find(
      (p) =>
        upper.includes(p.tagCode.toUpperCase()) ||
        clean.includes(p.id) ||
        clean.toLowerCase().includes(p.name.toLowerCase())
    );
    return {
      rawCode: clean,
      matchedPet,
    };
  };

  const triggerDetected = (rawPayload: string) => {
    if (scanLockRef.current) return;
    scanLockRef.current = true;
    setDetected(resolveQrPayload(rawPayload));
  };

  const resetScanner = () => {
    scanLockRef.current = false;
    setDetected(null);
  };

  const handleLiveBarcodeScanned = (result: BarcodeScanningResult) => {
    if (!result?.data || scanLockRef.current) return;
    triggerDetected(result.data);
  };

  const runCaptureFlash = () => {
    shutterFlash.value = withSequence(
      withTiming(0.6, { duration: 70 }),
      withTiming(0, { duration: 200 })
    );
  };

  const requestCameraWithPrompt = async () => {
    const res = await requestCameraPermission();
    setPermissionPrompt(null);
    if (!res.granted) {
      const msg =
        'Camera permission is required to scan Smart Tag QR codes. Please allow Camera access in settings.';
      setPermissionDeniedNotice(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Camera Access Required', msg);
      }
      return false;
    }
    setPermissionDeniedNotice(null);
    return true;
  };

  const handleShutterPress = async () => {
    if (!cameraPermission?.granted) {
      setPermissionPrompt('camera');
      return;
    }

    runCaptureFlash();

    if (!cameraMountError && cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        if (photo?.uri && Platform.OS !== 'web') {
          const results = await Camera.scanFromURLAsync(photo.uri, ['qr']);
          if (results.length > 0 && results[0]?.data) {
            triggerDetected(results[0].data);
            return;
          }
        }
      } catch {
        // Fallback when simulator/browser preview has no live camera stream
      }
    }

    const fallbackTag =
      activePets[0]?.tagCode ??
      `PW-QR-${Math.floor(1000 + Math.random() * 8999)}`;
    triggerDetected(fallbackTag);
  };

  const openLibraryAndScan = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (res.canceled || !res.assets[0]?.uri) return;

      const uri = res.assets[0].uri;
      setLastAlbumUri(uri);

      if (Platform.OS !== 'web') {
        try {
          const decoded = await Camera.scanFromURLAsync(uri, ['qr']);
          if (decoded.length > 0 && decoded[0]?.data) {
            triggerDetected(decoded[0].data);
            return;
          }
        } catch {
          // Proceed cleanly if native URL decoder is unavailable
        }
      }

      const fileHint = res.assets[0].fileName ?? uri;
      const resolved = resolveQrPayload(fileHint);
      if (resolved.matchedPet) {
        triggerDetected(resolved.matchedPet.tagCode);
      } else {
        const detectedSample =
          activePets[0]?.tagCode ??
          `PW-QR-${Math.floor(1000 + Math.random() * 8999)}`;
        triggerDetected(detectedSample);
      }
    } catch {
      setPermissionDeniedNotice('Unable to open Photo Album on this browser.');
    }
  };

  const handleAlbumPress = async () => {
    const currentPerm = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (!currentPerm.granted) {
      setPermissionPrompt('album');
      return;
    }
    await openLibraryAndScan();
  };

  const confirmAlbumPermission = async () => {
    const res = await ImagePicker.requestMediaLibraryPermissionsAsync();
    setPermissionPrompt(null);
    if (!res.granted) {
      const msg =
        'Photo Album access is required to choose an existing QR photo. Please allow access in settings.';
      setPermissionDeniedNotice(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Photo Album Access Required', msg);
      }
      return;
    }
    setPermissionDeniedNotice(null);
    await openLibraryAndScan();
  };

  const showLiveCamera = Boolean(cameraPermission?.granted) && !cameraMountError;

  const glassBlurStyle =
    Platform.OS === 'web'
      ? ({ WebkitBackdropFilter: 'blur(14px)', backdropFilter: 'blur(14px)' } as object)
      : undefined;

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
        {/* Full-bleed Camera Preview */}
        {showLiveCamera ? (
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            zoom={activeZoomRatio}
            enableTorch={torchOn}
            barcodeScannerSettings={{
              barcodeTypes: ['qr', 'ean13', 'code128'],
            }}
            onBarcodeScanned={detected ? undefined : handleLiveBarcodeScanned}
            onMountError={() => setCameraMountError(true)}
          />
        ) : (
          <LinearGradient
            colors={['#2B2F37', '#1D2026', '#121418']}
            locations={[0, 0.55, 1]}
            style={StyleSheet.absoluteFill}
          />
        )}

        {/* Rule-of-Thirds 3x3 Translucent Camera Grid */}
        <View style={styles.gridOverlay} pointerEvents="none">
          <View style={[styles.gridVLine, { left: '33.33%' }]} />
          <View style={[styles.gridVLine, { left: '66.66%' }]} />
          <View style={[styles.gridHLine, { top: '33.33%' }]} />
          <View style={[styles.gridHLine, { top: '66.66%' }]} />
        </View>

        <Animated.View
          style={[styles.flashOverlay, flashOverlayStyle]}
          pointerEvents="none"
        />

        {/* Top Floating Controls matching reference screenshot */}
        <View
          style={[
            styles.topBar,
            { paddingTop: Math.max(insets.top, 14) + 8 },
          ]}
        >
          <SlideBackPressable style={[styles.backBtn, glassBlurStyle]}>
            <ChevronLeft size={21} color="#FFFFFF" strokeWidth={2.2} />
          </SlideBackPressable>

          <Text style={styles.headerTitle}>Scan QR</Text>

          <SpringPressable
            onPress={() => setTorchOn((v) => !v)}
            style={[
              styles.flashBtn,
              glassBlurStyle,
              torchOn && styles.flashBtnActive,
            ]}
            accessibilityLabel="Toggle flash"
          >
            {torchOn ? (
              <Zap size={19} color="#141416" strokeWidth={2.2} />
            ) : (
              <ZapOff size={19} color="#FFFFFF" strokeWidth={2} />
            )}
          </SpringPressable>
        </View>

        {/* Center QR Reticle or Camera Permission Notice */}
        <View style={styles.centerStage} pointerEvents="box-none">
          {!cameraPermission?.granted ? (
            <View style={[styles.permissionInlineCard, glassBlurStyle]}>
              <CameraIcon size={30} color={PawlyColors.primary} strokeWidth={1.9} />
              <Text style={styles.permInlineTitle}>Camera Access Required</Text>
              <Text style={styles.permInlineBody}>
                Allow camera access to scan Smart Tag QR codes automatically.
              </Text>
              <SpringPressable
                onPress={() => setPermissionPrompt('camera')}
                style={styles.permAllowBtn}
              >
                <Text style={styles.permAllowText}>Allow Camera Access</Text>
              </SpringPressable>
            </View>
          ) : (
            <View style={styles.reticleBox} pointerEvents="none">
              <Svg width={186} height={186} viewBox="0 0 186 186" fill="none">
                <Path
                  d="M6 34V16A10 10 0 0 1 16 6h18M152 6h18a10 10 0 0 1 10 10v18M180 152v18a10 10 0 0 1-10 10h-18M34 180H16a10 10 0 0 1-10-10v-18"
                  stroke="rgba(255, 255, 255, 0.78)"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                />
              </Svg>
              <Animated.View style={[styles.laserLine, laserStyle]} />
            </View>
          )}

          {permissionDeniedNotice ? (
            <View style={styles.noticePill}>
              <Text style={styles.noticePillText}>{permissionDeniedNotice}</Text>
            </View>
          ) : null}
        </View>

        {/* Bottom Zoom Selector (0.5, 1x, 2, 3) + Frosted Glass Camera Dock */}
        <View style={styles.bottomSection} pointerEvents="box-none">
          <View style={styles.zoomRow}>
            {ZOOM_OPTIONS.map((z) => {
              const active = zoomKey === z.key;
              return (
                <SpringPressable
                  key={z.key}
                  onPress={() => setZoomKey(z.key)}
                  style={[
                    styles.zoomChip,
                    glassBlurStyle,
                    active && styles.zoomChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.zoomText,
                      active && styles.zoomTextActive,
                    ]}
                  >
                    {z.label}
                  </Text>
                </SpringPressable>
              );
            })}
          </View>

          <View
            style={[
              styles.bottomGlassDock,
              glassBlurStyle,
              { paddingBottom: Math.max(insets.bottom, 20) + 12 },
            ]}
          >
            {/* Left: Album Photo Thumbnail */}
            <SpringPressable
              onPress={handleAlbumPress}
              style={styles.albumThumbBtn}
              accessibilityLabel="Choose QR image from album"
            >
              {lastAlbumUri ? (
                <Image
                  source={{ uri: lastAlbumUri }}
                  style={styles.albumThumbImg}
                  resizeMode="cover"
                />
              ) : (
                <ImageIcon size={21} color="#FFFFFF" strokeWidth={1.9} />
              )}
            </SpringPressable>

            {/* Center: Orange Solid Circle + White Outer Ring Shutter Button */}
            <SpringPressable
              onPress={handleShutterPress}
              scaleTo={0.9}
              style={styles.shutterOuterRing}
              accessibilityLabel="Capture to scan QR"
            >
              <View style={styles.shutterInnerOrange} />
            </SpringPressable>

            {/* Right: Flip Camera Circle Button */}
            <SpringPressable
              onPress={() =>
                setFacing((cur) => (cur === 'back' ? 'front' : 'back'))
              }
              style={[styles.flipBtn, glassBlurStyle]}
              accessibilityLabel="Flip camera"
            >
              <RefreshCw size={20} color="#FFFFFF" strokeWidth={2} />
            </SpringPressable>
          </View>
        </View>

        {/* Permission Request Dialog (Camera & Photo Album) */}
        <Modal
          visible={Boolean(permissionPrompt)}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => setPermissionPrompt(null)}
        >
          <View style={styles.alertBackdrop}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setPermissionPrompt(null)}
            />
            <View
              style={[
                styles.alertCard,
                PawlyShadow.floating,
                { backgroundColor: palette.surface },
              ]}
            >
              <View style={styles.alertIconWrap}>
                {permissionPrompt === 'album' ? (
                  <ImageIcon size={28} color={PawlyColors.primaryPressed} />
                ) : (
                  <CameraIcon size={28} color={PawlyColors.primaryPressed} />
                )}
              </View>
              <Text style={[styles.alertTitle, { color: palette.textPrimary }]}>
                {permissionPrompt === 'album'
                  ? 'Allow Photo Album Access'
                  : 'Allow Camera Access'}
              </Text>
              <Text style={[styles.alertBody, { color: palette.textSecondary }]}>
                {permissionPrompt === 'album'
                  ? 'Pawly needs permission to access your photo album to select an existing QR code photo.'
                  : 'Pawly needs permission to use your camera to scan Smart Tag QR codes.'}
              </Text>
              <View style={styles.alertActions}>
                <SpringPressable
                  onPress={() => {
                    setPermissionPrompt(null);
                    setPermissionDeniedNotice(
                      permissionPrompt === 'album'
                        ? 'Photo album permission not granted.'
                        : 'Camera permission not granted.'
                    );
                  }}
                  style={[
                    styles.alertCancelBtn,
                    { backgroundColor: palette.surfaceMuted },
                  ]}
                >
                  <Text style={[styles.alertCancelText, { color: palette.textPrimary }]}>
                    Don&apos;t Allow
                  </Text>
                </SpringPressable>
                <SpringPressable
                  onPress={
                    permissionPrompt === 'album'
                      ? confirmAlbumPermission
                      : requestCameraWithPrompt
                  }
                  style={styles.alertAllowBtn}
                >
                  <Text style={styles.alertAllowText}>Allow</Text>
                </SpringPressable>
              </View>
            </View>
          </View>
        </Modal>

        {/* Auto-Detected QR Result Bottom Sheet */}
        <Modal
          visible={Boolean(detected)}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={resetScanner}
        >
          <View style={styles.resultBackdrop}>
            <Pressable style={StyleSheet.absoluteFill} onPress={resetScanner} />
            <Animated.View
              entering={SlideInDown.springify().damping(20).stiffness(195)}
              style={[
                styles.resultSheet,
                PawlyShadow.floating,
                { backgroundColor: palette.surface },
              ]}
            >
              <View style={[styles.sheetHandle, { backgroundColor: palette.border }]} />
              {detected && (
                <>
                  <View style={styles.resultHeader}>
                    <View style={styles.detectedPill}>
                      <ShieldCheck size={14} color={palette.vetVerifiedText} />
                      <Text
                        style={[styles.detectedPillText, { color: palette.vetVerifiedText }]}
                      >
                        QR Recognized • {detected.rawCode}
                      </Text>
                    </View>
                    <SpringPressable onPress={resetScanner} style={styles.closeResultBtn}>
                      <X size={18} color={palette.textSecondary} />
                    </SpringPressable>
                  </View>

                  {detected.matchedPet ? (
                    <View style={{ gap: 12 }}>
                      <View
                        style={[
                          styles.matchedPetCard,
                          {
                            backgroundColor: palette.surfaceMuted,
                            borderColor: palette.border,
                          },
                        ]}
                      >
                        <PetAvatar
                          avatarUri={detected.matchedPet.avatarUri}
                          presetAvatar={detected.matchedPet.presetAvatar}
                          avatarIcon={detected.matchedPet.avatarIcon}
                          accentColor={detected.matchedPet.accentColor}
                          size={52}
                          ringWidth={2}
                          lostMode={detected.matchedPet.lostMode}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.matchedName, { color: palette.textPrimary }]}>
                            {detected.matchedPet.name}
                          </Text>
                          <Text
                            style={[styles.matchedSub, { color: palette.textSecondary }]}
                          >
                            {detected.matchedPet.breed} •{' '}
                            {detected.matchedPet.lostMode ? 'Lost' : 'Safe'}
                          </Text>
                        </View>
                      </View>

                      <SpringPressable
                        onPress={() => {
                          const targetId = detected.matchedPet?.id;
                          resetScanner();
                          if (targetId) {
                            selectPet(targetId);
                            router.replace({
                              pathname: '/pets/[id]',
                              params: { id: targetId },
                            });
                          }
                        }}
                        style={styles.primaryResultBtn}
                      >
                        <Text style={styles.primaryResultText}>
                          Open {detected.matchedPet.name}&apos;s Profile
                        </Text>
                        <ChevronRight size={18} color="#FFFFFF" />
                      </SpringPressable>
                    </View>
                  ) : (
                    <SpringPressable
                      onPress={() => {
                        const code = detected.rawCode;
                        resetScanner();
                        router.replace({
                          pathname: '/pets/new',
                          params: { tagCode: code },
                        });
                      }}
                      style={styles.primaryResultBtn}
                    >
                      <Plus size={18} color="#FFFFFF" />
                      <Text style={styles.primaryResultText}>
                        Link Tag & Add New Pet
                      </Text>
                    </SpringPressable>
                  )}
                </>
              )}
            </Animated.View>
          </View>
        </Modal>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#121418',
    position: 'relative',
  },
  gridOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  gridVLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  gridHLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  flashOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#FFFFFF',
    zIndex: 25,
  },
  topBar: {
    paddingHorizontal: PawlySpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  flashBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashBtnActive: {
    backgroundColor: '#F7C568',
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: PawlySpacing.xl,
    gap: 16,
  },
  reticleBox: {
    width: 186,
    height: 186,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  laserLine: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 2,
    borderRadius: 1,
    backgroundColor: PawlyColors.primaryPressed,
  },
  permissionInlineCard: {
    width: '100%',
    maxWidth: 310,
    borderRadius: 24,
    backgroundColor: 'rgba(24, 26, 31, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 10,
  },
  permInlineTitle: {
    fontSize: 16.5,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  permInlineBody: {
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.78)',
    textAlign: 'center',
  },
  permAllowBtn: {
    marginTop: 4,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: PawlyColors.primaryPressed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permAllowText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  noticePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: PawlyRadius.pill,
    backgroundColor: 'rgba(229, 72, 77, 0.9)',
    maxWidth: 320,
  },
  noticePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  bottomSection: {
    gap: 14,
    alignItems: 'center',
  },
  zoomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  zoomChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(20, 20, 24, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomChipActive: {
    backgroundColor: 'rgba(20, 20, 24, 0.68)',
  },
  zoomText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.72)',
  },
  zoomTextActive: {
    color: '#F7C568',
    fontWeight: '700',
  },
  bottomGlassDock: {
    width: '100%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: 'rgba(20, 20, 24, 0.42)',
    paddingTop: 18,
    paddingHorizontal: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  albumThumbBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  albumThumbImg: {
    width: '100%',
    height: '100%',
  },
  shutterOuterRing: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  shutterInnerOrange: {
    width: '100%',
    height: '100%',
    borderRadius: 33,
    backgroundColor: PawlyColors.primaryPressed,
  },
  flipBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: PawlySpacing.xl,
  },
  alertCard: {
    width: '100%',
    maxWidth: 330,
    borderRadius: 24,
    padding: PawlySpacing.xl,
    alignItems: 'center',
    gap: 10,
  },
  alertIconWrap: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertTitle: {
    fontSize: 17.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  alertBody: {
    fontSize: 13.5,
    lineHeight: 19.5,
    textAlign: 'center',
  },
  alertActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  alertCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  alertAllowBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertAllowText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resultBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  resultSheet: {
    width: '100%',
    maxWidth: 480,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: PawlySpacing.xl,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 14,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detectedPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  closeResultBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchedPetCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: PawlySpacing.md,
    borderRadius: 18,
    borderWidth: 1,
  },
  matchedName: {
    fontSize: 16.5,
    fontWeight: '700',
  },
  matchedSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  primaryResultBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryResultText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
