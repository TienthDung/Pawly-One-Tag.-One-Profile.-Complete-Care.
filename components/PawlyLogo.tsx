import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

const PAWLY_LOGO_SOURCE = require('@/assets/images/Pawly-Logo.png');

interface PawlyLogoProps {
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PawlyLogo({ color = '#FFFFFF', size = 'md' }: PawlyLogoProps) {
  const width = size === 'sm' ? 134 : size === 'lg' ? 296 : 196;
  // Match natural aspect ratio of Pawly-Logo.png (~2.95 : 1)
  const height = Math.round(width / 2.95);

  return (
    <View style={styles.container}>
      <Image
        source={PAWLY_LOGO_SOURCE}
        resizeMode="contain"
        style={[
          styles.image,
          {
            width,
            height,
            tintColor: color,
          },
        ]}
        accessibilityLabel="Pawly"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    backgroundColor: 'transparent',
  },
});

export default PawlyLogo;
