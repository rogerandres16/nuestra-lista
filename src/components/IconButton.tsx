import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { colors, radius } from '@/theme/tokens';

type Props = {
  icon: LucideIcon;
  onPress?: () => void;
  size?: number;
  background?: string;
  color?: string;
  accessibilityLabel: string;
};

export function IconButton({
  icon: Icon,
  onPress,
  size = 40,
  background = colors.bgSurface,
  color = colors.textPrimary,
  accessibilityLabel,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: radius.full,
        backgroundColor: background,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.8 : 1,
      })}>
      <Icon size={Math.round(size * 0.5)} color={color} strokeWidth={1.6} />
    </Pressable>
  );
}
