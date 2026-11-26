import { TextInput, View, type TextInputProps } from 'react-native';

import { colors, radius } from '@/theme/tokens';
import { typography } from '@/theme/typography';

import { AppText } from './AppText';

type Props = TextInputProps & { label: string; hint?: string };

export function TextField({ label, hint, multiline, style, ...rest }: Props) {
  return (
    <View style={{ gap: 8 }}>
      <AppText variant="label" color={colors.textSecondary}>
        {label}
      </AppText>
      <TextInput
        {...rest}
        multiline={multiline}
        placeholderTextColor={colors.textTertiary}
        style={[
          typography.body,
          {
            color: colors.textPrimary,
            backgroundColor: colors.bgSurface,
            borderRadius: radius.md,
            paddingHorizontal: 16,
            paddingVertical: 15,
            minHeight: multiline ? 88 : 52,
            textAlignVertical: multiline ? 'top' : 'center',
          },
          style,
        ]}
      />
      {hint ? (
        <AppText variant="caption" color={colors.textTertiary}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
