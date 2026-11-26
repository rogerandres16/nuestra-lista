import { Pressable } from 'react-native';

import { colors, radius } from '@/theme/tokens';

import { AppText } from './AppText';

type Props = { label: string; active?: boolean; onPress?: () => void; small?: boolean };

export function Pill({ label, active = false, onPress, small = false }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => ({
        paddingHorizontal: small ? 12 : 16,
        paddingVertical: small ? 6 : 8,
        borderRadius: radius.full,
        backgroundColor: active ? colors.brand900 : colors.bgSurface,
        opacity: pressed ? 0.85 : 1,
      })}>
      <AppText variant={small ? 'label' : 'bodyMedium'} color={active ? colors.textOnBrand : colors.textSecondary}>
        {label}
      </AppText>
    </Pressable>
  );
}
