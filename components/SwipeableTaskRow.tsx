import { getPawlyPalette, PawlyColors } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';
import { Check, Trash2 } from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, type PathProps } from 'react-native-svg';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const DETACH_DISTANCE = 76;
const REVEAL_REST_OFFSET = 84;
const DELETE_SWIPE_DISTANCE = 122;
const DROPLET_RADIUS = 23; // 46x46 circle

/**
 * Pure worklet SVG path builder that renders the viscous liquid droplet
 * stretching from the card edge, pinching its neck, and snapping off into
 * an independent floating circular trash droplet at DETACH_DISTANCE.
 */
function buildDropletPathWorklet(tx: number, w: number, h: number): string {
  'worklet';
  const d = Math.abs(tx);
  if (d < 4 || w <= 0 || h <= 0) {
    return '';
  }

  const cy = h / 2;
  const isLeft = tx < 0; // swiping card left -> droplet emerges on right side
  const dir = isLeft ? 1 : -1;
  const cardEdge = isLeft ? w - d : d;
  // Tuck neck root slightly beneath the sliding rounded card edge so zero seam shows
  const rootX = cardEdge - dir * 14;

  const r = Math.min(DROPLET_RADIUS, 7 + d * 0.26);
  const offsetFromOuter = Math.min(d * 0.48, 42);
  const cx = isLeft ? w - offsetFromOuter : offsetFromOuter;
  const distFromCard = isLeft ? cx - cardEdge : cardEdge - cx;

  // Detached state: clean circular droplet + tiny smooth receding meniscus
  if (d >= DETACH_DISTANCE) {
    const circlePath =
      `M ${(cx + r).toFixed(1)} ${cy.toFixed(1)} ` +
      `A ${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(cx - r).toFixed(1)} ${cy.toFixed(1)} ` +
      `A ${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(cx + r).toFixed(1)} ${cy.toFixed(1)} Z`;

    const recoil = Math.max(0, 1 - (d - DETACH_DISTANCE) / 22);
    if (recoil <= 0.05) {
      return circlePath;
    }

    const bumpW = 7.5 * recoil * recoil;
    const bumpH = 12 * recoil;
    const meniscus =
      ` M ${rootX.toFixed(1)} ${(cy - bumpH).toFixed(1)} ` +
      `L ${cardEdge.toFixed(1)} ${(cy - bumpH).toFixed(1)} ` +
      `Q ${(cardEdge + dir * bumpW).toFixed(1)} ${cy.toFixed(1)} ${cardEdge.toFixed(1)} ${(cy + bumpH).toFixed(1)} ` +
      `L ${rootX.toFixed(1)} ${(cy + bumpH).toFixed(1)} Z`;

    return circlePath + meniscus;
  }

  // Smooth cubic-eased viscous neck pinching before snap
  const rawT = Math.max(0, Math.min(1, (d - 14) / (DETACH_DISTANCE - 14)));
  const easeT = rawT * rawT * (3 - 2 * rawT);
  const rootHalf = Math.min(cy - 4, r * (1.36 - 0.62 * easeT));
  const waistHalf = r * (0.98 * (1 - easeT) + 0.08);

  const midX = cardEdge + dir * Math.max(2, distFromCard * 0.42);
  const topAnchorX = cx - dir * r * 0.16;
  const topAnchorY = cy - r * 0.985;
  const botAnchorX = cx - dir * r * 0.16;
  const botAnchorY = cy + r * 0.985;

  const sweep = isLeft ? 1 : 0;

  return (
    `M ${rootX.toFixed(1)} ${(cy - rootHalf).toFixed(1)} ` +
    `L ${cardEdge.toFixed(1)} ${(cy - rootHalf).toFixed(1)} ` +
    `C ${(cardEdge + dir * distFromCard * 0.24).toFixed(1)} ${(cy - rootHalf * 0.72).toFixed(1)}, ` +
    `${(midX - dir * 5).toFixed(1)} ${(cy - waistHalf).toFixed(1)}, ` +
    `${midX.toFixed(1)} ${(cy - waistHalf).toFixed(1)} ` +
    `C ${(midX + dir * 5).toFixed(1)} ${(cy - waistHalf).toFixed(1)}, ` +
    `${(cx - dir * r * 0.62).toFixed(1)} ${(cy - r * 0.98).toFixed(1)}, ` +
    `${topAnchorX.toFixed(1)} ${topAnchorY.toFixed(1)} ` +
    `A ${r.toFixed(1)} ${r.toFixed(1)} 0 1 ${sweep} ${botAnchorX.toFixed(1)} ${botAnchorY.toFixed(1)} ` +
    `C ${(cx - dir * r * 0.62).toFixed(1)} ${(cy + r * 0.98).toFixed(1)}, ` +
    `${(midX + dir * 5).toFixed(1)} ${(cy + waistHalf).toFixed(1)}, ` +
    `${midX.toFixed(1)} ${(cy + waistHalf).toFixed(1)} ` +
    `C ${(midX - dir * 5).toFixed(1)} ${(cy + waistHalf).toFixed(1)}, ` +
    `${(cardEdge + dir * distFromCard * 0.24).toFixed(1)} ${(cy + rootHalf * 0.72).toFixed(1)}, ` +
    `${cardEdge.toFixed(1)} ${(cy + rootHalf).toFixed(1)} ` +
    `L ${rootX.toFixed(1)} ${(cy + rootHalf).toFixed(1)} Z`
  );
}

interface SwipeableTaskRowProps {
  children: React.ReactNode;
  onDelete: () => void;
  /** Optional callback for swipe-right "Done" action (if omitted, both sides delete). */
  onComplete?: () => void;
  disabled?: boolean;
  /** Optional fill color to match the sliding card surface seamlessly. */
  dropletColor?: string;
}

/**
 * Swipeable Task Container with viscous liquid droplet separation.
 * - Swipe left to pull & detach the red trash droplet (delete)
 * - Swipe right (when onComplete is provided) to mark the task done
 */
export function SwipeableTaskRow({
  children,
  onDelete,
  onComplete,
  disabled = false,
  dropletColor,
}: SwipeableTaskRowProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';
  const isWeb = Platform.OS === 'web';
  const [size, setSize] = useState({ width: 340, height: 106 });
  const [revealedSide, setRevealedSide] = useState<'left' | 'right' | null>(null);
  const [dragDir, setDragDir] = useState<'left' | 'right'>('right');
  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const webPathRef = useRef<SVGPathElement | null>(null);
  const deletingRef = useRef(false);
  const startOffsetRef = useRef(0);
  const onDeleteRef = useRef(onDelete);
  onDeleteRef.current = onDelete;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const translateX = useSharedValue(0);
  const widthSv = useSharedValue(340);
  const heightSv = useSharedValue(106);
  const rowCollapse = useSharedValue(1);
  const dropletPop = useSharedValue(1);

  const updateWebPath = (dStr: string) => {
    if (webPathRef.current) {
      webPathRef.current.setAttribute('d', dStr);
    }
  };

  useAnimatedReaction(
    () => buildDropletPathWorklet(translateX.value, widthSv.value, heightSv.value),
    (dStr, prev) => {
      if (isWeb && dStr !== prev) {
        runOnJS(updateWebPath)(dStr);
      }
    }
  );

  const fireDetachHaptic = () => {
    triggerHaptic('light');
  };

  // Jelly bounce + subtle haptic when droplet snaps free from card edge
  useAnimatedReaction(
    () => Math.abs(translateX.value) >= DETACH_DISTANCE,
    (detached, wasDetached) => {
      if (detached && !wasDetached) {
        runOnJS(fireDetachHaptic)();
        dropletPop.value = withTiming(1, { duration: 120 });
      }
    }
  );

  const nativeDropletProps = useAnimatedProps<PathProps>(() => {
    'worklet';
    return {
      d: buildDropletPathWorklet(translateX.value, widthSv.value, heightSv.value),
    };
  });

  const fireDeleteCallback = () => {
    onDeleteRef.current();
  };

  const executeDelete = (dirSign: number) => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    triggerHaptic('medium');
    setIsDeleting(true);
    setRevealedSide(null);

    const offscreenX = dirSign * (widthSv.value + 48);
    translateX.value = withTiming(offscreenX, { duration: 190 });
    rowCollapse.value = withTiming(0, { duration: 210 }, (finished) => {
      if (finished) {
        runOnJS(fireDeleteCallback)();
      }
    });
  };

  const fireCompleteCallback = () => {
    onCompleteRef.current?.();
  };

  const executeComplete = () => {
    triggerHaptic('success');
    setRevealedSide(null);
    translateX.value = withTiming(
      0,
      { duration: 200, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          runOnJS(fireCompleteCallback)();
        }
      }
    );
  };

  const closeRow = () => {
    setRevealedSide(null);
    translateX.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) });
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_evt, g) => {
          if (disabled || deletingRef.current) return false;
          return Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.35;
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          startOffsetRef.current = translateX.value;
          setIsDragging(true);
        },
        onPanResponderMove: (_evt, g) => {
          const raw = startOffsetRef.current + g.dx;
          const clamped = Math.max(-165, Math.min(165, raw));
          translateX.value = clamped;
          const nextDir = clamped < 0 ? 'right' : 'left';
          setDragDir((prev) => (prev === nextDir ? prev : nextDir));
        },
        onPanResponderRelease: (_evt, g) => {
          setIsDragging(false);
          const tx = translateX.value;
          const absX = Math.abs(tx);
          const dir = tx < 0 ? -1 : 1;

          // Strong flick or deep swipe triggers action immediately
          if (
            absX >= DELETE_SWIPE_DISTANCE ||
            (Math.abs(g.vx) > 0.72 && absX > 56 && Math.sign(g.vx) === dir)
          ) {
            if (dir > 0 && onCompleteRef.current) {
              executeComplete();
            } else {
              executeDelete(dir);
            }
            return;
          }

          // Moderate swipe snaps open showing detached action droplet
          if (absX >= 58) {
            const target = dir * REVEAL_REST_OFFSET;
            translateX.value = withTiming(target, {
              duration: 180,
              easing: Easing.out(Easing.cubic),
            });
            setRevealedSide(dir < 0 ? 'right' : 'left');
            return;
          }

          closeRow();
        },
        onPanResponderTerminate: () => {
          setIsDragging(false);
          if (Math.abs(translateX.value) >= 58) {
            const dir = translateX.value < 0 ? -1 : 1;
            translateX.value = withTiming(dir * REVEAL_REST_OFFSET, {
              duration: 180,
              easing: Easing.out(Easing.cubic),
            });
            setRevealedSide(dir < 0 ? 'right' : 'left');
          } else {
            closeRow();
          }
        },
      }),
    [disabled, translateX]
  );

  const cardSlideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const rowContainerStyle = useAnimatedStyle(() => ({
    opacity: rowCollapse.value,
    maxHeight: rowCollapse.value === 1 ? 600 : Math.max(0, rowCollapse.value * (heightSv.value + 16)),
    transform: [{ scaleY: 0.92 + 0.08 * rowCollapse.value }],
  }));

  const trashIconAnimStyle = useAnimatedStyle(() => {
    const tx = translateX.value;
    const d = Math.abs(tx);
    const w = widthSv.value;
    if (d < 14 || w <= 0) {
      return {
        opacity: 0,
        transform: [{ translateX: -100 }, { scale: 0.3 }],
      };
    }

    const isLeft = tx < 0;
    const offsetFromOuter = Math.min(d * 0.48, 42);
    const cx = isLeft ? w - offsetFromOuter : offsetFromOuter;
    const baseScale = Math.min(1, Math.max(0.35, (d - 16) / 42));
    const opacity = Math.min(1, Math.max(0, (d - 16) / 26));

    return {
      opacity,
      transform: [
        { translateX: cx - DROPLET_RADIUS },
        { scale: baseScale * dropletPop.value },
      ],
    };
  });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      widthSv.value = width;
      heightSv.value = height;
      if (Math.abs(size.width - width) > 1 || Math.abs(size.height - height) > 1) {
        setSize({ width, height });
      }
    }
  };

  const glassFill =
    dropletColor ??
    (isDark ? 'rgba(32, 32, 40, 0.80)' : 'rgba(255, 255, 255, 0.76)');

  return (
    <Animated.View
      style={[
        isDeleting && styles.outerWrapClipped,
        rowContainerStyle,
      ]}
    >
      <View
        style={[
          styles.stage,
          isDragging && Platform.OS === 'web' && ({ userSelect: 'none' } as object),
        ]}
        onLayout={handleLayout}
        {...panResponder.panHandlers}
      >
        {/* Behind Layer: Seamless Borderless Blur-Glass Droplet + Red Trash Icon */}
        <View
          style={[styles.backdropLayer, { height: size.height }]}
          pointerEvents={revealedSide ? 'box-none' : 'none'}
        >
          {Platform.OS === 'web' ? (
            <svg
              width={size.width}
              height={size.height}
              viewBox={`0 0 ${size.width} ${size.height}`}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                pointerEvents: 'none',
                overflow: 'visible',
                filter: isDark
                  ? 'drop-shadow(0px 4px 12px rgba(0, 0, 0, 0.28))'
                  : 'drop-shadow(0px 4px 10px rgba(30, 29, 32, 0.06))',
              }}
            >
              <path ref={webPathRef} d="" fill={glassFill} stroke="none" />
            </svg>
          ) : (
            <Svg
              width={size.width}
              height={size.height}
              viewBox={`0 0 ${size.width} ${size.height}`}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            >
              <AnimatedPath
                animatedProps={nativeDropletProps}
                fill={glassFill}
                stroke="none"
              />
            </Svg>
          )}

          {/* Borderless Transparent Hit Target carrying Done (right swipe) or Delete (left swipe) */}
          <Animated.View
            style={[
              styles.trashSlot,
              { top: Math.max(0, (size.height - DROPLET_RADIUS * 2) / 2) },
              trashIconAnimStyle,
            ]}
          >
            {Boolean(onComplete) && (revealedSide === 'left' || dragDir === 'left') ? (
              <Pressable
                onPress={executeComplete}
                style={({ pressed }) => [
                  styles.trashHitCircle,
                  isWeb && ({ outlineStyle: 'none' } as object),
                  pressed && { transform: [{ scale: 0.9 }], opacity: 0.85 },
                ]}
                accessibilityLabel="Mark task as done"
                accessibilityRole="button"
              >
                <Check size={19} color={PawlyColors.vetVerifiedText} strokeWidth={2.6} />
              </Pressable>
            ) : (
              <Pressable
                onPress={() => executeDelete(revealedSide === 'left' ? 1 : -1)}
                style={({ pressed }) => [
                  styles.trashHitCircle,
                  isWeb &&
                  ({
                    outlineStyle: 'none',
                  } as object),
                  pressed && { transform: [{ scale: 0.9 }], opacity: 0.85 },
                ]}
                accessibilityLabel="Delete task"
                accessibilityRole="button"
              >
                <Trash2 size={19} color={PawlyColors.lostBorder} strokeWidth={2.2} />
              </Pressable>
            )}
          </Animated.View>
        </View>

        {/* Sliding Foreground Card */}
        <Animated.View style={[styles.foregroundCard, cardSlideStyle]}>
          {children}
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerWrapClipped: {
    overflow: 'hidden',
  },
  stage: {
    position: 'relative',
  },
  backdropLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  trashSlot: {
    position: 'absolute',
    left: 0,
    width: DROPLET_RADIUS * 2,
    height: DROPLET_RADIUS * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trashHitCircle: {
    width: DROPLET_RADIUS * 2,
    height: DROPLET_RADIUS * 2,
    borderRadius: DROPLET_RADIUS,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  foregroundCard: {
    zIndex: 2,
  },
});

export default SwipeableTaskRow;
