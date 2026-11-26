import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { colors, radius } from '@/theme/tokens';

import { AppText } from './AppText';

type Props = { icon: LucideIcon; title: string; message: string; action?: ReactNode };

export function EmptyState({ icon: Icon, title, message, action }: Props) {
  return (
    <View style={{ alignItems: 'center', gap: 10, paddingVertical: 40, paddingHorizontal: 24 }}>
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: radius.full,
          backgroundColor: colors.brand50,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon size={26} color={colors.brand700} strokeWidth={1.5} />
      </View>
      <AppText variant="headline" align="center">
        {title}
      </AppText>
      <AppText variant="body" color={colors.textSecondary} align="center">
        {message}
      </AppText>
      {action}
    </View>
  );
}
