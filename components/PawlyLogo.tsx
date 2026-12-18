import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { PawlyColors } from '@/constants/theme';

interface PawlyLogoProps {
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PawlyLogo({ color = '#FFFFFF', size = 'md' }: PawlyLogoProps) {
  const fontSize = size === 'sm' ? 22 : size === 'lg' ? 38 : 28;
  const pawWidth = size === 'sm' ? 16 : size === 'lg' ? 26 : 20;
  const pawHeight = size === 'sm' ? 14 : size === 'lg' ? 22 : 17;

  return (
    <View style={styles.container}>
      <Text style={[styles.wordmark, { color, fontSize }]}>Pawly</Text>
      <View style={[styles.pawBadge, { top: size === 'lg' ? -8 : -5, right: -pawWidth * 0.15 }]}>
        <Svg width={pawWidth} height={pawHeight} viewBox="0 0 28 24">
          <Circle cx="7" cy="7" r="3" fill={color} />
          <Circle cx="14" cy="4.5" r="3" fill={color} />
          <Circle cx="21" cy="7" r="3" fill={color} />
          <Ellipse cx="14" cy="15.5" rx="6" ry="4.5" fill={color} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignSelf: 'flex-start',
    paddingRight: 10,
  },
  wordmark: {
    fontWeight: '800',
    letterSpacing: 0.5,
    color: PawlyColors.primaryTextOn,
  },
  pawBadge: {
    position: 'absolute',
  },
});

export default PawlyLogo;
