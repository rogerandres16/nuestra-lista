import { View } from 'react-native';

import { initial } from '@/lib/format';
import { categoryColors, colors } from '@/theme/tokens';
import { fonts } from '@/theme/typography';

import { AppText } from './AppText';

type Props = {
  name: string | null | undefined;
  /** 'me' usa el color de marca; 'partner' el rosa de la pareja (igual que en Figma). */
  tone: 'me' | 'partner';
  size?: number;
};

export function Avatar({ name, tone, size = 32 }: Props) {
  const bg = tone === 'me' ? colors.brand100 : categoryColors.capricho.bg;
  const fg = tone === 'me' ? colors.brand900 : categoryColors.capricho.fg;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <AppText
        variant="label"
        color={fg}
        style={{ fontFamily: fonts.semibold, fontSize: Math.round(size * 0.4), lineHeight: Math.round(size * 0.5) }}>
        {initial(name)}
      </AppText>
    </View>
  );
}
