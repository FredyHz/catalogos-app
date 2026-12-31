// Motor del collage: junta 2 a 6 fotos dentro de UNA sola silueta (círculo, corazón, arco, letras...).
// Todo se dibuja en un <canvas>; no necesita servidor. Las coordenadas de las distribuciones van de 0 a 1.

export type Pt = [number, number];
export interface Box { x: number; y: number; w: number; h: number }

/* ------------------------------ siluetas ------------------------------ */
export interface Silhouette {
  id: string;
  name: string;
  /** proporción ancho/alto de la forma */
  aspect: number;
  /** traza la forma dentro del cuadro (sin rellenar) */
  path: (c: CanvasRenderingContext2D, b: Box) => void;
}

// Curva cerrada suave que pasa por los puntos (para las formas orgánicas)
function smoothClosed(c: CanvasRenderingContext2D, pts: Pt[]) {
  const n = pts.length;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(pts[n - 1], pts[0]);
  c.moveTo(start[0], start[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  c.closePath();
}

function blob(radii: number[]): Silhouette['path'] {
  return (c, b) => {
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const pts: Pt[] = radii.map((r, i) => {
      const a = (i / radii.length) * Math.PI * 2 - Math.PI / 2;
      return [cx + Math.cos(a) * r * b.w / 2, cy + Math.sin(a) * r * b.h / 2];
    });
    smoothClosed(c, pts);
  };
}

function poly(points: Pt[]): Silhouette['path'] {
  return (c, b) => {
    points.forEach(([px, py], i) => { const X = b.x + px * b.w, Y = b.y + py * b.h; if (i === 0) c.moveTo(X, Y); else c.lineTo(X, Y); });
    c.closePath();
  };
}

const star = (): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.5 : 0.22;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    out.push([0.5 + Math.cos(a) * r * 1.0, 0.5 + Math.sin(a) * r * 1.0]);
  }
  return out;
};

export const TEXT_SILHOUETTE_ID = 'letras';
export const CUSTOM_SILHOUETTE_ID = 'miforma';

export const SILHOUETTES: Silhouette[] = [
  { id: 'circulo', name: 'Círculo', aspect: 1, path: (c, b) => { c.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, Math.PI * 2); c.closePath(); } },
  { id: 'ovalo', name: 'Óvalo', aspect: 0.72, path: (c, b) => { c.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, Math.PI * 2); c.closePath(); } },
  { id: 'arco', name: 'Arco', aspect: 0.75, path: (c, b) => { const r = b.w / 2; c.moveTo(b.x, b.y + b.h); c.lineTo(b.x, b.y + r); c.arc(b.x + r, b.y + r, r, Math.PI, 0); c.lineTo(b.x + b.w, b.y + b.h); c.closePath(); } },
  { id: 'redondeado', name: 'Cuadro suave', aspect: 1, path: (c, b) => { const r = Math.min(b.w, b.h) * 0.22; c.roundRect(b.x, b.y, b.w, b.h, r); } },
  { id: 'corazon', name: 'Corazón', aspect: 1.06, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0.5), Y(0.95));
    c.bezierCurveTo(X(0.05), Y(0.62), X(-0.02), Y(0.22), X(0.25), Y(0.1));
    c.bezierCurveTo(X(0.4), Y(0.03), X(0.5), Y(0.14), X(0.5), Y(0.26));
    c.bezierCurveTo(X(0.5), Y(0.14), X(0.6), Y(0.03), X(0.75), Y(0.1));
    c.bezierCurveTo(X(1.02), Y(0.22), X(0.95), Y(0.62), X(0.5), Y(0.95));
    c.closePath();
  } },
  { id: 'hexagono', name: 'Hexágono', aspect: 0.9, path: poly([[0.5, 0], [1, 0.25], [1, 0.75], [0.5, 1], [0, 0.75], [0, 0.25]]) },
  { id: 'rombo', name: 'Rombo', aspect: 0.8, path: poly([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]) },
  { id: 'estrella', name: 'Estrella', aspect: 1, path: poly(star()) },
  { id: 'gota', name: 'Gota', aspect: 0.78, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0.5), Y(0));
    c.bezierCurveTo(X(0.62), Y(0.25), X(1), Y(0.45), X(1), Y(0.66));
    c.bezierCurveTo(X(1), Y(0.86), X(0.78), Y(1), X(0.5), Y(1));
    c.bezierCurveTo(X(0.22), Y(1), X(0), Y(0.86), X(0), Y(0.66));
    c.bezierCurveTo(X(0), Y(0.45), X(0.38), Y(0.25), X(0.5), Y(0));
    c.closePath();
  } },
  { id: 'hoja', name: 'Hoja', aspect: 0.8, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0), Y(1));
    c.bezierCurveTo(X(-0.05), Y(0.4), X(0.45), Y(0), X(1), Y(0));
    c.bezierCurveTo(X(1.05), Y(0.6), X(0.55), Y(1), X(0), Y(1));
    c.closePath();
  } },
  { id: 'blob1', name: 'Orgánica 1', aspect: 1, path: blob([0.98, 0.86, 0.96, 0.9, 0.99, 0.84, 0.95, 0.88]) },
  { id: 'blob2', name: 'Orgánica 2', aspect: 1, path: blob([0.9, 0.99, 0.85, 0.97, 0.92, 0.82, 1, 0.88, 0.94]) },
  { id: 'casa', name: 'Casa', aspect: 1, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0.5), Y(0.02)); c.lineTo(X(0.98), Y(0.46)); c.lineTo(X(0.86), Y(0.46)); c.lineTo(X(0.86), Y(0.98));
    c.lineTo(X(0.14), Y(0.98)); c.lineTo(X(0.14), Y(0.46)); c.lineTo(X(0.02), Y(0.46)); c.closePath();
  } },
  { id: 'montana', name: 'Montaña', aspect: 1.25, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0), Y(1)); c.lineTo(X(0.32), Y(0.22)); c.lineTo(X(0.46), Y(0.46)); c.lineTo(X(0.64), Y(0.05));
    c.lineTo(X(1), Y(1)); c.closePath();
  } },
  { id: 'nube', name: 'Nube', aspect: 1.5, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0.2), Y(1));
    c.bezierCurveTo(X(-0.1), Y(1), X(-0.08), Y(0.5), X(0.2), Y(0.5));
    c.bezierCurveTo(X(0.18), Y(0.1), X(0.55), Y(-0.05), X(0.62), Y(0.3));
    c.bezierCurveTo(X(0.8), Y(0.12), X(1.05), Y(0.4), X(0.88), Y(0.62));
    c.bezierCurveTo(X(1.1), Y(0.7), X(1.05), Y(1), X(0.82), Y(1));
    c.closePath();
  } },
  { id: 'rayo', name: 'Rayo', aspect: 0.7, path: (c, b) => {
    const X = (u: number) => b.x + u * b.w, Y = (v: number) => b.y + v * b.h;
    c.moveTo(X(0.62), Y(0)); c.lineTo(X(0.05), Y(0.56)); c.lineTo(X(0.42), Y(0.56)); c.lineTo(X(0.3), Y(1));
    c.lineTo(X(0.95), Y(0.4)); c.lineTo(X(0.56), Y(0.4)); c.closePath();
  } },
  // "Mi forma": la silueta sale de una imagen que sube la persona (ver buildMask)
  { id: CUSTOM_SILHOUETTE_ID, name: 'Mi forma', aspect: 1, path: () => {} },
  // "Letras": la forma es el texto que escribas (se dibuja aparte, ver textBox)
  { id: TEXT_SILHOUETTE_ID, name: 'Letras', aspect: 1, path: () => {} },
];

export const silhouetteById = (id: string) => SILHOUETTES.find((s) => s.id === id) || SILHOUETTES[0];

/* ----------------------------- distribuciones ----------------------------- */
export interface CollageLayout { id: string; name: string; cells: Pt[][] }

const R = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const cols = (n: number): Pt[][] => Array.from({ length: n }, (_, i) => R(i / n, 0, 1 / n, 1));
const rows = (n: number): Pt[][] => Array.from({ length: n }, (_, i) => R(0, i / n, 1, 1 / n));
const grid = (c: number, r: number): Pt[][] => { const o: Pt[][] = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) o.push(R(i / c, j / r, 1 / c, 1 / r)); return o; };

export const LAYOUTS: Record<number, CollageLayout[]> = {
  2: [
    { id: '2-v', name: 'Lado a lado', cells: cols(2) },
    { id: '2-h', name: 'Arriba y abajo', cells: rows(2) },
    { id: '2-d', name: 'Diagonal', cells: [[[0, 0], [0.62, 0], [0.38, 1], [0, 1]], [[0.62, 0], [1, 0], [1, 1], [0.38, 1]]] },
    { id: '2-g', name: 'Grande y chica', cells: [R(0, 0, 0.64, 1), R(0.64, 0, 0.36, 1)] },
  ],
  3: [
    { id: '3-c', name: 'Tres columnas', cells: cols(3) },
    { id: '3-f', name: 'Tres filas', cells: rows(3) },
    { id: '3-g', name: 'Una grande y dos', cells: [R(0, 0, 0.6, 1), R(0.6, 0, 0.4, 0.5), R(0.6, 0.5, 0.4, 0.5)] },
    { id: '3-t', name: 'Grande arriba', cells: [R(0, 0, 1, 0.6), R(0, 0.6, 0.5, 0.4), R(0.5, 0.6, 0.5, 0.4)] },
  ],
  4: [
    { id: '4-g', name: 'Cuadrícula', cells: grid(2, 2) },
    { id: '4-1', name: 'Una grande y tres', cells: [R(0, 0, 0.62, 1), R(0.62, 0, 0.38, 1 / 3), R(0.62, 1 / 3, 0.38, 1 / 3), R(0.62, 2 / 3, 0.38, 1 / 3)] },
    { id: '4-c', name: 'Cuatro columnas', cells: cols(4) },
    { id: '4-m', name: 'Mosaico', cells: [R(0, 0, 0.5, 0.62), R(0.5, 0, 0.5, 0.38), R(0.5, 0.38, 0.5, 0.62), R(0, 0.62, 0.5, 0.38)] },
  ],
  5: [
    { id: '5-1', name: 'Una grande y cuatro', cells: [R(0, 0, 0.5, 1), R(0.5, 0, 0.25, 0.5), R(0.75, 0, 0.25, 0.5), R(0.5, 0.5, 0.25, 0.5), R(0.75, 0.5, 0.25, 0.5)] },
    { id: '5-2', name: 'Dos y tres', cells: [R(0, 0, 0.5, 0.5), R(0.5, 0, 0.5, 0.5), R(0, 0.5, 1 / 3, 0.5), R(1 / 3, 0.5, 1 / 3, 0.5), R(2 / 3, 0.5, 1 / 3, 0.5)] },
    { id: '5-c', name: 'Cinco columnas', cells: cols(5) },
  ],
  6: [
    { id: '6-3', name: 'Tres por dos', cells: grid(3, 2) },
    { id: '6-2', name: 'Dos por tres', cells: grid(2, 3) },
    { id: '6-m', name: 'Mosaico', cells: [R(0, 0, 0.5, 0.5), R(0.5, 0, 0.25, 0.25), R(0.75, 0, 0.25, 0.25), R(0.5, 0.25, 0.5, 0.25), R(0, 0.5, 0.5, 0.5), R(0.5, 0.5, 0.5, 0.5)] },
  ],
};

export const MIN_PHOTOS = 2;
export const MAX_PHOTOS = 6;

export function layoutsFor(n: number): CollageLayout[] {
  return LAYOUTS[Math.min(MAX_PHOTOS, Math.max(MIN_PHOTOS, n))];
}

/* ------------------------------- opciones ------------------------------- */
export type Tone = 'natural' | 'calido' | 'frio' | 'bn' | 'mate' | 'marca';
export const TONES: { id: Tone; name: string }[] = [
  { id: 'natural', name: 'Natural' }, { id: 'calido', name: 'Cálido' }, { id: 'frio', name: 'Frío' },
  { id: 'bn', name: 'Blanco y negro' }, { id: 'mate', name: 'Mate' }, { id: 'marca', name: 'Color de marca' },
];

export const FORMATS = [
  { id: 'cuadrado', name: 'Cuadrado', w: 1080, h: 1080 },
  { id: 'vertical', name: 'Vertical 4:5', w: 1080, h: 1350 },
  { id: 'historia', name: 'Historia 9:16', w: 1080, h: 1920 },
  { id: 'horizontal', name: 'Horizontal 16:9', w: 1280, h: 720 },
] as const;

export interface PhotoAdjust { zoom: number; ox: number; oy: number } // zoom 1–3, ox/oy de -1 a 1
export const defaultAdjust = (): PhotoAdjust => ({ zoom: 1, ox: 0, oy: 0 });

export interface CollageOptions {
  w: number; h: number;
  images: CanvasImageSource[];
  adjust: PhotoAdjust[];
  shapeId: string;
  text: string;
  font: string;
  layoutId: string;
  gap: number;              // grosor de la separación entre fotos (px)
  gapColor: string;         // color, o 'transparent' para dejar huecos
  borderWidth: number;      // contorno de la silueta (0 = sin contorno)
  borderColor: string;
  tone: Tone;
  brandColor: string;
  bg: string;               // 'transparent' o un color
  padding: number;          // margen (px)
  shadow: boolean;
  mask?: HTMLCanvasElement | null; // silueta propia (alfa), solo para 'miforma'
}

const dims = (s: CanvasImageSource): [number, number] => {
  const a = s as any;
  return [a.naturalWidth || a.videoWidth || a.width || 1, a.naturalHeight || a.videoHeight || a.height || 1];
};

let measureCtx: CanvasRenderingContext2D | null = null;
/** Tamaño (ancho/alto) del texto a 100 px con la letra elegida. */
function measureText(text: string, font: string): { w: number; h: number; asc: number; desc: number } {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')!;
  measureCtx.font = `900 100px "${font}", "Arial Black", Impact, sans-serif`;
  const m = measureCtx.measureText(text);
  const asc = m.actualBoundingBoxAscent || 70, desc = m.actualBoundingBoxDescent || 0;
  return { w: m.width || 1, h: asc + desc || 1, asc, desc };
}

/** Cuadro (en px) que ocupa la silueta dentro del lienzo. */
export function shapeBox(o: Pick<CollageOptions, 'w' | 'h' | 'padding' | 'shapeId' | 'text' | 'font'> & { mask?: HTMLCanvasElement | null }): Box {
  const s = silhouetteById(o.shapeId);
  const aw = Math.max(10, o.w - o.padding * 2), ah = Math.max(10, o.h - o.padding * 2);
  let aspect = s.aspect;
  if (s.id === CUSTOM_SILHOUETTE_ID && o.mask) aspect = o.mask.width / o.mask.height;
  if (s.id === TEXT_SILHOUETTE_ID) {
    const t = measureText((o.text || 'A').trim() || 'A', o.font);
    aspect = t.w / t.h; // las fotos cubren justo el área del texto
  }
  let w = aw, h = aw / aspect;
  if (h > ah) { h = ah; w = ah * aspect; }
  return { x: (o.w - w) / 2, y: (o.h - h) / 2, w, h };
}

/** Celdas (en px) ya colocadas dentro del lienzo. */
export function cellPolys(o: CollageOptions): Pt[][] {
  const n = o.images.length;
  const lay = layoutsFor(n).find((l) => l.id === o.layoutId) || layoutsFor(n)[0];
  const b = shapeBox(o);
  return lay.cells.slice(0, n).map((poly) => poly.map(([u, v]) => [b.x + u * b.w, b.y + v * b.h] as Pt));
}

const bbox = (p: Pt[]): Box => {
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};

export function pointInPoly(pt: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function mkCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.round(w); c.height = Math.round(h);
  return c;
}

/** Dibuja la silueta (relleno o contorno) en el contexto. */
function drawShape(c: CanvasRenderingContext2D, o: CollageOptions, b: Box, mode: 'fill' | 'stroke') {
  if (o.shapeId === TEXT_SILHOUETTE_ID) {
    const txt = (o.text || 'A').trim() || 'A';
    const t = measureText(txt, o.font);
    const k = Math.min(b.w / t.w, b.h / t.h);
    c.font = `900 ${100 * k}px "${o.font}", "Arial Black", Impact, sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    const y = b.y + b.h / 2 + ((t.asc - t.desc) / 2) * k;
    if (mode === 'fill') c.fillText(txt, b.x + b.w / 2, y); else c.strokeText(txt, b.x + b.w / 2, y);
    return;
  }
  if (o.shapeId === CUSTOM_SILHOUETTE_ID) {
    if (!o.mask) return;
    if (mode === 'fill') { c.drawImage(o.mask, b.x, b.y, b.w, b.h); return; }
    // contorno: se engorda la forma en todas las direcciones y se le quita el interior
    const r = Math.max(1, c.lineWidth);
    const t = mkCanvas(c.canvas.width, c.canvas.height); const tc = t.getContext('2d')!;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      tc.drawImage(o.mask, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, b.w, b.h);
    }
    tc.globalCompositeOperation = 'destination-out';
    tc.drawImage(o.mask, b.x, b.y, b.w, b.h);
    tc.globalCompositeOperation = 'source-in';
    tc.fillStyle = c.strokeStyle as string; tc.fillRect(0, 0, t.width, t.height);
    c.drawImage(t, 0, 0);
    return;
  }
  c.beginPath();
  silhouetteById(o.shapeId).path(c, b);
  if (mode === 'fill') c.fill(); else c.stroke();
}

/** Dibuja el collage completo y devuelve un canvas nuevo. */
export function renderCollage(o: CollageOptions): HTMLCanvasElement {
  const out = mkCanvas(o.w, o.h);
  const ctx = out.getContext('2d')!;
  if (o.bg !== 'transparent') { ctx.fillStyle = o.bg; ctx.fillRect(0, 0, out.width, out.height); }

  const b = shapeBox(o);
  const cells = cellPolys(o);

  // 1) fotos, una por celda
  const content = mkCanvas(o.w, o.h);
  const cc = content.getContext('2d')!;
  cells.forEach((poly, i) => {
    const img = o.images[i];
    if (!img) return;
    const bb = bbox(poly);
    const [iw, ih] = dims(img);
    const a = o.adjust[i] || defaultAdjust();
    const scale = Math.max(bb.w / iw, bb.h / ih) * Math.max(1, a.zoom);
    const dw = iw * scale, dh = ih * scale;
    const ex = (dw - bb.w) / 2, ey = (dh - bb.h) / 2;
    // ox/oy: 0 = centrada; al arrastrar a la derecha/abajo la foto se mueve en ese sentido
    const left = bb.x - ex + ex * Math.max(-1, Math.min(1, a.ox));
    const top = bb.y - ey + ey * Math.max(-1, Math.min(1, a.oy));
    cc.save();
    cc.beginPath();
    poly.forEach(([x, y], k) => (k === 0 ? cc.moveTo(x, y) : cc.lineTo(x, y)));
    cc.closePath();
    cc.clip();
    cc.drawImage(img, left, top, dw, dh);
    cc.restore();
  });

  // 2) tono unificado (le da el mismo look a todas las fotos)
  const t = o.tone;
  if (t !== 'natural') {
    cc.save();
    if (t === 'bn') { cc.globalCompositeOperation = 'saturation'; cc.fillStyle = '#808080'; cc.fillRect(0, 0, content.width, content.height); }
    else if (t === 'calido') { cc.globalCompositeOperation = 'soft-light'; cc.globalAlpha = 0.5; cc.fillStyle = '#FFB36B'; cc.fillRect(0, 0, content.width, content.height); }
    else if (t === 'frio') { cc.globalCompositeOperation = 'soft-light'; cc.globalAlpha = 0.5; cc.fillStyle = '#6BA8FF'; cc.fillRect(0, 0, content.width, content.height); }
    else if (t === 'mate') { cc.globalAlpha = 0.14; cc.fillStyle = '#ffffff'; cc.fillRect(0, 0, content.width, content.height); }
    else if (t === 'marca') { cc.globalCompositeOperation = 'soft-light'; cc.globalAlpha = 0.65; cc.fillStyle = o.brandColor; cc.fillRect(0, 0, content.width, content.height); }
    cc.restore();
  }

  // 3) separación entre fotos
  if (o.gap > 0 && cells.length > 1) {
    cc.save();
    cc.globalCompositeOperation = o.gapColor === 'transparent' ? 'destination-out' : 'source-over';
    cc.strokeStyle = o.gapColor === 'transparent' ? '#000' : o.gapColor;
    cc.lineWidth = o.gap; cc.lineJoin = 'miter';
    cells.forEach((poly) => {
      cc.beginPath();
      poly.forEach(([x, y], k) => (k === 0 ? cc.moveTo(x, y) : cc.lineTo(x, y)));
      cc.closePath(); cc.stroke();
    });
    cc.restore();
  }

  // 4) recorte con la silueta
  const mask = mkCanvas(o.w, o.h);
  const mc = mask.getContext('2d')!;
  mc.fillStyle = '#000';
  drawShape(mc, o, b, 'fill');
  cc.globalCompositeOperation = 'destination-in';
  cc.drawImage(mask, 0, 0);
  cc.globalCompositeOperation = 'source-over';

  // 5) sombra suave y resultado
  ctx.save();
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.28)'; ctx.shadowBlur = o.w * 0.03; ctx.shadowOffsetY = o.w * 0.012; }
  ctx.drawImage(content, 0, 0);
  ctx.restore();

  // 6) contorno de la silueta
  if (o.borderWidth > 0) {
    ctx.save();
    ctx.strokeStyle = o.borderColor; ctx.lineWidth = o.borderWidth; ctx.lineJoin = 'round';
    drawShape(ctx, o, b, 'stroke');
    ctx.restore();
  }
  return out;
}

/** Cuánto se puede mover la foto dentro de su celda (px a cada lado). Sirve para arrastrar con el dedo o el mouse. */
export function panRange(o: CollageOptions, i: number): [number, number] {
  const poly = cellPolys(o)[i];
  const img = o.images[i];
  if (!poly || !img) return [0, 0];
  const bb = bbox(poly);
  const [iw, ih] = dims(img);
  const a = o.adjust[i] || defaultAdjust();
  const scale = Math.max(bb.w / iw, bb.h / ih) * Math.max(1, a.zoom);
  return [(iw * scale - bb.w) / 2, (ih * scale - bb.h) / 2];
}


/* ------------------------- silueta a partir de una imagen ------------------------- */
export type MaskMode = 'alfa' | 'oscuro' | 'claro';
const MASK_MAX = 900;

/** ¿La imagen ya trae partes transparentes (PNG sin fondo)? */
export function hasTransparency(src: CanvasImageSource): boolean {
  const [w, h] = dims(src);
  const k = Math.min(1, 200 / Math.max(w, h));
  const c = mkCanvas(Math.max(1, w * k), Math.max(1, h * k));
  const x = c.getContext('2d', { willReadFrequently: true })!;
  x.drawImage(src, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let clear = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 200) clear++;
  return clear / (d.length / 4) > 0.02;
}

/**
 * Convierte una imagen en una máscara (negro con transparencia) recortada al borde de la figura.
 * 'alfa': la figura es lo que NO es transparente. 'oscuro': la figura son los tonos oscuros (icono negro sobre blanco).
 * 'claro': la figura son los tonos claros. Devuelve null si no queda ninguna figura.
 */
export function buildMask(src: CanvasImageSource, mode: MaskMode): HTMLCanvasElement | null {
  const [w, h] = dims(src);
  const k = Math.min(1, MASK_MAX / Math.max(w, h));
  const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
  const c = mkCanvas(W, H);
  const x = c.getContext('2d', { willReadFrequently: true })!;
  if (mode !== 'alfa') { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
  x.drawImage(src, 0, 0, W, H);
  const img = x.getImageData(0, 0, W, H);
  const d = img.data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let p = 0, i = 0; p < d.length; p += 4, i++) {
    let a: number;
    if (mode === 'alfa') a = d[p + 3];
    else {
      const lum = 0.2126 * d[p] + 0.7152 * d[p + 1] + 0.0722 * d[p + 2];
      const v = mode === 'oscuro' ? 255 - lum : lum; // 255 = parte de la figura
      a = Math.max(0, Math.min(255, (v - 90) * (255 / 70))); // borde suave entre 90 y 160
    }
    d[p] = d[p + 1] = d[p + 2] = 0; d[p + 3] = a;
    if (a > 24) {
      const px = i % W, py = (i / W) | 0;
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
  }
  if (x1 < 0) return null;
  x.putImageData(img, 0, 0);
  const out = mkCanvas(x1 - x0 + 1, y1 - y0 + 1);
  out.getContext('2d')!.drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
  return out;
}
