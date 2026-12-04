// Constructor de plantillas de StyleFreds.
// Todo lo que dibuja aquí son elementos REALES del editor (rect, circle, text, icon, image…),
// no imágenes planas. Cada color guarda el "token" que lo originó (primary, accent, onPrimary…)
// para que el Kit de Marca pueda recolorear la plantilla respetando su intención de diseño.
import { FONT_LIBRARY } from '../fontData';
import { mix, onColor } from './color';

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */
export interface TplElement {
  id: string;
  type: string;
  x: number; y: number;
  width?: number; height?: number;
  rotation?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: number;
  italic?: boolean;
  uppercase?: boolean;
  lineHeight?: number;
  letterSpacing?: number;
  align?: string;
  fill?: string;
  src?: string;
  originalSrc?: string;
  opacity?: number;
  cornerRadius?: number;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  shapeId?: string;
  fit?: 'stretch' | 'fill';
  fillType?: 'solid' | 'linear' | 'radial';
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
  placeholder?: boolean;
  /** Tokens de color/rol con los que se construyó (para el Kit de Marca). */
  tk?: Record<string, string>;
}

export interface PageBg {
  fill?: string;
  fillType?: 'solid' | 'linear' | 'radial';
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
  tk?: Record<string, string>;
}

export interface Palette {
  bg: string; surface: string; text: string; muted: string;
  primary: string; secondary: string; accent: string; alert: string;
}

export interface Format {
  id: string; label: string; w: number; h: number;
  /** Medidas de salida (px) que se muestran al usuario. */
  outW: number; outH: number; note?: string;
}

export interface CanvasSize { w: number; h: number; ratio?: number }

export interface LogoSlot { x: number; y: number; w: number; h: number; align?: 'left' | 'center' | 'right' }

export interface BuiltTemplate { elements: TplElement[]; bg: PageBg; logo?: LogoSlot }

/* ------------------------------------------------------------------ */
/* Formatos                                                            */
/* ------------------------------------------------------------------ */
export const FORMATS: Format[] = [
  { id: 'square', label: 'Cuadrado', w: 800, h: 800, outW: 1080, outH: 1080 },
  { id: 'story', label: 'Historia vertical', w: 540, h: 960, outW: 1080, outH: 1920 },
  { id: 'horizontal', label: 'Publicación horizontal', w: 800, h: 420, outW: 1200, outH: 630 },
  { id: 'flyer', label: 'Flyer vertical', w: 720, h: 900, outW: 1080, outH: 1350 },
  { id: 'poster', label: 'Poster vertical', w: 540, h: 960, outW: 1080, outH: 1920 },
  { id: 'a4v', label: 'A4 vertical', w: 595, h: 842, outW: 1190, outH: 1684, note: '210 × 297 mm' },
  { id: 'a4h', label: 'A4 horizontal', w: 842, h: 595, outW: 1684, outH: 1190, note: '297 × 210 mm' },
  { id: 'card', label: 'Tarjeta de presentación', w: 700, h: 400, outW: 1050, outH: 600, note: '3.5 × 2 in' },
  { id: 'slide', label: 'Portada de presentación', w: 960, h: 540, outW: 1920, outH: 1080 },
  { id: 'pano', label: 'Panorámico', w: 1000, h: 340, outW: 3000, outH: 1020 },
  { id: 'classic', label: 'Lienzo clásico', w: 800, h: 600, outW: 1600, outH: 1200 },
];
export const FORMAT_BY_ID: Record<string, Format> = Object.fromEntries(FORMATS.map((f) => [f.id, f]));
export const CUSTOM_FORMAT_ID = 'custom';

export const sizeOfFormat = (f: Format): CanvasSize => ({ w: f.w, h: f.h, ratio: +(f.outW / f.w).toFixed(4) });
export const orientationOf = (w: number, h: number): 'Vertical' | 'Horizontal' | 'Cuadrado' =>
  h > w * 1.06 ? 'Vertical' : w > h * 1.06 ? 'Horizontal' : 'Cuadrado';

/* ------------------------------------------------------------------ */
/* Paletas                                                             */
/* ------------------------------------------------------------------ */
const pal = (bg: string, surface: string, text: string, muted: string, primary: string, secondary: string, accent: string, alert = '#E11D2E'): Palette =>
  ({ bg, surface, text, muted, primary, secondary, accent, alert });

export const PALETTES = {
  grafitoVioleta: pal('#11131D', '#202538', '#F8FAFC', '#A1A1B5', '#7C3AED', '#4C1D95', '#F0ABFC'),
  negroDorado: pal('#0B0B0C', '#1A1A1D', '#F5E9C8', '#A89B73', '#D4AF37', '#8A6E1F', '#F5D77A'),
  azulCorp: pal('#FFFFFF', '#EAF0FB', '#0F2342', '#5B6B85', '#1D4ED8', '#0B2A6F', '#38BDF8'),
  verdeCrema: pal('#F6F1E4', '#E9E2CC', '#1F3A2B', '#6C7A68', '#2F6B4F', '#1B4332', '#D9A441'),
  rosaRojo: pal('#FFF1F2', '#FFE0E4', '#4A0D1C', '#9B6070', '#E11D48', '#9F1239', '#FB7185'),
  naranjaAmarillo: pal('#FFF8E1', '#FFE9B0', '#3B1F00', '#8A6A3A', '#F97316', '#C2410C', '#FACC15'),
  azulElectrico: pal('#05070F', '#0E1530', '#EAF2FF', '#8A9BC4', '#2563FF', '#0B1F5C', '#22D3EE'),
  pastelLila: pal('#FBF7FF', '#EFE6FB', '#3B2A57', '#8C7BA8', '#B79CED', '#8F7BD6', '#FFC6D9'),
  pastelMenta: pal('#F2FBF7', '#DDF3EA', '#1E4D43', '#6E9A8F', '#7FD1B9', '#3FA58B', '#FFD6A5'),
  tierra: pal('#F3E9DC', '#E6D3BC', '#3E2C1C', '#8A7461', '#A0522D', '#6B4226', '#D4A373'),
  vibrante: pal('#FFFFFF', '#FFF0F6', '#14121F', '#6F6B80', '#FF3D81', '#7C4DFF', '#FFD400'),
  tech: pal('#0A0F1C', '#131B30', '#E6F1FF', '#8093B5', '#00E0B8', '#0A84FF', '#7C5CFF'),
  calidoComida: pal('#FFF4E0', '#FFE3B8', '#3A1A0A', '#8C6B4A', '#D9480F', '#A61E00', '#F59F00'),
  corpGris: pal('#F4F5F7', '#E5E7EB', '#1F2937', '#6B7280', '#0F766E', '#134E4A', '#F59E0B'),
  rojoNegro: pal('#111111', '#1E1E1E', '#FFFFFF', '#B5B5B5', '#E10600', '#7A0000', '#FFD100'),
  marinoDorado: pal('#0E1B33', '#16294A', '#F4F1EA', '#9FB0CC', '#C9A24B', '#1B2E54', '#E8D3A0'),
  minimal: pal('#FAFAF8', '#EDEDE8', '#1A1A1A', '#7A7A75', '#1A1A1A', '#6B6B6B', '#C8553D'),
  oliva: pal('#EDEFE3', '#DDE2C8', '#2D3319', '#707A55', '#6B7F2A', '#3F4C16', '#E0A526'),
  coralTurquesa: pal('#FFF5F0', '#FFE3D8', '#102B33', '#5F7C84', '#FF6B57', '#0E8A8A', '#FFC857'),
  vino: pal('#2A0F18', '#3E1826', '#FBEAEA', '#C79AA3', '#B33A52', '#6B1E32', '#F2C6A0'),
  azulCielo: pal('#EAF6FF', '#D3EAFB', '#0B3558', '#5F86A6', '#2E9BE6', '#0B5CAD', '#FFD166'),
  neonRetro: pal('#1B0B3A', '#2A1560', '#FFFFFF', '#B7A6E8', '#FF2E97', '#5B2BFF', '#FFE14D'),
  vintage: pal('#F2E6CF', '#E5D3AE', '#3B2A1A', '#85705A', '#B5392F', '#2E5A57', '#D8A84A'),
  limaJuvenil: pal('#101410', '#1C241C', '#F4FFE0', '#9DB08A', '#B6F500', '#1F8A4C', '#FF6BD6'),
  rosaPastel: pal('#FFF0F5', '#FFDDE9', '#5A2A3C', '#A9788A', '#F28DB2', '#D45D8A', '#FFD3A8'),
  cafe: pal('#2B1D14', '#3D2A1D', '#F6E7D5', '#BFA68D', '#C98B4B', '#7A4A25', '#F2D7A6'),
  salud: pal('#F0FAF9', '#D6F1EE', '#0F3D3E', '#5E8F90', '#14B8A6', '#0E7490', '#FDBA74'),
  papel: pal('#FFFFFF', '#F3F4F6', '#111827', '#6B7280', '#111827', '#374151', '#2563EB'),
  noche: pal('#0F1226', '#1A1F3F', '#F1F3FF', '#9AA2D6', '#6C7BFF', '#2D3A9E', '#FFB86B'),
} satisfies Record<string, Palette>;
export type PaletteKey = keyof typeof PALETTES;

/* ------------------------------------------------------------------ */
/* Parejas tipográficas (d = títulos, b = texto)                        */
/* ------------------------------------------------------------------ */
export const FONT_PAIRS = {
  editorial: { d: 'Playfair Display', b: 'Lato' },
  impacto: { d: 'Bebas Neue', b: 'Montserrat' },
  clasica: { d: 'Cinzel', b: 'Lora' },
  moderna: { d: 'Poppins', b: 'Inter' },
  fatface: { d: 'Abril Fatface', b: 'Poppins' },
  fuerte: { d: 'Anton', b: 'Open Sans' },
  serifSuave: { d: 'DM Serif Display', b: 'DM Sans' },
  bodoni: { d: 'Bodoni Moda', b: 'Josefin Sans' },
  caligrafia: { d: 'Great Vibes', b: 'Montserrat' },
  divertida: { d: 'Pacifico', b: 'Nunito' },
  geometrica: { d: 'Righteous', b: 'Poppins' },
  condensada: { d: 'Oswald', b: 'Roboto' },
  garamond: { d: 'Cormorant Garamond', b: 'Montserrat' },
  shrikhand: { d: 'Shrikhand', b: 'Poppins' },
  grotesk: { d: 'Space Grotesk', b: 'Inter' },
  arcade: { d: 'Bungee', b: 'Roboto Mono' },
  staat: { d: 'Staatliches', b: 'Work Sans' },
  redonda: { d: 'Fredoka', b: 'Nunito' },
  yeseva: { d: 'Yeseva One', b: 'Lato' },
  lobster: { d: 'Lobster', b: 'Open Sans' },
  slab: { d: 'Alfa Slab One', b: 'Roboto' },
  negra: { d: 'Archivo Black', b: 'Archivo' },
  maquina: { d: 'Special Elite', b: 'Courier Prime' },
  western: { d: 'Rye', b: 'Lora' },
  fina: { d: 'Josefin Sans', b: 'Lato' },
  manuscrita: { d: 'Caveat', b: 'Montserrat' },
  sacramento: { d: 'Sacramento', b: 'Lato' },
  manrope: { d: 'Manrope', b: 'Manrope' },
  jakarta: { d: 'Plus Jakarta Sans', b: 'Plus Jakarta Sans' },
  libre: { d: 'Libre Baskerville', b: 'Source Sans 3' },
  tangerine: { d: 'Tangerine', b: 'Lora' },
  amatic: { d: 'Amatic SC', b: 'Nunito' },
  comfortaa: { d: 'Comfortaa', b: 'Nunito' },
  poiret: { d: 'Poiret One', b: 'Josefin Sans' },
  spectral: { d: 'Spectral', b: 'Inter' },
  prata: { d: 'Prata', b: 'Montserrat' },
  graduate: { d: 'Graduate', b: 'Roboto Slab' },
  jetbrains: { d: 'JetBrains Mono', b: 'Inter' },
} satisfies Record<string, { d: string; b: string }>;
export type FontPairKey = keyof typeof FONT_PAIRS;

/* ------------------------------------------------------------------ */
/* Medición aproximada de texto (para ajustar títulos sin desbordar)    */
/* ------------------------------------------------------------------ */
const NARROW = new Set(['Bebas Neue', 'Anton', 'Oswald', 'Staatliches', 'Teko', 'Amatic SC', 'Barlow Condensed', 'Poiret One', 'Tangerine', 'Great Vibes', 'Sacramento', 'Caveat', 'Josefin Sans']);
const WIDE = new Set(['Playfair Display', 'Bodoni Moda', 'Libre Baskerville', 'Abril Fatface', 'DM Serif Display', 'Yeseva One', 'Prata', 'Archivo Black', 'Bungee', 'Righteous', 'Alfa Slab One', 'Shrikhand', 'Cinzel', 'Montserrat', 'Poppins', 'Rye', 'Graduate', 'Fredoka', 'Pacifico', 'Comfortaa', 'Space Grotesk']);
const MONO = new Set(['Special Elite', 'Courier Prime', 'JetBrains Mono', 'Roboto Mono']);
const CAPS_ONLY = new Set(['Bebas Neue', 'Staatliches', 'Bungee']);
export const SCRIPT_FONTS = new Set(['Great Vibes', 'Sacramento', 'Tangerine', 'Pacifico', 'Lobster', 'Caveat', 'Allura', 'Alex Brush', 'Parisienne', 'Dancing Script', 'Satisfy', 'Kalam']);
export function widthFactor(font: string): number {
  if (MONO.has(font)) return 0.6;
  if (NARROW.has(font)) return 0.42;
  if (WIDE.has(font)) return 0.66;
  return 0.54;
}
export function wrapCount(str: string, size: number, boxW: number, font: string, ls = 0, upper = false): { lines: number; widest: number } {
  const f = widthFactor(font) * (upper && !CAPS_ONLY.has(font) ? 1.14 : 1) * 1.04;
  const cw = size * f + ls;
  let lines = 0;
  let widest = 0;
  for (const para of str.split('\n')) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { lines += 1; continue; }
    let cur = 0;
    let n = 1;
    for (const w of words) {
      const ww = w.length * cw;
      widest = Math.max(widest, ww);
      if (cur === 0) cur = ww;
      else if (cur + cw + ww <= boxW) cur += cw + ww;
      else { n += 1; cur = ww; }
    }
    lines += n;
  }
  return { lines, widest };
}

/* ------------------------------------------------------------------ */
/* Resolución de tokens                                                */
/* ------------------------------------------------------------------ */
export const REACTIVE_TOKENS = new Set(['primary', 'secondary', 'accent', 'onPrimary', 'onSecondary', 'onAccent']);

export function resolveToken(tok: string, p: Palette): string {
  if (tok.startsWith('#')) return tok;
  switch (tok) {
    case 'white': return '#FFFFFF';
    case 'black': return '#0B0B0F';
    case 'onPrimary': return onColor(p.primary);
    case 'onSecondary': return onColor(p.secondary);
    case 'onAccent': return onColor(p.accent);
    case 'onBg': return onColor(p.bg);
    case 'onSurface': return onColor(p.surface);
    default: return (p as any)[tok] || tok;
  }
}

/* ------------------------------------------------------------------ */
/* Imagen de relleno (marcador para que el usuario ponga su foto)        */
/* ------------------------------------------------------------------ */
export function photoSvg(w: number, h: number, c1: string, c2: string, fg: string): string {
  const k = Math.max(w, h) > 480 ? 480 / Math.max(w, h) : 1;
  const W = Math.max(40, Math.round(w * k));
  const H = Math.max(40, Math.round(h * k));
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#g)"/>` +
    `<g fill="${fg}" opacity=".5"><circle cx="${Math.round(W * 0.72)}" cy="${Math.round(H * 0.3)}" r="${Math.round(Math.min(W, H) * 0.09)}"/>` +
    `<path d="M0 ${H} L${Math.round(W * 0.28)} ${Math.round(H * 0.5)} L${Math.round(W * 0.5)} ${Math.round(H * 0.78)} L${Math.round(W * 0.68)} ${Math.round(H * 0.56)} L${W} ${H} Z"/></g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

/* ------------------------------------------------------------------ */
/* Constructor                                                         */
/* ------------------------------------------------------------------ */
type Tok = string;
export interface ShapeOpts {
  fill?: Tok;
  grad?: [Tok, Tok, number?];
  radial?: [Tok, Tok];
  stroke?: Tok; sw?: number;
  op?: number; rot?: number; r?: number;
  sh?: [Tok, number, number?, number?];
}
export interface TextOpts {
  size: number;
  font?: 'd' | 'b' | string;
  weight?: number;
  italic?: boolean;
  color?: Tok;
  grad?: [Tok, Tok, number?];
  align?: 'left' | 'center' | 'right';
  ls?: number; lh?: number;
  upper?: boolean;
  op?: number; rot?: number;
  sh?: [Tok, number, number?, number?];
  stroke?: Tok; sw?: number;
  /** Alto máximo: reduce el tamaño hasta que el texto quepa. */
  fit?: number; min?: number;
  /** Rol especial: 'name' = nombre del negocio (se sustituye con el Kit de Marca). */
  role?: 'name';
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const FONT_MAP = new Map(FONT_LIBRARY.map((f) => [f.name, f]));
export const snapWeight = (font: string, w: number): number => {
  const def = FONT_MAP.get(font);
  if (!def || !def.weights.length) return w;
  if (def.vw) return Math.min(def.vw[1], Math.max(def.vw[0], w));
  return def.weights.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a), def.weights[0]);
};
export const supportsItalic = (font: string) => !!FONT_MAP.get(font)?.italic;

export class B {
  els: TplElement[] = [];
  bg: PageBg = { fill: '#FFFFFF' };
  logoSlot?: LogoSlot;
  readonly u: number;
  private n = 0;
  constructor(public w: number, public h: number, public pal: Palette, public fonts: { d: string; b: string }) {
    this.u = Math.min(w, h) / 100;
  }
  /** Porcentaje del ancho / alto. */
  X = (p: number) => (p * this.w) / 100;
  Y = (p: number) => (p * this.h) / 100;
  col = (t: Tok) => resolveToken(t, this.pal);
  /** Mezcla de dos tokens (resultado fijo, no reactivo a la marca). */
  tint = (a: Tok, b: Tok, t: number) => mix(this.col(a), this.col(b), t);

  private tokens(o: { fill?: Tok; grad?: [Tok, Tok, number?]; radial?: [Tok, Tok]; stroke?: Tok; sh?: [Tok, number, number?, number?]; color?: Tok }) {
    const tk: Record<string, string> = {};
    const add = (k: string, t?: Tok) => { if (t && REACTIVE_TOKENS.has(t)) tk[k] = t; };
    add('f', o.fill ?? o.color); add('s', o.stroke); add('sh', o.sh?.[0]);
    if (o.grad) { add('gs', o.grad[0]); add('ge', o.grad[1]); }
    if (o.radial) { add('gs', o.radial[0]); add('ge', o.radial[1]); }
    return tk;
  }

  private paint(e: TplElement, o: ShapeOpts, defFill?: Tok) {
    if (o.grad) {
      e.fillType = 'linear'; e.gradientStart = this.col(o.grad[0]); e.gradientEnd = this.col(o.grad[1]);
      e.gradientAngle = o.grad[2] ?? 90; e.fill = e.gradientStart;
    } else if (o.radial) {
      e.fillType = 'radial'; e.gradientStart = this.col(o.radial[0]); e.gradientEnd = this.col(o.radial[1]); e.fill = e.gradientStart;
    } else {
      const f = o.fill ?? defFill;
      if (f) e.fill = this.col(f);
    }
    if (o.stroke) { e.strokeColor = this.col(o.stroke); e.strokeWidth = o.sw ?? 2; }
    if (o.sh) {
      e.shadowColor = this.col(o.sh[0]); e.shadowBlur = o.sh[1];
      e.shadowOffsetX = o.sh[2] ?? 0; e.shadowOffsetY = o.sh[3] ?? 0;
    }
    const tk = this.tokens({ ...o, fill: o.fill ?? defFill });
    if (Object.keys(tk).length) e.tk = tk;
  }

  private push(e: TplElement) { this.els.push(e); return e; }
  private base(type: string, x: number, y: number, w: number, h: number, o: ShapeOpts): TplElement {
    const e: TplElement = { id: `${type}-${++this.n}`, type, x: r1(x), y: r1(y), width: r1(w), height: r1(h), rotation: o.rot || 0, opacity: o.op ?? 1 };
    return e;
  }

  setBg(o: { fill?: Tok; grad?: [Tok, Tok, number?]; radial?: [Tok, Tok] }) {
    const e: any = {};
    this.paint(e, o as ShapeOpts);
    this.bg = {
      fill: e.fill, fillType: e.fillType || 'solid', gradientStart: e.gradientStart, gradientEnd: e.gradientEnd,
      gradientAngle: e.gradientAngle, tk: e.tk,
    };
    if (!e.fillType) delete this.bg.gradientStart, delete this.bg.gradientEnd, delete this.bg.gradientAngle;
  }

  rect(x: number, y: number, w: number, h: number, o: ShapeOpts = {}) {
    const e = this.base('rect', x, y, w, h, o);
    this.paint(e, o, o.stroke ? undefined : 'primary');
    if (o.r) e.cornerRadius = r1(o.r);
    return this.push(e);
  }
  /** Óvalo con esquina superior izquierda (x, y) y tamaño (w, h). */
  oval(x: number, y: number, w: number, h: number, o: ShapeOpts = {}) {
    const e = this.base('circle', x, y, w, h, o);
    this.paint(e, o, o.stroke ? undefined : 'primary');
    return this.push(e);
  }
  /** Círculo por centro y diámetro. */
  disc(cx: number, cy: number, d: number, o: ShapeOpts = {}) { return this.oval(cx - d / 2, cy - d / 2, d, d, o); }
  tri(x: number, y: number, w: number, h: number, o: ShapeOpts = {}) {
    const e = this.base('triangle', x, y, w, h, o);
    this.paint(e, o, 'primary');
    return this.push(e);
  }
  star(cx: number, cy: number, d: number, o: ShapeOpts = {}) {
    const e = this.base('star', cx - d / 2, cy - d / 2, d, d, o);
    this.paint(e, o, 'accent');
    return this.push(e);
  }
  line(x: number, y: number, len: number, o: { color?: Tok; sw?: number; rot?: number; op?: number } = {}) {
    const e: TplElement = { id: `line-${++this.n}`, type: 'line', x: r1(x), y: r1(y), width: r1(len), rotation: o.rot || 0, opacity: o.op ?? 1, strokeWidth: o.sw ?? 3 };
    const c = o.color ?? 'accent';
    e.fill = this.col(c);
    if (REACTIVE_TOKENS.has(c)) e.tk = { f: c };
    return this.push(e);
  }
  /** Forma de la biblioteca de 89 formas (por id). Se ubica por esquina superior izquierda. */
  icon(shapeId: string, x: number, y: number, w: number, h: number, o: ShapeOpts = {}) {
    const e = this.base('icon', x, y, w, h, o);
    e.shapeId = shapeId;
    this.paint(e, o, 'accent');
    return this.push(e);
  }
  iconC(shapeId: string, cx: number, cy: number, d: number, o: ShapeOpts = {}) { return this.icon(shapeId, cx - d / 2, cy - d / 2, d, d, o); }

  /** Marcador de foto: imagen real del editor que el usuario reemplaza con "Reemplazar". */
  photo(x: number, y: number, w: number, h: number, o: { r?: number; op?: number; rot?: number; sh?: [Tok, number, number?, number?]; stroke?: Tok; sw?: number; tone?: [Tok, Tok] } = {}) {
    const t1 = o.tone ? this.col(o.tone[0]) : mix(this.pal.primary, this.pal.bg, 0.55);
    const t2 = o.tone ? this.col(o.tone[1]) : mix(this.pal.secondary, this.pal.bg, 0.3);
    const src = photoSvg(w, h, t1, t2, this.pal.bg);
    const e = this.base('image', x, y, w, h, o);
    e.src = src; e.originalSrc = src; e.fit = 'fill'; e.placeholder = true;
    if (o.r) e.cornerRadius = r1(o.r);
    if (o.stroke) { e.strokeColor = this.col(o.stroke); e.strokeWidth = o.sw ?? 2; }
    if (o.sh) { e.shadowColor = this.col(o.sh[0]); e.shadowBlur = o.sh[1]; e.shadowOffsetX = o.sh[2] ?? 0; e.shadowOffsetY = o.sh[3] ?? 0; }
    return this.push(e);
  }

  /** Texto. Devuelve la altura estimada que ocupa (para apilar elementos debajo). */
  text(str: string, x: number, y: number, w: number, o: TextOpts): number {
    // Texto vacío (campo opcional sin contenido): no se crea un elemento invisible.
    if (!str || !str.trim()) return 0;
    const fontName = o.font === 'd' || !o.font ? (o.font === 'd' ? this.fonts.d : this.fonts.b) : o.font === 'b' ? this.fonts.b : o.font;
    const isHead = o.font === 'd';
    const script = SCRIPT_FONTS.has(fontName);
    let size = script ? o.size * 1.15 : o.size;
    const lh = o.lh ?? 1.2;
    const ls = script ? 0 : o.ls ?? 0;
    const upper = script ? false : !!o.upper;
    const weight = snapWeight(fontName, o.weight ?? (isHead ? 700 : 400));
    if (o.fit) {
      const min = o.min ?? Math.max(8, o.size * 0.3);
      for (let guard = 0; guard < 60; guard++) {
        const m = wrapCount(str, size, w, fontName, ls, upper);
        const tooWide = m.widest > w * 1.0;
        if (!tooWide && m.lines * size * lh <= o.fit) break;
        if (size <= min) break;
        size = Math.max(min, size * 0.93);
      }
    }
    const e: TplElement = {
      id: `text-${++this.n}`, type: 'text', x: r1(x), y: r1(y), width: r1(w), text: str,
      fontSize: Math.round(size * 10) / 10, fontFamily: fontName, fontWeight: weight,
      fontStyle: weight >= 600 ? 'bold' : 'normal', lineHeight: lh, letterSpacing: ls,
      align: o.align || 'left', rotation: o.rot || 0, opacity: o.op ?? 1,
    };
    if (o.italic && supportsItalic(fontName)) e.italic = true;
    if (upper) e.uppercase = true;
    const c = o.color ?? 'text';
    const sOpts: ShapeOpts = { fill: c, grad: o.grad, stroke: o.stroke, sw: o.sw, sh: o.sh };
    this.paint(e, sOpts, 'text');
    e.tk = { ...(e.tk || {}) };
    if (isHead) e.tk.font = 'd';
    if (o.role) e.tk.role = o.role;
    if (!Object.keys(e.tk).length) delete e.tk;
    this.push(e);
    const m = wrapCount(str, size, w, fontName, ls, upper);
    return m.lines * size * lh;
  }

  /** Reserva el lugar donde el Kit de Marca colocará el logo. */
  logo(x: number, y: number, w: number, h: number, align: 'left' | 'center' | 'right' = 'left') {
    this.logoSlot = { x: r1(x), y: r1(y), w: r1(w), h: r1(h), align };
  }

  done(): BuiltTemplate { return { elements: this.els, bg: this.bg, logo: this.logoSlot }; }
}