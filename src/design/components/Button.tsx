import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { color, radius, space } from '../tokens';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
};

export function Button({
  label,
  variant = 'primary',
  size = 'lg',
  loading = false,
  fullWidth = false,
  disabled,
  ...rest
}: ButtonProps) {
  const inactive = disabled || loading;
  const v = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      {...rest}
      style={({ pressed }) => [
        styles.base,
        sizes[size],
        v.container,
        pressed && v.pressed,
        fullWidth && styles.fullWidth,
        inactive && styles.inactive,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.spinner} />
      ) : (
        <Text variant="bodyStrong" color={v.text}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    flexDirection: 'row',
  },
  fullWidth: { alignSelf: 'stretch' },
  inactive: { opacity: 0.4 },
});

const sizes = StyleSheet.create({
  md: { minHeight: 44, paddingHorizontal: space.lg },
  lg: { minHeight: 56, paddingHorizontal: space.xl },
});

const variants = {
  primary: {
    container: { backgroundColor: color.primary },
    pressed: { backgroundColor: color.primaryPressed },
    text: 'textInverse',
    spinner: color.textInverse,
  },
  secondary: {
    container: { backgroundColor: color.surface, borderWidth: 1.5, borderColor: color.primary },
    pressed: { backgroundColor: color.surfaceMuted },
    text: 'text',
    spinner: color.text,
  },
  ghost: {
    container: { backgroundColor: 'transparent' },
    pressed: { backgroundColor: color.surfaceMuted },
    text: 'textSecondary',
    spinner: color.textSecondary,
  },
} as const;
