import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  Checkbox,
  MASCOT_MOODS,
  Mascot,
  SegmentedControl,
  Text,
  TextField,
  color,
  gradeColor,
  space,
  themeColor,
  typography,
  type Grade,
  type TypographyVariant,
} from '@/design';

/** 디자인 시스템 카탈로그 — 토큰과 공통 컴포넌트를 한 화면에서 확인한다 (/catalog) */
export default function Catalog() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text variant="display">디자인 시스템</Text>
      <Text color="textSecondary">먹(ink) · 한지(paper) · 인주(seal)</Text>

      <Section title="마스코트 · 먹물 정령">
        <View style={styles.row}>
          {MASCOT_MOODS.map((mood) => (
            <View key={mood} style={styles.center}>
              <Mascot mood={mood} size={88} />
              <Text variant="caption" color="textSecondary">
                {mood}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title="색상">
        <View style={styles.row}>
          {(['bg', 'surface', 'surfaceMuted', 'primary', 'accent', 'accentSoft', 'textAccent'] as const).map((k) => (
            <Swatch key={k} name={k} hex={color[k]} />
          ))}
        </View>
        <Text variant="heading">테마 축</Text>
        <View style={styles.row}>
          {Object.entries(themeColor).map(([k, hex]) => (
            <Swatch key={k} name={k} hex={hex} />
          ))}
        </View>
      </Section>

      <Section title="타이포그래피">
        {(Object.keys(typography) as TypographyVariant[]).map((v) => (
          <Text key={v} variant={v}>
            {v} · 오늘의 운세
          </Text>
        ))}
      </Section>

      <Section title="버튼">
        <Button label="내 사주 보기" fullWidth />
        <Button label="다시 입력" variant="secondary" fullWidth />
        <Button label="건너뛰기" variant="ghost" />
        <View style={styles.row}>
          <Button label="불러오는 중" loading size="md" />
          <Button label="비활성" disabled size="md" />
        </View>
      </Section>

      <Section title="입력">
        <CatalogInputs />
      </Section>

      <Section title="배지">
        <View style={styles.row}>
          {(Object.keys(gradeColor) as Grade[]).map((g) => (
            <Badge key={g} grade={g} label={`${g}등급`} />
          ))}
        </View>
        <View style={styles.row}>
          <Badge label="시간 입력 시 더 정확해요" tone="accent" />
          <Badge label="19금" tone="inverse" />
          <Badge label="보너스" />
        </View>
      </Section>

      <Section title="카드">
        <Card>
          <Text variant="heading">elevated</Text>
          <Text color="textSecondary">결과 카드, 테마 카드</Text>
        </Card>
        <Card variant="outlined">
          <Text variant="heading">outlined</Text>
          <Text color="textSecondary">입력 폼, 설정 항목</Text>
        </Card>
        <Card variant="muted">
          <Text variant="heading">muted</Text>
          <Text color="textSecondary">보조 정보, 안내 문구</Text>
        </Card>
      </Section>
    </ScrollView>
  );
}

function CatalogInputs() {
  const [text, setText] = useState('');
  const [seg, setSeg] = useState<'a' | 'b' | null>('a');
  const [checked, setChecked] = useState(true);
  return (
    <>
      <TextField label="기본" placeholder="입력해 주세요" value={text} onChangeText={setText} helper="도움말" />
      <TextField label="에러" value="1999.02.29" error="없는 날짜예요" />
      <TextField label="비활성" value="" placeholder="몰라도 괜찮아요" editable={false} />
      <SegmentedControl
        label="세그먼트"
        options={[
          { value: 'a', label: '양력' },
          { value: 'b', label: '음력' },
        ]}
        value={seg}
        onChange={setSeg}
      />
      <Checkbox label="체크박스" checked={checked} onChange={setChecked} />
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}

function Swatch({ name, hex }: { name: string; hex: string }) {
  return (
    <View style={styles.swatch}>
      <View style={[styles.chip, { backgroundColor: hex }]} />
      <Text variant="label">{name}</Text>
      <Text variant="caption" color="textMuted">
        {hex}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { padding: space.xl, gap: space.xxl, maxWidth: 720, width: '100%', alignSelf: 'center' },
  section: { gap: space.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, alignItems: 'center' },
  center: { alignItems: 'center', gap: space.xs },
  swatch: { width: 96, gap: space.xxs },
  chip: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: color.border },
});
