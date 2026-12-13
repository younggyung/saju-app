import { StyleSheet, Text as RNText, View } from 'react-native';

import { color, gradeColor, radius, space, typography, type Grade } from '../tokens';

type Tone = 'neutral' | 'accent' | 'inverse';

export type BadgeProps = {
  label: string;
  /** grade를 주면 등급 색이 tone보다 우선한다 */
  tone?: Tone;
  grade?: Grade;
};

const tones: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: color.surfaceMuted, fg: color.textSecondary },
  accent: { bg: color.accentSoft, fg: color.textAccent },
  inverse: { bg: color.primary, fg: color.textInverse },
};

export function Badge({ label, tone = 'neutral', grade }: BadgeProps) {
  const c = grade ? gradeColor[grade] : tones[tone];
  return (
    <View style={[styles.base, { backgroundColor: c.bg }]}>
      {/* 배지 글자색은 Text의 color 토큰 밖(등급색)이라 RN Text를 직접 쓴다 */}
      <RNText style={[typography.label, { color: c.fg }]}>{label}</RNText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    borderRadius: radius.pill,
  },
});
