/**
 * Tokens de diseño — copia 1:1 de las variables del archivo de Figma "Lista de deseos — UI".
 * Si cambias un valor en Figma, cámbialo aquí con el MISMO nombre.
 */

/** Paletas base (colección "Primitivos" en Figma). */
export const palettes = {
  salvia: { 900: '#2F4A36', 700: '#47684F', 500: '#7C9A80', 100: '#E2EADF', 50: '#F0F4EE' },
  ciruela: { 900: '#4A2340', 700: '#6E3A62', 500: '#A27596', 100: '#F0E3EC', 50: '#F8F1F6' },
  rosa: { 900: '#6B2F3F', 700: '#9B4A5E', 500: '#C98A98', 100: '#F5E1E5', 50: '#FBF1F3' },
} as const;

/** Cambia esta línea para cambiar el tema de toda la app: 'salvia' | 'ciruela' | 'rosa'. */
export const THEME: keyof typeof palettes = 'salvia';
const brand = palettes[THEME];

/** Colores semánticos (colección "Color" en Figma). */
export const colors = {
  brand900: brand[900],
  brand700: brand[700],
  brand500: brand[500],
  brand100: brand[100],
  brand50: brand[50],

  bgCanvas: '#F3F3F0',
  bgSurface: '#FFFFFF',
  bgMuted: '#EAEAE6',

  textPrimary: '#151515',
  textSecondary: '#6A6A66',
  textTertiary: '#A2A29D',
  textOnBrand: '#FFFFFF',

  danger: '#B3261E',
} as const;

/** Colores por categoría: cada una tiene su lugar y su color. */
export const categoryColors = {
  necesario: { fg: '#3C5A73', bg: '#E4EBF1' },
  importante: { fg: '#9A6418', bg: '#F6ECDB' },
  capricho: { fg: '#A8446A', bg: '#F6E3EA' },
} as const;

/** Colección "Tokens" en Figma. */
export const radius = { sm: 10, md: 16, lg: 24, full: 999 } as const;
export const space = { 4: 4, 8: 8, 12: 12, 16: 16, 20: 20, 24: 24, 32: 32 } as const;

/** Margen lateral de todas las pantallas (Figma: 20 px). */
export const SCREEN_PADDING = 20;
