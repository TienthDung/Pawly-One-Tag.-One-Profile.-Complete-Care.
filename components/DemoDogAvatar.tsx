import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { PawlyColors } from '@/constants/theme';

export type DemoDogBreed = 'corgi' | 'golden' | 'poodle';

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
      <Svg width={innerSize} height={innerSize} viewBox="0 0 120 120">
        {breed === 'corgi' && (
          <>
            <Defs>
              <LinearGradient id="boBg" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#FFEAD5" />
                <Stop offset="100%" stopColor="#FFD1A9" />
              </LinearGradient>
            </Defs>
            <Circle cx="60" cy="60" r="60" fill="url(#boBg)" />
            <Path
              d="M26 52 L22 18 L48 34 Z"
              fill={PawlyColors.petAccents.bo}
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <Path d="M29 45 L27 26 L42 36 Z" fill="#FFC9B3" />
            <Path
              d="M94 52 L98 18 L72 34 Z"
              fill={PawlyColors.petAccents.bo}
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <Path d="M91 45 L93 26 L78 36 Z" fill="#FFC9B3" />
            <Ellipse
              cx="60"
              cy="63"
              rx="34"
              ry="30"
              fill={PawlyColors.petAccents.bo}
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
            />
            <Path
              d="M60 35 C55 46, 52 54, 42 58 C34 62, 34 79, 45 86 C54 91, 66 91, 75 86 C86 79, 86 62, 78 58 C68 54, 65 46, 60 35 Z"
              fill="#FFFDF9"
            />
            <Circle cx="46" cy="56" r="4.2" fill={PawlyColors.textPrimary} />
            <Circle cx="44.8" cy="54.5" r="1.4" fill="#FFFFFF" />
            <Circle cx="74" cy="56" r="4.2" fill={PawlyColors.textPrimary} />
            <Circle cx="72.8" cy="54.5" r="1.4" fill="#FFFFFF" />
            <Ellipse cx="38" cy="65" rx="4.5" ry="2.6" fill="#FFA680" opacity={0.65} />
            <Ellipse cx="82" cy="65" rx="4.5" ry="2.6" fill="#FFA680" opacity={0.65} />
            <Ellipse cx="60" cy="65" rx="5.5" ry="4" fill={PawlyColors.textPrimary} />
            <Path
              d="M54 73 Q60 79 66 73"
              fill="none"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <Path
              d="M36 89 Q60 99 84 89"
              fill="none"
              stroke={PawlyColors.petAccents.mit}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <Circle
              cx="60"
              cy="98"
              r="7.5"
              fill="#FFD166"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2"
            />
            <Rect x="56.5" y="94.5" width="3" height="3" fill={PawlyColors.textPrimary} />
            <Rect x="60.5" y="94.5" width="3" height="3" fill={PawlyColors.textPrimary} />
            <Rect x="56.5" y="98.5" width="3" height="3" fill={PawlyColors.textPrimary} />
            <Rect x="60.5" y="98.5" width="2" height="2" fill={PawlyColors.textPrimary} />
          </>
        )}

        {breed === 'golden' && (
          <>
            <Defs>
              <LinearGradient id="mitBg" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#E2F5F2" />
                <Stop offset="100%" stopColor="#BDE8E1" />
              </LinearGradient>
            </Defs>
            <Circle cx="60" cy="60" r="60" fill="url(#mitBg)" />
            <Path
              d="M30 44 C18 48, 14 72, 24 82 C31 87, 36 74, 36 58 Z"
              fill="#D99B38"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <Path
              d="M90 44 C102 48, 106 72, 96 82 C89 87, 84 74, 84 58 Z"
              fill="#D99B38"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <Ellipse
              cx="60"
              cy="61"
              rx="32"
              ry="30"
              fill="#F2B857"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.5"
            />
            <Ellipse cx="60" cy="70" rx="18" ry="14" fill="#FFE0A3" />
            <Circle cx="46" cy="54" r="4.2" fill={PawlyColors.textPrimary} />
            <Circle cx="44.8" cy="52.5" r="1.4" fill="#FFFFFF" />
            <Circle cx="74" cy="54" r="4.2" fill={PawlyColors.textPrimary} />
            <Circle cx="72.8" cy="52.5" r="1.4" fill="#FFFFFF" />
            <Ellipse cx="60" cy="64" rx="5.5" ry="4" fill={PawlyColors.textPrimary} />
            <Path
              d="M53 71 Q60 77 67 71"
              fill="none"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <Path
              d="M56 74 C56 83, 64 83, 64 74 Z"
              fill="#FF7B89"
              stroke={PawlyColors.textPrimary}
              strokeWidth="1.8"
            />
            <Path
              d="M38 89 Q60 98 82 89"
              fill="none"
              stroke={PawlyColors.petAccents.mit}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <Circle
              cx="60"
              cy="96"
              r="5"
              fill="#FFFFFF"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2"
            />
          </>
        )}

        {breed === 'poodle' && (
          <>
            <Defs>
              <LinearGradient id="socBg" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#EEEBFF" />
                <Stop offset="100%" stopColor="#D8D2FC" />
              </LinearGradient>
            </Defs>
            <Circle cx="60" cy="60" r="60" fill="url(#socBg)" />
            <Circle
              cx="26"
              cy="58"
              r="12"
              fill="#A65332"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Circle
              cx="24"
              cy="70"
              r="10"
              fill="#A65332"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Circle
              cx="94"
              cy="58"
              r="12"
              fill="#A65332"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Circle
              cx="96"
              cy="70"
              r="10"
              fill="#A65332"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Circle
              cx="48"
              cy="34"
              r="13"
              fill="#BD613C"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Circle
              cx="60"
              cy="30"
              r="14"
              fill="#BD613C"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Circle
              cx="72"
              cy="34"
              r="13"
              fill="#BD613C"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Ellipse
              cx="60"
              cy="62"
              rx="28"
              ry="26"
              fill="#BD613C"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.3"
            />
            <Ellipse cx="60" cy="69" rx="15" ry="12" fill="#D9825B" />
            <Circle cx="48" cy="56" r="4" fill={PawlyColors.textPrimary} />
            <Circle cx="46.8" cy="54.6" r="1.3" fill="#FFFFFF" />
            <Circle cx="72" cy="56" r="4" fill={PawlyColors.textPrimary} />
            <Circle cx="70.8" cy="54.6" r="1.3" fill="#FFFFFF" />
            <Ellipse cx="60" cy="65" rx="4.8" ry="3.5" fill={PawlyColors.textPrimary} />
            <Path
              d="M55 72 Q60 76 65 72"
              fill="none"
              stroke={PawlyColors.textPrimary}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <Path
              d="M40 88 Q60 96 80 88"
              fill="none"
              stroke={PawlyColors.petAccents.soc}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <Circle
              cx="60"
              cy="95"
              r="4.8"
              fill="#FFD166"
              stroke={PawlyColors.textPrimary}
              strokeWidth="1.8"
            />
          </>
        )}
      </Svg>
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
