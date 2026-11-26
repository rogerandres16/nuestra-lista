import { Image } from 'expo-image';
import { ImageIcon } from 'lucide-react-native';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useImageUrl } from '@/features/wishes/queries';
import { colors } from '@/theme/tokens';

type Props = {
  path: string | null | undefined;
  /** URI local (foto recién elegida, antes de subirla). Tiene prioridad sobre path. */
  localUri?: string | null;
  style?: StyleProp<ViewStyle>;
  radius?: number;
};

export function WishImage({ path, localUri, style, radius = 0 }: Props) {
  const { data: url } = useImageUrl(localUri ? null : path);
  const source = localUri ?? url;
  return (
    <View style={[{ backgroundColor: colors.brand50, borderRadius: radius, overflow: 'hidden' }, style]}>
      {source ? (
        <Image source={{ uri: source }} style={{ flex: 1 }} contentFit="cover" transition={200} />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ImageIcon size={28} color={colors.brand500} strokeWidth={1.4} />
        </View>
      )}
    </View>
  );
}
