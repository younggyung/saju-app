import type { ComponentRef, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { Badge, Mascot, Text, color, radius, shadow, space } from '@/design';
import type { ThemeResult } from '@/engine';
import { useI18n } from '@/i18n';
import { HexagonChart } from '@/features/result/HexagonChart';

type Props = {
  ref?: Ref<ComponentRef<typeof View>>;
  nickname: string;
  title: string;
  top: readonly ThemeResult[];
  /** main 6축 (그래프 순서) */
  main: readonly ThemeResult[];
  hourKnown: boolean;
  chartSize: number;
};

export const SHARE_CARD_PADDING = space.lg;

/**
 * 결과 화면 맨 위 카드이자, 그대로 이미지로 캡처되는 공유 카드.
 * "보이는 그대로 공유된다" — 공유용 카드를 따로 그리지 않아 화면과 이미지가 어긋나지 않는다.
 * 캡처 이미지에만 의미가 있는 앱 이름 푸터를 포함한다.
 */
export function ShareCard({ ref, nickname, title, top, main, hourKnown, chartSize }: Props) {
  const { t } = useI18n();
  return (
    // collapsable={false}: Android가 레이아웃 전용 View를 없애면 캡처 대상이 사라진다
    <View ref={ref} collapsable={false} style={styles.card}>
      <View style={styles.hero}>
        <Mascot mood="happy" size={88} animated={false} />
        <Text color="textSecondary">{t.shareCard.owner(nickname)}</Text>
        <Text variant="title" align="center">
          {title}
        </Text>
        <View style={styles.chips}>
          {top.map((r) => (
            <Badge key={r.theme.theme_id} label={`${r.theme.emoji} ${r.theme.name} ${r.grade.grade}`} />
          ))}
        </View>
      </View>

      <HexagonChart results={main} size={chartSize} />

      {!hourKnown ? <Badge label={t.shareCard.timeUnknown} tone="accent" /> : null}

      <Text variant="label" color="textMuted">
        {t.shareCard.footer}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: space.md,
    padding: SHARE_CARD_PADDING,
    paddingTop: space.xl,
    borderRadius: radius.lg,
    backgroundColor: color.surface,
    ...shadow.card,
  },
  hero: { alignItems: 'center', gap: space.xs },
  chips: { flexDirection: 'row', gap: space.xs, marginTop: space.xs, flexWrap: 'wrap', justifyContent: 'center' },
});
