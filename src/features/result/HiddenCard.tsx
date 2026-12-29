import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text, color, space } from '@/design';
import { useI18n } from '@/i18n';

/**
 * 19금 보너스 카드(변태력)의 뒷면. 결과 화면 보너스 카드 자리에 덮인 채로 놓이고,
 * 성인 확인을 거쳐야 뒤집힌다. 웹에선 Alert가 동작하지 않아 확인도 카드 안에서 한다.
 */
export function HiddenCard({ onReveal }: { onReveal: () => void }) {
  const { t } = useI18n();
  const [confirming, setConfirming] = useState(false);

  return (
    <Card padding="lg" style={styles.card} accessibilityLabel={t.hidden.label}>
      <View style={styles.head}>
        <Text variant="heading" color="textInverse">
          {t.hidden.title}
        </Text>
        <View style={styles.tag}>
          <Text variant="caption" color="textInverse">
            {t.hidden.tag}
          </Text>
        </View>
      </View>
      {confirming ? (
        <>
          <Text variant="bodyStrong" color="textInverse">
            {t.hidden.confirm}
          </Text>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button label={t.hidden.no} variant="secondary" size="md" fullWidth onPress={() => setConfirming(false)} />
            </View>
            <View style={styles.flex}>
              <Button label={t.hidden.yes} variant="secondary" size="md" fullWidth onPress={onReveal} />
            </View>
          </View>
        </>
      ) : (
        <>
          <Text color="textInverse" style={styles.dim}>
            {t.hidden.teaser}
          </Text>
          <Button label={t.hidden.open} variant="secondary" size="md" fullWidth onPress={() => setConfirming(true)} />
        </>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.ink.ink900, borderColor: color.ink.ink900, gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tag: { backgroundColor: color.accent, borderRadius: 999, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  dim: { opacity: 0.85 },
  row: { flexDirection: 'row', gap: space.sm },
  flex: { flex: 1 },
});
