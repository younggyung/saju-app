import { Image, StyleSheet, View } from 'react-native';

import { color } from '../tokens';
import type { MascotMood } from './types';

/**
 * 먹물 정령 — Blender 3D 렌더 버전.
 * 이미지는 scripts/mascot/render.py 로 생성한다 (`npm run mascot`). 손으로 수정하지 않는다.
 * 그림자는 몸이 떠오를 때 따로 움직여야 해서 이미지에 굽지 않고 View로 그린다.
 */

const SOURCES: Record<MascotMood, number> = {
  default: require('@/assets/mascot/default.webp'),
  happy: require('@/assets/mascot/happy.webp'),
  surprised: require('@/assets/mascot/surprised.webp'),
  sleepy: require('@/assets/mascot/sleepy.webp'),
};

/** 렌더 이미지는 정사각형 */
export const ASPECT = 1;

/** 렌더 이미지에서 몸 바닥이 닿는 세로 위치 (0~1) */
const FLOOR_Y = 0.9;

export function MascotShadow({ size }: { size: number }) {
  const w = size * 0.56;
  const h = size * 0.06;
  return (
    <View
      style={[
        styles.shadow,
        { width: w, height: h, borderRadius: h, left: (size - w) / 2, top: size * FLOOR_Y - h / 2 },
      ]}
    />
  );
}

export function MascotBody({ mood, size }: { mood: MascotMood; size: number }) {
  // defaultSource: 웹의 Image는 JS로 불러온 뒤에야 그림을 넣는다. 이걸 주면 정적 HTML에도 그림이 들어가 바로 보인다
  return (
    <Image
      source={SOURCES[mood]}
      defaultSource={SOURCES[mood]}
      style={{ width: size, height: size * ASPECT }}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', backgroundColor: color.ink.ink900, opacity: 0.12 },
});
