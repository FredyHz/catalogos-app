// Cargador de tipografías de StyleFreds.
// - Carga bajo demanda con Google Fonts CSS API (una sola vez por fuente/variante).
// - Caché y deduplicación de solicitudes.
// - Notifica cuando una fuente termina de cargar para que el lienzo se vuelva a medir.
import { FONT_LIBRARY, FontDef } from './fontData';

const BY_NAME = new Map<string, FontDef>(FONT_LIBRARY.map((f) => [f.name, f]));
export const getFontDef = (name?: string) => (name ? BY_NAME.get(name) : undefined);

const FALLBACK: Record<string, string> = {
  'Sans Serif': 'sans-serif',
  Serif: 'serif',
  Monoespaciadas: 'monospace',
  Manuscritas: 'cursive',
  Decorativas: 'sans-serif',
};
export function fallbackFor(name?: string) {
  const d = getFontDef(name);
  if (!d) return 'sans-serif';
  for (const c of d.cats) if (FALLBACK[c]) return FALLBACK[c];
  return 'sans-serif';
}
// Valor para ctx.font / CSS: con alternativa genérica mientras se descarga.
export const cssFamily = (name?: string) => `"${name || 'Poppins'}", ${fallbackFor(name || 'Poppins')}`;

/* ---------- Estado y suscripciones ---------- */
type Listener = () => void;
const listeners = new Set<Listener>();
const loaded = new Set<string>();      // claves ya cargadas
const failed = new Set<string>();      // familias que no se pudieron cargar
const pending = new Map<string, Promise<boolean>>(); // deduplicación

export function subscribeFonts(cb: Listener) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}
const emit = () => listeners.forEach((l) => { try { l(); } catch { /* noop */ } });

export const isFontFailed = (name: string) => failed.has(name);
export const isFontLoaded = (name: string, preview = false) => {
  const d = getFontDef(name);
  if (!d || d.system) return !!d;
  return loaded.has(`${name}|${preview ? 'p' : 'e'}|`) || [...loaded].some((k) => k.startsWith(`${name}|`));
};

/* ---------- URL de Google Fonts ---------- */
const nearest = (arr: number[], w: number) => arr.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a), arr[0]);

export function googleCssUrl(def: FontDef, weights: number[], italic: boolean): string {
  const fam = encodeURIComponent(def.name).replace(/%20/g, '+');
  const base = 'https://fonts.googleapis.com/css2?family=' + fam;
  const useItal = italic && def.italic;
  const ws = [...new Set(weights)].sort((a, b) => a - b);
  const range = def.vw ? `${def.vw[0]}..${def.vw[1]}` : null;
  const single = def.weights.length === 1 && !def.vw;
  if (single && !useItal) return `${base}&display=swap`;
  if (single && useItal) return `${base}:ital@0;1&display=swap`;
  const items: string[] = [];
  const addW = (it: 0 | 1) => {
    if (range) items.push(`${it},${range}`);
    else ws.forEach((w) => items.push(`${it},${w}`));
  };
  if (useItal) { addW(0); addW(1); return `${base}:ital,wght@${items.join(';')}&display=swap`; }
  if (range) return `${base}:wght@${range}&display=swap`;
  return `${base}:wght@${ws.join(';')}&display=swap`;
}

function addLink(url: string, timeout = 10000): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') return resolve(false);
    const existing = document.querySelector<HTMLLinkElement>(`link[data-sf-font="${url}"]`);
    if (existing) {
      if (existing.dataset.done === '1') return resolve(true);
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    link.dataset.sfFont = url;
    const t = window.setTimeout(() => resolve(false), timeout);
    link.onload = () => { window.clearTimeout(t); link.dataset.done = '1'; resolve(true); };
    link.onerror = () => { window.clearTimeout(t); link.remove(); resolve(false); };
    document.head.appendChild(link);
  });
}

export interface EnsureOpts {
  weights?: number[];
  italic?: boolean;
  /** true: carga ligera para la vista previa del selector (solo un peso). */
  preview?: boolean;
  /** Texto real que se dibujará: carga los subconjuntos (acentos, ñ…) necesarios. */
  text?: string;
}

const SAMPLE = 'AaBbCcÁÉÍÓÚÑñ0123';

export function ensureFont(name: string, opts: EnsureOpts = {}): Promise<boolean> {
  const def = getFontDef(name);
  if (!def) {
    // Fuente desconocida (proyecto viejo): se intenta como Google Font, si falla se avisa.
    const guess: FontDef = { name, weights: [400, 700], italic: false, cats: [], styles: [] };
    return loadGoogle(guess, opts);
  }
  if (def.system) return Promise.resolve(true);
  return loadGoogle(def, opts);
}

function loadGoogle(def: FontDef, opts: EnsureOpts): Promise<boolean> {
  const italic = !!opts.italic && def.italic;
  let weights = opts.weights && opts.weights.length ? opts.weights : [400];
  if (opts.preview) weights = [nearest(def.weights, 400)];
  else weights = weights.map((w) => (def.vw ? w : nearest(def.weights, w)));
  const text = opts.text || SAMPLE;
  const key = `${def.name}|${opts.preview ? 'p' : 'e'}|${weights.join(',')}|${italic ? 'i' : 'n'}|${def.vw ? 'v' : 's'}`;
  const textKey = `${key}|${text.length > 400 ? text.slice(0, 400) : text}`;
  if (loaded.has(key) && !opts.text) return Promise.resolve(true);
  const hit = pending.get(textKey);
  if (hit) return hit;

  const p = (async () => {
    const url = googleCssUrl(def, weights, italic);
    const ok = await addLink(url);
    if (!ok) { failed.add(def.name); emit(); return false; }
    try {
      const jobs: Promise<unknown>[] = [];
      for (const w of weights) {
        jobs.push(document.fonts.load(`${italic ? 'italic ' : ''}${w} 32px "${def.name}"`, text));
        if (italic) jobs.push(document.fonts.load(`${w} 32px "${def.name}"`, text));
      }
      const res = await Promise.all(jobs);
      const any = (res as FontFace[][]).some((r) => r.length > 0);
      if (!any) { failed.add(def.name); emit(); return false; }
    } catch {
      failed.add(def.name); emit(); return false;
    }
    failed.delete(def.name);
    loaded.add(key);
    emit();
    return true;
  })();
  pending.set(textKey, p);
  p.finally(() => pending.delete(textKey));
  return p;
}

/* ---------- Estilo para Konva / CSS ---------- */
export interface TextFontProps { fontFamily?: string; fontStyle?: string; fontWeight?: number; italic?: boolean }

export function weightOf(el: TextFontProps): number {
  if (typeof el.fontWeight === 'number') return el.fontWeight;
  return el.fontStyle && el.fontStyle.includes('bold') ? 700 : 400;
}
export const isItalic = (el: TextFontProps) => !!el.italic || (el.fontStyle || '').includes('italic');

/** Cadena de ctx.font: "italic 700", "600", "normal"… compatible con diseños viejos ('bold'/'normal'). */
export function konvaFontStyle(el: TextFontProps): string {
  const w = weightOf(el);
  const it = isItalic(el);
  if (!it && w === 400) return 'normal';
  if (!it && w === 700) return 'bold';
  return `${it ? 'italic ' : ''}${w}`.trim();
}

/** Espacio entre palabras: Konva no lo trae, se simula con espacios finos (hair space). */
export function applyWordSpacing(text: string, px?: number, fontSize = 24) {
  if (!px || px <= 0) return text;
  const n = Math.max(1, Math.round(px / (fontSize * 0.08)));
  return text.replace(/ /g, ' ' + ' '.repeat(n));
}

/* ---------- Utilidades para el editor ---------- */
interface ElLike extends TextFontProps { type?: string; text?: string }

export function usedFonts(elements: ElLike[]) {
  const map = new Map<string, { weights: Set<number>; italic: boolean; text: string }>();
  for (const el of elements) {
    if (el.type !== 'text') continue;
    const name = el.fontFamily || 'Poppins';
    const cur = map.get(name) || { weights: new Set<number>(), italic: false, text: '' };
    cur.weights.add(weightOf(el));
    if (isItalic(el)) cur.italic = true;
    cur.text += el.text || '';
    map.set(name, cur);
  }
  return map;
}

export async function ensureFontsForElements(elements: ElLike[]): Promise<string[]> {
  const used = usedFonts(elements);
  const missing: string[] = [];
  await Promise.all(
    [...used.entries()].map(async ([name, u]) => {
      const ok = await ensureFont(name, { weights: [...u.weights], italic: u.italic, text: u.text + SAMPLE });
      if (!ok) missing.push(name);
    })
  );
  if (typeof document !== 'undefined' && document.fonts?.ready) await document.fonts.ready;
  return missing;
}

/* ---------- Favoritas y recientes (localStorage) ---------- */
const FAV_KEY = 'sf_fonts_fav_v1';
const REC_KEY = 'sf_fonts_recent_v1';
const readList = (k: string): string[] => {
  try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
};
const writeList = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* noop */ } };
export const getFavorites = () => readList(FAV_KEY);
export const getRecents = () => readList(REC_KEY);
export function toggleFavorite(name: string) {
  const f = getFavorites();
  const next = f.includes(name) ? f.filter((x) => x !== name) : [name, ...f];
  writeList(FAV_KEY, next);
  return next;
}
export function pushRecent(name: string) {
  const next = [name, ...getRecents().filter((x) => x !== name)].slice(0, 12);
  writeList(REC_KEY, next);
  return next;
}
export function preloadFavoritesAndRecents() {
  const names = [...new Set([...getFavorites(), ...getRecents()])].slice(0, 16);
  names.forEach((n) => { void ensureFont(n, { preview: true }); });
}