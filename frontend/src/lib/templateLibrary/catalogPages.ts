// Páginas de catálogo listas para usar (portada, índice, productos, tabla de precios, contacto…).
// Usan el mismo constructor `B` de las plantillas, así todo son elementos reales del editor:
// las fotos son marcadores que se reemplazan, los textos se editan y los colores salen de una paleta
// (o del Kit de Marca si existe).
import { B, PALETTES, FONT_PAIRS, Palette, PaletteKey, FontPairKey, TplElement, PageBg, CanvasSize } from './kit';
import { brandPalette, BrandKit, logoElement } from './brand';
import { FONT_LIBRARY } from '../fontData';

export type Orient = 'v' | 'h';
export const ORIENT_SIZE: Record<Orient, CanvasSize> = {
  v: { w: 595, h: 842, ratio: 2 },
  h: { w: 842, h: 595, ratio: 2 },
};

export interface CatalogStyle { id: string; label: string; palette: PaletteKey; fonts: FontPairKey }
export const CATALOG_STYLES: CatalogStyle[] = [
  { id: 'moderno', label: 'Moderno', palette: 'vibrante', fonts: 'moderna' },
  { id: 'elegante', label: 'Elegante', palette: 'negroDorado', fonts: 'editorial' },
  { id: 'corporativo', label: 'Corporativo', palette: 'azulCorp', fonts: 'jakarta' },
  { id: 'natural', label: 'Natural', palette: 'verdeCrema', fonts: 'garamond' },
  { id: 'calido', label: 'Cálido', palette: 'calidoComida', fonts: 'serifSuave' },
  { id: 'minimal', label: 'Minimalista', palette: 'minimal', fonts: 'manrope' },
  { id: 'oceano', label: 'Océano', palette: 'azulCielo', fonts: 'grotesk' },
  { id: 'rosa', label: 'Rosa pastel', palette: 'rosaPastel', fonts: 'yeseva' },
  { id: 'noche', label: 'Noche', palette: 'noche', fonts: 'grotesk' },
  { id: 'tierra', label: 'Tierra', palette: 'tierra', fonts: 'clasica' },
];

export interface PageKind { id: string; label: string; hint: string }
export const PAGE_KINDS: PageKind[] = [
  { id: 'portadaFoto', label: 'Portada con foto', hint: 'Foto grande y título' },
  { id: 'portadaColor', label: 'Portada de color', hint: 'Título centrado, sin foto' },
  { id: 'indice', label: 'Índice', hint: 'Lista de secciones' },
  { id: 'divisor', label: 'Separador de sección', hint: 'Abre una categoría' },
  { id: 'productos4', label: 'Productos (4)', hint: 'Cuadrícula de 4' },
  { id: 'productos6', label: 'Productos (6)', hint: 'Cuadrícula de 6' },
  { id: 'productos9', label: 'Productos (9)', hint: 'Cuadrícula compacta' },
  { id: 'destacado', label: 'Producto destacado', hint: 'Uno solo, con detalle' },
  { id: 'precios', label: 'Lista de precios', hint: 'Tabla editable' },
  { id: 'nosotros', label: 'Sobre nosotros', hint: 'Texto, foto y viñetas' },
  { id: 'contacto', label: 'Contacto y cierre', hint: 'Datos y código QR' },
  { id: 'portadaMinimal', label: 'Portada minimalista', hint: 'Solo tipografía y foto' },
  { id: 'ofertas', label: 'Ofertas', hint: 'Banner de descuento y 3 promos' },
  { id: 'listaProductos', label: 'Productos en lista', hint: 'Foto a la izquierda' },
  { id: 'productoDoble', label: 'Dos productos grandes', hint: 'Fotos grandes' },
  { id: 'galeria', label: 'Galería de fotos', hint: 'Collage de 4-5 fotos' },
  { id: 'lookbook', label: 'Foto completa', hint: 'Foto a página entera' },
  { id: 'menu', label: 'Menú', hint: 'Platillos con precio' },
  { id: 'paquetes', label: 'Planes y paquetes', hint: '3 opciones con lista' },
  { id: 'pasos', label: 'Cómo pedir', hint: '4 pasos numerados' },
  { id: 'testimonios', label: 'Testimonios', hint: 'Opiniones de clientes' },
  { id: 'faq', label: 'Preguntas frecuentes', hint: 'Dudas y respuestas' },
  { id: 'ubicacion', label: 'Ubicación y horario', hint: 'Foto del local y datos' },
];

// Paquetes listos: varias páginas de golpe según el tipo de negocio
export interface PagePack { id: string; label: string; kinds: string[] }
export const PAGE_PACKS: PagePack[] = [
  { id: 'completo', label: 'Catálogo completo', kinds: ['portadaFoto', 'indice', 'divisor', 'productos6', 'productos4', 'destacado', 'precios', 'nosotros', 'contacto'] },
  { id: 'corto', label: 'Catálogo corto', kinds: ['portadaColor', 'productos6', 'ofertas', 'contacto'] },
  { id: 'boutique', label: 'Tienda / moda', kinds: ['portadaMinimal', 'lookbook', 'productoDoble', 'galeria', 'productos4', 'contacto'] },
  { id: 'comida', label: 'Comida / restaurante', kinds: ['portadaColor', 'menu', 'menu', 'ofertas', 'ubicacion', 'contacto'] },
  { id: 'servicios', label: 'Servicios', kinds: ['portadaFoto', 'nosotros', 'paquetes', 'pasos', 'testimonios', 'faq', 'contacto'] },
];

// Páginas del catálogo completo, en orden
export const FULL_PACK: string[] = ['portadaFoto', 'indice', 'divisor', 'productos6', 'productos4', 'destacado', 'precios', 'nosotros', 'contacto'];

type Fn = (b: B, c: Ctx) => void;
export interface ProductLite { name: string; description?: string | null; price?: number | null; imageUrl?: string | null }
interface Ctx { name: string; year: number; hasLogo: boolean; items?: ProductLite[]; heading?: string }
const money = (n: number) => '$' + (Number.isInteger(n) ? n.toLocaleString('es-MX') : n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const isP = (b: B) => b.h >= b.w;
const clamp = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));

/* ------------------------- tabla (elemento real del editor) ------------------------- */
export function tableElement(b: B, x: number, y: number, w: number, cells: string[][], o: { rowH?: number; size?: number; colAlign?: string[]; header?: boolean } = {}): TplElement {
  const rows = cells.length;
  const cols = cells[0]?.length || 1;
  const rowH = o.rowH ?? b.u * 8;
  const e: any = {
    id: `table-${b.els.length + 1}`, type: 'table', x, y, width: w, height: rowH * rows, rotation: 0, opacity: 1,
    rows, cols, cells, headerRow: o.header !== false,
    headerFill: b.col('primary'), headerColor: b.col('onPrimary'),
    cellFill: b.col('bg'), altFill: b.col('surface'), textColor: b.col('text'),
    lineColor: b.tint('surface', 'muted', 0.35), lineWidth: 1,
    fontSize: o.size ?? b.u * 2.7, fontFamily: b.fonts.b, cornerRadius: 0,
    colAlign: o.colAlign || cells[0].map(() => 'left'),
    tk: { tbl: '1' },
  };
  delete e.tk;
  b.els.push(e);
  return e;
}

/* ----------------------------- páginas ----------------------------- */
const portadaFoto: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  if (isP(b)) {
    b.photo(0, 0, W, H * 0.6);
    b.rect(0, H * 0.54, W, H * 0.46, { fill: 'primary' });
    b.disc(W * 0.86, H * 0.54, u * 17, { fill: 'accent' });
    b.text(`CATÁLOGO ${c.year}`, W * 0.08, H * 0.6, W * 0.7, { size: u * 3, font: 'b', weight: 700, color: 'onPrimary', op: 0.85, upper: true, ls: u * 0.9 });
    b.text('Nuestra colección', W * 0.08, H * 0.645, W * 0.84, { size: u * 13, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.18 });
    b.text('Productos pensados para ti, con la mejor calidad.', W * 0.08, H * 0.84, W * 0.7, { size: u * 3.3, font: 'b', color: 'onPrimary', op: 0.9, fit: H * 0.07 });
    b.text(c.name, W * 0.08, H * 0.935, W * 0.6, { size: u * 3, font: 'd', weight: 800, color: 'onPrimary', upper: true, ls: 2, role: 'name', fit: u * 4 });
    b.logo(W * 0.08, H * 0.04, W * 0.3, H * 0.07);
  } else {
    b.photo(W * 0.5, 0, W * 0.5, H);
    b.rect(0, 0, W * 0.5, H, { fill: 'primary' });
    b.disc(W * 0.5, H * 0.82, u * 16, { fill: 'accent' });
    b.text(`CATÁLOGO ${c.year}`, W * 0.07, H * 0.2, W * 0.4, { size: u * 2.8, font: 'b', weight: 700, color: 'onPrimary', op: 0.85, upper: true, ls: u * 0.9 });
    b.text('Nuestra colección', W * 0.07, H * 0.27, W * 0.4, { size: u * 11, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.4 });
    b.text('Productos pensados para ti, con la mejor calidad.', W * 0.07, H * 0.68, W * 0.38, { size: u * 3, font: 'b', color: 'onPrimary', op: 0.9, fit: H * 0.12 });
    b.text(c.name, W * 0.07, H * 0.9, W * 0.38, { size: u * 2.8, font: 'd', weight: 800, color: 'onPrimary', upper: true, ls: 2, role: 'name', fit: u * 4 });
    b.logo(W * 0.07, H * 0.05, W * 0.22, H * 0.1);
  }
};

const portadaColor: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'primary' });
  b.disc(W * 0.92, H * 0.1, u * 40, { fill: 'secondary', op: 0.6 });
  b.disc(W * 0.1, H * 0.86, u * 30, { fill: 'accent', op: 0.18 });
  b.disc(W * 0.05, H * 0.95, u * 34, { fill: 'white', op: 0.1 });
  b.oval(W * 0.1, H * 0.2, Math.min(W, H) * 0.8, Math.min(W, H) * 0.8, { stroke: 'onPrimary', sw: 2, op: 0.25 });
  b.text(c.name, 0, H * 0.07, W, { size: u * 3, font: 'd', weight: 800, color: 'onPrimary', align: 'center', upper: true, ls: 3, role: 'name', fit: u * 4 });
  b.text('COLECCIÓN', 0, H * 0.36, W, { size: u * 3.2, font: 'b', weight: 700, color: 'accent', align: 'center', ls: u * 1.5 });
  b.text('Catálogo de productos', W * 0.1, H * 0.42, W * 0.8, { size: u * 14, font: 'd', color: 'onPrimary', align: 'center', lh: 1.02, fit: H * 0.26 });
  b.rect(W * 0.44, H * 0.72, W * 0.12, 3, { fill: 'accent' });
  b.text(`${c.year}`, 0, H * 0.75, W, { size: u * 5, font: 'd', color: 'onPrimary', align: 'center', op: 0.9 });
  b.logo(W * 0.35, H * 0.12, W * 0.3, H * 0.08, 'center');
};

const indice: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const items = ['Nuestros productos', 'Más vendidos', 'Promociones', 'Lista de precios', 'Sobre nosotros', 'Contacto'];
  if (isP(b)) {
    b.rect(0, 0, W, H * 0.22, { fill: 'primary' });
    b.text('Índice', W * 0.08, H * 0.08, W * 0.8, { size: u * 12, font: 'd', color: 'onPrimary', fit: H * 0.12 });
    b.rect(W * 0.08, H * 0.2, W * 0.14, 4, { fill: 'accent' });
    const y0 = H * 0.3, step = H * 0.095;
    items.forEach((t, i) => {
      const y = y0 + i * step;
      b.disc(W * 0.12, y + u * 2.6, u * 7, { fill: 'primary', op: 0.12 });
      b.text(String(i + 1).padStart(2, '0'), W * 0.08, y + u * 0.6, W * 0.08, { size: u * 3.6, font: 'd', color: 'primary', align: 'center', fit: u * 6 });
      b.text(t, W * 0.2, y + u * 0.8, W * 0.55, { size: u * 4, font: 'b', weight: 600, color: 'text', fit: u * 6 });
      b.text(String(i * 2 + 3), W * 0.8, y + u * 0.8, W * 0.12, { size: u * 4, font: 'd', color: 'muted', align: 'right', fit: u * 6 });
      b.line(W * 0.2, y + step * 0.82, W * 0.72, { color: 'muted', sw: 1, op: 0.3 });
    });
    b.text(c.name, W * 0.08, H * 0.94, W * 0.6, { size: u * 2.6, font: 'd', weight: 800, color: 'muted', upper: true, ls: 2, role: 'name', fit: u * 4 });
  } else {
    b.rect(0, 0, W * 0.34, H, { fill: 'primary' });
    b.text('Índice', W * 0.04, H * 0.38, W * 0.27, { size: u * 11, font: 'd', color: 'onPrimary', fit: H * 0.2 });
    b.rect(W * 0.04, H * 0.58, W * 0.1, 4, { fill: 'accent' });
    const y0 = H * 0.12, step = H * 0.13;
    items.forEach((t, i) => {
      const y = y0 + i * step;
      b.text(String(i + 1).padStart(2, '0'), W * 0.4, y, W * 0.06, { size: u * 3.6, font: 'd', color: 'primary', fit: u * 6 });
      b.text(t, W * 0.48, y + u * 0.3, W * 0.34, { size: u * 3.6, font: 'b', weight: 600, color: 'text', fit: u * 6 });
      b.text(String(i * 2 + 3), W * 0.86, y + u * 0.3, W * 0.1, { size: u * 3.6, font: 'd', color: 'muted', align: 'right', fit: u * 6 });
      b.line(W * 0.48, y + step * 0.78, W * 0.48, { color: 'muted', sw: 1, op: 0.3 });
    });
  }
};

const divisor: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'primary' });
  b.disc(W * 0.9, H * 0.1, u * 36, { fill: 'accent', op: 0.2 });
  if (isP(b)) {
    b.text('01', W * 0.08, H * 0.1, W * 0.84, { size: u * 46, font: 'd', color: 'accent', op: 0.9, lh: 1, fit: H * 0.25 });
    b.text('Nombre de la categoría', W * 0.08, H * 0.36, W * 0.84, { size: u * 12, font: 'd', color: 'onPrimary', lh: 1.04, fit: H * 0.2 });
    b.text('Una breve frase para presentar esta sección del catálogo.', W * 0.08, H * 0.56, W * 0.7, { size: u * 3.4, font: 'b', color: 'onPrimary', op: 0.85, fit: H * 0.08 });
    b.photo(W * 0.08, H * 0.68, W * 0.84, H * 0.26, { r: u * 3 });
  } else {
    b.text('01', W * 0.06, H * 0.1, W * 0.4, { size: u * 36, font: 'd', color: 'accent', op: 0.9, lh: 1, fit: H * 0.4 });
    b.text('Nombre de la categoría', W * 0.06, H * 0.46, W * 0.42, { size: u * 9.5, font: 'd', color: 'onPrimary', lh: 1.04, fit: H * 0.3 });
    b.text('Una breve frase para presentar esta sección.', W * 0.06, H * 0.8, W * 0.4, { size: u * 3, font: 'b', color: 'onPrimary', op: 0.85, fit: H * 0.12 });
    b.photo(W * 0.54, H * 0.1, W * 0.4, H * 0.8, { r: u * 3 });
  }
};

function grid(cols: number, rows: number): Fn {
  return (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    const m = W * 0.06;
    const headH = isP(b) ? H * 0.13 : H * 0.17;
    b.rect(0, 0, W, headH, { fill: 'primary' });
    b.text(c.heading || 'Nombre de la categoría', m, headH * 0.22, W * 0.7, { size: u * 6.4, font: 'd', color: 'onPrimary', fit: headH * 0.6 });
    b.text(c.name, W * 0.62, headH * 0.38, W * 0.32, { size: u * 2.4, font: 'd', weight: 800, color: 'onPrimary', align: 'right', upper: true, ls: 2, op: 0.8, role: 'name', fit: u * 4 });
    const gap = u * 2.6;
    const top = headH + gap * 1.2;
    const cw = (W - 2 * m - gap * (cols - 1)) / cols;
    const ch = (H - top - m * 0.9 - gap * (rows - 1)) / rows;
    const pad = Math.min(cw, ch) * 0.06;
    const nameS = clamp(cw * 0.085, 8, u * 3.8);
    const descS = clamp(cw * 0.06, 7, u * 2.6);
    let n = 1;
    for (let r = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++) {
        const item = c.items ? c.items[n - 1] : undefined;
        if (c.items && !item) { n++; continue; } // con productos reales no se dibujan tarjetas vacías
        const x = m + q * (cw + gap), y = top + r * (ch + gap);
        b.rect(x, y, cw, ch, { fill: 'surface', r: u * 2 });
        const ph = ch * 0.58;
        const photo = b.photo(x + pad, y + pad, cw - 2 * pad, ph, { r: u * 1.4 });
        if (item?.imageUrl) { photo.src = item.imageUrl; photo.originalSrc = item.imageUrl; delete photo.placeholder; }
        // precio como etiqueta sobre la foto
        const priceText = item ? (item.price != null ? money(item.price) : '') : '$000';
        if (priceText) {
          const ph2 = clamp(nameS * 1.75, 14, 30), pw = clamp(cw * 0.36, 36, 90);
          b.rect(x + pad * 2, y + pad + ph - ph2 - pad, pw, ph2, { fill: 'primary', r: ph2 / 2 });
          b.text(priceText, x + pad * 2, y + pad + ph - ph2 - pad + (ph2 - nameS * 1.1) / 2, pw, { size: nameS * 0.95, font: 'd', color: 'onPrimary', align: 'center', fit: ph2 });
        }
        const ty = y + pad * 2 + ph;
        b.text(item ? item.name : `Producto ${n}`, x + pad, ty, cw - 2 * pad, { size: nameS, font: 'd', color: 'text', fit: nameS * 1.5 });
        const dy = ty + nameS * 1.5;
        b.text(item ? item.description || '' : 'Descripción breve del producto.', x + pad, dy, cw - 2 * pad, { size: descS, font: 'b', color: 'muted', fit: Math.max(descS * 1.4, y + ch - pad - dy) });
        n++;
      }
    }
  };
}
const productos4: Fn = (b, c) => (isP(b) ? grid(2, 2) : grid(4, 1))(b, c);
const productos6: Fn = (b, c) => (isP(b) ? grid(2, 3) : grid(3, 2))(b, c);
const productos9: Fn = (b, c) => (isP(b) ? grid(3, 3) : grid(5, 2))(b, c);

const destacado: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  if (isP(b)) {
    b.photo(0, 0, W, H * 0.56);
    const cy = H * 0.47, ch = H * 0.46;
    b.rect(W * 0.06, cy, W * 0.88, ch, { fill: 'surface', r: u * 3, sh: ['black', 24, 0, 8] });
    b.text('PRODUCTO DESTACADO', W * 0.11, cy + u * 4, W * 0.6, { size: u * 2.4, font: 'b', weight: 700, color: 'primary', upper: true, ls: u * 0.7 });
    b.text('Nombre del producto', W * 0.11, cy + u * 8, W * 0.58, { size: u * 6.4, font: 'd', color: 'text', lh: 1.05, fit: H * 0.12 });
    b.disc(W * 0.8, cy + u * 4, u * 15, { fill: 'accent' });
    b.text('$000', W * 0.8 - u * 7.5, cy + u * 4 - u * 2.4, u * 15, { size: u * 4.4, font: 'd', color: 'onAccent', align: 'center', fit: u * 6 });
    b.text('Cuéntale al cliente qué hace especial a este producto: materiales, sabor, tamaño o cualquier detalle que ayude a decidir.', W * 0.11, cy + u * 26, W * 0.78, { size: u * 3, font: 'b', color: 'muted', fit: H * 0.1 });
    listEl(b, 'Característica principal\nOtra característica\nTercera característica', W * 0.11, cy + u * 46, W * 0.78, u * 3.2, 'check');
  } else {
    b.photo(0, 0, W * 0.5, H);
    b.rect(W * 0.5, 0, W * 0.5, H, { fill: 'surface' });
    b.text('PRODUCTO DESTACADO', W * 0.56, H * 0.12, W * 0.38, { size: u * 2.4, font: 'b', weight: 700, color: 'primary', upper: true, ls: u * 0.7 });
    b.text('Nombre del producto', W * 0.56, H * 0.19, W * 0.38, { size: u * 6.8, font: 'd', color: 'text', lh: 1.05, fit: H * 0.25 });
    b.text('Cuéntale al cliente qué hace especial a este producto.', W * 0.56, H * 0.46, W * 0.38, { size: u * 3, font: 'b', color: 'muted', fit: H * 0.16 });
    listEl(b, 'Característica principal\nOtra característica\nTercera característica', W * 0.56, H * 0.64, W * 0.38, u * 3, 'check');
    b.disc(W * 0.47, H * 0.18, u * 16, { fill: 'accent' });
    b.text('$000', W * 0.47 - u * 8, H * 0.18 - u * 2.4, u * 16, { size: u * 4.6, font: 'd', color: 'onAccent', align: 'center', fit: u * 6 });
  }
};

const precios: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const m = W * 0.07;
  b.text('LISTA DE PRECIOS', m, H * 0.07, W * 0.6, { size: u * 2.6, font: 'b', weight: 700, color: 'primary', upper: true, ls: u * 0.8 });
  b.text('Precios', m, H * (isP(b) ? 0.1 : 0.13), W * 0.8, { size: u * 11, font: 'd', color: 'text', fit: H * 0.14 });
  b.rect(m, H * (isP(b) ? 0.235 : 0.3), W * 0.1, 4, { fill: 'accent' });
  const cells = [
    ['Producto', 'Descripción', 'Precio'],
    ['Producto 1', 'Descripción corta', '$000'],
    ['Producto 2', 'Descripción corta', '$000'],
    ['Producto 3', 'Descripción corta', '$000'],
    ['Producto 4', 'Descripción corta', '$000'],
    ['Producto 5', 'Descripción corta', '$000'],
    ['Producto 6', 'Descripción corta', '$000'],
  ];
  const ty = H * (isP(b) ? 0.29 : 0.38);
  const rowH = Math.min(u * 8.6, (H * 0.86 - ty) / cells.length);
  tableElement(b, m, ty, W - 2 * m, cells, { rowH, size: u * 2.8, colAlign: ['left', 'left', 'right'] });
  b.text('Precios sujetos a cambio sin previo aviso.', m, H * 0.93, W * 0.6, { size: u * 2.2, font: 'b', color: 'muted', fit: u * 4 });
};

const nosotros: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  if (isP(b)) {
    b.photo(W * 0.08, H * 0.07, W * 0.84, H * 0.34, { r: u * 3 });
    b.text('SOBRE NOSOTROS', W * 0.08, H * 0.46, W * 0.6, { size: u * 2.4, font: 'b', weight: 700, color: 'primary', upper: true, ls: u * 0.7 });
    b.text('Quiénes somos', W * 0.08, H * 0.49, W * 0.84, { size: u * 9, font: 'd', color: 'text', fit: H * 0.09 });
    b.text('Somos un negocio local con pasión por lo que hacemos. Cada producto se prepara con cuidado para que tú y tu familia lo disfruten. Aquí puedes contar tu historia en pocas líneas.', W * 0.08, H * 0.59, W * 0.84, { size: u * 3.2, font: 'b', color: 'muted', lh: 1.35, fit: H * 0.15 });
    b.text('Nuestros valores', W * 0.08, H * 0.76, W * 0.6, { size: u * 4.2, font: 'd', color: 'text', fit: u * 6 });
    listEl(b, 'Calidad en cada producto\nAtención cercana y rápida\nPrecios justos', W * 0.08, H * 0.82, W * 0.84, u * 3.4, 'bullet');
  } else {
    b.photo(W * 0.54, 0, W * 0.46, H);
    b.text('SOBRE NOSOTROS', W * 0.07, H * 0.12, W * 0.4, { size: u * 2.4, font: 'b', weight: 700, color: 'primary', upper: true, ls: u * 0.7 });
    b.text('Quiénes somos', W * 0.07, H * 0.17, W * 0.42, { size: u * 8, font: 'd', color: 'text', fit: H * 0.14 });
    b.text('Somos un negocio local con pasión por lo que hacemos. Aquí puedes contar tu historia en pocas líneas.', W * 0.07, H * 0.34, W * 0.42, { size: u * 3, font: 'b', color: 'muted', lh: 1.35, fit: H * 0.22 });
    b.text('Nuestros valores', W * 0.07, H * 0.6, W * 0.4, { size: u * 4, font: 'd', color: 'text', fit: u * 6 });
    listEl(b, 'Calidad en cada producto\nAtención cercana y rápida\nPrecios justos', W * 0.07, H * 0.68, W * 0.42, u * 3.2, 'bullet');
  }
};

const contacto: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'primary' });
  b.disc(W * 0.9, H * 0.08, u * 34, { fill: 'secondary', op: 0.6 });
  b.disc(W * 0.12, H * 0.9, u * 24, { fill: 'accent', op: 0.18 });
  b.disc(W * 0.04, H * 0.96, u * 26, { fill: 'white', op: 0.1 });
  const lines = 'WhatsApp: 000 000 0000\nInstagram: @tunegocio\nDirección: Calle y número, ciudad\nHorario: Lun a Sáb, 9:00 a 19:00';
  if (isP(b)) {
    b.text('¡Gracias!', W * 0.08, H * 0.12, W * 0.84, { size: u * 18, font: 'd', color: 'onPrimary', lh: 1, fit: H * 0.16 });
    b.text('Haz tu pedido por WhatsApp o visítanos.', W * 0.08, H * 0.3, W * 0.8, { size: u * 3.6, font: 'b', color: 'onPrimary', op: 0.9, fit: H * 0.08 });
    listEl(b, lines, W * 0.08, H * 0.42, W * 0.84, u * 3.6, 'none', 'onPrimary', 1.7);
    b.rect(W * 0.08, H * 0.74, W * 0.34, W * 0.34, { fill: 'white', r: u * 2 });
    b.text('QR', W * 0.08, H * 0.74 + W * 0.17 - u * 3, W * 0.34, { size: u * 6, font: 'd', color: 'muted', align: 'center', op: 0.5 });
    b.text('Escanea y mira el catálogo en línea', W * 0.46, H * 0.77, W * 0.46, { size: u * 3.2, font: 'b', color: 'onPrimary', fit: H * 0.1 });
    b.text(c.name, W * 0.08, H * 0.94, W * 0.6, { size: u * 2.8, font: 'd', weight: 800, color: 'onPrimary', upper: true, ls: 2, op: 0.9, role: 'name', fit: u * 4 });
  } else {
    b.text('¡Gracias!', W * 0.07, H * 0.14, W * 0.5, { size: u * 15, font: 'd', color: 'onPrimary', lh: 1, fit: H * 0.28 });
    b.text('Haz tu pedido por WhatsApp o visítanos.', W * 0.07, H * 0.44, W * 0.5, { size: u * 3.2, font: 'b', color: 'onPrimary', op: 0.9, fit: H * 0.1 });
    listEl(b, lines, W * 0.07, H * 0.56, W * 0.5, u * 3.2, 'none', 'onPrimary', 1.6);
    b.rect(W * 0.7, H * 0.2, W * 0.22, W * 0.22, { fill: 'white', r: u * 2 });
    b.text('QR', W * 0.7, H * 0.2 + W * 0.11 - u * 3, W * 0.22, { size: u * 6, font: 'd', color: 'muted', align: 'center', op: 0.5 });
    b.text('Escanea y mira el catálogo', W * 0.66, H * 0.2 + W * 0.24, W * 0.3, { size: u * 2.8, font: 'b', color: 'onPrimary', align: 'center', fit: H * 0.1 });
  }
};

/** Lista (viñetas, check, números). El texto va sin símbolos; el editor los dibuja según `listStyle`. */
function listEl(b: B, text: string, x: number, y: number, w: number, size: number, style: 'bullet' | 'check' | 'number' | 'dash' | 'star' | 'none', color = 'text', lh = 1.5) {
  const lines = text.split('\n').length;
  const h = b.text(text, x, y, w, { size, font: 'b', color, lh, fit: lines * size * lh * 1.3 });
  const el = b.els[b.els.length - 1] as any;
  if (el && el.type === 'text' && style !== 'none') el.listStyle = style;
  return h;
}

/* ------------------- plantillas adicionales ------------------- */
const kicker = (b: B, t: string, x: number, y: number, w: number, color = 'primary') =>
  b.text(t, x, y, w, { size: b.u * 2.5, font: 'b', weight: 700, color, upper: true, ls: b.u * 0.7, fit: b.u * 4 });

const ofertas: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b);
  b.rect(0, 0, W, P ? H * 0.34 : H * 0.4, { fill: 'primary' });
  b.disc(W * 0.86, P ? H * 0.17 : H * 0.2, u * (P ? 30 : 26), { fill: 'accent' });
  b.text('-30%', W * 0.86 - u * 12, (P ? H * 0.17 : H * 0.2) - u * 5, u * 24, { size: u * 9, font: 'd', color: 'onAccent', align: 'center', fit: u * 12 });
  kicker(b, 'Por tiempo limitado', W * 0.07, H * (P ? 0.07 : 0.09), W * 0.5, 'accent');
  b.text('Ofertas de temporada', W * 0.07, H * (P ? 0.11 : 0.14), W * (P ? 0.58 : 0.6), { size: u * 11, font: 'd', color: 'onPrimary', lh: 1.04, fit: H * (P ? 0.17 : 0.2) });
  const n = 3, m = W * 0.07, gap = u * 2.6;
  const top = P ? H * 0.38 : H * 0.46;
  if (P) {
    const ch = (H * 0.93 - top - gap * 2) / 3;
    for (let i = 0; i < n; i++) {
      const y = top + i * (ch + gap);
      b.rect(m, y, W - 2 * m, ch, { fill: 'surface', r: u * 2 });
      b.photo(m + u * 1.6, y + u * 1.6, ch - u * 3.2, ch - u * 3.2, { r: u * 1.4 });
      const x = m + ch;
      b.text(`Oferta ${i + 1}`, x, y + ch * 0.14, W * 0.5, { size: u * 4.6, font: 'd', color: 'text', fit: ch * 0.2 });
      b.text('Describe aquí la promoción: qué incluye y hasta cuándo.', x, y + ch * 0.36, W - m - x - u * 3, { size: u * 2.8, font: 'b', color: 'muted', fit: ch * 0.36 });
      b.text('$000', x, y + ch * 0.74, W * 0.25, { size: u * 5, font: 'd', color: 'primary', fit: ch * 0.2 });
      b.text('$000', x + W * 0.2, y + ch * 0.78, W * 0.2, { size: u * 3, font: 'b', color: 'muted', op: 0.8, fit: ch * 0.15 });
    }
  } else {
    const cw = (W - 2 * m - gap * 2) / 3, ch = H * 0.9 - top;
    for (let i = 0; i < n; i++) {
      const x = m + i * (cw + gap);
      b.rect(x, top, cw, ch, { fill: 'surface', r: u * 2 });
      b.photo(x + u * 1.4, top + u * 1.4, cw - u * 2.8, ch * 0.45, { r: u * 1.4 });
      b.text(`Oferta ${i + 1}`, x + u * 2, top + ch * 0.52, cw - u * 4, { size: u * 4, font: 'd', color: 'text', fit: ch * 0.12 });
      b.text('Describe la promoción y hasta cuándo.', x + u * 2, top + ch * 0.64, cw - u * 4, { size: u * 2.6, font: 'b', color: 'muted', fit: ch * 0.18 });
      b.text('$000', x + u * 2, top + ch * 0.84, cw - u * 4, { size: u * 4.6, font: 'd', color: 'primary', fit: ch * 0.13 });
    }
  }
};

const galeria: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.06, g = u * 1.8;
  kicker(b, 'Galería', m, H * 0.05, W * 0.5);
  b.text('Lo mejor de nuestro trabajo', m, H * 0.08, W * 0.84, { size: u * (P ? 7.5 : 6.5), font: 'd', color: 'text', fit: H * 0.1 });
  const top = H * (P ? 0.2 : 0.24), bh = H - top - m;
  if (P) {
    const cw = (W - 2 * m - g) / 2;
    b.photo(m, top, cw, bh * 0.58, { r: u * 2 });
    b.photo(m + cw + g, top, cw, bh * 0.36, { r: u * 2 });
    b.photo(m + cw + g, top + bh * 0.36 + g, cw, bh * 0.22 - g, { r: u * 2 });
    b.photo(m, top + bh * 0.58 + g, cw * 0.6 - g / 2, bh * 0.42 - g, { r: u * 2 });
    b.photo(m + cw * 0.6 + g / 2, top + bh * 0.58 + g, cw * 1.4 + g / 2, bh * 0.42 - g, { r: u * 2 });
    b.text('Pie de foto o nombre del producto', m, H * 0.965, W * 0.7, { size: u * 2.4, font: 'b', color: 'muted', fit: u * 4 });
  } else {
    const cw = (W - 2 * m - g * 3) / 4;
    b.photo(m, top, cw * 2 + g, bh, { r: u * 2 });
    b.photo(m + cw * 2 + g * 2, top, cw, bh * 0.5 - g / 2, { r: u * 2 });
    b.photo(m + cw * 3 + g * 3, top, cw, bh * 0.5 - g / 2, { r: u * 2 });
    b.photo(m + cw * 2 + g * 2, top + bh * 0.5 + g / 2, cw * 2 + g, bh * 0.5 - g / 2, { r: u * 2 });
  }
};

const lookbook: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b);
  b.photo(0, 0, W, H);
  if (P) {
    b.rect(W * 0.06, H * 0.68, W * 0.88, H * 0.26, { fill: 'bg', r: u * 2, op: 0.96 });
    kicker(b, 'Nueva colección', W * 0.1, H * 0.7, W * 0.5);
    b.text('Título de la colección', W * 0.1, H * 0.735, W * 0.8, { size: u * 8, font: 'd', color: 'text', lh: 1.05, fit: H * 0.1 });
    b.text('Una frase corta que describa el estilo, los materiales o la ocasión ideal.', W * 0.1, H * 0.84, W * 0.8, { size: u * 3, font: 'b', color: 'muted', fit: H * 0.07 });
  } else {
    b.rect(W * 0.05, H * 0.14, W * 0.38, H * 0.6, { fill: 'bg', r: u * 2, op: 0.96 });
    kicker(b, 'Nueva colección', W * 0.08, H * 0.2, W * 0.3);
    b.text('Título de la colección', W * 0.08, H * 0.26, W * 0.32, { size: u * 7.5, font: 'd', color: 'text', lh: 1.05, fit: H * 0.25 });
    b.text('Una frase corta que describa el estilo o la ocasión ideal.', W * 0.08, H * 0.55, W * 0.32, { size: u * 3, font: 'b', color: 'muted', fit: H * 0.15 });
  }
};

const testimonios: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'surface' });
  const P = isP(b), m = W * 0.07;
  kicker(b, 'Clientes felices', m, H * 0.07, W * 0.5);
  b.text('Lo que dicen de nosotros', m, H * 0.1, W * 0.86, { size: u * (P ? 8.5 : 7), font: 'd', color: 'text', fit: H * 0.13 });
  const quotes = [['Excelente calidad y muy buena atención. Lo recomiendo mucho.', 'Nombre del cliente'], ['Llegó rápido y tal como en las fotos. Volveré a comprar.', 'Nombre del cliente'], ['Precios justos y trato amable. Me encantó.', 'Nombre del cliente']];
  const top = H * (P ? 0.27 : 0.33), gap = u * 2.4;
  if (P) {
    const ch = (H * 0.93 - top - gap * 2) / 3;
    quotes.forEach(([q, n], i) => {
      const y = top + i * (ch + gap);
      b.rect(m, y, W - 2 * m, ch, { fill: 'bg', r: u * 2 });
      b.text('“', m + u * 2.5, y + u * 0.5, u * 10, { size: u * 14, font: 'd', color: 'accent', fit: u * 14 });
      b.text(q, m + u * 11, y + ch * 0.18, W - 2 * m - u * 14, { size: u * 3.5, font: 'b', color: 'text', lh: 1.3, fit: ch * 0.45 });
      b.disc(m + u * 14, y + ch * 0.8, u * 6, { fill: 'primary', op: 0.2 });
      b.text(n, m + u * 18.5, y + ch * 0.8 - u * 1.8, W * 0.5, { size: u * 2.8, font: 'd', weight: 700, color: 'primary', fit: u * 4 });
    });
  } else {
    const cw = (W - 2 * m - gap * 2) / 3, ch = H * 0.9 - top;
    quotes.forEach(([q, n], i) => {
      const x = m + i * (cw + gap);
      b.rect(x, top, cw, ch, { fill: 'bg', r: u * 2 });
      b.text('“', x + u * 2, top + u * 0.5, u * 10, { size: u * 13, font: 'd', color: 'accent', fit: u * 13 });
      b.text(q, x + u * 2.4, top + ch * 0.3, cw - u * 4.8, { size: u * 3, font: 'b', color: 'text', lh: 1.3, fit: ch * 0.4 });
      b.disc(x + u * 5, top + ch * 0.86, u * 5.4, { fill: 'primary', op: 0.2 });
      b.text(n, x + u * 9, top + ch * 0.86 - u * 1.6, cw - u * 10, { size: u * 2.6, font: 'd', weight: 700, color: 'primary', fit: u * 4 });
    });
  }
};

const pasos: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.07;
  b.rect(0, 0, W, P ? H * 0.2 : H * 0.26, { fill: 'primary' });
  kicker(b, 'Es muy fácil', m, H * (P ? 0.05 : 0.06), W * 0.5, 'accent');
  b.text('¿Cómo hacer tu pedido?', m, H * (P ? 0.085 : 0.11), W * 0.86, { size: u * 9.5, font: 'd', color: 'onPrimary', fit: H * 0.1 });
  const steps = [['Elige', 'Mira el catálogo y escoge tus productos favoritos.'], ['Escríbenos', 'Mándanos tu pedido por WhatsApp con tu nombre.'], ['Paga', 'Confirma el total y elige tu forma de pago.'], ['Recibe', 'Te lo entregamos o pasas por él. ¡Listo!']];
  if (P) {
    const top = H * 0.27, step = (H * 0.93 - top) / 4;
    steps.forEach(([t, d], i) => {
      const y = top + i * step;
      b.disc(m + u * 7, y + u * 7.5, u * 14, { fill: 'accent' });
      b.text(String(i + 1), m, y + u * 3, u * 14, { size: u * 8, font: 'd', color: 'onAccent', align: 'center', fit: u * 10 });
      b.text(t, m + u * 18, y + u * 1.2, W * 0.6, { size: u * 5.6, font: 'd', color: 'text', fit: u * 8 });
      b.text(d, m + u * 18, y + u * 8.2, W - 2 * m - u * 18, { size: u * 3.1, font: 'b', color: 'muted', fit: step * 0.5 });
      if (i < 3) b.line(m + u * 7, y + u * 15.5, step - u * 17, { color: 'muted', sw: 1, op: 0.3, rot: 90 });
    });
  } else {
    const top = H * 0.36, cw = (W - 2 * m) / 4;
    steps.forEach(([t, d], i) => {
      const x = m + i * cw;
      b.disc(x + u * 6, top + u * 6, u * 12, { fill: 'accent' });
      b.text(String(i + 1), x, top + u * 2.4, u * 12, { size: u * 6.5, font: 'd', color: 'onAccent', align: 'center', fit: u * 9 });
      b.text(t, x, top + u * 14, cw - u * 3, { size: u * 5, font: 'd', color: 'text', fit: u * 7 });
      b.text(d, x, top + u * 21, cw - u * 3, { size: u * 2.8, font: 'b', color: 'muted', fit: H * 0.3 });
    });
  }
};

const paquetes: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.06, gap = u * 2.2;
  kicker(b, 'Planes y paquetes', m, H * 0.06, W * 0.5);
  b.text('Elige el que va contigo', m, H * 0.09, W * 0.88, { size: u * (P ? 8.5 : 7), font: 'd', color: 'text', fit: H * 0.12 });
  const plans = [['Básico', '$000', 'Servicio principal\nAtención por WhatsApp\nEntrega estándar'], ['Popular', '$000', 'Todo lo del Básico\nExtra incluido\nEntrega rápida'], ['Premium', '$000', 'Todo lo del Popular\nAtención prioritaria\nRegalo sorpresa']];
  const top = H * (P ? 0.24 : 0.3), ch = H * 0.93 - top;
  const cols = P ? 1 : 3;
  if (P) {
    const rh = (ch - gap * 2) / 3;
    plans.forEach(([t, p, l], i) => {
      const y = top + i * (rh + gap), hot = i === 1;
      b.rect(m, y, W - 2 * m, rh, { fill: hot ? 'primary' : 'surface', r: u * 2 });
      b.text(t, m + u * 3, y + rh * 0.12, W * 0.4, { size: u * 5.5, font: 'd', color: hot ? 'onPrimary' : 'text', fit: rh * 0.22 });
      b.text(p, m + u * 3, y + rh * 0.45, W * 0.35, { size: u * 7.5, font: 'd', color: hot ? 'accent' : 'primary', fit: rh * 0.3 });
      listEl(b, l, W * 0.5, y + rh * 0.14, W * 0.42, u * 2.9, 'check', hot ? 'onPrimary' : 'text', 1.55);
    });
  } else {
    const cw = (W - 2 * m - gap * 2) / 3;
    plans.forEach(([t, p, l], i) => {
      const x = m + i * (cw + gap), hot = i === 1, y = hot ? top - u * 2 : top, h = hot ? ch + u * 2 : ch;
      b.rect(x, y, cw, h, { fill: hot ? 'primary' : 'surface', r: u * 2 });
      b.text(t, x + u * 3, y + h * 0.08, cw - u * 6, { size: u * 5, font: 'd', color: hot ? 'onPrimary' : 'text', fit: h * 0.12 });
      b.text(p, x + u * 3, y + h * 0.22, cw - u * 6, { size: u * 8, font: 'd', color: hot ? 'accent' : 'primary', fit: h * 0.18 });
      b.line(x + u * 3, y + h * 0.43, cw - u * 6, { color: hot ? 'onPrimary' : 'muted', sw: 1, op: 0.3 });
      listEl(b, l, x + u * 3, y + h * 0.5, cw - u * 6, u * 2.8, 'check', hot ? 'onPrimary' : 'text', 1.6);
    });
  }
  void cols;
};

const menu: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.07;
  b.text('MENÚ', 0, H * 0.06, W, { size: u * 3, font: 'b', weight: 700, color: 'primary', align: 'center', ls: u * 2, fit: u * 5 });
  b.text('Nuestros platillos', m, H * 0.09, W - 2 * m, { size: u * (P ? 10 : 8), font: 'd', color: 'text', align: 'center', fit: H * 0.12 });
  b.rect(W / 2 - W * 0.05, H * (P ? 0.215 : 0.245), W * 0.1, 3, { fill: 'accent' });
  const items = [['Platillo uno', 'Ingredientes o breve descripción', '$000'], ['Platillo dos', 'Ingredientes o breve descripción', '$000'], ['Platillo tres', 'Ingredientes o breve descripción', '$000'], ['Platillo cuatro', 'Ingredientes o breve descripción', '$000'], ['Platillo cinco', 'Ingredientes o breve descripción', '$000'], ['Platillo seis', 'Ingredientes o breve descripción', '$000']];
  const top = H * (P ? 0.27 : 0.31);
  const colsN = P ? 1 : 2, per = items.length / colsN;
  const cw = (W - 2 * m - (colsN - 1) * W * 0.06) / colsN;
  const step = (H * 0.92 - top) / per;
  items.forEach(([n, d, p], i) => {
    const col = Math.floor(i / per), r = i % per;
    const x = m + col * (cw + W * 0.06), y = top + r * step;
    b.text(n, x, y, cw * 0.72, { size: u * (P ? 4.6 : 3.8), font: 'd', color: 'text', fit: u * 7 });
    b.text(p, x + cw * 0.72, y, cw * 0.28, { size: u * (P ? 4.6 : 3.8), font: 'd', color: 'primary', align: 'right', fit: u * 7 });
    b.text(d, x, y + u * (P ? 6.4 : 5.4), cw * 0.8, { size: u * 2.6, font: 'b', color: 'muted', fit: u * 5 });
    b.line(x, y + step * 0.88, cw, { color: 'muted', sw: 1, op: 0.25 });
  });
};

const listaProductos: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.06, gap = u * 2.2;
  kicker(b, 'Catálogo', m, H * 0.05, W * 0.5);
  b.text('Nuestros productos', m, H * 0.08, W * 0.7, { size: u * (P ? 8 : 6.5), font: 'd', color: 'text', fit: H * 0.1 });
  const colsN = P ? 1 : 2, rowsN = P ? 4 : 2;
  const top = H * (P ? 0.2 : 0.24);
  const cw = (W - 2 * m - gap * (colsN - 1)) / colsN, ch = (H * 0.95 - top - gap * (rowsN - 1)) / rowsN;
  let n = 1;
  for (let r = 0; r < rowsN; r++) for (let q = 0; q < colsN; q++) {
    const x = m + q * (cw + gap), y = top + r * (ch + gap);
    b.rect(x, y, cw, ch, { fill: 'surface', r: u * 2 });
    b.photo(x + u * 1.4, y + u * 1.4, ch * 1.1, ch - u * 2.8, { r: u * 1.4 });
    const tx = x + ch * 1.1 + u * 3, tw = cw - ch * 1.1 - u * 4.6;
    b.text(`Producto ${n}`, tx, y + ch * 0.12, tw, { size: u * (P ? 4.4 : 3.6), font: 'd', color: 'text', fit: ch * 0.2 });
    b.text('Descripción breve con lo más importante del producto.', tx, y + ch * 0.36, tw, { size: u * 2.6, font: 'b', color: 'muted', fit: ch * 0.34 });
    b.text('$000', tx, y + ch * 0.74, tw, { size: u * (P ? 4.8 : 4), font: 'd', color: 'primary', fit: ch * 0.2 });
    n++;
  }
};

const productoDoble: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.06, gap = u * 3;
  const card = (x: number, y: number, w: number, h: number, i: number) => {
    b.photo(x, y, w, h * 0.68, { r: u * 2 });
    b.text(`Producto ${i}`, x, y + h * 0.72, w * 0.64, { size: u * 5, font: 'd', color: 'text', fit: h * 0.12 });
    b.text('$000', x + w * 0.6, y + h * 0.72, w * 0.4, { size: u * 5, font: 'd', color: 'primary', align: 'right', fit: h * 0.12 });
    b.text('Descripción del producto en una o dos líneas.', x, y + h * 0.84, w, { size: u * 2.8, font: 'b', color: 'muted', fit: h * 0.15 });
  };
  if (P) {
    const ch = (H - 2 * m - gap) / 2;
    card(m, m, W - 2 * m, ch, 1);
    card(m, m + ch + gap, W - 2 * m, ch, 2);
  } else {
    const cw = (W - 2 * m - gap) / 2;
    card(m, m, cw, H - 2 * m, 1);
    card(m + cw + gap, m, cw, H - 2 * m, 2);
  }
};

const ubicacion: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.07;
  const info = 'Dirección: Calle y número, colonia\nCiudad y estado\nHorario: Lun a Sáb, 9:00 a 19:00\nWhatsApp: 000 000 0000\nInstagram: @tunegocio';
  if (P) {
    kicker(b, 'Visítanos', m, H * 0.07, W * 0.5);
    b.text('Dónde estamos', m, H * 0.1, W * 0.86, { size: u * 10, font: 'd', color: 'text', fit: H * 0.12 });
    b.photo(m, H * 0.25, W - 2 * m, H * 0.38, { r: u * 2 });
    b.rect(m, H * 0.66, W - 2 * m, H * 0.27, { fill: 'primary', r: u * 2 });
    listEl(b, info, m + u * 4, H * 0.685, W - 2 * m - u * 8, u * 3.2, 'none', 'onPrimary', 1.55);
  } else {
    b.photo(W * 0.5, 0, W * 0.5, H);
    kicker(b, 'Visítanos', m, H * 0.12, W * 0.4);
    b.text('Dónde estamos', m, H * 0.18, W * 0.4, { size: u * 8.5, font: 'd', color: 'text', fit: H * 0.2 });
    b.rect(m, H * 0.42, W * 0.38, H * 0.46, { fill: 'primary', r: u * 2 });
    listEl(b, info, m + u * 2.4, H * 0.45, W * 0.38 - u * 4.8, u * 2.9, 'none', 'onPrimary', 1.55);
  }
};

const faq: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.07;
  kicker(b, 'Dudas comunes', m, H * 0.07, W * 0.5);
  b.text('Preguntas frecuentes', m, H * 0.1, W * 0.86, { size: u * (P ? 9 : 7.5), font: 'd', color: 'text', fit: H * 0.13 });
  const qa = [['¿Hacen envíos?', 'Sí, a domicilio y también puedes recoger en tienda.'], ['¿Qué formas de pago aceptan?', 'Efectivo, transferencia y tarjeta.'], ['¿Cuánto tarda mi pedido?', 'Normalmente de 1 a 3 días hábiles.'], ['¿Puedo cambiar un producto?', 'Sí, dentro de los primeros 7 días con tu ticket.']];
  const colsN = P ? 1 : 2, per = qa.length / colsN, gap = W * 0.05;
  const top = H * (P ? 0.27 : 0.34), cw = (W - 2 * m - (colsN - 1) * gap) / colsN, step = (H * 0.93 - top) / per;
  qa.forEach(([q, a], i) => {
    const x = m + Math.floor(i / per) * (cw + gap), y = top + (i % per) * step;
    b.rect(x, y, u * 1.2, step - u * 3, { fill: 'accent' });
    b.text(q, x + u * 4, y, cw - u * 4, { size: u * 4.2, font: 'd', color: 'text', fit: u * 7 });
    b.text(a, x + u * 4, y + u * 7, cw - u * 4, { size: u * 3, font: 'b', color: 'muted', fit: step - u * 10 });
  });
};

const portadaMinimal: Fn = (b, c) => {
  const { w: W, h: H, u } = b;
  b.setBg({ fill: 'bg' });
  const P = isP(b), m = W * 0.08;
  b.line(m, H * 0.08, W - 2 * m, { color: 'text', sw: 2 });
  b.text(c.name, m, H * 0.095, W * 0.6, { size: u * 2.8, font: 'd', weight: 800, color: 'text', upper: true, ls: 2, role: 'name', fit: u * 4 });
  b.text(`${c.year}`, W - m - W * 0.3, H * 0.095, W * 0.3, { size: u * 2.8, font: 'd', color: 'text', align: 'right', fit: u * 4 });
  if (P) {
    b.text('Catálogo', m, H * 0.3, W - 2 * m, { size: u * 25, font: 'd', color: 'text', lh: 0.95, fit: H * 0.22 });
    b.text('de productos', m, H * 0.45, W - 2 * m, { size: u * 14, font: 'd', color: 'primary', lh: 1, fit: H * 0.12 });
    b.photo(m, H * 0.62, W - 2 * m, H * 0.3, { r: u * 1 });
  } else {
    b.text('Catálogo', m, H * 0.25, W * 0.5, { size: u * 18, font: 'd', color: 'text', lh: 0.95, fit: H * 0.3 });
    b.text('de productos', m, H * 0.52, W * 0.5, { size: u * 9, font: 'd', color: 'primary', lh: 1, fit: H * 0.14 });
    b.photo(W * 0.58, H * 0.2, W * 0.34, H * 0.7, { r: u * 1 });
  }
  b.line(m, H * 0.94, W - 2 * m, { color: 'text', sw: 2 });
  b.logo(m, H * 0.17, W * 0.2, H * 0.07);
};

const BUILDERS: Record<string, Fn> = { portadaFoto, portadaColor, indice, divisor, productos4, productos6, productos9, destacado, precios, nosotros, contacto, portadaMinimal, ofertas, galeria, lookbook, testimonios, pasos, paquetes, menu, listaProductos, productoDoble, ubicacion, faq };

/* --------------------------- API pública --------------------------- */
export interface BuiltPage { elements: any[]; bg: PageBg; size: CanvasSize }
export interface BuildOpts {
  style: CatalogStyle;
  orient: Orient;
  brand?: BrandKit | null;
  logo?: { src: string; w: number; h: number } | null;
}

const FONT_NAMES = new Set(FONT_LIBRARY.map((f) => f.name));

export function buildCatalogPage(kind: string, o: BuildOpts): BuiltPage {
  const fn = BUILDERS[kind] || BUILDERS.productos4;
  const size = ORIENT_SIZE[o.orient];
  let pal: Palette = PALETTES[o.style.palette];
  const fonts = { ...FONT_PAIRS[o.style.fonts] };
  if (o.brand) {
    pal = brandPalette(pal, o.brand);
    if (o.brand.brandFont && FONT_NAMES.has(o.brand.brandFont)) fonts.d = o.brand.brandFont;
  }
  const b = new B(size.w, size.h, pal, fonts);
  const name = (o.brand?.businessName || '').trim() || 'TU NEGOCIO';
  fn(b, { name, year: new Date().getFullYear(), hasLogo: !!o.logo });
  const built = b.done();
  const elements: any[] = built.elements.map((e) => { const { tk, placeholder, ...rest } = e as any; return { ...rest, ...(placeholder ? { placeholder: true } : {}) }; });
  if (o.logo && built.logo) {
    elements.push(logoElement(built.logo, o.logo.src, { w: o.logo.w, h: o.logo.h }, false));
  }
  const { tk: _tk, ...bg } = built.bg as any;
  return { elements, bg, size };
}

// Páginas con productos reales: 4, 6 o 9 por página (la última página lleva los que sobran)
export function gridDims(per: 4 | 6 | 9, orient: Orient): [number, number] {
  if (per === 4) return orient === 'v' ? [2, 2] : [4, 1];
  if (per === 6) return orient === 'v' ? [2, 3] : [3, 2];
  return orient === 'v' ? [3, 3] : [5, 2];
}

export function buildProductPages(per: 4 | 6 | 9, products: ProductLite[], o: BuildOpts): BuiltPage[] {
  const [cols, rows] = gridDims(per, o.orient);
  const size = ORIENT_SIZE[o.orient];
  let pal: Palette = PALETTES[o.style.palette];
  const fonts = { ...FONT_PAIRS[o.style.fonts] };
  if (o.brand) {
    pal = brandPalette(pal, o.brand);
    if (o.brand.brandFont && FONT_NAMES.has(o.brand.brandFont)) fonts.d = o.brand.brandFont;
  }
  const name = (o.brand?.businessName || '').trim() || 'TU NEGOCIO';
  const out: BuiltPage[] = [];
  const per2 = cols * rows;
  for (let i = 0; i < products.length; i += per2) {
    const b = new B(size.w, size.h, pal, fonts);
    grid(cols, rows)(b, { name, year: new Date().getFullYear(), hasLogo: false, items: products.slice(i, i + per2), heading: 'Nuestros productos' });
    const built = b.done();
    const elements: any[] = built.elements.map((e) => { const { tk, ...rest } = e as any; return rest; });
    const { tk: _tk, ...bg } = built.bg as any;
    out.push({ elements, bg, size });
  }
  return out;
}

export function buildCatalogPack(o: BuildOpts): BuiltPage[] {
  return FULL_PACK.map((k) => buildCatalogPage(k, o));
}
