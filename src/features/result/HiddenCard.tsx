import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Text, color, space } from '@/design';

/**
 * 19금 보너스 카드(변태력)의 뒷면. 결과 화면 보너스 카드 자리에 덮인 채로 놓이고,
 * 성인 확인을 거쳐야 뒤집힌다. 웹에선 Alert가 동작하지 않아 확인도 카드 안에서 한다.
 */
export function HiddenCard({ onReveal }: { onReveal: () => void }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <Card padding="lg" style={styles.card} accessibilityLabel="히든 카드. 19세 이상만 열어볼 수 있어요">
      <View style={styles.head}>
        <Text variant="heading" color="textInverse">
          🔒 히든 카드
        </Text>
        <View style={styles.tag}>
          <Text variant="caption" color="textInverse">
            19금
          </Text>
        </View>
      </View>
      {confirming ? (
        <>
          <Text variant="bodyStrong" color="textInverse">
            만 19세 이상인가요?
          </Text>
          <Text variant="caption" color="textInverse" style={styles.dim}>
            성적인 농담이 포함된 카드예요. 연 카드는 언제든 다시 덮을 수 있어요.
          </Text>
          <View style={styles.row}>
            <View style={styles.flex}>
              <Button label="아니요" variant="secondary" size="md" fullWidth onPress={() => setConfirming(false)} />
            </View>
            <View style={styles.flex}>
              <Button label="네, 열어볼래요" variant="secondary" size="md" fullWidth onPress={onReveal} />
            </View>
          </View>
        </>
      ) : (
        <>
          <Text color="textInverse" style={styles.dim}>
            아무에게나 보여주지 않는 능력치가 하나 더 있어요.
          </Text>
          <Button label="뒤집어 보기" variant="secondary" size="md" fullWidth onPress={() => setConfirming(true)} />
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
