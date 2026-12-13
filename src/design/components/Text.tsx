import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { color, typography, type TypographyVariant } from '../tokens';

type TextColor = 'text' | 'textSecondary' | 'textMuted' | 'textInverse' | 'textAccent';

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  color?: TextColor;
  align?: TextStyle['textAlign'];
};

/** 앱의 모든 글자는 이 컴포넌트로 쓴다 (react-native의 Text는 lint로 막혀 있음) */
export function Text({ variant = 'body', color: tone = 'text', align, style, ...rest }: TextProps) {
  return <RNText {...rest} style={[typography[variant], { color: color[tone], textAlign: align }, style]} />;
}
