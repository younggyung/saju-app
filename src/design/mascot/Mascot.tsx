import { StyleSheet, View } from 'react-native';

import { FloatView, useReducedMotion } from '../motion';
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
  const active = animated && !reduceMotion;
  const height = size * ASPECT;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={MOOD_LABEL[mood]}
      style={{ width: size, height }}
    >
      <FloatView layer="shadow" size={size} active={active} style={StyleSheet.absoluteFill}>
        <MascotShadow size={size} />
      </FloatView>
      <FloatView layer="body" size={size} active={active} style={StyleSheet.absoluteFill}>
        <MascotBody mood={mood} size={size} />
      </FloatView>
    </View>
  );
}
