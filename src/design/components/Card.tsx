import { Pressable, StyleSheet, View, type ViewProps } from 'react-native';

import { color, radius, shadow, space } from '../tokens';

export type CardProps = ViewProps & {
  /** elevated: 그림자 / outlined: 테두리 / muted: 배경보다 살짝 진한 면 */
  variant?: 'elevated' | 'outlined' | 'muted';
  padding?: keyof typeof space;
  /** 있으면 누를 수 있는 카드가 된다 (버튼 역할 + 눌림 표시) */
  onPress?: () => void;
};

export function Card({ variant = 'elevated', padding = 'lg', style, onPress, ...rest }: CardProps) {
  const base = [styles.base, styles[variant], { padding: space[padding] }];

  if (onPress) {
    return (
      <Pressable
        {...rest}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [...base, style, pressed && styles.pressed]}
      />
    );
  }
  return <View {...rest} style={[...base, style]} />;
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.lg },
  elevated: { backgroundColor: color.surface, ...shadow.card },
  outlined: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  muted: { backgroundColor: color.surfaceMuted },
  pressed: { opacity: 0.7, transform: [{ scale: 0.99 }] },
});
