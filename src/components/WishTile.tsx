import { Check } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import type { Wish } from '@/lib/database.types';
import { formatCOP } from '@/lib/format';
import { colors, radius } from '@/theme/tokens';

import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { CategoryTag } from './CategoryTag';
import { WishImage } from './WishImage';

type Props = {
  wish: Wish;
  authorName: string;
  isMine: boolean;
  width: number;
  onPress: () => void;
};

/** Tarjeta del componente "WishTile" de Figma: la foto manda. */
export function WishTile({ wish, authorName, isMine, width, onPress }: Props) {
  const imageSize = width - 16;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        width,
        padding: 8,
        paddingBottom: 12,
        gap: 10,
        borderRadius: radius.md,
        backgroundColor: colors.bgSurface,
        opacity: pressed ? 0.9 : wish.received_at ? 0.6 : 1,
      })}>
      <View>
        <WishImage path={wish.image_path} radius={radius.sm} style={{ width: imageSize, height: imageSize }} />
        <View style={{ position: 'absolute', top: 8, left: 8 }}>
          <CategoryTag category={wish.category} />
        </View>
        {wish.received_at ? (
          <View
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: colors.brand900,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Check size={16} color={colors.textOnBrand} strokeWidth={2} />
          </View>
        ) : null}
      </View>
      <View style={{ paddingHorizontal: 4, gap: 8 }}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {wish.title}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Avatar name={authorName} tone={isMine ? 'me' : 'partner'} size={20} />
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={1} style={{ flex: 1 }}>
            {isMine ? 'Tú' : authorName}
          </AppText>
          {wish.price_estimate != null ? <AppText variant="label">{formatCOP(wish.price_estimate)}</AppText> : null}
        </View>
      </View>
    </Pressable>
  );
}
