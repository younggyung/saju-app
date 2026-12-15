import { Pressable, StyleSheet, View } from 'react-native';

import { color, radius, space } from '../tokens';
import { Text } from './Text';

export type SegmentOption<T extends string> = { value: T; label: string };

export type SegmentedControlProps<T extends string> = {
  label: string;
  options: readonly SegmentOption<T>[];
  /** 아무것도 안 고른 상태는 null */
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
};

/** 2~3개 중 하나를 고르는 칸 (성별, 양력/음력). 스크린 리더에는 라디오 그룹으로 읽힌다 */
export function SegmentedControl<T extends string>({ label, options, value, onChange, error }: SegmentedControlProps<T>) {
  return (
    <View style={styles.wrap}>
      <Text variant="label" color="textSecondary">
        {label}
      </Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.track, !!error && styles.invalid]}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(o.value)}
              style={({ pressed }) => [styles.segment, selected && styles.selected, pressed && !selected && styles.pressed]}
            >
              <Text variant="bodyStrong" color={selected ? 'textInverse' : 'textSecondary'}>
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text variant="caption" color="textAccent" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  track: {
    flexDirection: 'row',
    padding: space.xs,
    gap: space.xs,
    borderRadius: radius.md,
    backgroundColor: color.surfaceMuted,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  invalid: { borderColor: color.accent },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  selected: { backgroundColor: color.primary },
  pressed: { backgroundColor: color.border },
});
