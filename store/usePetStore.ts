import { create } from 'zustand';
import { PawlyColors } from '@/constants/theme';
import type { DemoDogBreed } from '@/components/DemoDogAvatar';

export type SelectedPetFilter = string | 'all';

export interface PetProfile {
  id: string;
  name: string;
  species: 'dog' | 'cat';
  breed: string;
  ageYears: number;
  weightKg: number;
  gender: 'male' | 'female';
  accentColor: string;
  presetAvatar?: DemoDogBreed;
  avatarUri?: string;
  tagId: string;
  tagCode: string;
  lostMode: boolean;
  allergies: string[];
  microchipId?: string;
  nextVaccineDate: string;
  nextVaccineName: string;
  archived?: boolean;
}

export interface CareTask {
  id: string;
  title: string;
  category: 'feeding' | 'medication' | 'walk' | 'grooming';
  timeSlot: string;
  daysOfWeek: number[]; // 0 = Sun ... 6 = Sat
  petIds: string[];
  completedByPet: Record<string, boolean>;
  portionNotes: Record<string, string>;
}

export type RecordVerification = 'vet-verified' | 'owner-entered';
export type MedicalCategory = 'vaccine' | 'checkup' | 'deworming' | 'allergy' | 'weight';

export interface MedicalRecord {
  id: string;
  petId: string;
  title: string;
  category: MedicalCategory;
  date: string;
  verification: RecordVerification;
  clinicName?: string;
  vetName?: string;
  notes: string;
  weightKg?: number;
  nextDueDate?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  role: 'Owner' | 'Co-Caregiver' | 'Pet Sitter';
  email: string;
  petScope: 'all' | string[];
  avatarInitials: string;
  color: string;
}

export interface ActivityFeedItem {
  id: string;
  actorName: string;
  petId: string;
  action: string;
  timestamp: string;
}

export interface TagScanEvent {
  id: string;
  petId: string;
  tagCode: string;
  locationLabel: string;
  scannedAt: string;
  modeAtScan: 'normal' | 'lost';
  scannerNote?: string;
}

export interface PrivacyRules {
  showPhoneWhenNormal: boolean;
  showGpsWhenNormal: boolean;
  showPhoneWhenLost: boolean;
  showGpsWhenLost: boolean;
}

export type ChatCategory = 'family' | 'vet' | 'service' | 'support';

export interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  isMe: boolean;
  text: string;
  timestamp: string;
  imageUri?: string;
  richCard?: {
    type: 'vet-connect' | 'guest-care';
    title: string;
    subtitle: string;
    petIds: string[];
  };
}

export interface ChatRoom {
  id: string;
  title: string;
  category: ChatCategory;
  petIds: string[];
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
}

export type SubscriptionPlanId = 'free' | 'plus' | 'family';

export interface InvoiceItem {
  id: string;
  title: string;
  amountVnd: number;
  date: string;
  status: 'paid' | 'pending';
  method: 'VietQR' | 'In-App Purchase' | 'Coupon';
}

export interface AuthUser {
  id: string;
  displayName: string;
  email: string;
  emergencyPhone: string;
  householdName: string;
}

export interface AppSettings {
  language: 'vi' | 'en';
  weightUnit: 'kg' | 'lb';
  themeMode: 'light' | 'dark';
  quietHoursEnabled: boolean;
  quietHoursRange: string;
  mutedPetIds: string[];
  notifications: {
    careReminders: boolean;
    healthAlerts: boolean;
    tagScans: boolean;
    familyActivity: boolean;
  };
}

export interface NotificationItem {
  id: string;
  type: 'alert' | 'warning' | 'activity';
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  petId?: string;
}

export interface PetStoreState {
  selectedPetId: SelectedPetFilter;
  pets: PetProfile[];
  careTasks: CareTask[];
  medicalRecords: MedicalRecord[];
  familyMembers: FamilyMember[];
  activityFeed: ActivityFeedItem[];
  notificationsInbox: NotificationItem[];
  scanHistory: TagScanEvent[];
  privacyRules: PrivacyRules;
  chatRooms: ChatRoom[];
  chatMessages: Record<string, ChatMessage[]>;
  currentPlan: SubscriptionPlanId;
  invoices: InvoiceItem[];
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: AuthUser;
  settings: AppSettings;

  // Actions
  selectPet: (petId: SelectedPetFilter) => void;
  addPet: (pet: Omit<PetProfile, 'id' | 'tagId' | 'tagCode'>) => string;
  updatePet: (petId: string, patch: Partial<PetProfile>) => void;
  updatePetAvatar: (petId: string, payload: { avatarUri?: string; presetAvatar?: DemoDogBreed }) => void;
  toggleLostMode: (petId: string, value?: boolean) => void;
  setBulkLostMode: (petIds: string[], lostMode: boolean) => void;
  toggleCareTaskCheckIn: (taskId: string, petId: string) => void;
  toggleCareTaskAllPets: (taskId: string, petIds: string[]) => void;
  addCareTask: (task: Omit<CareTask, 'id'>) => void;
  addMedicalRecord: (record: Omit<MedicalRecord, 'id'>, targetPetIds?: string[]) => void;
  inviteFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  updatePrivacyRules: (patch: Partial<PrivacyRules>) => void;
  sendChatMessage: (roomId: string, text: string, options?: { imageUri?: string; richCard?: ChatMessage['richCard'] }) => void;
  setPlan: (plan: SubscriptionPlanId) => void;
  addInvoice: (invoice: Omit<InvoiceItem, 'id'>) => void;
  signInMock: (userPatch?: Partial<AuthUser>) => void;
  completeOnboarding: () => void;
  signOutMock: () => void;
  updateUser: (patch: Partial<AuthUser>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const initialPets: PetProfile[] = [
  {
    id: 'pet-bo',
    name: 'Bo',
    species: 'dog',
    breed: 'Welsh Corgi',
    ageYears: 2,
    weightKg: 11.4,
    gender: 'male',
    accentColor: PawlyColors.petAccents.bo,
    presetAvatar: 'corgi',
    tagId: 'tag-bo',
    tagCode: 'PW-BO-0192',
    lostMode: false,
    allergies: ['Chicken protein'],
    microchipId: '900118000452101',
    nextVaccineDate: '2026-12-28',
    nextVaccineName: 'Rabies Booster',
  },
  {
    id: 'pet-mit',
    name: 'Mit',
    species: 'dog',
    breed: 'Golden Retriever',
    ageYears: 3,
    weightKg: 26.8,
    gender: 'female',
    accentColor: PawlyColors.petAccents.mit,
    presetAvatar: 'golden',
    tagId: 'tag-mit',
    tagCode: 'PW-MIT-0487',
    lostMode: false,
    allergies: [],
    microchipId: '900118000452102',
    nextVaccineDate: '2027-01-12',
    nextVaccineName: '5-in-1 DHPPi',
  },
  {
    id: 'pet-soc',
    name: 'Soc',
    species: 'dog',
    breed: 'Toy Poodle',
    ageYears: 1,
    weightKg: 3.6,
    gender: 'female',
    accentColor: PawlyColors.petAccents.soc,
    presetAvatar: 'poodle',
    tagId: 'tag-soc',
    tagCode: 'PW-SOC-0831',
    lostMode: false,
    allergies: ['Dairy'],
    microchipId: '900118000452103',
    nextVaccineDate: '2027-02-04',
    nextVaccineName: 'Kennel Cough',
  },
];

const initialCareTasks: CareTask[] = [
  {
    id: 'task-breakfast',
    title: 'Breakfast',
    category: 'feeding',
    timeSlot: '07:30',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    petIds: ['pet-bo', 'pet-mit', 'pet-soc'],
    completedByPet: {
      'pet-bo': true,
      'pet-mit': false,
      'pet-soc': true,
    },
    portionNotes: {
      'pet-bo': '120g salmon kibble',
      'pet-mit': '260g grain-free kibble',
      'pet-soc': '65g small-breed kibble',
    },
  },
  {
    id: 'task-walk-morning',
    title: 'Morning Walk',
    category: 'walk',
    timeSlot: '08:15',
    daysOfWeek: [1, 2, 3, 4, 5, 6],
    petIds: ['pet-bo', 'pet-mit'],
    completedByPet: {
      'pet-bo': false,
      'pet-mit': false,
    },
    portionNotes: {
      'pet-bo': '25 mins slow pace',
      'pet-mit': '40 mins park fetch',
    },
  },
  {
    id: 'task-probiotic',
    title: 'Daily Probiotic Chew',
    category: 'medication',
    timeSlot: '12:30',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    petIds: ['pet-bo', 'pet-soc'],
    completedByPet: {
      'pet-bo': false,
      'pet-soc': false,
    },
    portionNotes: {
      'pet-bo': '1 chew after lunch',
      'pet-soc': '1/2 chew',
    },
  },
  {
    id: 'task-dinner',
    title: 'Dinner',
    category: 'feeding',
    timeSlot: '18:30',
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    petIds: ['pet-bo', 'pet-mit', 'pet-soc'],
    completedByPet: {
      'pet-bo': false,
      'pet-mit': false,
      'pet-soc': false,
    },
    portionNotes: {
      'pet-bo': '120g + pumpkin topper',
      'pet-mit': '250g + fish oil pump',
      'pet-soc': '60g soft pate',
    },
  },
];

const initialMedicalRecords: MedicalRecord[] = [
  {
    id: 'rec-1',
    petId: 'pet-bo',
    title: 'Annual 5-in-1 Vaccine',
    category: 'vaccine',
    date: '2026-10-14',
    verification: 'vet-verified',
    clinicName: 'Saigon Pet Care Clinic',
    vetName: 'Dr. Minh Nguyen',
    notes: 'No post-vaccine fever. Next rabies booster scheduled Dec 28.',
    nextDueDate: '2026-12-28',
  },
  {
    id: 'rec-2',
    petId: 'pet-mit',
    title: 'Quarterly Deworming',
    category: 'deworming',
    date: '2026-11-20',
    verification: 'vet-verified',
    clinicName: 'Saigon Pet Care Clinic',
    vetName: 'Dr. Minh Nguyen',
    notes: 'NexGard Spectra 15–30kg administered cleanly.',
    nextDueDate: '2027-02-20',
  },
  {
    id: 'rec-3',
    petId: 'pet-soc',
    title: 'Weight & Coat Check',
    category: 'weight',
    date: '2026-12-08',
    verification: 'owner-entered',
    notes: 'Healthy appetite; slight sensitivity to dairy treats.',
    weightKg: 3.6,
  },
];

const initialFamilyMembers: FamilyMember[] = [
  {
    id: 'fam-1',
    name: 'Dung Tran',
    role: 'Owner',
    email: 'dung@pawly.app',
    petScope: 'all',
    avatarInitials: 'DT',
    color: PawlyColors.primary,
  },
  {
    id: 'fam-2',
    name: 'Linh Pham',
    role: 'Co-Caregiver',
    email: 'linh@pawly.app',
    petScope: 'all',
    avatarInitials: 'LP',
    color: PawlyColors.petAccents.mit,
  },
  {
    id: 'fam-3',
    name: 'An Le',
    role: 'Pet Sitter',
    email: 'an.sitter@pawly.app',
    petScope: ['pet-bo', 'pet-soc'],
    avatarInitials: 'AL',
    color: PawlyColors.petAccents.soc,
  },
];

const initialActivityFeed: ActivityFeedItem[] = [
  {
    id: 'act-1',
    actorName: 'Linh Pham',
    petId: 'pet-bo',
    action: 'checked off Breakfast (120g salmon kibble)',
    timestamp: '07:35',
  },
  {
    id: 'act-2',
    actorName: 'Dung Tran',
    petId: 'pet-soc',
    action: 'checked off Breakfast (65g small-breed kibble)',
    timestamp: '07:42',
  },
  {
    id: 'act-3',
    actorName: 'Dr. Minh Nguyen',
    petId: 'pet-mit',
    action: 'verified Quarterly Deworming record',
    timestamp: 'Yesterday',
  },
];

const initialNotificationsInbox: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'alert',
    title: 'Rabies Booster Due Soon',
    body: 'Bo is scheduled for Rabies Booster on Dec 28.',
    timestamp: '10m ago',
    read: false,
    petId: 'pet-bo',
  },
  {
    id: 'notif-2',
    type: 'warning',
    title: 'Allergy Reminder',
    body: 'Soc: Avoid dairy treats during grooming.',
    timestamp: '1h ago',
    read: false,
    petId: 'pet-soc',
  },
  {
    id: 'notif-3',
    type: 'activity',
    title: 'Linh Pham • Breakfast',
    body: 'Checked off Breakfast for Bo.',
    timestamp: '07:35',
    read: true,
    petId: 'pet-bo',
  },
];

const initialScanHistory: TagScanEvent[] = [
  {
    id: 'scan-1',
    petId: 'pet-bo',
    tagCode: 'PW-BO-0192',
    locationLabel: 'Thao Dien Park, District 2',
    scannedAt: '2026-12-16 17:15',
    modeAtScan: 'normal',
    scannerNote: 'NFC tap test by owner',
  },
  {
    id: 'scan-2',
    petId: 'pet-mit',
    tagCode: 'PW-MIT-0487',
    locationLabel: 'Saigon Pet Care Clinic',
    scannedAt: '2026-12-10 09:40',
    modeAtScan: 'normal',
    scannerNote: 'Clinic check-in QR scan',
  },
];

const initialChatRooms: ChatRoom[] = [
  {
    id: 'room-family',
    title: 'Tran Household Care',
    category: 'family',
    petIds: ['pet-bo', 'pet-mit', 'pet-soc'],
    lastMessage: 'Linh: Bo finished breakfast early today!',
    lastTimestamp: '07:36',
    unreadCount: 1,
  },
  {
    id: 'room-vet',
    title: 'Dr. Minh — Saigon Pet Care',
    category: 'vet',
    petIds: ['pet-bo', 'pet-mit'],
    lastMessage: 'Bo is due for Rabies Booster on Dec 28.',
    lastTimestamp: 'Yesterday',
    unreadCount: 0,
  },
  {
    id: 'room-service',
    title: 'Paws & Bubbles Grooming',
    category: 'service',
    petIds: ['pet-soc'],
    lastMessage: 'Soc spa appointment confirmed for Saturday 10:00.',
    lastTimestamp: 'Dec 15',
    unreadCount: 0,
  },
  {
    id: 'room-support',
    title: 'Pawly Support & Tag Care',
    category: 'support',
    petIds: ['pet-bo', 'pet-mit', 'pet-soc'],
    lastMessage: 'Welcome to Pawly! Need help linking a Smart Tag?',
    lastTimestamp: 'Dec 12',
    unreadCount: 0,
  },
];

const initialChatMessages: Record<string, ChatMessage[]> = {
  'room-family': [
    {
      id: 'msg-f1',
      roomId: 'room-family',
      senderName: 'Linh Pham',
      isMe: false,
      text: 'Bo finished breakfast early today! Mit is waiting by the leash.',
      timestamp: '07:36',
    },
  ],
  'room-vet': [
    {
      id: 'msg-v1',
      roomId: 'room-vet',
      senderName: 'Dr. Minh Nguyen',
      isMe: false,
      text: 'Bo is due for Rabies Booster on Dec 28. Feel free to bring Mit along for a weight check.',
      timestamp: 'Yesterday',
    },
  ],
  'room-service': [
    {
      id: 'msg-s1',
      roomId: 'room-service',
      senderName: 'Paws & Bubbles',
      isMe: false,
      text: 'Soc spa appointment confirmed for Saturday 10:00. We noted no dairy treats!',
      timestamp: 'Dec 15',
    },
  ],
  'room-support': [
    {
      id: 'msg-cs1',
      roomId: 'room-support',
      senderName: 'Pawly Care Team',
      isMe: false,
      text: 'Welcome to Pawly! Tap any pet tag in Safety to test your Public Web Profile.',
      timestamp: 'Dec 12',
    },
  ],
};

export const usePetStore = create<PetStoreState>((set, get) => ({
  selectedPetId: 'all',
  pets: initialPets,
  careTasks: initialCareTasks,
  medicalRecords: initialMedicalRecords,
  familyMembers: initialFamilyMembers,
  activityFeed: initialActivityFeed,
  notificationsInbox: initialNotificationsInbox,
  scanHistory: initialScanHistory,
  privacyRules: {
    showPhoneWhenNormal: false,
    showGpsWhenNormal: false,
    showPhoneWhenLost: true,
    showGpsWhenLost: true,
  },
  chatRooms: initialChatRooms,
  chatMessages: initialChatMessages,
  currentPlan: 'family',
  invoices: [
    {
      id: 'inv-001',
      title: 'Pawly Family (Monthly)',
      amountVnd: 149000,
      date: '2026-12-01',
      status: 'paid',
      method: 'VietQR',
    },
    {
      id: 'inv-002',
      title: 'Smart Tag Pack (3x Engraved QR/NFC)',
      amountVnd: 299000,
      date: '2026-11-18',
      status: 'paid',
      method: 'VietQR',
    },
  ],
  isAuthenticated: true,
  hasCompletedOnboarding: true,
  user: {
    id: 'user-1',
    displayName: 'Dung Tran',
    email: 'dung@pawly.app',
    emergencyPhone: '+84 90 123 4567',
    householdName: 'Tran Pet Family',
  },
  settings: {
    language: 'en',
    weightUnit: 'kg',
    themeMode: 'light',
    quietHoursEnabled: true,
    quietHoursRange: '22:00 - 07:00',
    mutedPetIds: [],
    notifications: {
      careReminders: true,
      healthAlerts: true,
      tagScans: true,
      familyActivity: true,
    },
  },

  selectPet: (petId) => set({ selectedPetId: petId }),

  addPet: (petData) => {
    const id = `pet-${Date.now()}`;
    const shortCode = petData.name.slice(0, 3).toUpperCase() || 'PET';
    const newPet: PetProfile = {
      ...petData,
      id,
      tagId: `tag-${id}`,
      tagCode: `PW-${shortCode}-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    set((state) => ({
      pets: [...state.pets, newPet],
      selectedPetId: id,
    }));
    return id;
  },

  updatePet: (petId, patch) =>
    set((state) => ({
      pets: state.pets.map((p) => (p.id === petId ? { ...p, ...patch } : p)),
    })),

  updatePetAvatar: (petId, payload) =>
    set((state) => ({
      pets: state.pets.map((p) =>
        p.id === petId
          ? {
              ...p,
              avatarUri: payload.avatarUri,
              presetAvatar: payload.presetAvatar ?? p.presetAvatar,
            }
          : p
      ),
    })),

  toggleLostMode: (petId, value) =>
    set((state) => ({
      pets: state.pets.map((p) =>
        p.id === petId
          ? { ...p, lostMode: typeof value === 'boolean' ? value : !p.lostMode }
          : p
      ),
    })),

  setBulkLostMode: (petIds, lostMode) =>
    set((state) => ({
      pets: state.pets.map((p) =>
        petIds.includes(p.id) ? { ...p, lostMode } : p
      ),
    })),

  toggleCareTaskCheckIn: (taskId, petId) =>
    set((state) => {
      const targetTask = state.careTasks.find((t) => t.id === taskId);
      const nextDone = targetTask ? !targetTask.completedByPet[petId] : true;

      const updatedTasks = state.careTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completedByPet: {
                ...task.completedByPet,
                [petId]: nextDone,
              },
            }
          : task
      );

      const feedEntry: ActivityFeedItem | null =
        nextDone && targetTask
          ? {
              id: `act-${Date.now()}`,
              actorName: state.user.displayName,
              petId,
              action: `checked off ${targetTask.title}`,
              timestamp: 'Just now',
            }
          : null;

      return {
        careTasks: updatedTasks,
        activityFeed: feedEntry
          ? [feedEntry, ...state.activityFeed].slice(0, 15)
          : state.activityFeed,
      };
    }),

  toggleCareTaskAllPets: (taskId, petIds) =>
    set((state) => {
      const targetTask = state.careTasks.find((t) => t.id === taskId);
      if (!targetTask) return state;
      const allDone = petIds.every((pid) => Boolean(targetTask.completedByPet[pid]));
      const nextDone = !allDone;

      const updatedTasks = state.careTasks.map((task) => {
        if (task.id !== taskId) return task;
        const nextMap = { ...task.completedByPet };
        petIds.forEach((pid) => {
          nextMap[pid] = nextDone;
        });
        return { ...task, completedByPet: nextMap };
      });

      const feedEntry: ActivityFeedItem | null = nextDone
        ? {
            id: `act-${Date.now()}`,
            actorName: state.user.displayName,
            petId: petIds[0] ?? 'pet-bo',
            action: `checked off ${targetTask.title} for all (${petIds.length})`,
            timestamp: 'Just now',
          }
        : null;

      return {
        careTasks: updatedTasks,
        activityFeed: feedEntry
          ? [feedEntry, ...state.activityFeed].slice(0, 15)
          : state.activityFeed,
      };
    }),

  addCareTask: (taskData) =>
    set((state) => ({
      careTasks: [
        ...state.careTasks,
        { ...taskData, id: `task-${Date.now()}` },
      ],
    })),

  addMedicalRecord: (record, targetPetIds) =>
    set((state) => {
      const petIds =
        targetPetIds && targetPetIds.length > 0 ? targetPetIds : [record.petId];
      const newRecords: MedicalRecord[] = petIds.map((pid, idx) => ({
        ...record,
        id: `rec-${Date.now()}-${idx}`,
        petId: pid,
      }));
      return {
        medicalRecords: [...newRecords, ...state.medicalRecords],
      };
    }),

  inviteFamilyMember: (member) =>
    set((state) => ({
      familyMembers: [
        ...state.familyMembers,
        { ...member, id: `fam-${Date.now()}` },
      ],
    })),

  updatePrivacyRules: (patch) =>
    set((state) => ({
      privacyRules: { ...state.privacyRules, ...patch },
    })),

  sendChatMessage: (roomId, text, options) => {
    const state = get();
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      roomId,
      senderName: state.user.displayName,
      isMe: true,
      text,
      timestamp: 'Now',
      imageUri: options?.imageUri,
      richCard: options?.richCard,
    };

    set((prev) => ({
      chatMessages: {
        ...prev.chatMessages,
        [roomId]: [...(prev.chatMessages[roomId] ?? []), userMsg],
      },
      chatRooms: prev.chatRooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              lastMessage: text || 'Sent an attachment',
              lastTimestamp: 'Now',
              unreadCount: 0,
            }
          : r
      ),
    }));
  },

  setPlan: (plan) => set({ currentPlan: plan }),

  addInvoice: (invoice) =>
    set((state) => ({
      invoices: [{ ...invoice, id: `inv-${Date.now()}` }, ...state.invoices],
    })),

  signInMock: (userPatch) =>
    set((state) => ({
      isAuthenticated: true,
      user: userPatch ? { ...state.user, ...userPatch } : state.user,
    })),

  completeOnboarding: () => set({ hasCompletedOnboarding: true }),

  signOutMock: () => set({ isAuthenticated: false }),

  updateUser: (patch) =>
    set((state) => ({
      user: { ...state.user, ...patch },
    })),

  updateSettings: (patch) =>
    set((state) => ({
      settings: { ...state.settings, ...patch },
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notificationsInbox: state.notificationsInbox.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => ({
      notificationsInbox: state.notificationsInbox.map((n) => ({ ...n, read: true })),
    })),
}));

export default usePetStore;
