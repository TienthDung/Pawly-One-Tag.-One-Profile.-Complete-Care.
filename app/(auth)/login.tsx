import React, { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeIn,
  FadeInRight,
  FadeOutLeft,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import {
  Check,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Pencil,
  User,
} from 'lucide-react-native';
import { PawlyLogo } from '@/components/PawlyLogo';
import { AnimatedEnvelope } from '@/components/auth/AnimatedEnvelope';
import { PawlyLayout, PawlyShadow } from '@/constants/theme';
import { usePetStore } from '@/store/usePetStore';
import { triggerHaptic } from '@/utils/haptics';

type AuthStep = 'sign-in' | 'sign-up' | 'verify';

const BRAND_ORANGE = '#FF7A2F';
const INK_DARK = '#1C1C1E';
const INK_MUTED = '#636366';
const FIELD_BG = '#F2F2F7';
const FIELD_BORDER = '#E5E5EA';

function WatermarkPaw({
  size = 46,
  rotate = '12deg',
  style,
}: {
  size?: number;
  rotate?: string;
  style?: object;
}) {
  return (
    <View style={[{ transform: [{ rotate }] }, style]} pointerEvents="none">
      <Svg width={size} height={size * 0.88} viewBox="0 0 40 36">
        <Circle cx="10" cy="11" r="4" fill="rgba(255,255,255,0.22)" />
        <Circle cx="20" cy="7.5" r="4.2" fill="rgba(255,255,255,0.22)" />
        <Circle cx="30" cy="11" r="4" fill="rgba(255,255,255,0.22)" />
        <Ellipse cx="20" cy="23" rx="9" ry="7" fill="rgba(255,255,255,0.22)" />
      </Svg>
    </View>
  );
}

function SparkleStar({ size = 12, style }: { size?: number; style?: object }) {
  return (
    <View style={style} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 2 L14.4 9.6 L22 12 L14.4 14.4 L12 22 L9.6 14.4 L2 12 L9.6 9.6 Z"
          fill="rgba(255,255,255,0.48)"
        />
      </Svg>
    </View>
  );
}

function GoogleIcon({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <Path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <Path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <Path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </Svg>
  );
}

function AppleIcon({ size = 21 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"
        fill="#1C1C1E"
      />
    </Svg>
  );
}

/**
 * Unified Apple HIG Auth Flow for Pawly:
 * - Splash-to-Header logo shrink (scale 1 -> 0.7) + white bottom sheet slide-up (translateY 500 -> 0)
 * - 3 seamless steps: 'sign-in' | 'sign-up' | 'verify'
 * - Google & Apple social login only (no Facebook)
 * - >= 44pt touch targets, Inset Grouped inputs, prototype-ready one-tap submit
 */
export default function PawlyAuthScreen() {
  const insets = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const params = useLocalSearchParams<{ step?: string }>();
  const signInMock = usePetStore((s) => s.signInMock);

  const initialStep: AuthStep =
    params.step === 'sign-up'
      ? 'sign-up'
      : params.step === 'verify'
      ? 'verify'
      : 'sign-in';

  const [step, setStep] = useState<AuthStep>(initialStep);

  // Sign In state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign Up state
  const [fullName, setFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPass, setSignUpPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showSignUpPass, setShowSignUpPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(true);

  // Verify OTP state
  const [otpDigits, setOtpDigits] = useState<string[]>(['4', '8', '2', '9', '1', '']);
  const [focusedOtpIdx, setFocusedOtpIdx] = useState<number>(5);
  const [secondsLeft, setSecondsLeft] = useState<number>(59);
  const otpRefs = useRef<(ComponentRef<typeof TextInput> | null)[]>([]);

  // Shared entry animations
  const logoY = useSharedValue(64);
  const logoScale = useSharedValue(0.86);
  const sloganOpacity = useSharedValue(0.75);
  const sheetY = useSharedValue(520);
  const otpPulse = useSharedValue(1);

  useEffect(() => {
    logoY.value = withTiming(0, {
      duration: 560,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    logoScale.value = withTiming(0.7, {
      duration: 560,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    sloganOpacity.value = withDelay(
      120,
      withTiming(0.95, { duration: 420, easing: Easing.out(Easing.cubic) })
    );
    sheetY.value = withDelay(
      60,
      withTiming(0, {
        duration: 520,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      })
    );
  }, [logoY, logoScale, sloganOpacity, sheetY]);

  // Blinking border pulse for active OTP box
  useEffect(() => {
    if (step !== 'verify') return;
    otpPulse.value = withRepeat(
      withSequence(
        withTiming(0.42, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 600, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, [step, otpPulse]);

  // Countdown timer on verify step
  useEffect(() => {
    if (step !== 'verify') return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, secondsLeft]);

  const logoAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: logoY.value }, { scale: logoScale.value }],
  }));

  const sloganAnimStyle = useAnimatedStyle(() => ({
    opacity: sloganOpacity.value,
  }));

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetY.value }],
  }));

  const activeOtpBorderStyle = useAnimatedStyle(() => ({
    opacity: otpPulse.value,
  }));

  const activeEmailDisplay =
    (signUpEmail.trim() || email.trim() || 'your.email@example.com');

  const completeAuth = (chosenEmail?: string, chosenName?: string) => {
    triggerHaptic('success');
    const cleanEmail = chosenEmail?.trim();
    const cleanName = chosenName?.trim();
    signInMock({
      ...(cleanEmail ? { email: cleanEmail } : {}),
      ...(cleanName ? { displayName: cleanName } : {}),
    });
    router.replace('/(tabs)/home');
  };

  const handleOtpChange = (val: string, idx: number) => {
    const clean = val.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    if (clean && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
      setFocusedOtpIdx(idx + 1);
    }
  };

  const handleOtpKeyPress = (key: string, idx: number) => {
    if (key === 'Backspace' && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
      setFocusedOtpIdx(idx - 1);
    }
  };

  const formattedTime = `00:${String(secondsLeft).padStart(2, '0')}`;
  const isTablet = winW >= PawlyLayout.tabletBreakpoint;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <LinearGradient
        colors={['#E67C32', '#F59245', '#F8A463']}
        locations={[0, 0.48, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient Watermark Paws & Sparkles matching Splash */}
      <WatermarkPaw size={34} rotate="-22deg" style={{ position: 'absolute', top: 44, left: 24, opacity: 0.72 }} />
      <WatermarkPaw size={48} rotate="-18deg" style={styles.pawLeft} />
      <WatermarkPaw size={54} rotate="16deg" style={styles.pawRight} />
      <WatermarkPaw size={28} rotate="-14deg" style={{ position: 'absolute', top: 144, right: 98, opacity: 0.65 }} />
      <SparkleStar size={14} style={styles.starLeft} />
      <SparkleStar size={12} style={styles.starRight} />

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Brand Header */}
        <View
          style={[
            styles.topHeader,
            { paddingTop: Math.max(insets.top, 16) + 8 },
          ]}
        >
          <Animated.View style={[styles.logoWrap, logoAnimStyle]}>
            <PawlyLogo size="md" color="#FFFFFF" />
            <Animated.Text style={[styles.headerSlogan, sloganAnimStyle]}>
              Smarter care for your best friend.
            </Animated.Text>
          </Animated.View>
        </View>

        {/* White Sliding Bottom Sheet Panel */}
        <Animated.View
          style={[
            styles.sheetOuter,
            isTablet && styles.sheetOuterTablet,
            sheetAnimStyle,
          ]}
        >
          <View
            style={[
              styles.sheetCard,
              PawlyShadow.floating,
              { paddingBottom: Math.max(insets.bottom, 18) },
            ]}
          >
            {/* Grabber Pill 36×5px */}
            <View style={styles.grabberWrap}>
              <View style={styles.grabber} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetScroll}
            >
              {/* STEP 1: SIGN IN */}
              {step === 'sign-in' && (
                <Animated.View
                  key="step-sign-in"
                  entering={FadeIn.duration(220)}
                  exiting={FadeOutLeft.duration(160)}
                  style={styles.stepWrap}
                >
                  <View style={styles.titleBlock}>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>
                      Sign in to care for your pet
                    </Text>
                  </View>

                  <View style={styles.formGroup}>
                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Email Address</Text>
                      <View style={styles.inputShell}>
                        <Mail size={18} color={INK_MUTED} strokeWidth={1.9} />
                        <TextInput
                          value={email}
                          onChangeText={setEmail}
                          placeholder="hello@pawly.com"
                          placeholderTextColor="#8E8E93"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          style={styles.input}
                        />
                      </View>
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Password</Text>
                      <View style={styles.inputShell}>
                        <Lock size={18} color={INK_MUTED} strokeWidth={1.9} />
                        <TextInput
                          value={password}
                          onChangeText={setPassword}
                          placeholder="••••••••••••"
                          placeholderTextColor="#8E8E93"
                          secureTextEntry={!showPassword}
                          style={styles.input}
                        />
                        <Pressable
                          onPress={() => setShowPassword((v) => !v)}
                          style={styles.eyeBtn}
                          accessibilityLabel={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                        >
                          {showPassword ? (
                            <Eye size={19} color={INK_MUTED} />
                          ) : (
                            <EyeOff size={19} color={INK_MUTED} />
                          )}
                        </Pressable>
                      </View>

                      <View style={styles.forgotRow}>
                        <Pressable
                          onPress={() => {
                            triggerHaptic('selection');
                            router.push('/(auth)/forgot-password' as Href);
                          }}
                          style={styles.forgotTouch}
                        >
                          <Text style={styles.forgotText}>Forgot Password?</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => completeAuth(email)}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      pressed && styles.primaryBtnPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Sign In"
                  >
                    <Text style={styles.primaryBtnText}>Sign In</Text>
                  </Pressable>

                  <View style={styles.dividerRow}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>Or sign in with</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <View style={styles.socialRow}>
                    <Pressable
                      onPress={() => completeAuth(email || 'google@pawly.app')}
                      style={({ pressed }) => [
                        styles.socialCircle,
                        pressed && styles.socialCirclePressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Sign in with Google"
                    >
                      <GoogleIcon size={22} />
                    </Pressable>

                    <Pressable
                      onPress={() => completeAuth(email || 'apple@pawly.app')}
                      style={({ pressed }) => [
                        styles.socialCircle,
                        pressed && styles.socialCirclePressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Sign in with Apple"
                    >
                      <AppleIcon size={22} />
                    </Pressable>
                  </View>

                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>
                      Don&apos;t have an account?{' '}
                    </Text>
                    <Pressable
                      onPress={() => {
                        triggerHaptic('selection');
                        setStep('sign-up');
                      }}
                      style={styles.footerLinkTouch}
                    >
                      <Text style={styles.footerLinkText}>Sign up</Text>
                    </Pressable>
                  </View>
                </Animated.View>
              )}

              {/* STEP 2: SIGN UP */}
              {step === 'sign-up' && (
                <Animated.View
                  key="step-sign-up"
                  entering={FadeInRight.duration(240)}
                  exiting={FadeOutLeft.duration(160)}
                  style={styles.stepWrap}
                >
                  <View style={styles.titleBlock}>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>
                      Join Pawly to care for your best friend
                    </Text>
                  </View>

                  <View style={styles.formGroup}>
                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Full Name</Text>
                      <View style={styles.inputShell}>
                        <User size={18} color={INK_MUTED} strokeWidth={1.9} />
                        <TextInput
                          value={fullName}
                          onChangeText={setFullName}
                          placeholder="Your Name"
                          placeholderTextColor="#8E8E93"
                          style={styles.input}
                        />
                      </View>
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Email Address</Text>
                      <View style={styles.inputShell}>
                        <Mail size={18} color={INK_MUTED} strokeWidth={1.9} />
                        <TextInput
                          value={signUpEmail}
                          onChangeText={setSignUpEmail}
                          placeholder="your.email@example.com"
                          placeholderTextColor="#8E8E93"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          style={styles.input}
                        />
                      </View>
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Password</Text>
                      <View style={styles.inputShell}>
                        <Lock size={18} color={INK_MUTED} strokeWidth={1.9} />
                        <TextInput
                          value={signUpPass}
                          onChangeText={setSignUpPass}
                          placeholder="••••••••••••"
                          placeholderTextColor="#8E8E93"
                          secureTextEntry={!showSignUpPass}
                          style={styles.input}
                        />
                        <Pressable
                          onPress={() => setShowSignUpPass((v) => !v)}
                          style={styles.eyeBtn}
                          accessibilityLabel="Toggle password visibility"
                        >
                          {showSignUpPass ? (
                            <Eye size={19} color={INK_MUTED} />
                          ) : (
                            <EyeOff size={19} color={INK_MUTED} />
                          )}
                        </Pressable>
                      </View>
                    </View>

                    <View style={styles.fieldBlock}>
                      <Text style={styles.fieldLabel}>Confirm Password</Text>
                      <View style={styles.inputShell}>
                        <Lock size={18} color={INK_MUTED} strokeWidth={1.9} />
                        <TextInput
                          value={confirmPass}
                          onChangeText={setConfirmPass}
                          placeholder="••••••••••••"
                          placeholderTextColor="#8E8E93"
                          secureTextEntry={!showConfirmPass}
                          style={styles.input}
                        />
                        <Pressable
                          onPress={() => setShowConfirmPass((v) => !v)}
                          style={styles.eyeBtn}
                          accessibilityLabel="Toggle confirm password visibility"
                        >
                          {showConfirmPass ? (
                            <Eye size={19} color={INK_MUTED} />
                          ) : (
                            <EyeOff size={19} color={INK_MUTED} />
                          )}
                        </Pressable>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => {
                        triggerHaptic('selection');
                        setAgreedTerms((v) => !v);
                      }}
                      style={styles.termsRow}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: agreedTerms }}
                    >
                      <View
                        style={[
                          styles.checkbox,
                          agreedTerms && styles.checkboxChecked,
                        ]}
                      >
                        {agreedTerms && (
                          <Check size={12} color="#FFFFFF" strokeWidth={3} />
                        )}
                      </View>
                      <Text style={styles.termsText}>
                        I agree to the{' '}
                        <Text style={styles.termsLink}>Terms of Service</Text>{' '}
                        and{' '}
                        <Text style={styles.termsLink}>Privacy Policy</Text>
                      </Text>
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => {
                      triggerHaptic('light');
                      setSecondsLeft(59);
                      setStep('verify');
                    }}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      pressed && styles.primaryBtnPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Sign Up"
                  >
                    <Text style={styles.primaryBtnText}>Sign Up</Text>
                  </Pressable>

                  <View style={styles.dividerRow}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>Or sign up with</Text>
                    <View style={styles.dividerLine} />
                  </View>

                  <View style={styles.socialRow}>
                    <Pressable
                      onPress={() =>
                        completeAuth(signUpEmail || 'google@pawly.app', fullName)
                      }
                      style={({ pressed }) => [
                        styles.socialCircle,
                        pressed && styles.socialCirclePressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Sign up with Google"
                    >
                      <GoogleIcon size={22} />
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        completeAuth(signUpEmail || 'apple@pawly.app', fullName)
                      }
                      style={({ pressed }) => [
                        styles.socialCircle,
                        pressed && styles.socialCirclePressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Sign up with Apple"
                    >
                      <AppleIcon size={22} />
                    </Pressable>
                  </View>

                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>
                      Already have an account?{' '}
                    </Text>
                    <Pressable
                      onPress={() => {
                        triggerHaptic('selection');
                        setStep('sign-in');
                      }}
                      style={styles.footerLinkTouch}
                    >
                      <Text style={styles.footerLinkText}>Sign in</Text>
                    </Pressable>
                  </View>
                </Animated.View>
              )}

              {/* STEP 3: VERIFY YOUR EMAIL (OTP) */}
              {step === 'verify' && (
                <Animated.View
                  key="step-verify"
                  entering={FadeInRight.duration(240)}
                  exiting={FadeOutLeft.duration(160)}
                  style={styles.stepWrap}
                >
                  <View style={styles.titleBlock}>
                    <Text style={styles.title}>Verify Your Email</Text>
                    <Text style={styles.subtitle}>
                      We sent a verification code to
                    </Text>
                    <Pressable
                      onPress={() => {
                        triggerHaptic('selection');
                        setStep('sign-up');
                      }}
                      style={styles.emailEditRow}
                      accessibilityRole="button"
                      accessibilityLabel="Edit email address"
                    >
                      <Text style={styles.highlightEmail}>
                        {activeEmailDisplay}
                      </Text>
                      <Pencil size={14} color={BRAND_ORANGE} strokeWidth={2.2} />
                    </Pressable>
                  </View>

                  <AnimatedEnvelope />

                  {/* 6 Separate OTP Boxes */}
                  <View style={styles.otpRow}>
                    {otpDigits.map((digit, idx) => {
                      const isActive = focusedOtpIdx === idx;
                      return (
                        <View key={idx} style={styles.otpBoxWrap}>
                          <TextInput
                            ref={(el) => {
                              otpRefs.current[idx] = el;
                            }}
                            value={digit}
                            onChangeText={(val) => handleOtpChange(val, idx)}
                            onKeyPress={({ nativeEvent }) =>
                              handleOtpKeyPress(nativeEvent.key, idx)
                            }
                            onFocus={() => setFocusedOtpIdx(idx)}
                            keyboardType="number-pad"
                            maxLength={1}
                            selectTextOnFocus
                            style={[
                              styles.otpInput,
                              {
                                borderColor: isActive
                                  ? BRAND_ORANGE
                                  : FIELD_BORDER,
                                backgroundColor: isActive ? '#FFF9F5' : FIELD_BG,
                              },
                            ]}
                          />
                          {isActive && (
                            <Animated.View
                              pointerEvents="none"
                              style={[styles.otpFocusRing, activeOtpBorderStyle]}
                            />
                          )}
                        </View>
                      );
                    })}
                  </View>

                  {/* Countdown & Resend Code */}
                  <View style={styles.resendCluster}>
                    <View style={styles.timerRow}>
                      <Text style={styles.timerLabel}>Resend code in </Text>
                      <Text style={styles.timerValue}>{formattedTime}</Text>
                      <Clock size={14} color={BRAND_ORANGE} strokeWidth={2.2} />
                    </View>

                    <Pressable
                      disabled={secondsLeft > 0}
                      onPress={() => {
                        triggerHaptic('light');
                        setSecondsLeft(59);
                      }}
                      style={({ pressed }) => [
                        styles.resendBtn,
                        secondsLeft > 0
                          ? styles.resendBtnDisabled
                          : styles.resendBtnReady,
                        pressed && secondsLeft === 0 && { opacity: 0.8 },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel="Resend verification code"
                    >
                      <Text
                        style={[
                          styles.resendBtnText,
                          secondsLeft === 0 && styles.resendBtnTextReady,
                        ]}
                      >
                        Resend Code
                      </Text>
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => completeAuth(activeEmailDisplay, fullName)}
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      pressed && styles.primaryBtnPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Verify and Continue"
                  >
                    <Text style={styles.primaryBtnText}>
                      Verify & Continue
                    </Text>
                  </Pressable>

                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Need help? </Text>
                    <Pressable
                      onPress={() => {
                        triggerHaptic('selection');
                        setStep('sign-in');
                      }}
                      style={styles.footerLinkTouch}
                    >
                      <Text style={styles.footerLinkText}>Contact support</Text>
                    </Pressable>
                  </View>
                </Animated.View>
              )}
            </ScrollView>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFA066',
  },
  flex1: {
    flex: 1,
  },
  pawLeft: {
    position: 'absolute',
    top: 86,
    left: 22,
  },
  pawRight: {
    position: 'absolute',
    top: 66,
    right: 26,
  },
  starLeft: {
    position: 'absolute',
    top: 60,
    left: 96,
  },
  starRight: {
    position: 'absolute',
    top: 138,
    right: 52,
  },
  topHeader: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 14,
  },
  logoWrap: {
    alignItems: 'center',
    gap: 2,
  },
  headerSlogan: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.94)',
  },
  sheetOuter: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  sheetOuterTablet: {
    paddingHorizontal: 24,
  },
  sheetCard: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  grabberWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 4,
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(60, 60, 67, 0.18)',
  },
  sheetScroll: {
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 20,
  },
  stepWrap: {
    gap: 16,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: INK_DARK,
    letterSpacing: -0.35,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: INK_MUTED,
    textAlign: 'center',
  },
  emailEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingHorizontal: 8,
  },
  highlightEmail: {
    fontSize: 14.5,
    fontWeight: '700',
    color: INK_DARK,
  },
  formGroup: {
    gap: 12,
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: INK_DARK,
    marginLeft: 2,
  },
  inputShell: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: FIELD_BG,
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: INK_DARK,
    minHeight: 44,
  },
  eyeBtn: {
    width: 44,
    height: 44,
    marginRight: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotRow: {
    alignItems: 'flex-end',
  },
  forgotTouch: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
    color: BRAND_ORANGE,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: FIELD_BORDER,
    backgroundColor: FIELD_BG,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: BRAND_ORANGE,
    borderColor: BRAND_ORANGE,
  },
  termsText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 17,
    color: INK_MUTED,
  },
  termsLink: {
    color: BRAND_ORANGE,
    fontWeight: '600',
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: 25,
    backgroundColor: BRAND_ORANGE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryBtnPressed: {
    opacity: 0.88,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: FIELD_BORDER,
  },
  dividerText: {
    fontSize: 12.5,
    color: INK_MUTED,
  },
  socialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  socialCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: FIELD_BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialCirclePressed: {
    backgroundColor: FIELD_BG,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  footerText: {
    fontSize: 13.5,
    color: INK_MUTED,
  },
  footerLinkTouch: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  footerLinkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: BRAND_ORANGE,
  },
  otpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  otpBoxWrap: {
    flex: 1,
    position: 'relative',
  },
  otpInput: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: INK_DARK,
  },
  otpFocusRing: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: BRAND_ORANGE,
  },
  resendCluster: {
    alignItems: 'center',
    gap: 10,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerLabel: {
    fontSize: 13,
    color: INK_MUTED,
  },
  timerValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: BRAND_ORANGE,
    fontVariant: ['tabular-nums'],
  },
  resendBtn: {
    width: '100%',
    minHeight: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendBtnDisabled: {
    backgroundColor: FIELD_BG,
  },
  resendBtnReady: {
    backgroundColor: '#FFF3EA',
    borderWidth: 1,
    borderColor: BRAND_ORANGE,
  },
  resendBtnText: {
    fontSize: 14.5,
    fontWeight: '600',
    color: '#8E8E93',
  },
  resendBtnTextReady: {
    color: BRAND_ORANGE,
    fontWeight: '700',
  },
});
