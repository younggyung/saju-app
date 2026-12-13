import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { ASPECT, MascotBody, MascotShadow } from './MascotArt';
import type { MascotMood } from './types';

export type MascotProps = {
  mood?: MascotMood;
  /** 가로 크기(px). 세로는 비율대로 */
  size?: number;
  /** 둥실둥실 떠 있는 애니메이션. 시스템 '동작 줄이기' 설정이 켜져 있으면 항상 꺼진다 */
  animated?: boolean;
};

const MOOD_LABEL: Record<MascotMood, string> = {
  default: '먹물 정령',
  happy: '기뻐하는 먹물 정령',
  surprised: '놀란 먹물 정령',
  sleepy: '졸린 먹물 정령',
};

/**
 * 마스코트 "먹물 정령". 화면은 이 컴포넌트만 쓴다.
 * 그림 구현(MascotArt)은 교체 가능하게 분리해 둠 — 2.5D SVG(PR #2) → Blender 3D 렌더 이미지(현재).
 */
export function Mascot({ mood = 'default', size = 120, animated = true }: MascotProps) {
  const reduceMotion = useReducedMotion();
  const float = useSharedValue(0);
  const shouldAnimate = animated && !reduceMotion;

  useEffect(() => {
    if (!shouldAnimate) {
      float.value = 0;
      return;
    }
    float.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(float);
  }, [shouldAnimate, float]);

  const height = size * ASPECT;
  const lift = size * 0.05;

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -lift * float.value },
      // 떠오를 때 살짝 길어지고, 내려앉을 때 살짝 퍼진다 (말랑한 느낌)
      { scaleX: 1 - 0.03 * float.value },
      { scaleY: 1 + 0.03 * float.value },
    ],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    opacity: 1 - 0.4 * float.value,
    transform: [{ scaleX: 1 - 0.15 * float.value }],
  }));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={MOOD_LABEL[mood]}
      style={{ width: size, height }}
    >
      <Animated.View style={[StyleSheet.absoluteFill, shadowStyle]}>
        <MascotShadow size={size} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, bodyStyle]}>
        <MascotBody mood={mood} size={size} />
      </Animated.View>
    </View>
  );
}
