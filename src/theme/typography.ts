import type { TextStyle } from 'react-native';

/**
 * Estilos de texto de Figma (Plus Jakarta Sans).
 * En React Native el peso se elige con la familia (cada peso es un archivo de fuente),
 * por eso no se usa fontWeight.
 */
export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const typography = {
  display: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  title: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  headline: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16 },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  price: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 22, letterSpacing: -0.3 },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
