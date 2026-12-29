import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { color, radius, space, typography } from '../tokens';
import { Text } from './Text';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholderTextColor'> & {
  label: string;
  /** 있으면 빨간 테두리 + 아래에 메시지. helper보다 우선 */
  error?: string;
  helper?: string;
};

export function TextField({ label, error, helper, editable = true, onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const message = error ?? helper;
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const { value, onChangeText } = rest;

  // 웹 정적 HTML은 JS보다 먼저 보여서, 그 사이 입력한 글자는 화면에만 있고 상태엔 없다. 처음 한 번 상태로 옮긴다
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const typed = (inputRef.current as unknown as { value?: string } | null)?.value;
    if (typed && typed !== value) onChangeText?.(typed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.wrap}>
      <Text variant="label" color="textSecondary">
        {label}
      </Text>
      <TextInput
        {...rest}
        ref={inputRef}
        editable={editable}
        accessibilityLabel={label}
        accessibilityHint={message}
        aria-invalid={!!error}
        placeholderTextColor={color.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          focused && styles.focused,
          !!error && styles.invalid,
          !editable && styles.disabled,
        ]}
      />
      {message ? (
        <Text
          variant="caption"
          color={error ? 'textAccent' : 'textMuted'}
          accessibilityLiveRegion={error ? 'polite' : 'none'}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  input: {
    ...typography.body,
    color: color.text,
    minHeight: 52,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: color.border,
    backgroundColor: color.surface,
  },
  focused: { borderColor: color.primary },
  invalid: { borderColor: color.accent },
  disabled: { backgroundColor: color.surfaceMuted, color: color.textMuted },
});
