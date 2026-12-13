import { StyleSheet, View, type ViewProps } from 'react-native';

import { color, radius, shadow, space } from '../tokens';

export type CardProps = ViewProps & {
  /** elevated: 그림자 / outlined: 테두리 / muted: 배경보다 살짝 진한 면 */
  variant?: 'elevated' | 'outlined' | 'muted';
  padding?: keyof typeof space;
};

export function Card({ variant = 'elevated', padding = 'lg', style, ...rest }: CardProps) {
  return <View {...rest} style={[styles.base, styles[variant], { padding: space[padding] }, style]} />;
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.lg },
  elevated: { backgroundColor: color.surface, ...shadow.card },
  outlined: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  muted: { backgroundColor: color.surfaceMuted },
});
