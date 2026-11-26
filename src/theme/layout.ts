import { useWindowDimensions } from 'react-native';

/** A partir de este ancho se usa el diseño de PC: barra lateral y más columnas. */
export const DESKTOP_BREAKPOINT = 900;
export const SIDEBAR_WIDTH = 248;

/** Ancho máximo del contenido según el tipo de pantalla. */
export const CONTENT_WIDTH = {
  form: 560, // login, formularios
  list: 760, // listas (regalos, gustos, perfil)
  wide: 1160, // cuadrícula de inicio, detalle en PC
} as const;
export type ContentWidth = keyof typeof CONTENT_WIDTH;

/** En celular el contenido nunca pasa de esto (tablets en vertical). */
const MOBILE_MAX = 600;

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;
  /** Ancho disponible para el contenido (descontando la barra lateral en PC). */
  const mainWidth = width - (isDesktop ? SIDEBAR_WIDTH : 0);
  const pagePadding = isDesktop ? 32 : 20;
  const maxWidthFor = (kind: ContentWidth) =>
    isDesktop ? CONTENT_WIDTH[kind] : kind === 'wide' ? mainWidth : MOBILE_MAX;
  return { width, height, isDesktop, mainWidth, pagePadding, maxWidthFor };
}
