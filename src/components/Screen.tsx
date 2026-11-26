import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLayout, type ContentWidth } from '@/theme/layout';
import { colors } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  /** Qué tan ancho puede ser el contenido en pantallas grandes. */
  width?: ContentWidth;
  /** Espacio extra abajo. */
  bottomInset?: number;
  contentStyle?: StyleProp<ViewStyle>;
  background?: string;
};

/** Contenedor de página: márgenes, área segura y ancho máximo centrado (responsive). */
export function Screen({
  children,
  scroll = true,
  width = 'list',
  bottomInset = 24,
  contentStyle,
  background = colors.bgCanvas,
}: Props) {
  const insets = useSafeAreaInsets();
  const { isDesktop, pagePadding, maxWidthFor } = useLayout();
  const frame: ViewStyle = {
    width: '100%',
    maxWidth: maxWidthFor(width),
    alignSelf: 'center',
    paddingHorizontal: pagePadding,
    paddingTop: insets.top + (isDesktop ? 32 : 8),
    paddingBottom: insets.bottom + bottomInset,
  };
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[frame, { gap: 20 }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, frame, contentStyle]}>{children}</View>
      )}
    </KeyboardAvoidingView>
  );
}
