import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Clock, Trash2 } from 'lucide-react-native';
import { TopSheetSlide } from '@/components/TopSheetSlide';
import { PetAvatar } from '@/components/PetAvatar';
import { PawlySelect, PawlySelectOption } from '@/components/PawlySelect';
import { addDaysIso, PAWLY_TODAY_ISO } from '@/components/CareCalendarPanel';
import { SlidingPillTabs, SpringPressable } from '@/components/MotionPrimitives';
import {
  getPawlyPalette,
  PawlyColors,
  PawlyRadius,
  PawlyShadow,
  PawlySpacing,
} from '@/constants/theme';
import { CareTask, TaskPriority, usePetStore } from '@/store/usePetStore';

const CATEGORY_OPTIONS: PawlySelectOption<CareTask['category']>[] = [
  { key: 'feeding', label: 'Feeding' },
  { key: 'walk', label: 'Walk & Exercise' },
  { key: 'medication', label: 'Medication & Supplements' },
  { key: 'grooming', label: 'Grooming & Hygiene' },
];

const DURATION_OPTIONS: PawlySelectOption<string>[] = [
  { key: '15m', label: '15 minutes' },
  { key: '30m', label: '30 minutes' },
  { key: '45m', label: '45 minutes' },
  { key: '1h', label: '1 hour' },
  { key: '1h 30m', label: '1h 30m' },
];

const TIME_PRESETS = ['07:30', '12:30', '17:30', '20:00'];

const QUICK_TEMPLATES: {
  label: string;
  title: string;
  category: CareTask['category'];
  timeSlot: string;
  duration: string;
}[] = [
  {
    label: 'Evening Meal',
    title: 'Evening Feeding',
    category: 'feeding',
    timeSlot: '18:30',
    duration: '30m',
  },
  {
    label: 'Sunset Walk',
    title: 'Evening Park Walk',
    category: 'walk',
    timeSlot: '17:30',
    duration: '45m',
  },
  {
    label: 'Vitamins',
    title: 'Omega & Joint Chew',
    category: 'medication',
    timeSlot: '12:30',
    duration: '15m',
  },
  {
    label: 'Brush & Ears',
    title: 'Evening Brush & Teeth',
    category: 'grooming',
    timeSlot: '20:00',
    duration: '30m',
  },
];

const REPEAT_DAYS = [
  { idx: 1, short: 'M' },
  { idx: 2, short: 'T' },
  { idx: 3, short: 'W' },
  { idx: 4, short: 'T' },
  { idx: 5, short: 'F' },
  { idx: 6, short: 'S' },
  { idx: 0, short: 'S' },
];

function computeTimeRange(start: string, durationLabel: string): string {
  const match = start.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return start.trim() || '19:00';
  const startH = Math.min(23, Math.max(0, Number(match[1])));
  const startM = Math.min(59, Math.max(0, Number(match[2])));
  const addMins =
    durationLabel === '15m'
      ? 15
      : durationLabel === '30m'
      ? 30
      : durationLabel === '45m'
      ? 45
      : durationLabel === '1h'
      ? 60
      : 90;
  const totalEnd = (startH * 60 + startM + addMins) % (24 * 60);
  const endH = String(Math.floor(totalEnd / 60)).padStart(2, '0');
  const endM = String(totalEnd % 60).padStart(2, '0');
  const formattedStart = `${String(startH).padStart(2, '0')}:${String(startM).padStart(2, '0')}`;
  return `${formattedStart} - ${endH}:${endM}`;
}

function CareTaskFormBody() {
  const { taskId, date: initialDateParam } = useLocalSearchParams<{
    taskId?: string;
    date?: string;
  }>();
  const {
    pets,
    selectedPetId,
    careTasks,
    settings,
    addCareTask,
    updateCareTask,
    deleteCareTask,
  } = usePetStore();
  const palette = getPawlyPalette(settings.themeMode);

  const activePets = pets.filter((p) => !p.archived);
  const existingTask =
    typeof taskId === 'string'
      ? careTasks.find((t) => t.id === taskId)
      : undefined;

  const defaultPetIds = useMemo(() => {
    if (existingTask) return existingTask.petIds;
    if (selectedPetId !== 'all' && activePets.some((p) => p.id === selectedPetId)) {
      return [selectedPetId];
    }
    return activePets.map((p) => p.id);
  }, [existingTask, selectedPetId, activePets]);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [category, setCategory] = useState<CareTask['category']>(
    existingTask?.category ?? 'feeding'
  );
  const normalizePriority = (p?: TaskPriority): 'high' | 'medium' | 'low' => {
    if (p === 'high' || p === 'urgent') return 'high';
    if (p === 'low') return 'low';
    return 'medium';
  };
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>(
    normalizePriority(existingTask?.priority)
  );
  const [timeSlot, setTimeSlot] = useState(existingTask?.timeSlot ?? '18:30');
  const [durationLabel, setDurationLabel] = useState(
    existingTask?.durationLabel ?? '30m'
  );
  const [scheduledDate, setScheduledDate] = useState(
    existingTask?.scheduledDate ??
      (typeof initialDateParam === 'string' && initialDateParam.length === 10
        ? initialDateParam
        : PAWLY_TODAY_ISO)
  );
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    existingTask?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6]
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(defaultPetIds);
  const [notesByPet, setNotesByPet] = useState<Record<string, string>>(
    existingTask?.portionNotes ?? {}
  );
  const [openDropdown, setOpenDropdown] = useState<'category' | 'duration' | null>(
    null
  );
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const dateChips = [
    { iso: PAWLY_TODAY_ISO, label: 'Today' },
    { iso: addDaysIso(PAWLY_TODAY_ISO, 1), label: 'Tomorrow' },
    { iso: addDaysIso(PAWLY_TODAY_ISO, 2), label: 'Dec 20' },
  ];

  const togglePet = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((x) => x !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleDay = (idx: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
    );
  };

  const applyTemplate = (tpl: (typeof QUICK_TEMPLATES)[number]) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setTimeSlot(tpl.timeSlot);
    setDurationLabel(tpl.duration);
    setErrorText(null);
  };

  const handleSave = () => {
    if (!title.trim()) {
      setErrorText('Please enter a task name.');
      return false;
    }

    const petIds =
      selectedIds.length > 0
        ? selectedIds
        : activePets[0]
        ? [activePets[0].id]
        : [];
    const completedByPet: Record<string, boolean> = {};
    const portionNotes: Record<string, string> = {};

    petIds.forEach((id) => {
      completedByPet[id] = existingTask?.completedByPet[id] ?? false;
      portionNotes[id] = notesByPet[id]?.trim() || 'Standard routine';
    });

    const cleanTime = timeSlot.trim() || '18:30';
    const payload = {
      title: title.trim(),
      category,
      priority,
      timeSlot: cleanTime,
      timeRange: computeTimeRange(cleanTime, durationLabel),
      scheduledDate: scheduledDate.trim() || PAWLY_TODAY_ISO,
      durationLabel,
      daysOfWeek,
      petIds,
      completedByPet,
      portionNotes,
    };

    if (existingTask) {
      updateCareTask(existingTask.id, payload);
    } else {
      addCareTask(payload);
    }
    return true;
  };

  const handleSaveFromBottom = () => {
    const ok = handleSave();
    if (ok !== false && router.canGoBack()) {
      router.back();
    }
  };

  const handleDelete = () => {
    if (!existingTask) return;
    deleteCareTask(existingTask.id);
    if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <TopSheetSlide
      title={existingTask ? 'Edit Care Task' : 'New Care Task'}
      onDone={handleSave}
    >
      <View style={[styles.screen, { backgroundColor: 'transparent' }]}>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Quick Templates Row (Create Mode) */}
        {!existingTask && (
          <View style={styles.templatesWrap}>
            <Text style={[styles.sectionKicker, { color: palette.textSecondary }]}>
              Quick Presets
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.templatesRow}
            >
              {QUICK_TEMPLATES.map((tpl) => {
                const active = title.trim() === tpl.title;
                return (
                  <SpringPressable
                    key={tpl.label}
                    onPress={() => applyTemplate(tpl)}
                    style={[
                      styles.templateChip,
                      {
                        backgroundColor: active
                          ? palette.surfaceWarm
                          : palette.surface,
                        borderColor: active
                          ? PawlyColors.primary
                          : palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.templateChipText,
                        {
                          color: active
                            ? PawlyColors.primaryPressed
                            : palette.textPrimary,
                        },
                      ]}
                    >
                      {tpl.label}
                    </Text>
                  </SpringPressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Card 1: Routine & Timing */}
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Task Title
            </Text>
            <TextInput
              value={title}
              onChangeText={(txt) => {
                setTitle(txt);
                if (errorText) setErrorText(null);
              }}
              onFocus={() => setFocusedField('title')}
              onBlur={() => setFocusedField(null)}
              placeholder="e.g. Breakfast, Evening Walk, Probiotic"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor: errorText
                    ? PawlyColors.lostBorder
                    : focusedField === 'title'
                    ? PawlyColors.primary
                    : palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
            {errorText ? (
              <Text style={styles.errorText}>{errorText}</Text>
            ) : null}
          </View>

          <PawlySelect
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            open={openDropdown === 'category'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'category' ? null : 'category'))
            }
            onChange={setCategory}
          />

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.textPrimary }]}>
              Priority
            </Text>
            <SlidingPillTabs
              options={[
                { key: 'low', label: 'Low' },
                { key: 'medium', label: 'Medium' },
                { key: 'high', label: 'High' },
              ]}
              value={priority}
              onChange={setPriority}
            />
          </View>

          <PawlySelect
            label="Duration"
            options={DURATION_OPTIONS}
            value={durationLabel}
            open={openDropdown === 'duration'}
            onToggleOpen={() =>
              setOpenDropdown((cur) => (cur === 'duration' ? null : 'duration'))
            }
            onChange={setDurationLabel}
          />

          {/* Time Slot + Quick Presets */}
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Start Time
              </Text>
              <View style={styles.rangePreviewPill}>
                <Clock size={12} color={PawlyColors.primaryPressed} />
                <Text style={styles.rangePreviewText}>
                  {computeTimeRange(timeSlot, durationLabel)}
                </Text>
              </View>
            </View>
            <TextInput
              value={timeSlot}
              onChangeText={setTimeSlot}
              onFocus={() => setFocusedField('time')}
              onBlur={() => setFocusedField(null)}
              placeholder="HH:MM (e.g. 18:30)"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: palette.background,
                  borderColor:
                    focusedField === 'time' ? PawlyColors.primary : palette.border,
                  color: palette.textPrimary,
                },
              ]}
            />
            <View style={styles.miniChipRow}>
              {TIME_PRESETS.map((preset) => {
                const active = timeSlot.trim() === preset;
                return (
                  <SpringPressable
                    key={preset}
                    onPress={() => setTimeSlot(preset)}
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: active
                          ? PawlyColors.primary
                          : palette.surfaceMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniChipText,
                        { color: active ? '#FFFFFF' : palette.textPrimary },
                      ]}
                    >
                      {preset}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          </View>

          {/* Scheduled Date & Repeat Days */}
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Date & Repeat
              </Text>
              <SpringPressable
                onPress={() =>
                  setDaysOfWeek((prev) =>
                    prev.length === 7 ? [] : [0, 1, 2, 3, 4, 5, 6]
                  )
                }
              >
                <Text style={[styles.rangePreviewText, { color: palette.textPrimary }]}>
                  {daysOfWeek.length === 7
                    ? 'Daily'
                    : daysOfWeek.length === 0
                    ? 'One-time'
                    : `${daysOfWeek.length} days/wk`}
                </Text>
              </SpringPressable>
            </View>
            <View style={styles.miniChipRow}>
              {dateChips.map((chip) => {
                const active = scheduledDate === chip.iso;
                return (
                  <SpringPressable
                    key={chip.iso}
                    onPress={() => setScheduledDate(chip.iso)}
                    style={[
                      styles.miniChip,
                      {
                        backgroundColor: active
                          ? PawlyColors.primary
                          : palette.surfaceMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.miniChipText,
                        { color: active ? '#FFFFFF' : palette.textSecondary },
                      ]}
                    >
                      {chip.label}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>

            <View style={styles.repeatDaysRow}>
              {REPEAT_DAYS.map((day) => {
                const active = daysOfWeek.includes(day.idx);
                return (
                  <SpringPressable
                    key={day.idx}
                    onPress={() => toggleDay(day.idx)}
                    style={[
                      styles.dayBubble,
                      {
                        backgroundColor: active
                          ? PawlyColors.primary
                          : palette.surfaceMuted,
                        borderColor: active
                          ? PawlyColors.primary
                          : palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayBubbleText,
                        { color: active ? '#FFFFFF' : palette.textSecondary },
                      ]}
                    >
                      {day.short}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Card 2: Assign Pets & Custom Portions */}
        <View
          style={[
            styles.card,
            PawlyShadow.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: palette.textPrimary }]}>
                Assign Pets
              </Text>
              <Text style={[styles.helperInline, { color: palette.textMuted }]}>
                {selectedIds.length} selected
              </Text>
            </View>

            <View style={styles.petChipGrid}>
              {activePets.map((pet) => {
                const active = selectedIds.includes(pet.id);
                return (
                  <SpringPressable
                    key={pet.id}
                    onPress={() => togglePet(pet.id)}
                    style={[
                      styles.petSelectPill,
                      {
                        backgroundColor: palette.surface,
                        borderColor: active
                          ? palette.textPrimary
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
                      ringWidth={1.6}
                    />
                    <Text
                      style={[
                        styles.petSelectName,
                        {
                          color: active
                            ? palette.textPrimary
                            : palette.textSecondary,
                          fontWeight: active ? '700' : '500',
                        },
                      ]}
                    >
                      {pet.name}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          </View>

          {activePets
            .filter((p) => selectedIds.includes(p.id))
            .map((pet) => (
              <View key={pet.id} style={styles.field}>
                <View style={styles.petNoteLabelRow}>
                  <View
                    style={[
                      styles.petColorDot,
                      { backgroundColor: pet.accentColor },
                    ]}
                  />
                  <Text style={[styles.label, { color: palette.textPrimary }]}>
                    {pet.name}&apos;s Portion / Note
                  </Text>
                </View>
                <TextInput
                  value={notesByPet[pet.id] ?? ''}
                  onChangeText={(txt) =>
                    setNotesByPet((prev) => ({ ...prev, [pet.id]: txt }))
                  }
                  onFocus={() => setFocusedField(`note-${pet.id}`)}
                  onBlur={() => setFocusedField(null)}
                  placeholder={`e.g. 120g salmon kibble for ${pet.name}`}
                  placeholderTextColor={palette.textMuted}
                  style={[
                    styles.input,
                    {
                      backgroundColor: palette.background,
                      borderColor:
                        focusedField === `note-${pet.id}`
                          ? PawlyColors.primary
                          : palette.border,
                      color: palette.textPrimary,
                    },
                  ]}
                />
              </View>
            ))}

          <SpringPressable
            style={[styles.saveBtn, PawlyShadow.floating]}
            onPress={handleSaveFromBottom}
          >
            <Text style={styles.saveText}>
              {existingTask ? 'Save Changes' : 'Create Care Task'}
            </Text>
          </SpringPressable>

          {existingTask && (
            <SpringPressable
              style={[
                styles.deleteBtn,
                { borderColor: palette.border, backgroundColor: palette.lostBg },
              ]}
              onPress={handleDelete}
            >
              <Trash2 size={16} color={palette.lostText} />
              <Text style={[styles.deleteText, { color: palette.lostText }]}>
                Delete Routine
              </Text>
            </SpringPressable>
          )}
        </View>
      </ScrollView>
      </View>
    </TopSheetSlide>
  );
}

export default function CareTaskFormScreen() {
  return <CareTaskFormBody />;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: PawlySpacing.lg, gap: 14, paddingBottom: 48 },
  templatesWrap: { gap: 8 },
  sectionKicker: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 2,
  },
  templatesRow: { gap: 8 },
  templateChip: {
    paddingHorizontal: 13,
    height: 34,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  card: {
    borderRadius: PawlyRadius.cardLg,
    borderWidth: 1,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.md,
  },
  field: { gap: 7 },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: { fontSize: 13, fontWeight: '700' },
  helperInline: { fontSize: 12, fontWeight: '600' },
  rangePreviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rangePreviewText: {
    fontSize: 12,
    fontWeight: '700',
    color: PawlyColors.primaryPressed,
  },
  input: {
    height: 46,
    borderRadius: PawlyRadius.md,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14.5,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    color: PawlyColors.lostText,
  },
  miniChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  miniChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: PawlyRadius.pill,
  },
  miniChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  repeatDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 4,
  },
  dayBubble: {
    flex: 1,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayBubbleText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  petChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  petSelectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 11,
    borderRadius: PawlyRadius.pill,
    borderWidth: 1,
  },
  petSelectName: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  petCheckMini: {
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petNoteLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  petColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  saveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: PawlyColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveText: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
  deleteBtn: {
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteText: { fontSize: 13.5, fontWeight: '700' },
});
