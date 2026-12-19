import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  Calendar,
  Check,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react-native';
import { PetAvatar } from '@/components/PetAvatar';
import { formatShortDateHeader } from '@/components/CareCalendarPanel';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyLayout,
  PawlyRadius,
  PawlyShadow,
} from '@/constants/theme';
import { CareTask, PetProfile, usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

function formatTime12h(timeSlot: string): string {
  const match = timeSlot.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return timeSlot;
  const h24 = Number(match[1]);
  const m = match[2];
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${m} ${suffix}`;
}

function getPriorityLabel(priority?: CareTask['priority']): 'High' | 'Medium' | 'Low' {
  if (priority === 'high' || priority === 'urgent') return 'High';
  if (priority === 'low') return 'Low';
  return 'Medium';
}

interface CareTaskCardProps {
  task: CareTask;
  taskPets: PetProfile[];
  onToggleAllPets: () => void;
  onTogglePet: (petId: string) => void;
  onEditTask: () => void;
  onDeleteTask?: () => void;
}

const MENU_WIDTH = 196;

/**
 * Care Task Card (Schedule):
 * - Ticket badge: High / Medium / Low (or Done) without icons
 * - Top-right 3-dot button opening an iOS-style UIMenu popover (Mark as Done, Edit, Delete)
 * - Tap card to expand/collapse per-pet checklist (Bo, Soc, ...)
 * - Clean footer showing only count (e.g. 0/2)
 */
export function CareTaskCard({
  task,
  taskPets,
  onToggleAllPets,
  onTogglePet,
  onEditTask,
  onDeleteTask,
}: CareTaskCardProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';
  const { width: winW, height: winH } = useWindowDimensions();

  const [expanded, setExpanded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState({ x: 0, y: 0, width: 44, height: 44 });

  const doneCount = taskPets.filter((p) => Boolean(task.completedByPet[p.id])).length;
  const allDone = taskPets.length > 0 && doneCount === taskPets.length;
  const priorityLabel = getPriorityLabel(task.priority);

  const strikeProgress = useSharedValue(allDone ? 1 : 0);

  useEffect(() => {
    strikeProgress.value = withTiming(allDone ? 1 : 0, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [allDone, strikeProgress]);

  const strikeStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: strikeProgress.value }],
    opacity: strikeProgress.value,
  }));

  const cardBg = allDone ? palette.surfaceMuted : palette.surface;

  const dateLine = `${formatShortDateHeader(task.scheduledDate)} - ${formatTime12h(
    task.timeSlot
  )}${task.durationLabel ? ` • ${task.durationLabel}` : ''}`;

  const namesSummary =
    taskPets.length === 1
      ? `${taskPets[0].name} • ${task.portionNotes[taskPets[0].id] || 'Routine'}`
      : taskPets.map((p) => p.name).join(', ');

  const openIosMenu = () => {
    triggerHaptic('light');
    menuBtnRef.current?.measureInWindow((x, y, width, height) => {
      if (width > 0 && height > 0) {
        setAnchor({ x, y, width, height });
      }
      setMenuOpen(true);
    });
  };

  const menuLeft = Math.max(
    12,
    Math.min(anchor.x + anchor.width - MENU_WIDTH, winW - MENU_WIDTH - 12)
  );
  const prefersBelow = anchor.y + anchor.height + 168 < winH - 24;
  const menuTop = prefersBelow
    ? anchor.y + anchor.height + 6
    : Math.max(24, anchor.y - 160);

  const badgeTextColor = palette.textPrimary;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: cardBg,
          borderWidth: 0,
        },
      ]}
    >
      {/* Top Row: Text-only Priority Ticket (High/Medium/Low) + 3-dot Menu */}
      <View style={styles.topRow}>
        <SpringPressable
          onPress={() => setExpanded((e) => !e)}
          scaleTo={0.97}
          style={styles.topLeftTap}
        >
          <View
            style={[
              styles.priorityPill,
              {
                backgroundColor: isDark ? palette.surfaceMuted : '#F2F2F7',
              },
            ]}
          >
            <Text style={[styles.priorityText, { color: badgeTextColor }]}>
              {allDone ? 'Done' : priorityLabel}
            </Text>
          </View>
        </SpringPressable>

        {/* Top-right 3-dot iOS Menu Trigger */}
        <View ref={menuBtnRef} collapsable={false}>
          <Pressable
            onPress={openIosMenu}
            accessibilityRole="button"
            accessibilityLabel={`Actions for ${task.title}`}
            style={({ pressed }) => [
              styles.moreBtn,
              pressed && { opacity: 0.55 },
            ]}
          >
            <MoreHorizontal size={20} color={palette.textSecondary} strokeWidth={2.2} />
          </Pressable>
        </View>
      </View>

      {/* Title & Calendar Date-Time Row -> Tap to dropdown pet list */}
      <SpringPressable
        onPress={() => setExpanded((e) => !e)}
        scaleTo={0.99}
        style={styles.middleBlock}
      >
        <View style={styles.titleWrap}>
          <Text
            style={[
              styles.title,
              { color: allDone ? palette.textMuted : palette.textPrimary },
            ]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.strikeLine,
              { backgroundColor: palette.textMuted },
              strikeStyle,
            ]}
          />
        </View>

        <View style={styles.dateRow}>
          <Calendar size={13.5} color={palette.textPrimary} strokeWidth={2} />
          <Text style={[styles.dateText, { color: palette.textPrimary }]}>
            {dateLine}
          </Text>
        </View>
      </SpringPressable>

      {/* Footer Row: Pet Avatars + Names on Left | Plain 0/2 Count on Right */}
      <SpringPressable
        onPress={() => setExpanded((e) => !e)}
        scaleTo={0.99}
        style={styles.footerRow}
      >
        <View style={styles.footerLeft}>
          <View style={styles.avatarStack}>
            {taskPets.slice(0, 3).map((pet, idx) => (
              <View
                key={pet.id}
                style={[
                  styles.miniAvatarWrap,
                  { borderColor: cardBg },
                  idx > 0 && { marginLeft: -8 },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={24}
                  ringWidth={1.4}
                  lostMode={pet.lostMode}
                />
              </View>
            ))}
          </View>
          <Text
            style={[styles.footerNames, { color: palette.textPrimary }]}
            numberOfLines={1}
          >
            {namesSummary}
          </Text>
        </View>

        <Text style={[styles.attachCount, { color: palette.textSecondary }]}>
          {doneCount}/{taskPets.length}
        </Text>
      </SpringPressable>

      {/* Expandable Inline Per-Pet Portion Checklist */}
      {expanded && (
        <Animated.View
          entering={FadeIn.duration(160)}
          style={[styles.expandedBox, { borderTopColor: palette.border }]}
        >
          {taskPets.map((pet) => {
            const petDone = Boolean(task.completedByPet[pet.id]);
            return (
              <SpringPressable
                key={pet.id}
                onPress={() => onTogglePet(pet.id)}
                scaleTo={0.98}
                style={[
                  styles.petCheckRow,
                  {
                    backgroundColor: petDone
                      ? palette.surfaceWarm
                      : palette.background,
                    borderColor: petDone
                      ? PawlyColors.borderWarm
                      : palette.border,
                  },
                ]}
              >
                <PetAvatar
                  avatarUri={pet.avatarUri}
                  presetAvatar={pet.presetAvatar}
                  avatarIcon={pet.avatarIcon}
                  accentColor={pet.accentColor}
                  size={28}
                  ringWidth={1.5}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.petCheckName, { color: palette.textPrimary }]}
                    numberOfLines={1}
                  >
                    {pet.name}
                  </Text>
                  <Text
                    style={[styles.petCheckNote, { color: palette.textSecondary }]}
                    numberOfLines={1}
                  >
                    {task.portionNotes[pet.id] || 'Standard routine'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.miniCheckCircle,
                    {
                      borderColor: petDone
                        ? PawlyColors.primary
                        : palette.textMuted,
                      backgroundColor: petDone
                        ? PawlyColors.primary
                        : palette.surface,
                    },
                  ]}
                >
                  {petDone && <Check size={11.5} color="#FFFFFF" strokeWidth={3} />}
                </View>
              </SpringPressable>
            );
          })}
        </Animated.View>
      )}

      {/* iOS UIMenu Popover (Mark as Done / Edit / Delete) */}
      <Modal
        visible={menuOpen}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.menuBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuOpen(false)}
            accessibilityLabel="Close actions menu"
          />
          <Animated.View
            entering={FadeIn.duration(120)}
            style={[
              styles.iosMenu,
              PawlyShadow.floating,
              {
                left: anchor.width > 0 ? menuLeft : undefined,
                top: anchor.y > 0 ? menuTop : '30%',
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                triggerHaptic(allDone ? 'light' : 'success');
                onToggleAllPets();
              }}
              style={({ pressed }) => [
                styles.iosMenuItem,
                pressed && { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <Text style={[styles.iosMenuText, { color: palette.textPrimary }]}>
                {allDone ? 'Mark as Undone' : 'Mark as Done'}
              </Text>
              <Check size={16} color={palette.textPrimary} strokeWidth={2.2} />
            </Pressable>

            <View style={[styles.iosMenuSep, { backgroundColor: palette.separator }]} />

            <Pressable
              onPress={() => {
                setMenuOpen(false);
                triggerHaptic('selection');
                onEditTask();
              }}
              style={({ pressed }) => [
                styles.iosMenuItem,
                pressed && { backgroundColor: palette.surfaceMuted },
              ]}
            >
              <Text style={[styles.iosMenuText, { color: palette.textPrimary }]}>
                Edit
              </Text>
              <Pencil size={15} color={palette.textPrimary} strokeWidth={2} />
            </Pressable>

            {onDeleteTask ? (
              <>
                <View
                  style={[styles.iosMenuSep, { backgroundColor: palette.separator }]}
                />
                <Pressable
                  onPress={() => {
                    setMenuOpen(false);
                    triggerHaptic('medium');
                    onDeleteTask();
                  }}
                  style={({ pressed }) => [
                    styles.iosMenuItem,
                    pressed && { backgroundColor: palette.lostBg },
                  ]}
                >
                  <Text style={[styles.iosMenuText, { color: palette.lostText }]}>
                    Delete
                  </Text>
                  <Trash2 size={15} color={palette.lostText} strokeWidth={2} />
                </Pressable>
              </>
            ) : null}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: PawlyRadius.card,
    borderWidth: 0,
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topLeftTap: {
    alignSelf: 'flex-start',
  },
  priorityPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 11,
  },
  priorityText: {
    fontSize: 12.5,
    fontWeight: '400',
  },
  moreBtn: {
    width: PawlyLayout.minTouchTarget,
    height: PawlyLayout.minTouchTarget,
    marginRight: -10,
    marginVertical: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middleBlock: {
    gap: 6,
  },
  titleWrap: {
    alignSelf: 'flex-start',
    position: 'relative',
    justifyContent: 'center',
  },
  title: {
    fontSize: 17.5,
    fontWeight: '700',
    letterSpacing: -0.35,
  },
  strikeLine: {
    position: 'absolute',
    left: -1,
    right: -1,
    height: 1.8,
    borderRadius: 1,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
  },
  footerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatarWrap: {
    borderRadius: 13,
    borderWidth: 1.5,
  },
  footerNames: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  attachCount: {
    fontSize: 12.5,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  expandedBox: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 7,
  },
  petCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 13,
    borderWidth: 1,
  },
  petCheckName: {
    fontSize: 13,
    fontWeight: '700',
  },
  petCheckNote: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  miniCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
  },
  iosMenu: {
    position: 'absolute',
    width: MENU_WIDTH,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  iosMenuItem: {
    minHeight: 46,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iosMenuText: {
    fontSize: 15,
    fontWeight: '500',
  },
  iosMenuSep: {
    height: 0.5,
  },
});

export default CareTaskCard;
