import { Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import { color, space } from '../tokens';
import { Text } from './Text';

export type ToggleProps = {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/** 설정 한 줄: 제목 + 설명 + 스위치. 줄 전체를 눌러도 켜고 끈다 */
export function Toggle({ label, description, value, onChange }: ToggleProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      aria-checked={value}
      accessibilityLabel={label}
      accessibilityHint={description}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <View style={styles.text}>
        <Text variant="bodyStrong">{label}</Text>
        {description ? (
          <Text variant="caption" color="textSecondary">
            {description}
          </Text>
        ) : null}
      </View>
      {/* 스위치 자체는 장식: 접근성 포커스와 탭은 줄 전체가 받는다 */}
      <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Switch
          value={value}
          trackColor={{ false: color.ink.ink100, true: color.primary }}
          thumbColor={color.surface}
          ios_backgroundColor={color.ink.ink100}
          {...webThumb}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 },
  text: { flex: 1, gap: space.xxs },
});

// react-native-web은 켜진 상태 손잡이를 activeThumbColor로 칠한다(기본값 청록). RN 타입엔 없는 웹 전용 prop
const webThumb = Platform.OS === 'web' ? { activeThumbColor: color.surface } : {};
