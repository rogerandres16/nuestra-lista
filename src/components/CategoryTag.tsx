import { View } from 'react-native';

import type { WishCategory } from '@/lib/database.types';
import { categoryColors, radius } from '@/theme/tokens';

import { AppText } from './AppText';

export const CATEGORY_LABEL: Record<WishCategory, string> = {
  necesario: 'Necesario',
  importante: 'Importante',
  capricho: 'Capricho',
};
export const CATEGORIES: WishCategory[] = ['necesario', 'importante', 'capricho'];

export function CategoryTag({ category }: { category: WishCategory }) {
  const c = categoryColors[category];
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: radius.full,
        backgroundColor: c.bg,
      }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.fg }} />
      <AppText variant="label" color={c.fg}>
        {CATEGORY_LABEL[category]}
      </AppText>
    </View>
  );
}
