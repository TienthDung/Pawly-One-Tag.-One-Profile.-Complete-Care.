import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { QrCode, CheckCircle2, ScanLine } from 'lucide-react-native';
import { ScreenHeader } from '@/components/ScreenHeader';
import { PushScreenSlide } from '@/components/FullScreenSlide';
import { SpringPressable } from '@/components/MotionPrimitives';
import { PawlyColors, PawlyRadius, PawlyShadow, PawlySpacing } from '@/constants/theme';

export default function ScanQrScreen() {
  const [scanned, setScanned] = useState(false);

  return (
    <PushScreenSlide>
      <View style={styles.screen}>
      <ScreenHeader title="QR / Smart Tag Scanner" subtitle="Camera & Vet Connect Mockup" />
      <View style={styles.body}>
        <View style={[styles.cameraFrame, PawlyShadow.card]}>
          <View style={styles.viewfinder}>
            {scanned ? (
              <CheckCircle2 size={60} color={PawlyColors.vetVerifiedText} />
            ) : (
              <ScanLine size={60} color={PawlyColors.primary} />
            )}
            <Text style={styles.frameTitle}>
              {scanned ? 'Tag Detected: PW-BO-0192' : 'Align Pawly QR Tag Inside Frame'}
            </Text>
            <Text style={styles.frameSub}>
              {scanned
                ? 'Bo (Welsh Corgi) • Tap below to inspect Public Web Profile'
                : 'Works for Smart Pet Tags and Vet Connect clinic handoffs'}
            </Text>
          </View>

          {!scanned ? (
            <SpringPressable
              style={[styles.primaryBtn, PawlyShadow.floating]}
              onPress={() => setScanned(true)}
            >
              <QrCode size={18} color="#FFFFFF" />
              <Text style={styles.primaryText}>Simulate QR Scan</Text>
            </SpringPressable>
          ) : (
            <SpringPressable
              style={[styles.primaryBtn, PawlyShadow.floating]}
              onPress={() => router.replace('/safety/public-preview')}
            >
              <Text style={styles.primaryText}>Open Public Pet Profile</Text>
            </SpringPressable>
          )}
        </View>
      </View>
      </View>
    </PushScreenSlide>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: PawlyColors.background },
  body: { flex: 1, padding: PawlySpacing.xl, justifyContent: 'center' },
  cameraFrame: {
    backgroundColor: PawlyColors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: PawlyColors.border,
    padding: PawlySpacing.xl,
    gap: PawlySpacing.lg,
  },
  viewfinder: {
    height: 250,
    borderRadius: 20,
    backgroundColor: '#2A1F1A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  frameTitle: { fontSize: 16, fontWeight: '800', color: '#FFFFFF', textAlign: 'center' },
  frameSub: { fontSize: 12.5, color: '#D6C8BE', textAlign: 'center', lineHeight: 18 },
  primaryBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: PawlyColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryText: { fontSize: 15.5, fontWeight: '700', color: '#FFFFFF' },
});
