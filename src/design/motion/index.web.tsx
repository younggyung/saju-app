import { useSyncExternalStore } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { springAt, springSettleTime } from './spring';
import { MOTION, type FillViewProps, type FlipInViewProps, type FloatViewProps, type UnfoldViewProps } from './types';

/**
 * 웹 대체 구현: 같은 모션을 CSS 애니메이션으로. Reanimated(압축 전 약 640KB)를 웹 번들에서 뺀다.
 * CSS라 JS가 뜨기 전 정적 HTML에서도 움직이고, 메인 스레드를 쓰지 않는다.
 * JS가 뜨기 전의 '동작 줄이기' 처리는 src/app/+html.tsx 의 미디어 쿼리가 맡는다.
 */

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** 정적 렌더 결과와 첫 렌더가 같아야 해서 서버 값은 항상 false */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

export function FloatView({ layer, active, style, children }: FloatViewProps) {
  return <View style={[style, active && [styles.float, styles[layer]]]}>{children}</View>;
}

export function UnfoldView({ style, children }: UnfoldViewProps) {
  const reduceMotion = useReducedMotion();
  return <View style={[style, !reduceMotion && styles.unfold]}>{children}</View>;
}

export function FlipInView({ play, style, children }: FlipInViewProps) {
  const reduceMotion = useReducedMotion();
  return <View style={[style, play && !reduceMotion && styles.flip]}>{children}</View>;
}

export function FillView({ duration, style, children }: FillViewProps) {
  return <View style={[style, styles.fill, web({ animationDuration: `${duration}ms` })]}>{children}</View>;
}

/** react-native-web 전용 속성이라 RN 타입에 없다 */
type WebStyle = {
  width?: ViewStyle['width'];
  animationKeyframes?: Record<string, object>;
  animationDuration?: string;
  animationDelay?: string;
  animationDirection?: string;
  animationIterationCount?: 'infinite';
  animationTimingFunction?: string;
  animationFillMode?: string;
};
const web = (style: WebStyle) => style as ViewStyle;

const { float, unfold, flip } = MOTION;

/** 용수철은 CSS 이징으로 표현할 수 없어 실제 곡선을 잘게 찍어 키프레임으로 만든다 */
const settle = springSettleTime(unfold);
const UNFOLD_STEPS = 48;
const unfoldFrames = Object.fromEntries(
  Array.from({ length: UNFOLD_STEPS + 1 }, (_, i) => {
    const grow = i === UNFOLD_STEPS ? 1 : springAt(unfold, (settle * i) / UNFOLD_STEPS);
    const scale = unfold.from + (1 - unfold.from) * grow;
    return [
      `${((100 * i) / UNFOLD_STEPS).toFixed(2)}%`,
      { opacity: Math.min(1, grow * 3).toFixed(3), transform: `scale(${scale.toFixed(4)})` },
    ];
  }),
);

/**
 * 키프레임은 모듈이 로드될 때 모두 만들어 둔다. 정적 HTML의 스타일은 렌더 전에 수집돼서 렌더 중에 만들면 빠진다.
 * 그래서 뜨는 높이도 px이 아니라 자기 높이 대비 %로 준다.
 */
const styles = StyleSheet.create({
  float: web({
    animationDuration: `${float.half}ms`,
    animationDirection: 'alternate',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'cubic-bezier(0.37, 0, 0.63, 1)',
  }),
  body: web({
    animationKeyframes: {
      from: { transform: 'translateY(0%) scale(1, 1)' },
      to: { transform: `translateY(${-100 * float.lift}%) scale(${1 - float.stretch}, ${1 + float.stretch})` },
    },
  }),
  shadow: web({
    animationKeyframes: {
      from: { opacity: 1, transform: 'scaleX(1)' },
      to: { opacity: 1 - float.shadowFade, transform: `scaleX(${1 - float.shadowShrink})` },
    },
  }),
  unfold: web({
    animationKeyframes: unfoldFrames,
    animationDuration: `${Math.round(settle * 1000)}ms`,
    animationDelay: `${unfold.delay}ms`,
    animationTimingFunction: 'linear',
    animationFillMode: 'both',
  }),
  flip: web({
    animationKeyframes: {
      from: { transform: `perspective(${flip.perspective}px) rotateY(90deg)` },
      to: { transform: `perspective(${flip.perspective}px) rotateY(0deg)` },
    },
    animationDuration: `${flip.duration}ms`,
    animationTimingFunction: 'cubic-bezier(0.45, 0, 0.55, 1)',
    animationFillMode: 'both',
  }),
  fill: web({
    width: '100%',
    animationKeyframes: { from: { width: '0%' }, to: { width: '100%' } },
    animationTimingFunction: 'cubic-bezier(0.33, 1, 0.68, 1)',
    animationFillMode: 'both',
  }),
});
