// Motor del editor de fotos. Todo ocurre en el navegador con <canvas> y cálculo por píxel
// (no usa ctx.filter, así funciona igual en Chrome, Safari y Firefox).

export interface Crop { x: number; y: number; w: number; h: number } // normalizado (0 a 1) sobre la foto ya girada
export type Corner = 'tl' | 'tr' | 'bl' | 'br' | 'center';

export interface Adjust {
  exposure: number;    // -100..100
  brightness: number;
  contrast: number;
  highlights: number;
  shadows: number;
  saturation: number;
  vibrance: number;
  warmth: number;      // frío (-) a cálido (+)
  tint: number;        // verde (-) a magenta (+)
  sharpen: number;     // 0..100
  blur: number;        // 0..100
  vignette: number;    // 0..100
  grain: number;       // 0..100
  fade: number;        // 0..100 (levanta los negros)
  sepia: number;       // 0..100
}

export interface Watermark { text: string; pos: 'tl' | 'tr' | 'bl' | 'br' | 'center'; size: number; opacity: number; color: string }

export interface EditState {
  adjust: Adjust;
  rotate: 0 | 90 | 180 | 270;
  straighten: number;  // -30..30 grados
  flipH: boolean;
  flipV: boolean;
  crop: Crop;
  bgColor: string | null; // relleno para fotos con fondo transparente
  watermark: Watermark | null;
}

export const ZERO_ADJUST: Adjust = {
  exposure: 0, brightness: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, vibrance: 0,
  warmth: 0, tint: 0, sharpen: 0, blur: 0, vignette: 0, grain: 0, fade: 0, sepia: 0,
};
export const FULL_CROP: Crop = { x: 0, y: 0, w: 1, h: 1 };
export const defaultState = (): EditState => ({
  adjust: { ...ZERO_ADJUST }, rotate: 0, straighten: 0, flipH: false, flipV: false, crop: { ...FULL_CROP }, bgColor: null, watermark: null,
});

export interface SliderDef { key: keyof Adjust; label: string; min: number; max: number }
export const BASIC_SLIDERS: SliderDef[] = [
  { key: 'exposure', label: 'Exposición', min: -100, max: 100 },
  { key: 'brightness', label: 'Brillo', min: -100, max: 100 },
  { key: 'contrast', label: 'Contraste', min: -100, max: 100 },
  { key: 'highlights', label: 'Luces', min: -100, max: 100 },
  { key: 'shadows', label: 'Sombras', min: -100, max: 100 },
];
export const COLOR_SLIDERS: SliderDef[] = [
  { key: 'saturation', label: 'Saturación', min: -100, max: 100 },
  { key: 'vibrance', label: 'Intensidad', min: -100, max: 100 },
  { key: 'warmth', label: 'Temperatura', min: -100, max: 100 },
  { key: 'tint', label: 'Matiz', min: -100, max: 100 },
];
export const DETAIL_SLIDERS: SliderDef[] = [
  { key: 'sharpen', label: 'Nitidez', min: 0, max: 100 },
  { key: 'blur', label: 'Desenfoque', min: 0, max: 100 },
  { key: 'vignette', label: 'Viñeta', min: 0, max: 100 },
  { key: 'grain', label: 'Grano', min: 0, max: 100 },
  { key: 'fade', label: 'Desvanecido', min: 0, max: 100 },
  { key: 'sepia', label: 'Sepia', min: 0, max: 100 },
];

// Filtros listos (cada uno solo cambia los ajustes)
export interface Preset { id: string; label: string; adjust: Partial<Adjust> }
export const PRESETS: Preset[] = [
  { id: 'original', label: 'Original', adjust: {} },
  { id: 'vivido', label: 'Vívido', adjust: { contrast: 14, saturation: 26, vibrance: 20, sharpen: 20 } },
  { id: 'calido', label: 'Cálido', adjust: { warmth: 34, tint: 6, brightness: 4, saturation: 8 } },
  { id: 'frio', label: 'Frío', adjust: { warmth: -34, saturation: 6, contrast: 6 } },
  { id: 'dorado', label: 'Dorado', adjust: { warmth: 46, exposure: 8, contrast: 8, saturation: 14, vignette: 20 } },
  { id: 'comida', label: 'Comida', adjust: { warmth: 18, saturation: 28, contrast: 12, shadows: 14, sharpen: 30 } },
  { id: 'producto', label: 'Producto', adjust: { exposure: 10, contrast: 12, highlights: -12, shadows: 18, sharpen: 40 } },
  { id: 'suave', label: 'Suave', adjust: { contrast: -14, brightness: 8, saturation: -8, fade: 14, blur: 6 } },
  { id: 'cine', label: 'Cine', adjust: { contrast: 24, saturation: -12, warmth: -10, tint: 8, vignette: 36, fade: 8 } },
  { id: 'dramatico', label: 'Dramático', adjust: { contrast: 38, saturation: -18, highlights: -22, shadows: -10, vignette: 40, sharpen: 36 } },
  { id: 'clasico', label: 'Clásico', adjust: { sepia: 70, contrast: 8, fade: 16, vignette: 28, grain: 22 } },
  { id: 'byn', label: 'Blanco y negro', adjust: { saturation: -100, contrast: 18, sharpen: 16 } },
  { id: 'bynSuave', label: 'B/N suave', adjust: { saturation: -100, contrast: -6, fade: 18, grain: 14 } },
];

export interface AspectDef { id: string; label: string; ratio: number | null }
export const ASPECTS: AspectDef[] = [
  { id: 'free', label: 'Libre', ratio: null },
  { id: '1:1', label: '1:1 Cuadrada', ratio: 1 },
  { id: '4:5', label: '4:5 Instagram', ratio: 4 / 5 },
  { id: '9:16', label: '9:16 Historia', ratio: 9 / 16 },
  { id: '16:9', label: '16:9 Panorama', ratio: 16 / 9 },
  { id: '4:3', label: '4:3 Foto', ratio: 4 / 3 },
  { id: '3:2', label: '3:2 Cámara', ratio: 3 / 2 },
];

/* ----------------------------- utilidades ----------------------------- */
const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export function adjustIsZero(a: Adjust): boolean {
  return (Object.keys(ZERO_ADJUST) as (keyof Adjust)[]).every((k) => !a[k]);
}

export function newCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** Reduce la imagen para que su lado largo no pase de `max` (y la copia a un canvas). */
export function toCanvas(img: CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number }, max: number): HTMLCanvasElement {
  const iw = (img as any).naturalWidth || (img as any).width;
  const ih = (img as any).naturalHeight || (img as any).height;
  const s = Math.min(1, max / Math.max(iw, ih));
  const c = newCanvas(iw * s, ih * s);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** ¿La imagen tiene partes transparentes? (muestreo rápido) */
export function hasTransparency(c: HTMLCanvasElement): boolean {
  const t = newCanvas(Math.min(64, c.width), Math.min(64, c.height));
  const x = t.getContext('2d')!;
  x.drawImage(c, 0, 0, t.width, t.height);
  const d = x.getImageData(0, 0, t.width, t.height).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
  return false;
}

/** Tamaño de la foto después de girar 90° (sin recorte). */
export function rotatedSize(w: number, h: number, rotate: number) {
  return rotate === 90 || rotate === 270 ? { w: h, h: w } : { w, h };
}

/** Gira, voltea y endereza. Devuelve la foto completa (aún sin recortar). */
export function geometry(src: HTMLCanvasElement, s: EditState): HTMLCanvasElement {
  const { w, h } = rotatedSize(src.width, src.height, s.rotate);
  const out = newCanvas(w, h);
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(w / 2, h / 2);
  // enderezar: se gira y se agranda lo justo para que no queden esquinas vacías
  const th = (Math.abs(s.straighten) * Math.PI) / 180;
  const sc = th ? Math.max(Math.cos(th) + (h / w) * Math.sin(th), Math.cos(th) + (w / h) * Math.sin(th)) : 1;
  ctx.rotate((Math.sign(s.straighten) * th));
  ctx.scale(sc, sc);
  ctx.rotate((s.rotate * Math.PI) / 180);
  ctx.scale(s.flipH ? -1 : 1, s.flipV ? -1 : 1);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return out;
}

function boxBlur(src: Uint8ClampedArray, w: number, h: number, r: number): Uint8ClampedArray {
  if (r < 1) return src.slice() as Uint8ClampedArray;
  const tmp = new Uint8ClampedArray(src.length);
  const out = new Uint8ClampedArray(src.length);
  const win = r * 2 + 1;
  for (let y = 0; y < h; y++) {
    let r0 = 0, g0 = 0, b0 = 0, a0 = 0;
    const row = y * w * 4;
    for (let x = -r; x <= r; x++) { const i = row + Math.min(w - 1, Math.max(0, x)) * 4; r0 += src[i]; g0 += src[i + 1]; b0 += src[i + 2]; a0 += src[i + 3]; }
    for (let x = 0; x < w; x++) {
      const o = row + x * 4;
      tmp[o] = r0 / win; tmp[o + 1] = g0 / win; tmp[o + 2] = b0 / win; tmp[o + 3] = a0 / win;
      const add = row + Math.min(w - 1, x + r + 1) * 4, sub = row + Math.max(0, x - r) * 4;
      r0 += src[add] - src[sub]; g0 += src[add + 1] - src[sub + 1]; b0 += src[add + 2] - src[sub + 2]; a0 += src[add + 3] - src[sub + 3];
    }
  }
  for (let x = 0; x < w; x++) {
    let r0 = 0, g0 = 0, b0 = 0, a0 = 0;
    for (let y = -r; y <= r; y++) { const i = Math.min(h - 1, Math.max(0, y)) * w * 4 + x * 4; r0 += tmp[i]; g0 += tmp[i + 1]; b0 += tmp[i + 2]; a0 += tmp[i + 3]; }
    for (let y = 0; y < h; y++) {
      const o = y * w * 4 + x * 4;
      out[o] = r0 / win; out[o + 1] = g0 / win; out[o + 2] = b0 / win; out[o + 3] = a0 / win;
      const add = Math.min(h - 1, y + r + 1) * w * 4 + x * 4, sub = Math.max(0, y - r) * w * 4 + x * 4;
      r0 += tmp[add] - tmp[sub]; g0 += tmp[add + 1] - tmp[sub + 1]; b0 += tmp[add + 2] - tmp[sub + 2]; a0 += tmp[add + 3] - tmp[sub + 3];
    }
  }
  return out;
}

/** Aplica todos los ajustes de color y detalle sobre un canvas (lo modifica). */
export function applyAdjust(c: HTMLCanvasElement, a: Adjust) {
  if (adjustIsZero(a)) return;
  const ctx = c.getContext('2d')!;
  const W = c.width, H = c.height;
  const img = ctx.getImageData(0, 0, W, H);
  let d = img.data;
  const base = Math.min(W, H);

  // desenfoque (primero, para que lo demás se aplique encima)
  if (a.blur > 0) {
    const r = Math.max(1, Math.round((a.blur / 100) * base * 0.02));
    const b1 = boxBlur(d, W, H, r), b2 = boxBlur(b1, W, H, r);
    img.data.set(b2); d = img.data;
  }

  const expo = Math.pow(2, a.exposure / 100 * 1.5);
  const bri = a.brightness * 1.28;
  const cc = a.contrast * 2.55;
  const cf = (259 * (cc + 255)) / (255 * (259 - cc));
  const sat = 1 + a.saturation / 100;
  const vib = a.vibrance / 100;
  const warm = a.warmth * 0.38, tint = a.tint * 0.3;
  const hi = a.highlights / 100 * 70, sh = a.shadows / 100 * 70;
  const fade = a.fade / 100 * 55;
  const sep = a.sepia / 100;
  const vig = a.vignette / 100;
  const grain = a.grain / 100 * 38;
  const cx = W / 2, cy = H / 2, maxD = Math.sqrt(cx * cx + cy * cy);
  const needSat = a.saturation !== 0 || a.vibrance !== 0;

  for (let y = 0, p = 0; y < H; y++) {
    for (let x = 0; x < W; x++, p += 4) {
      if (d[p + 3] === 0) continue;
      let r = d[p], g = d[p + 1], b = d[p + 2];
      if (a.exposure) { r *= expo; g *= expo; b *= expo; }
      if (a.brightness) { r += bri; g += bri; b += bri; }
      if (a.contrast) { r = cf * (r - 128) + 128; g = cf * (g - 128) + 128; b = cf * (b - 128) + 128; }
      if (a.highlights || a.shadows) {
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        const k = sh * (1 - l) * (1 - l) + hi * l * l;
        r += k; g += k; b += k;
      }
      if (a.warmth || a.tint) { r += warm; b -= warm; g -= tint; r += tint * 0.5; b += tint * 0.5; }
      if (needSat) {
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        let f = sat;
        if (vib) {
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          const s0 = mx ? (mx - mn) / Math.max(1, mx) : 0;
          f *= 1 + vib * (1 - s0);
        }
        r = l + (r - l) * f; g = l + (g - l) * f; b = l + (b - l) * f;
      }
      if (sep) {
        const sr = 0.393 * r + 0.769 * g + 0.189 * b, sg = 0.349 * r + 0.686 * g + 0.168 * b, sb = 0.272 * r + 0.534 * g + 0.131 * b;
        r += (sr - r) * sep; g += (sg - g) * sep; b += (sb - b) * sep;
      }
      if (fade) { r = r * (1 - fade / 255) + fade; g = g * (1 - fade / 255) + fade; b = b * (1 - fade / 255) + fade; }
      if (vig) {
        const dx = x - cx, dy = y - cy;
        const t = Math.sqrt(dx * dx + dy * dy) / maxD;
        const m = 1 - vig * t * t * 1.15;
        r *= m; g *= m; b *= m;
      }
      if (grain) { const n = (Math.random() - 0.5) * grain; r += n; g += n; b += n; }
      d[p] = clamp255(r); d[p + 1] = clamp255(g); d[p + 2] = clamp255(b);
    }
  }

  // nitidez (máscara de enfoque)
  if (a.sharpen > 0) {
    const r = Math.max(1, Math.round(base / 700));
    const bl = boxBlur(d, W, H, r);
    const amt = a.sharpen / 100 * 1.6;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      d[i] = clamp255(d[i] + (d[i] - bl[i]) * amt);
      d[i + 1] = clamp255(d[i + 1] + (d[i + 1] - bl[i + 1]) * amt);
      d[i + 2] = clamp255(d[i + 2] + (d[i + 2] - bl[i + 2]) * amt);
    }
  }
  ctx.putImageData(img, 0, 0);
}

function drawWatermark(c: HTMLCanvasElement, w: Watermark) {
  if (!w.text.trim()) return;
  const ctx = c.getContext('2d')!;
  const base = Math.min(c.width, c.height);
  const size = Math.max(10, (base * w.size) / 100);
  ctx.save();
  ctx.globalAlpha = w.opacity / 100;
  ctx.font = `700 ${size}px Poppins, Arial, sans-serif`;
  ctx.fillStyle = w.color;
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = size * 0.15;
  const m = size * 0.8;
  const tw = ctx.measureText(w.text).width;
  ctx.textBaseline = 'alphabetic';
  let x = m, y = m + size;
  if (w.pos === 'tr') x = c.width - tw - m;
  if (w.pos === 'bl') y = c.height - m;
  if (w.pos === 'br') { x = c.width - tw - m; y = c.height - m; }
  if (w.pos === 'center') { x = (c.width - tw) / 2; y = c.height / 2 + size / 3; }
  ctx.fillText(w.text, x, y);
  ctx.restore();
}

export interface RenderOpts { cropped?: boolean; watermark?: boolean }

/** Resultado final: gira → ajusta → recorta → fondo → marca de agua. */
export function renderEdit(src: HTMLCanvasElement, s: EditState, o: RenderOpts = {}): HTMLCanvasElement {
  const cropped = o.cropped !== false;
  const geo = geometry(src, s);
  applyAdjust(geo, s.adjust);
  let out = geo;
  if (cropped) {
    const c = s.crop;
    const cw = Math.max(1, Math.round(c.w * geo.width)), ch = Math.max(1, Math.round(c.h * geo.height));
    out = newCanvas(cw, ch);
    out.getContext('2d')!.drawImage(geo, Math.round(c.x * geo.width), Math.round(c.y * geo.height), cw, ch, 0, 0, cw, ch);
  }
  if (s.bgColor) {
    const f = newCanvas(out.width, out.height);
    const x = f.getContext('2d')!;
    x.fillStyle = s.bgColor;
    x.fillRect(0, 0, f.width, f.height);
    x.drawImage(out, 0, 0);
    out = f;
  }
  if (o.watermark !== false && s.watermark) drawWatermark(out, s.watermark);
  return out;
}

/** Recorte más grande posible con una proporción dada, centrado. */
export function cropForAspect(gw: number, gh: number, ratio: number | null, from: Crop = FULL_CROP): Crop {
  if (!ratio) return { ...from };
  const cxn = from.x + from.w / 2, cyn = from.y + from.h / 2;
  let w = from.w * gw, h = w / ratio;
  if (h > from.h * gh) { h = from.h * gh; w = h * ratio; }
  const wn = w / gw, hn = h / gh;
  return { x: Math.min(1 - wn, Math.max(0, cxn - wn / 2)), y: Math.min(1 - hn, Math.max(0, cyn - hn / 2)), w: wn, h: hn };
}

/** Mueve / cambia el tamaño del recorte (coordenadas normalizadas). */
export function dragCrop(start: Crop, handle: Corner | 'l' | 'r' | 't' | 'b', dx: number, dy: number, gw: number, gh: number, ratio: number | null): Crop {
  const MIN = 0.06;
  if (handle === 'center') {
    return { ...start, x: Math.min(1 - start.w, Math.max(0, start.x + dx)), y: Math.min(1 - start.h, Math.max(0, start.y + dy)) };
  }
  let l = start.x, t = start.y, r = start.x + start.w, b = start.y + start.h;
  if (handle === 'l' || handle === 'tl' || handle === 'bl') l = Math.min(r - MIN, Math.max(0, l + dx));
  if (handle === 'r' || handle === 'tr' || handle === 'br') r = Math.max(l + MIN, Math.min(1, r + dx));
  if (handle === 't' || handle === 'tl' || handle === 'tr') t = Math.min(b - MIN, Math.max(0, t + dy));
  if (handle === 'b' || handle === 'bl' || handle === 'br') b = Math.max(t + MIN, Math.min(1, b + dy));
  if (ratio && handle.length === 2) {
    // esquina con proporción fija: manda el ancho, el alto se calcula; el lado opuesto es el ancla
    const axn = handle[1] === 'l' ? start.x + start.w : start.x;
    const ayn = handle[0] === 't' ? start.y + start.h : start.y;
    let w = Math.abs((handle[1] === 'l' ? l : r) - axn);
    w = Math.max(MIN, w);
    let h = (w * gw) / ratio / gh;
    const maxW = handle[1] === 'l' ? axn : 1 - axn, maxH = handle[0] === 't' ? ayn : 1 - ayn;
    if (w > maxW) { w = maxW; h = (w * gw) / ratio / gh; }
    if (h > maxH) { h = maxH; w = (h * gh * ratio) / gw; }
    return { x: handle[1] === 'l' ? axn - w : axn, y: handle[0] === 't' ? ayn - h : ayn, w, h };
  }
  return { x: l, y: t, w: r - l, h: b - t };
}
