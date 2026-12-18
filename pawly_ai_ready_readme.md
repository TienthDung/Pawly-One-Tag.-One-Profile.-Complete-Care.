# 🐾 PAWLY — Smart Pet Identity & Healthcare Management App (Prototype Mockup)

> **AI Agent Directive (Antigravity IDE):**
> This document is the **Single Source of Truth** for building the **Pawly** mobile app prototype. Follow the exact Tech Stack, Design System, Expo Router folder structure, Multi-Pet architecture, and mockup requirements specified below. **Do not integrate a live database yet**—use rich local mock data and in-memory state (`zustand`) so every screen, interaction, and flow can be demoed smoothly offline.

---

## 1. Project Overview
* **App Name:** Pawly
* **Slogan:** `Smarter care for your best friend.` *(display without quotation marks on UI)*
* **Description:** A Multi-Pet smart identity and healthcare management mobile app paired with a **Smart Pet Tag (QR/NFC)**. Key capabilities include Family Care synchronization, medical records (`Owner-entered` vs `Vet-verified`), Lost Mode alerts, in-app Service Chat, and Subscription/Fee billing flows.
* **Target Scope:** High-fidelity interactive **Prototype Mockup** (no live backend required yet).
* **Dev & Preview Environment:** Windows + Antigravity IDE (`npx expo start --web` via Simple Browser / Mobile View, or Android Emulator).

---

## 2. Tech Stack & Dependencies (Prototype Mode)
* **Framework:** React Native (Expo SDK) + **Expo Router** (File-based routing) + **TypeScript**.
* **State Management:** `zustand` (manages `selectedPetId: string | 'all'`, pet profiles, custom avatars, care tasks, mock chat rooms, billing state, and simulated auth session).
* **UI & Animation:**
  * `expo-linear-gradient` (Splash screen & highlight banners)
  * `react-native-reanimated` (smooth micro-interactions and splash animations)
  * `lucide-react-native` (rounded-square minimal icons, outline when inactive, filled when active)
  * `expo-blur` (translucent frosted-glass effect for Bottom Tab Bar and modals)
* **Media & Device Mockups:**
  * `expo-image-picker` (pick from gallery or take photo with camera for pet avatars)
  * `expo-camera` (QR scanner UI mockup for Smart Tag / Vet Connect)
  * `expo-av` (optional video playback if using an animated splash video)

---

## 3. Design System & Brand Identity
* **Main Background:** `#FFFBF5` (warm minimal cream)
* **Card Surface:** `#FFFFFF` (`16px–20px` border radius, subtle `#F0E6DC` border)
* **Primary Gradient (Splash / Highlight):** `['#FFD8A8', '#FFA066']` (soft pastel yellow-orange)
* **Primary CTA Button:** `#E07A38` (high-contrast warm orange, `#FFFFFF` text)
* **Typography:** Primary text `#2A1F1A` (dark espresso), secondary text `#7A6A60`.
* **Semantic Colors:**
  * `Vet-verified`: background `#EBFBEE`, text `#2B8A3E`
  * `Owner-entered`: background `#F5F0EA`, text `#6E5F55`
  * `Lost Mode / Danger`: background `#FFF0F0`, border/text `#E5484D`
* **Multi-Pet Accent Colors:** Each pet has a unique accent color applied to their avatar ring, calendar dots, and timeline pills:
  * **Bo** (Welsh Corgi): `#E07A38`
  * **Mit** (Golden Retriever): `#2A9D8F`
  * **Soc** (Toy Poodle): `#7C6CF0`

---

## 4. Demo Dog Assets & Pet Avatar Upload Feature

### 4.1. Auto-Generate Demo Dog Images (`assets/demo-pets/`)
Generate or bundle clean, warm cartoon-style illustrations matching the pastel yellow-orange aesthetic for **3 default demo dogs** so the prototype looks complete on first launch:
1. `assets/demo-pets/corgi-bo.png` *(or `.svg`)* — **Bo** (Welsh Corgi, 2 yrs, wearing a collar with a round QR tag).
2. `assets/demo-pets/golden-mit.png` *(or `.svg`)* — **Mit** (Golden Retriever, 3 yrs, cheerful and friendly).
3. `assets/demo-pets/poodle-soc.png` *(or `.svg`)* — **Soc** (Red-brown Toy Poodle, 1 yr, fluffy ears).
4. `assets/images/pawly-logo.png` — Rounded white **Pawly** wordmark with a small paw print above the letter `y`.

> **Fallback Rule:** If binary `.png` generation is unavailable in the environment, build a crisp `<DemoDogAvatar breed="corgi" | "golden" | "poodle" />` component using `react-native-svg` (with pastel background fallback) so avatars never render broken.

### 4.2. Add & Change Pet Photo as Avatar (`components/PetAvatarPicker.tsx`)
Allow users to **add or update a real photo of their dog as the pet's avatar** across `(onboarding)/create-pet.tsx`, `pets/new.tsx`, and `pets/[id].tsx`.

**Technical Requirements:**
* **UI:** `104x104px` circular frame with a border matching the pet's `accent_color` and a floating `#E07A38` camera badge at the bottom-right.
* **Action Sheet on Tap:**
  1. **Take Photo (Camera):** Call `ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.7 })`.
  2. **Choose from Library (Gallery):** Call `ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7 })`.
  3. **Choose Pawly Preset:** Quick-select grid of the built-in demo dog illustrations (`Corgi`, `Golden`, `Poodle`) for fast testing on Web/Emulator.
  4. **Remove Photo:** Revert to the default accent-colored paw icon avatar.
* **Prototype State Handling:** Save the selected local image `uri` directly into `usePetStore` so the new avatar updates immediately across `PetContextBar`, `Home`, `Health`, `Care`, `Safety`, and `Profile`. Must work smoothly on **iOS, Android, and Web**.

---

## 5. Navigation & Folder Structure (`app/`)

```text
app/
├── _layout.tsx                  # Root Navigator + Mock Auth Gate + Store Provider
├── splash.tsx                   # Splash Screen (~2s, #FFD8A8 -> #FFA066 gradient, no loading bar)
├── (auth)/
│   ├── welcome.tsx              # Intro + "I Found a Pet (Scan QR)" guest shortcut
│   ├── sign-in.tsx              # Email/Phone + Password, Google/Apple mock buttons
│   ├── sign-up.tsx              # Display Name, Email, Emergency Phone, Password
│   ├── verify-otp.tsx           # 6-digit OTP verification mockup
│   └── forgot-password.tsx      # Password recovery via 6-digit OTP
├── (onboarding)/
│   ├── create-pet.tsx           # Create first pet (with PetAvatarPicker + "Save & Add Another")
│   └── link-tag.tsx             # QR/NFC tag linking mockup (with Skip option)
├── (tabs)/                      # Bottom Tab Navigator (5 tabs, frosted glass)
│   ├── _layout.tsx              # 5-tab bar + red Lost Mode indicator dot on Safety tab
│   ├── home.tsx                 # Tab 1: Today (Fleet Dashboard + Multi-Pet Checklist)
│   ├── health.tsx               # Tab 2: Health (Unified Timeline + Vet-verified badges)
│   ├── care.tsx                 # Tab 3: Care (Weekly Schedule + Family Care)
│   ├── safety.tsx               # Tab 4: Tag & Safety (Multi-Tag Fleet + Lost Mode)
│   └── profile.tsx              # Tab 5: Profile (My Pets, Chat, Billing, Settings, Logout)
├── pets/
│   ├── index.tsx                # Manage all pets (search, reorder, archive)
│   ├── [id].tsx                 # Pet detail & edit (PetAvatarPicker + Accent Color selector)
│   └── new.tsx                  # Add new pet (option to copy feeding schedule from another pet)
├── health/
│   ├── [recordId].tsx           # Record detail (read-only lock if Vet-verified)
│   └── add.tsx                  # Add medical record (supports Batch Entry for multiple pets)
├── care/
│   ├── task-form.tsx            # Create/edit shared task (with per-pet portion/dosage notes)
│   └── invite-family.tsx        # Invite Family Care members (all pets or per-pet permissions)
├── safety/
│   ├── scan-qr.tsx              # Camera QR scanner mockup
│   ├── bulk-lost.tsx            # Activate Lost Mode for multiple pets simultaneously
│   └── public-preview.tsx       # Live preview of the Public Web Profile (Normal vs Lost)
├── chat/
│   ├── index.tsx                # Service Chat Inbox (Family, Vet, Pet Sitter, Support)
│   └── [roomId].tsx             # Chat thread + photo upload + Rich Cards (Vet/Care Card)
├── billing/
│   ├── plans.tsx                # Free / Pawly Plus / Pawly Family plan comparison
│   ├── checkout.tsx             # Checkout mockup (VietQR / Coupon / In-App Purchase)
│   └── history.tsx              # Billing invoices & Restore Purchases
└── settings/
    ├── index.tsx                # Grouped Settings menu
    ├── account.tsx              # Profile info & Household name
    ├── security.tsx             # Change password, Face ID/PIN toggle, Log out all devices
    ├── notifications.tsx        # Category toggles, per-pet mute, Quiet Hours
    ├── privacy.tsx              # Device permissions, default Public Tag rules, export/delete
    └── preferences.tsx          # Language, weight unit (kg/lb), Light/Dark theme
```

---

## 6. Core Feature Specifications (Mockup Behavior)

### 6.1. Multi-Pet Context (`components/PetContextBar.tsx`)
* Pinned directly below the header on `Home`, `Health`, `Care`, and `Safety`: `[ All (3) ] [ ● Bo ] [ ● Mit ] [ ● Soc ] [ + ]`.
* Displays each pet's circular avatar (custom photo or demo dog image), `accent_color` ring, and a red pulse dot when `Lost Mode` is active.
* Controlled globally via `usePetStore` (`selectedPetId: string | 'all'`).

### 6.2. The 5 Core Tabs
1. **Home (`home.tsx`):**
   * *All Pets Mode:* Fleet Tag Status Card (all safe vs red Lost Mode alert listing lost pets), overall daily progress bar + per-pet mini pills, grouped checklist by time slot (`07:30 Breakfast` with individual pet check-in chips `[✓ Bo] [ ] Mit [✓ Soc]`), Upcoming Health Radar, and Family Activity Feed.
   * *Single Pet Mode:* Filters all cards to the selected pet.
2. **Health (`health.tsx`):**
   * Per-pet Health Overview Cards (latest weight, allergy alert, next vaccine), dual filter bar (record category + `Vet-verified` toggle), and Unified Medical Timeline with Pet Pill Badges.
   * Supports **Batch Entry** (log deworming/checkup for multiple pets at once) and **Multi-Pet Vet QR** sharing.
3. **Care (`care.tsx`):**
   * Segmented Control: `Schedule` (7-day horizontal strip with color-coded pet dots, shared tasks with per-pet portion notes) and `Family` (member list with per-pet or all-pet role badges, filterable Activity Log).
4. **Safety (`safety.tsx`):**
   * Multi-Tag Fleet List simulating physical QR/NFC tags (1:1 active mapping), individual `Lost Mode` switches + `Report Multiple Lost` button, `Privacy-by-Context` toggles (`Normal` hides phone/GPS; `Lost` unlocks emergency contact & GPS), Public Web Profile preview, and Unified Scan History.
5. **Profile (`profile.tsx`):**
   * Owner card, *My Pets* carousel (showing real uploaded avatars), shortcuts to **Service Chat**, **Billing & Plans**, **Vet Connect**, **Guest Access**, **Settings**, and a safe **Log Out** modal (warns if any pet is currently in `Lost Mode` before returning to `welcome`).

### 6.3. Service Chat (`app/chat/*`)
* 4 room categories: `family`, `vet`, `service` (Pet Sitter / Hotel), and `support` (Pawly CS).
* Displays attached pet badges in the chat header; supports sending text, mock photo attachments, and interactive **Rich Cards** (`Vet Connect Card`, `Guest Care Card`) with simulated auto-replies for demo purposes.

### 6.4. Billing & Fees (`app/billing/*`)
* 3 subscription tiers: **Free** (1 pet), **Pawly Plus** (up to 3 pets + PDF export + Vet Chat), **Pawly Family** (multi-pet + 8 family members + priority Vet Chat).
* Includes Smart Tag / replacement tag order flow, coupon code input, VietQR / In-App Purchase checkout mockup, and invoice history.
* **Safety Rule:** Never lock `Lost Mode` or delete medical records when a subscription expires.

---

## 7. Database Schema
*(Intentionally left blank for the prototype mockup phase. All entities are currently mocked in `store/usePetStore.ts`.)*

---

## 8. Prototype Build Order for Antigravity IDE
1. **Step 1 (Scaffold & Demo Data):** Initialize Expo Router + TypeScript, install dependencies, create `constants/theme.ts`, generate the 3 demo dog assets (`Bo`, `Mit`, `Soc`), and set up `store/usePetStore.ts` with rich mock data.
2. **Step 2 (Splash, Auth & Avatar Picker):** Build `splash.tsx`, `(auth)/*` screens, `components/PetAvatarPicker.tsx` (Camera/Gallery + Demo Presets), and `(onboarding)/create-pet.tsx`.
3. **Step 3 (5 Tabs & Multi-Pet Flow):** Build `components/PetContextBar.tsx`, `(tabs)/_layout.tsx`, and all 5 tab screens (`home`, `health`, `care`, `safety`, `profile`).
4. **Step 4 (Service Chat, Billing & Settings):** Build `chat/*`, `billing/*`, `settings/*`, and the `Lost Mode`-aware Logout confirmation modal.