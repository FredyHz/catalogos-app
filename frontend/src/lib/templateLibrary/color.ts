// Utilidades de color para las plantillas y la aplicación inteligente de marca.

export const isHex = (c?: string | null): c is string => !!c && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.trim());

export function normHex(c: string): string {
  let h = c.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  return '#' + h.toUpperCase();
}

export function toRgb(c: string): [number, number, number] {
  const h = normHex(c).slice(1);
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function toHex(r: number, g: number, b: number): string {
  const x = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return ('#' + x(r) + x(g) + x(b)).toUpperCase();
}

export function luminance(c: string): number {
  const [r, g, b] = toRgb(c).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = toRgb(a);
  const [r2, g2, b2] = toRgb(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}

export const LIGHT = '#FFFFFF';
export const DARK = '#111318';

/** Color de texto legible sobre un fondo dado (blanco o casi negro). */
export function onColor(bg: string): string {
  return contrast(bg, LIGHT) >= contrast(bg, DARK) ? LIGHT : DARK;
}

/** Acerca un color a negro o blanco hasta lograr el contraste mínimo contra un fondo. */
export function ensureContrast(color: string, against: string, min: number): string {
  if (contrast(color, against) >= min) return color;
  const target = luminance(against) > 0.4 ? '#000000' : '#FFFFFF';
  for (let t = 0.1; t <= 1.001; t += 0.1) {
    const c = mix(color, target, t);
    if (contrast(c, against) >= min) return c;
  }
  return onColor(against);
}

export function hsl(c: string): [number, number, number] {
  const [r, g, b] = toRgb(c).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  const d = mx - mn;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (mx === r) h = ((g - b) / d) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, s, l];
}

export const COLOR_FAMILIES = ['Negro', 'Blanco', 'Rojo', 'Naranja', 'Amarillo', 'Verde', 'Azul', 'Violeta', 'Rosa', 'Café'] as const;
export type ColorFamily = (typeof COLOR_FAMILIES)[number];
export const FAMILY_SWATCH: Record<ColorFamily, string> = {
  Negro: '#111318', Blanco: '#F5F5F0', Rojo: '#E11D2E', Naranja: '#F97316', Amarillo: '#FACC15',
  Verde: '#22A06B', Azul: '#2563EB', Violeta: '#7C3AED', Rosa: '#EC4899', Café: '#8B5A2B',
};

/** Familia de color de un tono (para el filtro de color predominante). */
export function colorFamily(c: string): ColorFamily {
  const [h, s, l] = hsl(c);
  if (l < 0.16) return 'Negro';
  if (l > 0.9 && s < 0.5) return 'Blanco';
  if (s < 0.12) return l < 0.5 ? 'Negro' : 'Blanco';
  if (h >= 15 && h < 45 && l < 0.42) return 'Café';
  if (h < 12 || h >= 345) return 'Rojo';
  if (h < 40) return 'Naranja';
  if (h < 68) return 'Amarillo';
  if (h < 170) return 'Verde';
  if (h < 255) return 'Azul';
  if (h < 295) return 'Violeta';
  return 'Rosa';
}