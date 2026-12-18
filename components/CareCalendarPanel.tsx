/* Lucian UX/UI Prompt #431 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#431 */
import React, { useEffect, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInLeft,
  FadeInRight,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
} from '@/constants/theme';
import { CareTask, PetProfile, usePetStore } from '@/store/usePetStore';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_TINY = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const PAWLY_TODAY_ISO = '2026-12-18';

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 12) - 1, d || 18);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso: string, deltaDays: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + deltaDays);
  return formatIsoDate(d);
}

export function formatShortDateHeader(iso: string): string {
  const d = parseIsoDate(iso);
  const monShort = MONTHS[d.getMonth()].slice(0, 3);
  return `${d.getDate()} ${monShort}`;
}

interface CareCalendarPanelProps {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  tasks: CareTask[];
  scopedPets: PetProfile[];
  todayIso?: string;
}

/**
 * Clean floating Sun–Sat Week Strip (matching reference calendar pill aesthetic)
 * with optional expandable Month Grid ported from Lucian UX/UI Prompt #431.
 */
export function CareCalendarPanel({
  selectedDate,
  onSelectDate,
  tasks,
  scopedPets,
  todayIso = PAWLY_TODAY_ISO,
}: CareCalendarPanelProps) {
  const themeMode = usePetStore((s) => s.settings.themeMode);
  const palette = getPawlyPalette(themeMode);
  const isDark = palette.mode === 'dark';

  const [mode, setMode] = useState<'week' | 'month'>('week');
  const [slideDir, setSlideDir] = useState<'left' | 'right'>('right');
  const [monthCursor, setMonthCursor] = useState(() => {
    const parsed = parseIsoDate(selectedDate);
    return new Date(parsed.getFullYear(), parsed.getMonth(), 1);
  });
  const [gridWidth, setGridWidth] = useState(0);

  const scopedPetIds = useMemo(() => new Set(scopedPets.map((p) => p.id)), [scopedPets]);

  useEffect(() => {
    const sel = parseIsoDate(selectedDate);
    if (
      sel.getFullYear() !== monthCursor.getFullYear() ||
      sel.getMonth() !== monthCursor.getMonth()
    ) {
      setMonthCursor(new Date(sel.getFullYear(), sel.getMonth(), 1));
    }
  }, [selectedDate]);

  const hasTasksOnDate = (iso: string): boolean => {
    const dow = parseIsoDate(iso).getDay();
    return tasks.some(
      (t) =>
        (t.scheduledDate === iso || t.daysOfWeek.includes(dow)) &&
        t.petIds.some((pid) => scopedPetIds.has(pid))
    );
  };

  // Compute Sun..Sat 7-day strip around selectedDate
  const weekDays = useMemo(() => {
    const current = parseIsoDate(selectedDate);
    const jsDay = current.getDay(); // 0=Sun..6=Sat
    const sunday = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() - jsDay
    );
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i);
      const iso = formatIsoDate(d);
      return {
        iso,
        short: WEEKDAYS_SHORT[i],
        dayNum: d.getDate(),
        isToday: iso === todayIso,
        isSelected: iso === selectedDate,
        hasTask: hasTasksOnDate(iso),
      };
    });
  }, [selectedDate, tasks, scopedPets, todayIso]);

  // Compute month cells (Sun..Sat)
  const monthCells = useMemo(() => {
    const y = monthCursor.getFullYear();
    const m = monthCursor.getMonth();
    const firstWeekday = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const totalCells = firstWeekday + daysInMonth > 35 ? 42 : 35;

    return Array.from({ length: totalCells }, (_, idx) => {
      const dayNum = idx - firstWeekday + 1;
      if (dayNum < 1 || dayNum > daysInMonth) return null;
      const d = new Date(y, m, dayNum);
      const iso = formatIsoDate(d);
      return {
        idx,
        col: idx % 7,
        row: Math.floor(idx / 7),
        iso,
        dayNum,
        isToday: iso === todayIso,
        isSelected: iso === selectedDate,
        hasTask: hasTasksOnDate(iso),
      };
    });
  }, [monthCursor, selectedDate, tasks, scopedPets, todayIso]);

  const CELL_HEIGHT = 40;
  const CIRCLE_SIZE = 34;
  const colWidth = gridWidth > 0 ? gridWidth / 7 : 0;
  const activeCell = monthCells.find((c) => c && c.isSelected) ?? null;

  const selX = useSharedValue(0);
  const selY = useSharedValue(0);
  const selScale = useSharedValue(activeCell ? 1 : 0);

  useEffect(() => {
    if (mode === 'month' && colWidth > 0 && activeCell) {
      const targetX = activeCell.col * colWidth + (colWidth - CIRCLE_SIZE) / 2;
      const targetY = activeCell.row * CELL_HEIGHT + (CELL_HEIGHT - CIRCLE_SIZE) / 2 - 2;
      selX.value = withSpring(targetX, { damping: 16, stiffness: 220, mass: 0.85 });
      selY.value = withSpring(targetY, { damping: 16, stiffness: 220, mass: 0.85 });
      selScale.value = withSpring(1, { damping: 15, stiffness: 240 });
    } else {
      selScale.value = withSpring(0, { damping: 18, stiffness: 240 });
    }
  }, [mode, colWidth, activeCell?.col, activeCell?.row, selX, selY, selScale]);

  const springCircleStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: selX.value },
      { translateY: selY.value },
      { scale: selScale.value },
    ],
  }));

  const handleStep = (dir: -1 | 1) => {
    setSlideDir(dir > 0 ? 'right' : 'left');
    if (mode === 'week') {
      onSelectDate(addDaysIso(selectedDate, dir * 7));
    } else {
      setMonthCursor(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() + dir, 1)
      );
    }
  };

  const headerMonthLabel =
    mode === 'week'
      ? `${MONTHS[parseIsoDate(selectedDate).getMonth()]} ${parseIsoDate(selectedDate).getFullYear()}`
      : `${MONTHS[monthCursor.getMonth()]} ${monthCursor.getFullYear()}`;

  const weekKey = weekDays[0]?.iso ?? selectedDate;
  const monthKey = `${monthCursor.getFullYear()}-${monthCursor.getMonth()}`;

  const activePillBg = isDark ? '#FFFFFF' : PawlyColors.primary;
  const activeTextMain = isDark ? '#141517' : '#FFFFFF';
  const activeTextSub = isDark ? '#58595D' : 'rgba(255,255,255,0.88)';
  const todayAccent = isDark ? PawlyColors.primary : PawlyColors.primaryPressed;

  return (
    <Animated.View
      layout={LinearTransition.springify().damping(19).stiffness(210)}
      style={styles.wrapper}
    >
      {/* Subtle Top Meta Bar */}
      <View style={styles.metaRow}>
        <Text style={[styles.monthText, { color: palette.textSecondary }]}>
          {headerMonthLabel}
        </Text>

        <View style={styles.metaRight}>
          <SpringPressable
            onPress={() => setMode((m) => (m === 'week' ? 'month' : 'week'))}
            style={[styles.iconChipBtn, { backgroundColor: palette.surfaceMuted }]}
            accessibilityLabel={mode === 'week' ? 'Show full month' : 'Show week strip'}
          >
            <CalendarDays size={13} color={palette.textSecondary} />
            <Text style={[styles.iconChipText, { color: palette.textSecondary }]}>
              {mode === 'week' ? 'Month' : 'Week'}
            </Text>
          </SpringPressable>

          <SpringPressable
            onPress={() => handleStep(-1)}
            scaleTo={0.86}
            style={[styles.stepBtn, { backgroundColor: palette.surfaceMuted }]}
            accessibilityLabel={mode === 'week' ? 'Previous week' : 'Previous month'}
          >
            <ChevronLeft size={14} color={palette.textSecondary} strokeWidth={2.2} />
          </SpringPressable>

          <SpringPressable
            onPress={() => handleStep(1)}
            scaleTo={0.86}
            style={[styles.stepBtn, { backgroundColor: palette.surfaceMuted }]}
            accessibilityLabel={mode === 'week' ? 'Next week' : 'Next month'}
          >
            <ChevronRight size={14} color={palette.textSecondary} strokeWidth={2.2} />
          </SpringPressable>
        </View>
      </View>

      {/* Borderless Floating 7-Day Strip (or Expandable Month View) */}
      {mode === 'week' ? (
        <Animated.View
          key={`wk-${weekKey}`}
          entering={(slideDir === 'right' ? FadeInRight : FadeInLeft).duration(220)}
          style={styles.weekStripRow}
        >
          {weekDays.map((day) => {
            const active = day.isSelected;
            return (
              <SpringPressable
                key={day.iso}
                onPress={() => onSelectDate(day.iso)}
                scaleTo={0.93}
                style={[
                  styles.dayPill,
                  active && [
                    styles.dayPillActive,
                    PawlyShadow.card,
                    { backgroundColor: activePillBg },
                  ],
                ]}
              >
                <Text
                  style={[
                    styles.dayShort,
                    {
                      color: active ? activeTextSub : palette.textMuted,
                    },
                  ]}
                >
                  {day.short}
                </Text>
                <Text
                  style={[
                    styles.dayNum,
                    {
                      color: active
                        ? activeTextMain
                        : day.isToday
                        ? todayAccent
                        : palette.textPrimary,
                    },
                  ]}
                >
                  {day.dayNum}
                </Text>
                <View style={styles.singleDotWrap}>
                  {day.hasTask && (
                    <View
                      style={[
                        styles.singleDot,
                        {
                          backgroundColor: active
                            ? activeTextMain
                            : day.isToday
                            ? todayAccent
                            : palette.textMuted,
                        },
                      ]}
                    />
                  )}
                </View>
              </SpringPressable>
            );
          })}
        </Animated.View>
      ) : (
        <View
          style={[
            styles.monthCard,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.monthWeekRow}>
            {WEEKDAYS_TINY.map((label, idx) => (
              <View key={idx} style={styles.monthWeekCol}>
                <Text style={[styles.monthWeekText, { color: palette.textMuted }]}>
                  {label}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={styles.monthGridWrap}
            onLayout={(e: LayoutChangeEvent) => setGridWidth(e.nativeEvent.layout.width)}
          >
            {colWidth > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.springHighlightCircle,
                  {
                    width: CIRCLE_SIZE,
                    height: CIRCLE_SIZE,
                    borderRadius: CIRCLE_SIZE / 2,
                    backgroundColor: PawlyColors.primary,
                  },
                  springCircleStyle,
                ]}
              />
            )}

            <Animated.View
              key={`mo-${monthKey}`}
              entering={(slideDir === 'right' ? FadeInRight : FadeInLeft).duration(240)}
              style={styles.monthGrid}
            >
              {monthCells.map((cell, idx) => {
                if (!cell) {
                  return (
                    <View
                      key={`empty-${idx}`}
                      style={[styles.monthCell, { height: CELL_HEIGHT }]}
                    />
                  );
                }
                const isSel = cell.isSelected;
                return (
                  <SpringPressable
                    key={cell.iso}
                    onPress={() => onSelectDate(cell.iso)}
                    scaleTo={0.9}
                    style={[styles.monthCell, { height: CELL_HEIGHT }]}
                  >
                    <Text
                      style={[
                        styles.monthDayText,
                        {
                          color: isSel
                            ? '#FFFFFF'
                            : cell.isToday
                            ? PawlyColors.primaryPressed
                            : palette.textPrimary,
                          fontWeight: isSel || cell.isToday ? '700' : '500',
                        },
                      ]}
                    >
                      {cell.dayNum}
                    </Text>

                    <View style={styles.monthDotSlot}>
                      {(cell.isToday || cell.hasTask) && (
                        <View
                          style={[
                            styles.singleDot,
                            {
                              backgroundColor: isSel
                                ? '#FFFFFF'
                                : cell.isToday
                                ? PawlyColors.primaryPressed
                                : palette.textMuted,
                            },
                          ]}
                        />
                      )}
                    </View>
                  </SpringPressable>
                );
              })}
            </Animated.View>
          </View>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  monthText: {
    fontSize: 13,
    fontWeight: '600',
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconChipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    height: 26,
    borderRadius: PawlyRadius.pill,
  },
  iconChipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  stepBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekStripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
    gap: 4,
  },
  dayPillActive: {
    paddingVertical: 11,
  },
  dayShort: {
    fontSize: 12,
    fontWeight: '500',
  },
  dayNum: {
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  singleDotWrap: {
    height: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  singleDot: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.25,
  },
  monthCard: {
    borderRadius: PawlyRadius.card,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 12,
    gap: 4,
  },
  monthWeekRow: {
    flexDirection: 'row',
  },
  monthWeekCol: {
    flex: 1,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthWeekText: {
    fontSize: 11,
    fontWeight: '600',
  },
  monthGridWrap: {
    position: 'relative',
    overflow: 'hidden',
  },
  springHighlightCircle: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  monthCell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthDayText: {
    fontSize: 13.5,
    fontVariant: ['tabular-nums'],
  },
  monthDotSlot: {
    height: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
});

export default CareCalendarPanel;
