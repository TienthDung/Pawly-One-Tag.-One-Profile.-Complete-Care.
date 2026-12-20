import { PawlyColors } from '@/constants/theme';
import { Image, StyleSheet, View } from 'react-native';

export type DemoDogBreed = 'corgi' | 'golden' | 'poodle';

const PET_BREED_PHOTOS: Record<DemoDogBreed, number> = {
  corgi: require('@/assets/images/Corgi.jpg'),
  golden: require('@/assets/images/Mit.png'),
  poodle: require('@/assets/images/Soc.png'),
};

interface DemoDogAvatarProps {
  breed: DemoDogBreed;
  size?: number;
  ringColor?: string;
  ringWidth?: number;
}

export function DemoDogAvatar({
  breed,
  size = 64,
  ringColor,
  ringWidth = 0,
}: DemoDogAvatarProps) {
  const innerSize = ringWidth > 0 ? size - ringWidth * 2 : size;

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: ringColor ?? 'transparent',
          borderWidth: ringWidth,
        },
      ]}
    >
      <Image
        source={PET_BREED_PHOTOS[breed]}
        style={{
          width: innerSize,
          height: innerSize,
          borderRadius: innerSize / 2,
        }}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PawlyColors.surface,
  },
});

export default DemoDogAvatar;
