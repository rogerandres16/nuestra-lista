import { Text, type TextProps } from 'react-native';

import { colors } from '@/theme/tokens';
import { typography, type TypographyVariant } from '@/theme/typography';

type Props = TextProps & {
  variant?: TypographyVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
};

export function AppText({ variant = 'body', color = colors.textPrimary, align, style, ...rest }: Props) {
  return <Text {...rest} style={[typography[variant], { color, textAlign: align }, style]} />;
}
