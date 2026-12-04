// Composiciones: Catálogos y productos + Restaurantes y alimentos.
import { LayoutFn, button, nameTag, contactLine, stars, dots, qrBox } from './layoutBase';

export const LAYOUTS_B: Record<string, LayoutFn> = {
  /* ---------------- Catálogos ---------------- */
  // Portada: foto a sangre con bloque de título
  catalogoPortada: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(0, 0, W, H * 0.68, {});
    b.rect(0, H * 0.6, W, H * 0.4, { fill: 'primary' });
    b.rect(W * 0.08, H * 0.54, W * 0.5, H * 0.1, { fill: 'accent' });
    b.text(c.kicker ?? 'COLECCIÓN 2026', W * 0.08, H * 0.54 + H * 0.032, W * 0.5, { size: u * 3.4, font: 'b', weight: 800, color: 'onAccent', align: 'center', upper: true, ls: 3 });
    b.text(c.title, W * 0.08, H * 0.69, W * 0.84, { size: u * 15, font: 'd', color: 'onPrimary', lh: 1, fit: H * 0.16, upper: true });
    b.text(c.sub ?? '', W * 0.08, H * 0.855, W * 0.84, { size: u * 4, color: 'onPrimary', op: 0.9, fit: H * 0.06 });
    nameTag(b, c, W * 0.08, H * 0.935, W * 0.5, { size: u * 3, color: 'onPrimary' });
    b.logo(W * 0.74, H * 0.915, W * 0.18, H * 0.06, 'right');
  },
  // Página de producto: cuadrícula 2×2
  catalogoGrid: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.text(c.title, W * 0.07, H * 0.04, W * 0.6, { size: u * 8, font: 'd', color: 'text', fit: H * 0.06 });
    b.rect(W * 0.07, H * 0.105, W * 0.12, 4, { fill: 'accent' });
    nameTag(b, c, W * 0.6, H * 0.05, W * 0.33, { size: u * 2.4, align: 'right', color: 'muted' });
    const items = c.items ?? [['Producto uno', '', '$000'], ['Producto dos', '', '$000'], ['Producto tres', '', '$000'], ['Producto cuatro', '', '$000']];
    const cw = W * 0.4, ch = H * 0.34;
    items.slice(0, 4).forEach((it, i) => {
      const x = W * 0.07 + (i % 2) * (W * 0.46);
      const y = H * 0.14 + Math.floor(i / 2) * (H * 0.4);
      b.photo(x, y, cw, ch * 0.78, { r: u * 2 });
      b.text(it[0], x, y + ch * 0.82, cw * 0.66, { size: u * 3.6, font: 'b', weight: 700, color: 'text', fit: ch * 0.14 });
      b.text(it[1] ?? '', x, y + ch * 0.82 + u * 4.6, cw * 0.66, { size: u * 2.6, color: 'muted', fit: ch * 0.12 });
      b.rect(x + cw * 0.68, y + ch * 0.8, cw * 0.32, u * 6.4, { fill: 'primary', r: u * 3.2 });
      b.text(it[2] ?? '', x + cw * 0.68, y + ch * 0.8 + u * 1.4, cw * 0.32, { size: u * 3.4, font: 'd', color: 'onPrimary', align: 'center', fit: u * 5 });
    });
    contactLine(b, c, W * 0.07, H * 0.95, W * 0.86, { align: 'center', size: u * 2.4 });
  },
  // Lista: filas con foto, nombre y precio
  catalogoLista: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.rect(0, 0, W, H * 0.16, { fill: 'secondary' });
    b.text(c.title, W * 0.07, H * 0.04, W * 0.7, { size: u * 8.4, font: 'd', color: 'onSecondary', fit: H * 0.09 });
    nameTag(b, c, W * 0.07, H * 0.12, W * 0.5, { size: u * 2.2, color: 'accent' });
    const items = c.items ?? [['Artículo', 'Descripción corta', '$000'], ['Artículo', 'Descripción corta', '$000'], ['Artículo', 'Descripción corta', '$000']];
    items.slice(0, 4).forEach((it, i) => {
      const y = H * 0.2 + i * H * 0.195;
      b.rect(W * 0.06, y, W * 0.88, H * 0.175, { fill: 'bg', r: u * 2 });
      b.photo(W * 0.07, y + H * 0.01, H * 0.155, H * 0.155, { r: u * 2 });
      b.text(it[0], W * 0.07 + H * 0.18, y + H * 0.03, W * 0.4, { size: u * 4.2, font: 'd', color: 'text', fit: H * 0.05 });
      b.text(it[1] ?? '', W * 0.07 + H * 0.18, y + H * 0.085, W * 0.38, { size: u * 2.8, color: 'muted', fit: H * 0.07 });
      b.text(it[2] ?? '', W * 0.7, y + H * 0.052, W * 0.22, { size: u * 6, font: 'd', color: 'primary', align: 'right', fit: H * 0.06 });
    });
    contactLine(b, c, W * 0.07, H * 0.965, W * 0.86, { align: 'center', size: u * 2.3 });
  },
  // Mosaico de fotos de distinto tamaño
  catalogoMosaico: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    const g = u * 1.6;
    b.photo(g, g, W * 0.6 - g, H * 0.42, {});
    b.photo(W * 0.6 + g, g, W * 0.4 - 2 * g, H * 0.2 - g, {});
    b.photo(W * 0.6 + g, H * 0.2 + g, W * 0.4 - 2 * g, H * 0.22 - g, {});
    b.rect(g, H * 0.42 + g, W * 0.38, H * 0.3, { fill: 'primary' });
    b.photo(W * 0.38 + 2 * g, H * 0.42 + g, W * 0.62 - 3 * g, H * 0.3, {});
    b.text(c.kicker ?? 'NUEVA COLECCIÓN', W * 0.05, H * 0.45, W * 0.3, { size: u * 2.6, font: 'b', weight: 700, color: 'accent', upper: true, ls: 2 });
    b.text(c.title, W * 0.05, H * 0.49, W * 0.3, { size: u * 8, font: 'd', color: 'onPrimary', lh: 1.05, fit: H * 0.18, upper: true });
    b.rect(0, H * 0.75, W, H * 0.25, { fill: 'surface' });
    b.text(c.sub ?? '', W * 0.06, H * 0.79, W * 0.6, { size: u * 4, color: 'text', fit: H * 0.12 });
    button(b, W * 0.06, H * 0.9, W * 0.3, H * 0.06, c.cta ?? 'Ver catálogo', { size: u * 2.6 });
    nameTag(b, c, W * 0.55, H * 0.915, W * 0.4, { align: 'right', size: u * 2.6, color: 'primary' });
  },
  // Tipo revista: titular sobre la foto
  catalogoMagazine: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(0, 0, W, H, {});
    b.rect(0, H * 0.58, W, H * 0.42, { fill: 'bg', op: 0.92 });
    b.rect(W * 0.07, H * 0.06, W * 0.3, u * 1.2, { fill: 'accent' });
    nameTag(b, c, W * 0.07, H * 0.08, W * 0.7, { size: u * 3.4, color: 'white' });
    b.text(c.kicker ?? 'EDICIÓN ESPECIAL', W * 0.07, H * 0.555, W * 0.5, { size: u * 2.8, font: 'b', weight: 700, color: 'accent', upper: true, ls: 3 });
    b.text(c.title, W * 0.07, H * 0.6, W * 0.86, { size: u * 16, font: 'd', color: 'text', lh: 0.98, fit: H * 0.2, upper: true });
    b.line(W * 0.07, H * 0.82, W * 0.1, { color: 'accent', sw: 5 });
    b.text(c.sub ?? '', W * 0.07, H * 0.845, W * 0.6, { size: u * 3.8, color: 'muted', fit: H * 0.1 });
    b.text(c.pct ?? '01', W * 0.7, H * 0.82, W * 0.23, { size: u * 14, font: 'd', color: 'primary', align: 'right', fit: H * 0.1 });
  },
  // Lista de precios en dos columnas
  listaPrecios: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.2, { fill: 'primary' });
    nameTag(b, c, W * 0.08, H * 0.04, W * 0.6, { size: u * 2.6, color: 'accent' });
    b.text(c.title, W * 0.08, H * 0.085, W * 0.84, { size: u * 12, font: 'd', color: 'onPrimary', fit: H * 0.09, upper: true });
    const items = c.items ?? [];
    const half = Math.ceil(items.length / 2);
    [items.slice(0, half), items.slice(half)].forEach((col, ci) => {
      const x = W * 0.08 + ci * W * 0.46;
      col.forEach((it, i) => {
        const y = H * 0.26 + i * H * 0.1;
        b.text(it[0], x, y, W * 0.26, { size: u * 3.6, font: 'b', weight: 700, color: 'text', fit: H * 0.045 });
        b.text(it[2] ?? it[1] ?? '', x + W * 0.26, y, W * 0.12, { size: u * 3.8, font: 'd', color: 'primary', align: 'right', fit: H * 0.045 });
        b.text(it[1] && it[2] ? it[1] : '', x, y + u * 4.8, W * 0.26, { size: u * 2.5, color: 'muted', fit: H * 0.04 });
        b.line(x, y + H * 0.075, W * 0.38, { color: 'surface', sw: 2 });
      });
    });
    b.rect(W * 0.08, H * 0.9, W * 0.84, H * 0.06, { fill: 'accent', r: u * 1.5 });
    b.text(c.foot ?? c.contact ?? '', W * 0.08, H * 0.9 + H * 0.016, W * 0.84, { size: u * 3, font: 'b', weight: 700, color: 'onAccent', align: 'center', fit: H * 0.04 });
  },
  // Producto destacado: foto izquierda, ficha derecha (horizontal)
  catalogoDestacado: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.photo(0, 0, W * 0.5, H, {});
    b.disc(W * 0.5, H * 0.5, u * 20, { fill: 'accent' });
    b.text(c.pct ?? '-20%', W * 0.5 - u * 10, H * 0.5 - u * 3.8, u * 20, { size: u * 7.4, font: 'd', color: 'onAccent', align: 'center', fit: u * 8 });
    b.text(c.kicker ?? 'DESTACADO', W * 0.58, H * 0.1, W * 0.36, { size: u * 2.4, font: 'b', weight: 700, color: 'primary', upper: true, ls: 3 });
    b.text(c.title, W * 0.58, H * 0.16, W * 0.36, { size: u * 8, font: 'd', color: 'text', lh: 1.05, fit: H * 0.22 });
    (c.list ?? []).slice(0, 4).forEach((t, i) => {
      b.icon('check-mark', W * 0.58, H * 0.44 + i * H * 0.075, u * 3.2, u * 3.2, { fill: 'primary' });
      b.text(t, W * 0.58 + u * 5.4, H * 0.435 + i * H * 0.075, W * 0.32, { size: u * 2.8, color: 'text', fit: H * 0.06 });
    });
    b.text(c.price ?? '$000', W * 0.58, H * 0.76, W * 0.2, { size: u * 9, font: 'd', color: 'primary', fit: H * 0.12 });
    button(b, W * 0.58, H * 0.88, W * 0.28, H * 0.07, c.cta ?? 'Comprar', { size: u * 2.6 });
  },
  // Tres columnas de tarjetas (horizontal)
  catalogoTres: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.16, { fill: 'secondary' });
    b.text(c.title, W * 0.05, H * 0.035, W * 0.6, { size: u * 8, font: 'd', color: 'onSecondary', fit: H * 0.09 });
    nameTag(b, c, W * 0.6, H * 0.06, W * 0.35, { align: 'right', size: u * 2.6, color: 'accent' });
    const items = c.items ?? [['Uno', '', ''], ['Dos', '', ''], ['Tres', '', '']];
    const cw = W * 0.28;
    items.slice(0, 3).forEach((it, i) => {
      const x = W * 0.05 + i * (cw + W * 0.0425);
      b.rect(x, H * 0.22, cw, H * 0.72, { fill: 'surface', r: u * 2.4 });
      b.photo(x + u * 1.2, H * 0.22 + u * 1.2, cw - u * 2.4, H * 0.4, { r: u * 1.6 });
      b.text(it[0], x + u * 2.4, H * 0.66, cw - u * 4.8, { size: u * 3.6, font: 'd', color: 'text', fit: H * 0.06 });
      b.text(it[1] ?? '', x + u * 2.4, H * 0.73, cw - u * 4.8, { size: u * 2.4, color: 'muted', fit: H * 0.1 });
      b.text(it[2] ?? '', x + u * 2.4, H * 0.86, cw - u * 4.8, { size: u * 5, font: 'd', color: 'primary', fit: H * 0.07 });
    });
  },
  // Menú de productos por categorías
  menuProductos: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.34, H, { fill: 'primary' });
    nameTag(b, c, W * 0.04, H * 0.05, W * 0.28, { size: u * 2.8, color: 'onPrimary' });
    b.text(c.title, W * 0.04, H * 0.2, W * 0.28, { size: u * 12, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.4, upper: true });
    b.icon('star-4-soft', W * 0.05, H * 0.8, W * 0.12, W * 0.12, { fill: 'accent' });
    const items = c.items ?? [];
    items.slice(0, 5).forEach((it, i) => {
      const y = H * 0.07 + i * H * 0.178;
      b.text(it[0], W * 0.4, y, W * 0.4, { size: u * 4.6, font: 'd', color: 'text', fit: H * 0.06 });
      b.text(it[2] ?? '', W * 0.78, y, W * 0.16, { size: u * 4.6, font: 'd', color: 'primary', align: 'right', fit: H * 0.06 });
      b.text(it[1] ?? '', W * 0.4, y + H * 0.055, W * 0.54, { size: u * 2.8, color: 'muted', fit: H * 0.07 });
      b.line(W * 0.4, y + H * 0.14, W * 0.54, { color: 'surface', sw: 2 });
    });
  },
  // Lookbook de moda (historia): número grande, foto
  catalogoLookbook: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.photo(W * 0.1, H * 0.1, W * 0.8, H * 0.66, { r: 0 });
    b.rect(W * 0.04, H * 0.06, W * 0.8, H * 0.66, { stroke: 'primary', sw: 3, op: 1 });
    b.text(c.pct ?? '01', W * 0.52, H * 0.66, W * 0.42, { size: u * 34, font: 'd', color: 'primary', align: 'right', lh: 1, fit: H * 0.14 });
    b.text(c.title, W * 0.08, H * 0.8, W * 0.6, { size: u * 9, font: 'd', color: 'text', lh: 1.05, fit: H * 0.1 });
    b.text(c.sub ?? '', W * 0.08, H * 0.905, W * 0.6, { size: u * 3.4, color: 'muted', fit: H * 0.05 });
    nameTag(b, c, W * 0.08, H * 0.04, W * 0.6, { size: u * 2.6, color: 'text' });
  },

  /* ---------------- Restaurantes ---------------- */
  // Menú elegante centrado con filetes
  menuElegante: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.05, H * 0.035, W * 0.9, H * 0.93, { stroke: 'accent', sw: 2 });
    b.text(c.name ?? 'RESTAURANTE', W * 0.1, H * 0.07, W * 0.8, { size: u * 5, font: 'd', color: 'accent', align: 'center', upper: true, ls: 6, role: 'name', fit: H * 0.05 });
    b.text(c.title, W * 0.1, H * 0.11, W * 0.8, { size: u * 16, font: 'd', color: 'text', align: 'center', fit: H * 0.1 });
    b.line(W * 0.4, H * 0.215, W * 0.2, { color: 'accent', sw: 2 });
    const items = c.items ?? [];
    items.slice(0, 7).forEach((it, i) => {
      const y = H * 0.25 + i * H * 0.098;
      b.text(it[0], W * 0.14, y, W * 0.56, { size: u * 4, font: 'd', color: 'text', fit: H * 0.04 });
      b.text(it[2] ?? '', W * 0.7, y, W * 0.16, { size: u * 4, font: 'd', color: 'accent', align: 'right', fit: H * 0.04 });
      b.text(it[1] ?? '', W * 0.14, y + H * 0.04, W * 0.72, { size: u * 2.6, color: 'muted', italic: true, fit: H * 0.04 });
    });
    b.text(c.foot ?? '', W * 0.1, H * 0.92, W * 0.8, { size: u * 2.4, color: 'muted', align: 'center', fit: H * 0.03 });
  },
  // Menú cafetería: oscuro, dos columnas
  menuCafe: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.disc(W * 0.9, H * 0.08, u * 44, { fill: 'primary', op: 0.25 });
    b.text(c.kicker ?? 'CAFETERÍA', W * 0.08, H * 0.05, W * 0.5, { size: u * 3, font: 'b', weight: 700, color: 'accent', upper: true, ls: 5 });
    b.text(c.title, W * 0.08, H * 0.09, W * 0.84, { size: u * 13, font: 'd', color: 'text', fit: H * 0.12 });
    b.rect(W * 0.08, H * 0.23, W * 0.84, 2, { fill: 'primary' });
    const items = c.items ?? [];
    const half = Math.ceil(items.length / 2);
    [items.slice(0, half), items.slice(half)].forEach((col, ci) => {
      col.forEach((it, i) => {
        const x = W * 0.08 + ci * W * 0.46;
        const y = H * 0.28 + i * H * 0.115;
        b.text(it[0], x, y, W * 0.28, { size: u * 3.8, font: 'd', color: 'text', fit: H * 0.045 });
        b.text(it[2] ?? '', x + W * 0.28, y, W * 0.1, { size: u * 3.8, font: 'd', color: 'accent', align: 'right', fit: H * 0.045 });
        b.text(it[1] ?? '', x, y + H * 0.05, W * 0.38, { size: u * 2.5, color: 'muted', fit: H * 0.05 });
      });
    });
    b.text(c.foot ?? '', W * 0.08, H * 0.9, W * 0.84, { size: u * 2.8, color: 'accent', align: 'center', fit: H * 0.04 });
  },
  // Menú de restaurante: foto de cabecera + secciones
  menuRestaurante: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.photo(0, 0, W, H * 0.3, {});
    b.rect(W * 0.08, H * 0.24, W * 0.84, H * 0.1, { fill: 'primary' });
    b.text(c.title, W * 0.08, H * 0.24 + H * 0.022, W * 0.84, { size: u * 8, font: 'd', color: 'onPrimary', align: 'center', upper: true, fit: H * 0.06 });
    const secs = c.items ?? [];
    secs.slice(0, 3).forEach((s, i) => {
      const y = H * 0.38 + i * H * 0.2;
      b.text(s[0], W * 0.08, y, W * 0.5, { size: u * 4.6, font: 'd', color: 'primary', upper: true, ls: 2, fit: H * 0.05 });
      b.line(W * 0.08, y + H * 0.048, W * 0.84, { color: 'accent', sw: 2 });
      b.text(s[1] ?? '', W * 0.08, y + H * 0.065, W * 0.62, { size: u * 3, color: 'text', lh: 1.45, fit: H * 0.12 });
      b.text(s[2] ?? '', W * 0.7, y + H * 0.065, W * 0.22, { size: u * 3.6, font: 'd', color: 'secondary', align: 'right', lh: 1.45, fit: H * 0.12 });
    });
    nameTag(b, c, W * 0.08, H * 0.965, W * 0.5, { size: u * 2.2, color: 'muted' });
  },
  // Comida rápida: explosión de precio
  comidaRapida: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'accent' });
    b.icon('star-12', W * 0.5 - u * 48, H * 0.45 - u * 48, u * 96, u * 96, { fill: 'primary' });
    b.photo(W * 0.22, H * 0.2, W * 0.56, H * 0.5, { r: u * 28, sh: ['black', 20, 0, 10] });
    b.text(c.title, W * 0.06, H * 0.04, W * 0.88, { size: u * 14, font: 'd', color: 'onAccent', align: 'center', lh: 1, fit: H * 0.15, upper: true });
    b.disc(W * 0.8, H * 0.74, u * 30, { fill: 'alert', stroke: 'white', sw: 5 });
    b.text(c.price ?? '$99', W * 0.8 - u * 11, H * 0.74 - u * 5, u * 22, { size: u * 11, font: 'd', color: 'white', align: 'center', fit: u * 8, min: 6 });
    b.text(c.sub ?? '', W * 0.06, H * 0.78, W * 0.54, { size: u * 5, font: 'b', weight: 800, color: 'onAccent', fit: H * 0.1 });
    nameTag(b, c, W * 0.06, H * 0.92, W * 0.6, { size: u * 3, color: 'onAccent' });
  },
  // Bebida: salpicaduras de círculos
  bebidaAnuncio: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['bg', 'secondary', 170] });
    b.disc(W * 0.5, H * 0.4, u * 96, { fill: 'primary', op: 0.45 });
    b.disc(W * 0.14, H * 0.18, u * 18, { fill: 'accent', op: 0.7 });
    b.disc(W * 0.88, H * 0.28, u * 12, { fill: 'accent', op: 0.8 });
    b.disc(W * 0.8, H * 0.62, u * 22, { fill: 'primary', op: 0.7 });
    b.disc(W * 0.12, H * 0.58, u * 9, { fill: 'accent', op: 0.9 });
    b.photo(W * 0.25, H * 0.15, W * 0.5, H * 0.52, { r: u * 22 });
    b.text(c.kicker ?? 'REFRESCANTE', W * 0.08, H * 0.07, W * 0.84, { size: u * 4, font: 'b', weight: 700, color: 'accent', align: 'center', upper: true, ls: u * 1.6 });
    b.text(c.title, W * 0.06, H * 0.7, W * 0.88, { size: u * 14, font: 'd', color: 'text', align: 'center', lh: 1, fit: H * 0.14 });
    b.text(c.sub ?? '', W * 0.1, H * 0.84, W * 0.8, { size: u * 4.2, color: 'text', op: 0.85, align: 'center', fit: H * 0.06 });
    nameTag(b, c, 0, H * 0.93, W, { align: 'center', size: u * 3, color: 'accent' });
  },
  // Postres: formas suaves y titular caligráfico
  postreAnuncio: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.disc(W * 0.85, H * 0.1, u * 50, { fill: 'primary', op: 0.5 });
    b.disc(W * 0.05, H * 0.55, u * 40, { fill: 'accent', op: 0.5 });
    b.oval(W * 0.12, H * 0.36, W * 0.76, H * 0.5, { fill: 'surface' });
    b.photo(W * 0.18, H * 0.4, W * 0.64, H * 0.42, { r: u * 40 });
    b.text(c.title, W * 0.06, H * 0.08, W * 0.88, { size: u * 22, font: 'd', color: 'secondary', align: 'center', lh: 1, fit: H * 0.2 });
    b.text(c.kicker ?? 'HECHO A MANO', W * 0.06, H * 0.29, W * 0.88, { size: u * 3, font: 'b', weight: 700, color: 'primary', align: 'center', upper: true, ls: 4 });
    b.text(c.sub ?? '', W * 0.1, H * 0.87, W * 0.8, { size: u * 4, color: 'text', align: 'center', fit: H * 0.06 });
    nameTag(b, c, 0, H * 0.94, W, { align: 'center', size: u * 2.6, color: 'secondary' });
  },
  // Menú digital con QR
  menuQR: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'primary' });
    b.disc(W * 0.1, H * 0.1, u * 40, { fill: 'accent', op: 0.4 });
    b.disc(W * 0.95, H * 0.9, u * 56, { fill: 'secondary', op: 0.7 });
    nameTag(b, c, W * 0.08, H * 0.06, W * 0.84, { align: 'center', size: u * 3.4, color: 'onPrimary' });
    b.text(c.title, W * 0.08, H * 0.15, W * 0.84, { size: u * 15, font: 'd', color: 'onPrimary', align: 'center', lh: 1.02, fit: H * 0.2, upper: true });
    const qs = Math.min(W * 0.52, H * 0.34);
    const qy = H * 0.38;
    b.rect(W * 0.5 - qs / 2, qy, qs, qs, { fill: 'white', r: u * 4, sh: ['black', 24, 0, 10] });
    qrBox(b, W * 0.5 - qs * 0.42, qy + qs * 0.08, qs * 0.84);
    b.text('Aquí va tu QR · usa la herramienta Código QR', W * 0.15, qy + qs + u * 2, W * 0.7, { size: u * 2, color: 'onPrimary', op: 0.8, align: 'center', fit: u * 6 });
    b.text(c.sub ?? '', W * 0.1, qy + qs + u * 8, W * 0.8, { size: u * 4.4, color: 'onPrimary', align: 'center', fit: H * 0.09 });
    b.icon('chevron-down', W * 0.46, H * 0.915, W * 0.08, u * 5, { fill: 'accent' });
  },
  // Combos: 3 tarjetas con precio (horizontal)
  combos: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.24, { fill: 'primary' });
    b.text(c.title, W * 0.05, H * 0.04, W * 0.6, { size: u * 14, font: 'd', color: 'onPrimary', fit: H * 0.16, upper: true });
    nameTag(b, c, W * 0.6, H * 0.09, W * 0.35, { align: 'right', color: 'accent', size: u * 3 });
    const items = c.items ?? [['Combo 1', '', '$000'], ['Combo 2', '', '$000'], ['Combo 3', '', '$000']];
    const cw = W * 0.28;
    items.slice(0, 3).forEach((it, i) => {
      const x = W * 0.05 + i * (cw + W * 0.0425);
      const y = H * 0.3;
      b.rect(x, y, cw, H * 0.64, { fill: i === 1 ? 'accent' : 'surface', r: u * 3 });
      b.text(it[0], x + u * 2, y + H * 0.05, cw - u * 4, { size: u * 6.4, font: 'd', color: i === 1 ? 'onAccent' : 'text', align: 'center', fit: H * 0.09 });
      b.text(it[1] ?? '', x + u * 2, y + H * 0.17, cw - u * 4, { size: u * 3.2, color: i === 1 ? 'onAccent' : 'muted', align: 'center', fit: H * 0.22 });
      b.disc(x + cw / 2, y + H * 0.5, u * 17, { fill: i === 1 ? 'primary' : 'accent' });
      b.text(it[2] ?? '', x + cw / 2 - u * 8.5, y + H * 0.5 - u * 3.8, u * 17, { size: u * 7, font: 'd', color: i === 1 ? 'onPrimary' : 'onAccent', align: 'center', fit: u * 9 });
    });
  },
  // Nuevo platillo: foto circular con etiqueta
  nuevoPlatillo: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.46, H, { fill: 'surface' });
    b.disc(W * 0.7, H * 0.5, u * 58, { fill: 'primary' });
    b.photo(W * 0.7 - u * 26, H * 0.5 - u * 26, u * 52, u * 52, { r: u * 26 });
    b.rect(W * 0.04, H * 0.1, W * 0.28, H * 0.07, { fill: 'accent', r: u * 1.2 });
    b.text('NUEVO', W * 0.04, H * 0.1 + H * 0.017, W * 0.28, { size: u * 3.4, font: 'b', weight: 800, color: 'onAccent', align: 'center', ls: 4 });
    b.text(c.title, W * 0.04, H * 0.25, W * 0.34, { size: u * 11, font: 'd', color: 'text', lh: 1.02, fit: H * 0.3 });
    b.text(c.sub ?? '', W * 0.04, H * 0.58, W * 0.3, { size: u * 3.2, color: 'muted', fit: H * 0.16 });
    b.text(c.price ?? '$000', W * 0.04, H * 0.8, W * 0.3, { size: u * 9, font: 'd', color: 'primary', fit: H * 0.1 });
    nameTag(b, c, W * 0.04, H * 0.92, W * 0.4, { size: u * 2.4, color: 'muted' });
  },
  // Repostería: marco en arco
  reposteria: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.1, H * 0.1, W * 0.8, H * 0.5, { fill: 'primary', r: W * 0.4 });
    b.photo(W * 0.14, H * 0.13, W * 0.72, H * 0.45, { r: W * 0.36 });
    b.disc(W * 0.12, H * 0.62, u * 16, { fill: 'accent' });
    b.disc(W * 0.9, H * 0.14, u * 10, { fill: 'accent' });
    b.text(c.title, W * 0.06, H * 0.64, W * 0.88, { size: u * 18, font: 'd', color: 'secondary', align: 'center', lh: 1, fit: H * 0.14 });
    b.text(c.sub ?? '', W * 0.1, H * 0.79, W * 0.8, { size: u * 3.8, color: 'text', align: 'center', fit: H * 0.1 });
    button(b, W * 0.25, H * 0.88, W * 0.5, H * 0.06, c.cta ?? 'Haz tu pedido', { size: u * 3, fill: 'primary' });
    nameTag(b, c, 0, H * 0.04, W, { align: 'center', size: u * 2.6, color: 'secondary' });
  },
};