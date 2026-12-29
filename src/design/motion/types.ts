import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

type Base = { children?: ReactNode; style?: StyleProp<ViewStyle> };

/** 둥실둥실 (마스코트). size는 정사각형 한 변(px). body는 위아래로, shadow는 body가 뜰 때 작고 옅어진다 */
export type FloatViewProps = Base & { layer: 'body' | 'shadow'; size: number; active: boolean };

/** 가운데서 용수철처럼 펼쳐진다 (육각형 데이터 층). 동작 줄이기면 바로 펼친 상태 */
export type UnfoldViewProps = Base;

/** play일 때만 세로축으로 뒤집히며 나타난다 (히든 카드) */
export type FlipInViewProps = Base & { play: boolean };

/** 폭이 0 → 100%로 차오른다 (로딩 막대) */
export type FillViewProps = Base & { duration: number };

/** 네이티브(Reanimated)와 웹(CSS)이 같은 값을 쓴다. 바꿀 땐 여기만 고친다 */
export const MOTION = {
  float: { half: 1400, lift: 0.05, stretch: 0.03, shadowFade: 0.4, shadowShrink: 0.15 },
  unfold: { delay: 150, from: 0.2, damping: 12, stiffness: 90, mass: 4 },
  flip: { duration: 600, perspective: 500 },
} as const;
