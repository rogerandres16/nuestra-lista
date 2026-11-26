/** "320000" → "$320.000" (pesos colombianos, sin decimales). */
export function formatCOP(value: number | null | undefined): string {
  if (value == null) return '';
  return '$' + Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** "$320.000", "320.000", "320000" → 320000. Vacío → null. */
export function parseCOP(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

/** Primer nombre para mostrar en espacios pequeños. */
export function firstName(name: string | null | undefined): string {
  return (name ?? '').trim().split(/\s+/)[0] ?? '';
}

export function initial(name: string | null | undefined): string {
  return (name ?? '?').trim().charAt(0).toUpperCase() || '?';
}

/** Agrega https:// si el usuario pegó un link sin protocolo. */
export function normalizeUrl(text: string): string | null {
  const t = text.trim();
  if (!t) return null;
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}
