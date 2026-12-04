// Aplicación inteligente del Kit de Marca a una plantilla.
// No cambia todos los colores a ciegas: solo recolorea lo que la plantilla marcó como
// "reactivo" (primary / secondary / accent y sus colores de texto "on…"). El rojo de una
// oferta, los blancos, los grises y los fondos neutros conservan su significado.
import { FONT_LIBRARY } from '../fontData';
import { Palette, PALETTES, PaletteKey, TplElement, PageBg, LogoSlot, resolveToken, snapWeight, SCRIPT_FONTS, widthFactor } from './kit';
import { isHex, normHex, ensureContrast, onColor, mix } from './color';
import type { FullTemplate } from './catalog';

export interface BrandKit {
  businessName?: string | null;
  logoUrl?: string | null;
  brandColor?: string | null;
  brandSecondaryColor?: string | null;
  brandAccentColor?: string | null;
  brandFont?: string | null;
}

const FONT_NAMES = new Set(FONT_LIBRARY.map((f) => f.name));

/** Paleta de la plantilla con los colores de marca encima (lo que no se define se conserva). */
export function brandPalette(base: Palette, kit: BrandKit): Palette {
  const primary = isHex(kit.brandColor) ? normHex(kit.brandColor) : base.primary;
  // Sin secundario de marca: se deriva del primario para mantener armonía.
  const secondary = isHex(kit.brandSecondaryColor) ? normHex(kit.brandSecondaryColor) : isHex(kit.brandColor) ? mix(primary, '#000000', 0.35) : base.secondary;
  const accent = isHex(kit.brandAccentColor) ? normHex(kit.brandAccentColor) : isHex(kit.brandSecondaryColor) ? normHex(kit.brandSecondaryColor) : isHex(kit.brandColor) ? mix(primary, '#FFFFFF', 0.45) : base.accent;
  return { ...base, primary, secondary, accent };
}

export interface BrandResult {
  elements: TplElement[];
  bg: PageBg;
  /** Fuente de marca aplicada (si existe en la biblioteca). */
  fontApplied?: string;
  /** Avisos para mostrar al usuario. */
  notes: string[];
}

const COLOR_KEYS: Record<string, keyof TplElement> = { f: 'fill', s: 'strokeColor', sh: 'shadowColor', gs: 'gradientStart', ge: 'gradientEnd' };

/** Recolorea elementos y fondo. Es una función pura: devuelve copias. */
export function applyBrandColors(tpl: FullTemplate, kit: BrandKit): BrandResult {
  const basePal = PALETTES[tpl.meta.palette as PaletteKey];
  const pal = brandPalette(basePal, kit);
  const notes: string[] = [];
  const brandFont = kit.brandFont && FONT_NAMES.has(kit.brandFont) ? kit.brandFont : undefined;
  if (kit.brandFont && !brandFont) notes.push(`La fuente “${kit.brandFont}” no está en la biblioteca; se conservó la de la plantilla.`);

  const bg: PageBg = { ...tpl.bg };
  if (tpl.bg.tk) {
    for (const [k, tok] of Object.entries(tpl.bg.tk)) {
      const prop = COLOR_KEYS[k];
      if (prop) (bg as any)[prop] = resolveToken(tok, pal);
    }
    if (bg.fillType && bg.fillType !== 'solid' && bg.gradientStart) bg.fill = bg.gradientStart;
    delete bg.tk;
  }
  const pageBg = bg.fill || '#FFFFFF';

  const elements = tpl.elements.map((src) => {
    const el: TplElement = { ...src };
    const tk = src.tk;
    if (tk) {
      for (const [k, tok] of Object.entries(tk)) {
        const prop = COLOR_KEYS[k];
        if (!prop) continue;
        let c = resolveToken(tok, pal);
        // Texto de color de marca (no "on…") sobre el fondo de la página: asegura legibilidad.
        if (el.type === 'text' && k === 'f' && !tok.startsWith('on')) c = ensureContrast(c, pageBg, 3);
        (el as any)[prop] = c;
      }
      if (el.fillType && el.fillType !== 'solid' && el.gradientStart) el.fill = el.gradientStart;
    }
    if (el.type === 'text' && tk) {
      // Nombre del negocio.
      if (tk.role === 'name' && kit.businessName && kit.businessName.trim()) el.text = kit.businessName.trim();
      // Tipografía de marca solo en títulos (la fuente de cuerpo se mantiene legible).
      if (tk.font === 'd' && brandFont) {
        const oldF = el.fontFamily || 'Poppins';
        const script = SCRIPT_FONTS.has(brandFont);
        el.fontFamily = brandFont;
        el.fontWeight = snapWeight(brandFont, el.fontWeight ?? 700);
        el.fontStyle = (el.fontWeight ?? 400) >= 600 ? 'bold' : 'normal';
        if (script) { el.uppercase = false; el.letterSpacing = 0; }
        // Mantiene el ancho aproximado del texto original al cambiar de tipografía.
        const ratio = widthFactor(oldF) / widthFactor(brandFont);
        if (ratio < 1 && el.fontSize) el.fontSize = Math.max(8, Math.round(el.fontSize * ratio * 10) / 10);
        if (el.italic && !FONT_LIBRARY.find((f) => f.name === brandFont)?.italic) delete el.italic;
      }
    }
    delete el.tk;
    return el;
  });

  return { elements, bg, fontApplied: brandFont, notes };
}

/** Coloca el logo dentro del espacio reservado por la plantilla, sin deformarlo. */
export function logoElement(slot: LogoSlot, logoSrc: string, natural: { w: number; h: number } | null, onDark: boolean): TplElement {
  const nw = natural?.w || slot.w, nh = natural?.h || slot.h;
  const k = Math.min(slot.w / nw, slot.h / nh);
  const w = Math.round(nw * k * 10) / 10, h = Math.round(nh * k * 10) / 10;
  const align = slot.align || 'left';
  const x = align === 'center' ? slot.x + (slot.w - w) / 2 : align === 'right' ? slot.x + slot.w - w : slot.x;
  const y = slot.y + (slot.h - h) / 2;
  void onDark;
  return { id: `brand-logo-${Date.now()}`, type: 'image', x, y, width: w, height: h, src: logoSrc, originalSrc: logoSrc, rotation: 0, opacity: 1, cornerRadius: 0, fit: 'stretch' };
}

export function loadImageSize(src: string, timeout = 6000): Promise<{ w: number; h: number } | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') return resolve(null);
    const img = new Image();
    const t = window.setTimeout(() => resolve(null), timeout);
    img.onload = () => { window.clearTimeout(t); resolve({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 }); };
    img.onerror = () => { window.clearTimeout(t); resolve(null); };
    img.crossOrigin = 'anonymous';
    img.src = src;
  });
}

export const isDarkColor = (c: string) => onColor(c) === '#FFFFFF';