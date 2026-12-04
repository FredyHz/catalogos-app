import { B, SCRIPT_FONTS } from './kit';

export interface Content {
  name?: string;      // nombre del negocio (se sustituye con el Kit de Marca)
  kicker?: string;    // etiqueta pequeña superior
  title: string;
  sub?: string;
  body?: string;
  cta?: string;
  price?: string;
  old?: string;
  badge?: string;
  pct?: string;       // número grande (descuento, cifra, día…)
  date?: string;
  place?: string;
  contact?: string;
  foot?: string;
  items?: string[][]; // [título, detalle, precio?]
  list?: string[];
}
export type LayoutFn = (b: B, c: Content) => void;

/** Botón redondeado con texto centrado. */
export function button(b: B, x: number, y: number, w: number, h: number, label: string, o: { fill?: string; color?: string; r?: number; size?: number; font?: string } = {}) {
  const size = o.size ?? Math.max(10, h * 0.38);
  b.rect(x, y, w, h, { fill: o.fill ?? 'accent', r: o.r ?? h / 2 });
  b.text(label, x, y + (h - size * 1.2) / 2, w, { size, font: o.font ?? 'b', weight: 700, color: o.color ?? 'onAccent', align: 'center', upper: true, ls: size * 0.08, fit: h * 0.9, min: 8 });
}
/** Nombre del negocio (sustituible por la marca). */
export function nameTag(b: B, c: Content, x: number, y: number, w: number, o: { size?: number; color?: string; align?: 'left' | 'center' | 'right'; font?: string; ls?: number } = {}) {
  // Con tipografías caligráficas el nombre en mayúsculas no se lee: se usa la fuente de texto.
  if (!o.font && SCRIPT_FONTS.has(b.fonts.d)) o = { ...o, font: 'b' };
  return b.text(c.name ?? 'TU NEGOCIO', x, y, w, { size: o.size ?? b.u * 3.4, font: o.font ?? 'd', weight: 800, color: o.color ?? 'text', align: o.align ?? 'left', upper: true, ls: o.ls ?? 2, role: 'name', fit: (o.size ?? b.u * 3.4) * 1.4 });
}
export function contactLine(b: B, c: Content, x: number, y: number, w: number, o: { color?: string; align?: 'left' | 'center' | 'right'; size?: number } = {}) {
  if (!c.contact) return 0;
  return b.text(c.contact, x, y, w, { size: o.size ?? b.u * 2.7, font: 'b', color: o.color ?? 'muted', align: o.align ?? 'left', ls: 0.5, fit: (o.size ?? b.u * 2.7) * 2.6 });
}
/** Estrellas de valoración. */
export function stars(b: B, cx: number, y: number, n: number, d: number, fill = 'accent') {
  const gap = d * 1.25;
  const x0 = cx - ((n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) b.star(x0 + i * gap, y + d / 2, d, { fill });
}
/** Hilera de puntos decorativos. */
export function dots(b: B, x: number, y: number, cols: number, rows: number, gap: number, d: number, fill = 'accent', op = 0.6) {
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) b.disc(x + q * gap, y + r * gap, d, { fill, op });
}
/** Marcador para el código QR (el usuario inserta el suyo con la herramienta de QR). */
export function qrBox(b: B, x: number, y: number, s: number, o: { fill?: string; ink?: string } = {}) {
  b.rect(x, y, s, s, { fill: o.fill ?? 'white', r: s * 0.06 });
  const p = s * 0.14;
  const sq = s * 0.22;
  for (const [qx, qy] of [[p, p], [s - p - sq, p], [p, s - p - sq]]) {
    b.rect(x + qx, y + qy, sq, sq, { fill: o.ink ?? 'black', r: 2 });
    b.rect(x + qx + sq * 0.22, y + qy + sq * 0.22, sq * 0.56, sq * 0.56, { fill: o.fill ?? 'white', r: 1 });
    b.rect(x + qx + sq * 0.36, y + qy + sq * 0.36, sq * 0.28, sq * 0.28, { fill: o.ink ?? 'black' });
  }
  for (let i = 0; i < 9; i++) b.rect(x + s * (0.46 + (i % 3) * 0.13), y + s * (0.46 + Math.floor(i / 3) * 0.13), s * 0.08, s * 0.08, { fill: o.ink ?? 'black' });
}