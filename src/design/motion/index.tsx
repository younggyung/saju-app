import { useEffect } from 'react';
import Animated, {
  Easing,
  FlipInEasyY,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { MOTION, type FillViewProps, type FlipInViewProps, type FloatViewProps, type UnfoldViewProps } from './types';

/**
 * 앱에서 쓰는 모션 전부 (네이티브: Reanimated). 화면은 Reanimated를 직접 쓰지 않는다.
 * 웹은 index.web.tsx 가 CSS 애니메이션으로 대신한다 — docs/decisions/0010-web-motion-css.md
 */
export { useReducedMotion };

export function FloatView({ layer, size, active, style, children }: FloatViewProps) {
  const float = useSharedValue(0);
  const { half, lift, stretch, shadowFade, shadowShrink } = MOTION.float;

  useEffect(() => {
    if (!active) {
      float.value = 0;
      return;
    }
    float.value = withRepeat(withTiming(1, { duration: half, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(float);
  }, [active, float, half]);

  const animated = useAnimatedStyle(() =>
    layer === 'body'
      ? {
          transform: [
            { translateY: -lift * size * float.value },
            // 떠오를 때 살짝 길어지고, 내려앉을 때 살짝 퍼진다 (말랑한 느낌)
            { scaleX: 1 - stretch * float.value },
            { scaleY: 1 + stretch * float.value },
          ],
        }
      : { opacity: 1 - shadowFade * float.value, transform: [{ scaleX: 1 - shadowShrink * float.value }] },
  );

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

export function UnfoldView({ style, children }: UnfoldViewProps) {
  const reduceMotion = useReducedMotion();
  const grow = useSharedValue(reduceMotion ? 1 : 0);
  const { delay, from, damping, stiffness, mass } = MOTION.unfold;

  useEffect(() => {
    if (reduceMotion) return;
    grow.value = withDelay(delay, withSpring(1, { damping, stiffness, mass }));
  }, [grow, reduceMotion, delay, damping, stiffness, mass]);

  const animated = useAnimatedStyle(() => ({
    opacity: Math.min(1, grow.value * 3),
    transform: [{ scale: from + (1 - from) * grow.value }],
  }));

  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}

export function FlipInView({ play, style, children }: FlipInViewProps) {
  const reduceMotion = useReducedMotion();
  return (
    <Animated.View entering={play && !reduceMotion ? FlipInEasyY.duration(MOTION.flip.duration) : undefined} style={style}>
      {children}
    </Animated.View>
  );
}

export function FillView({ duration, style, children }: FillViewProps) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(1, { duration, easing: Easing.out(Easing.cubic) });
  }, [duration, progress]);
  const animated = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return (
    <Animated.View style={[style, animated]}>
      {children}
    </Animated.View>
  );
}
