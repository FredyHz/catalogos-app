// Cambios de diseño que afectan a TODO el catálogo: colores, letras y fondos.
// Son funciones puras (no tocan la pantalla): reciben las páginas y devuelven páginas nuevas.

export interface ThemeEl {
  type: string;
  fill?: string;
  fillType?: string;
  gradientStart?: string;
  gradientEnd?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  headerFill?: string;
  headerColor?: string;
  cellFill?: string;
  altFill?: string;
  textColor?: string;
  lineColor?: string;
  fontFamily?: string;
  fontSize?: number;
  isEraser?: boolean;
}
export interface ThemePage {
  elements: ThemeEl[];
  bg?: { fill?: string; fillType?: string; gradientStart?: string; gradientEnd?: string; gradientAngle?: number };
}

/** "#ABC" o "#aabbcc" → "#aabbcc". Cualquier otra cosa (nombres, rgba) se ignora. */
export function normalizeHex(c?: string | null): string | null {
  if (!c || typeof c !== 'string') return null;
  const m = c.trim().toLowerCase().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (!m) return null;
  const h = m[1];
  return '#' + (h.length === 3 ? h.split('').map((x) => x + x).join('') : h);
}

/** Qué campos de color usa un elemento (las fotos no se tocan). */
function colorKeys(el: ThemeEl): string[] {
  if (el.type === 'image' || el.isEraser) return [];
  const keys: string[] = [];
  if (el.type === 'table') {
    keys.push('headerFill', 'headerColor', 'cellFill', 'altFill', 'textColor', 'lineColor');
    return keys;
  }
  if (!el.fillType || el.fillType === 'solid') keys.push('fill');
  else keys.push('gradientStart', 'gradientEnd');
  if ((el.strokeWidth || 0) > 0) keys.push('strokeColor');
  if ((el.shadowBlur || 0) > 0) keys.push('shadowColor');
  return keys;
}

function bgKeys(bg: NonNullable<ThemePage['bg']>): string[] {
  return !bg.fillType || bg.fillType === 'solid' ? ['fill'] : ['gradientStart', 'gradientEnd'];
}

/** Aplica una función a cada color del catálogo. Lo que no cambia conserva el mismo objeto. */
export function mapColors<P extends ThemePage>(pages: P[], fn: (hex: string) => string | null | undefined): P[] {
  const mapObj = <O extends object>(o: O, keys: string[]): O => {
    let out: O | null = null;
    for (const k of keys) {
      const n = normalizeHex((o as any)[k]);
      if (!n) continue;
      const r = fn(n);
      if (r && normalizeHex(r) !== n) {
        if (!out) out = { ...o };
        (out as any)[k] = r;
      }
    }
    return out || o;
  };
  return pages.map((p) => {
    let changed = false;
    const elements = p.elements.map((el) => {
      const next = mapObj(el, colorKeys(el));
      if (next !== el) changed = true;
      return next;
    });
    const bg = p.bg ? mapObj(p.bg, bgKeys(p.bg)) : p.bg;
    if (bg !== p.bg) changed = true;
    return changed ? ({ ...p, elements, bg } as P) : p;
  });
}

/** Colores que usa el catálogo, del más usado al menos usado (los empates conservan el orden en que aparecen). */
export function collectColors(pages: ThemePage[]): { color: string; count: number }[] {
  const counts = new Map<string, number>();
  const add = (c?: string) => {
    const n = normalizeHex(c);
    if (n) counts.set(n, (counts.get(n) || 0) + 1);
  };
  for (const p of pages) {
    if (p.bg) bgKeys(p.bg).forEach((k) => add((p.bg as any)[k]));
    for (const el of p.elements) colorKeys(el).forEach((k) => add((el as any)[k]));
  }
  return [...counts.entries()].map(([color, count]) => ({ color, count })).sort((a, b) => b.count - a.count);
}

/** Cambia un color por otro en todo el catálogo. */
export function replaceColor<P extends ThemePage>(pages: P[], from: string, to: string): P[] {
  const f = normalizeHex(from);
  if (!f) return pages;
  return mapColors(pages, (c) => (c === f ? to : null));
}

// ---------- paletas ----------
export interface Palette { id: string; name: string; primary: string; accent: string; dark: string; light: string; soft: string }

export const PALETTES: Palette[] = [
  { id: 'atardecer', name: 'Atardecer', primary: '#EA580C', accent: '#F59E0B', dark: '#1C1917', light: '#FFF7ED', soft: '#FFEDD5' },
  { id: 'bosque', name: 'Bosque', primary: '#15803D', accent: '#CA8A04', dark: '#14281D', light: '#F0FDF4', soft: '#DCFCE7' },
  { id: 'oceano', name: 'Océano', primary: '#0369A1', accent: '#06B6D4', dark: '#0C1B2E', light: '#F0F9FF', soft: '#E0F2FE' },
  { id: 'uva', name: 'Uva', primary: '#7C3AED', accent: '#EC4899', dark: '#1E1033', light: '#FAF5FF', soft: '#EDE9FE' },
  { id: 'rosa', name: 'Rosa', primary: '#BE185D', accent: '#FB7185', dark: '#2A0A18', light: '#FFF1F2', soft: '#FFE4E6' },
  { id: 'elegante', name: 'Elegante', primary: '#1F2937', accent: '#B8892B', dark: '#111111', light: '#FAF7F2', soft: '#F1E9DC' },
  { id: 'cafe', name: 'Café', primary: '#7C4A2D', accent: '#D4A373', dark: '#2B1B12', light: '#FBF6EF', soft: '#F1E3D3' },
  { id: 'rojo', name: 'Rojo vivo', primary: '#DC2626', accent: '#FACC15', dark: '#1A0B0B', light: '#FEF2F2', soft: '#FEE2E2' },
];

function hsl(hex: string): { h: number; s: number; l: number } {
  const n = normalizeHex(hex) || '#000000';
  const r = parseInt(n.slice(1, 3), 16) / 255, g = parseInt(n.slice(3, 5), 16) / 255, b = parseInt(n.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  return { h: 0, s, l };
}

/** Decide a qué color de la paleta corresponde cada color que ya usa el catálogo. */
export function paletteMapping(pages: ThemePage[], pal: Palette): Map<string, string> {
  const map = new Map<string, string>();
  let chromaticRank = 0;
  for (const { color } of collectColors(pages)) {
    const { s, l } = hsl(color);
    if (l >= 0.93) map.set(color, pal.light);
    else if (l <= 0.18) map.set(color, pal.dark);
    else if (s < 0.12) continue; // grises: se dejan como están
    else if (l >= 0.8) map.set(color, pal.soft);
    else map.set(color, chromaticRank++ % 2 === 0 ? pal.primary : pal.accent);
  }
  return map;
}

export function applyPalette<P extends ThemePage>(pages: P[], pal: Palette): P[] {
  const map = paletteMapping(pages, pal);
  return mapColors(pages, (c) => map.get(c));
}

// ---------- letras ----------
export interface FontPair { id: string; name: string; heading: string; body: string }

export const FONT_PAIRS: FontPair[] = [
  { id: 'moderna', name: 'Moderna', heading: 'Montserrat', body: 'Open Sans' },
  { id: 'refinada', name: 'Refinada', heading: 'Playfair Display', body: 'Lato' },
  { id: 'amigable', name: 'Amigable', heading: 'Fredoka', body: 'Nunito' },
  { id: 'clasica', name: 'Clásica', heading: 'Lora', body: 'Source Sans 3' },
  { id: 'fuerte', name: 'Fuerte', heading: 'Oswald', body: 'Roboto' },
  { id: 'limpia', name: 'Limpia', heading: 'Poppins', body: 'Inter' },
  { id: 'boutique', name: 'Boutique', heading: 'Cormorant Garamond', body: 'Josefin Sans' },
];

/** Los textos grandes (títulos) toman la letra de títulos; todo lo demás, la de lectura. */
export const HEADING_MIN_SIZE = 26;

export function applyFontPair<P extends ThemePage>(pages: P[], pair: FontPair): P[] {
  return pages.map((p) => {
    let changed = false;
    const elements = p.elements.map((el) => {
      if (el.type !== 'text' && el.type !== 'table') return el;
      const family = el.type === 'text' && (el.fontSize || 18) >= HEADING_MIN_SIZE ? pair.heading : pair.body;
      if (el.fontFamily === family) return el;
      changed = true;
      return { ...el, fontFamily: family };
    });
    return changed ? ({ ...p, elements } as P) : p;
  });
}

/** Mismo fondo para todas las hojas. */
export function setAllBackgrounds<P extends ThemePage>(pages: P[], color: string): P[] {
  return pages.map((p) => ({ ...p, bg: { ...(p.bg || {}), fill: color, fillType: 'solid' } }) as P);
}
