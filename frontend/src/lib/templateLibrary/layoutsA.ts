// Composiciones: Publicidad y promociones + Redes sociales.
import { LayoutFn, button, nameTag, contactLine, stars, dots } from './layoutBase';

export const LAYOUTS_A: Record<string, LayoutFn> = {
  /* ---------------- Publicidad ---------------- */
  // Banda diagonal con porcentaje gigante (vertical)
  ofertaDiagonal: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.tri(W * 0.5, 0, W * 0.5, H * 0.2, { fill: 'secondary', op: 0.85 });
    b.disc(W * 0.9, H * 0.3, u * 14, { fill: 'accent', op: 0.9 });
    nameTag(b, c, W * 0.08, H * 0.05, W * 0.6, { size: u * 3.2 });
    b.text(c.kicker ?? 'OFERTA', W * 0.08, H * 0.13, W * 0.84, { size: u * 5, font: 'b', weight: 700, color: 'accent', upper: true, ls: u * 1.2 });
    b.text(c.title, W * 0.08, H * 0.18, W * 0.84, { size: u * 15, font: 'd', color: 'text', lh: 1.0, fit: H * 0.2, upper: true });
    b.rect(-W * 0.1, H * 0.5, W * 1.3, H * 0.2, { fill: 'primary', rot: -9 });
    b.text(c.pct ?? '-40%', W * 0.06, H * 0.5, W * 0.9, { size: u * 30, font: 'd', color: 'onPrimary', align: 'center', rot: -9, lh: 1, fit: H * 0.2 });
    b.text(c.sub ?? '', W * 0.08, H * 0.76, W * 0.84, { size: u * 4.2, color: 'text', align: 'center', fit: H * 0.08 });
    button(b, W * 0.2, H * 0.855, W * 0.6, H * 0.07, c.cta ?? 'Compra ahora', { size: u * 3.8 });
    contactLine(b, c, W * 0.08, H * 0.945, W * 0.84, { align: 'center' });
  },
  // Número tipográfico gigante centrado con círculos
  descuentoGigante: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['primary', 'secondary', 135] });
    b.disc(W * 0.85, H * 0.15, u * 60, { fill: 'accent', op: 0.18 });
    b.disc(W * 0.1, H * 0.9, u * 46, { fill: 'white', op: 0.1 });
    b.oval(W * 0.12, H * 0.2, W * 0.76, W * 0.76, { stroke: 'onPrimary', sw: 3, op: 0.35 });
    b.text(c.kicker ?? 'HASTA', 0, H * 0.2, W, { size: u * 6, font: 'b', weight: 700, color: 'onPrimary', align: 'center', ls: u * 2, upper: true });
    b.text(c.pct ?? '50%', 0, H * 0.25, W, { size: u * 40, font: 'd', color: 'onPrimary', align: 'center', lh: 1, fit: H * 0.36 });
    b.text('DE DESCUENTO', 0, H * 0.62, W, { size: u * 7, font: 'b', weight: 700, color: 'accent', align: 'center', ls: u * 1.5 });
    b.text(c.title, W * 0.12, H * 0.72, W * 0.76, { size: u * 4.4, font: 'b', color: 'onPrimary', align: 'center', fit: H * 0.1 });
    button(b, W * 0.3, H * 0.86, W * 0.4, H * 0.07, c.cta ?? 'Aprovecha', { size: u * 3.4 });
    nameTag(b, c, 0, H * 0.05, W, { align: 'center', color: 'onPrimary', size: u * 3 });
  },
  // Dos columnas: panel de color + foto (lanzamiento)
  lanzamientoSplit: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.52, H, { fill: 'primary' });
    b.photo(W * 0.52, 0, W * 0.48, H, {});
    b.rect(W * 0.46, H * 0.12, u * 14, u * 14, { fill: 'accent', r: u * 7 });
    b.text('NUEVO', W * 0.46 - u * 1, H * 0.12 + u * 4.2, u * 16, { size: u * 3.2, font: 'b', weight: 800, color: 'onAccent', align: 'center', ls: 1 });
    nameTag(b, c, W * 0.06, H * 0.05, W * 0.4, { color: 'onPrimary', size: u * 2.6 });
    b.text(c.kicker ?? 'LANZAMIENTO', W * 0.06, H * 0.3, W * 0.4, { size: u * 2.8, font: 'b', weight: 700, color: 'accent', upper: true, ls: 3 });
    const th = b.text(c.title, W * 0.06, H * 0.34, W * 0.4, { size: u * 11, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.3, upper: true });
    b.line(W * 0.06, H * 0.34 + th + u * 3, W * 0.12, { color: 'accent', sw: 5 });
    b.text(c.sub ?? '', W * 0.06, H * 0.34 + th + u * 7, W * 0.4, { size: u * 3, color: 'onPrimary', op: 0.9, fit: H * 0.18 });
    button(b, W * 0.06, H * 0.86, W * 0.34, H * 0.065, c.cta ?? 'Descúbrelo', { size: u * 2.8 });
  },
  // Bandas horizontales con etiqueta de precio
  liquidacionBandas: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    const bands: [number, number, string][] = [[0, 0.18, 'primary'], [0.18, 0.3, 'accent'], [0.7, 0.3, 'secondary']];
    bands.forEach(([y, hh, f]) => b.rect(0, H * y, W, H * hh, { fill: f }));
    b.rect(0, H * 0.48, W, H * 0.22, { fill: 'surface' });
    nameTag(b, c, W * 0.07, H * 0.06, W * 0.86, { color: 'onPrimary', size: u * 3.2 });
    b.text(c.kicker ?? 'LIQUIDACIÓN', W * 0.07, H * 0.205, W * 0.52, { size: u * 11, font: 'd', color: 'onAccent', upper: true, lh: 1, fit: H * 0.085 });
    b.text(c.title, W * 0.07, H * 0.31, W * 0.52, { size: u * 6.5, font: 'd', color: 'onAccent', lh: 1.05, fit: H * 0.14, upper: true });
    b.rect(W * 0.62, H * 0.24, W * 0.3, H * 0.22, { fill: 'alert', r: u * 2, rot: 4 });
    b.text(c.pct ?? '70%', W * 0.62, H * 0.27, W * 0.3, { size: u * 13, font: 'd', color: 'white', align: 'center', rot: 4, fit: H * 0.12, min: 20 });
    b.text(c.sub ?? '', W * 0.07, H * 0.51, W * 0.86, { size: u * 4.6, color: 'text', fit: H * 0.16 });
    b.text(c.body ?? '', W * 0.07, H * 0.74, W * 0.86, { size: u * 4, color: 'onSecondary', fit: H * 0.1 });
    button(b, W * 0.07, H * 0.87, W * 0.5, H * 0.07, c.cta ?? 'Ver todo', { size: u * 3.4, fill: 'accent' });
  },
  // Círculos superpuestos, composición central (temporada)
  temporadaCirculos: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.disc(W * 0.3, H * 0.34, u * 58, { fill: 'primary', op: 0.95 });
    b.disc(W * 0.68, H * 0.3, u * 46, { fill: 'accent', op: 0.9 });
    b.disc(W * 0.52, H * 0.55, u * 44, { fill: 'secondary', op: 0.9 });
    b.disc(W * 0.86, H * 0.68, u * 16, { fill: 'primary', op: 0.8 });
    b.disc(W * 0.12, H * 0.74, u * 12, { fill: 'accent', op: 0.8 });
    b.text(c.kicker ?? 'TEMPORADA', W * 0.1, H * 0.2, W * 0.8, { size: u * 4.4, font: 'b', weight: 700, color: 'onPrimary', align: 'center', ls: u * 1.4, upper: true });
    b.text(c.title, W * 0.12, H * 0.27, W * 0.76, { size: u * 11, font: 'd', color: 'onPrimary', align: 'center', lh: 1, fit: H * 0.2 });
    b.text(c.pct ?? '', W * 0.25, H * 0.53, W * 0.5, { size: u * 10, font: 'd', color: 'onSecondary', align: 'center', fit: H * 0.1 });
    b.text(c.sub ?? '', W * 0.14, H * 0.8, W * 0.72, { size: u * 3.8, color: 'text', align: 'center', fit: H * 0.08 });
    nameTag(b, c, 0, H * 0.92, W, { align: 'center', size: u * 2.6, color: 'muted' });
  },
  // Marco decorativo (apertura)
  aperturaMarco: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.05, H * 0.035, W * 0.9, H * 0.93, { stroke: 'accent', sw: 4, fill: 'surface', op: 1 });
    b.rect(W * 0.075, H * 0.055, W * 0.85, H * 0.89, { stroke: 'primary', sw: 1.5 });
    b.icon('star-4-soft', W * 0.43, H * 0.07, W * 0.14, W * 0.14, { fill: 'accent' });
    b.text(c.kicker ?? 'GRAN', W * 0.1, H * 0.2, W * 0.8, { size: u * 7, font: 'b', weight: 600, color: 'text', align: 'center', ls: u * 2, upper: true, fit: H * 0.045, min: 8 });
    b.text(c.title, W * 0.1, H * 0.26, W * 0.8, { size: u * 17, font: 'd', color: 'primary', align: 'center', lh: 1, fit: H * 0.25 });
    b.line(W * 0.35, H * 0.55, W * 0.3, { color: 'accent', sw: 3 });
    b.text(c.date ?? '', W * 0.1, H * 0.58, W * 0.8, { size: u * 6.5, font: 'd', color: 'text', align: 'center', fit: H * 0.08 });
    b.text(c.sub ?? '', W * 0.14, H * 0.68, W * 0.72, { size: u * 4, color: 'muted', align: 'center', fit: H * 0.1 });
    b.text(c.place ?? '', W * 0.14, H * 0.8, W * 0.72, { size: u * 3.6, color: 'text', align: 'center', weight: 700, fit: H * 0.06 });
    nameTag(b, c, W * 0.1, H * 0.89, W * 0.8, { align: 'center', size: u * 3.2, color: 'primary' });
  },
  // Tiempo limitado (horizontal)
  tiempoLimitado: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(W * 0.58, 0, W * 0.42, H, {});
    b.rect(0, 0, W * 0.6, H, { fill: 'primary' });
    b.rect(W * 0.6, 0, W * 0.025, H, { fill: 'accent' });
    b.text(c.kicker ?? 'SOLO POR', W * 0.06, H * 0.12, W * 0.5, { size: u * 6, font: 'b', weight: 700, color: 'accent', upper: true, ls: 3 });
    b.text(c.pct ?? '48 HRS', W * 0.06, H * 0.22, W * 0.5, { size: u * 26, font: 'd', color: 'onPrimary', lh: 1, fit: H * 0.36, upper: true });
    b.text(c.title, W * 0.06, H * 0.6, W * 0.5, { size: u * 6, font: 'b', weight: 700, color: 'onPrimary', fit: H * 0.16 });
    button(b, W * 0.06, H * 0.8, W * 0.3, H * 0.12, c.cta ?? 'Aprovecha', { size: u * 3.8 });
    b.icon('lightning', W * 0.5, H * 0.08, u * 12, u * 12, { fill: 'accent' });
  },
  // Producto hero con listón de precio
  productoHero: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.disc(W * 0.5, H * 0.46, u * 78, { fill: 'primary', op: 0.9 });
    b.photo(W * 0.2, H * 0.17, W * 0.6, H * 0.58, { r: u * 4, sh: ['black', 24, 0, 10] });
    b.icon('badge-seal', W * 0.66, H * 0.1, u * 24, u * 24, { fill: 'accent' });
    b.text(c.badge ?? 'NUEVO', W * 0.66 + u * 3, H * 0.1 + u * 8.6, u * 18, { size: u * 4.4, font: 'd', color: 'onAccent', align: 'center', fit: u * 6, min: 6 });
    nameTag(b, c, W * 0.07, H * 0.05, W * 0.5, { size: u * 3, color: 'text' });
    const ph = b.text(c.title, W * 0.07, H * 0.78, W * 0.58, { size: u * 8, font: 'd', color: 'text', lh: 1.05, fit: H * 0.1 });
    b.text(c.sub ?? '', W * 0.07, H * 0.78 + ph + u * 1.5, W * 0.58, { size: u * 3.2, color: 'muted', fit: H * 0.08 });
    b.rect(W * 0.68, H * 0.8, W * 0.26, H * 0.13, { fill: 'accent', r: u * 2 });
    b.text(c.price ?? '$199', W * 0.68, H * 0.8 + H * 0.13 * 0.18, W * 0.26, { size: u * 8, font: 'd', color: 'onAccent', align: 'center', fit: H * 0.09 });
  },
  // Asimétrico con bloques geométricos (servicio nuevo)
  servicioNuevo: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.34, H * 0.16, { fill: 'primary' });
    b.rect(W * 0.34, 0, W * 0.66, H * 0.16, { fill: 'surface' });
    b.disc(W * 0.8, H * 0.43, u * 38, { fill: 'accent' });
    b.icon('star-8-soft', W * 0.8 - u * 11, H * 0.43 - u * 11, u * 22, u * 22, { fill: 'onAccent', op: 0.9 });
    b.rect(W * 0.05, H * 0.64, W * 0.9, H * 0.31, { fill: 'secondary', r: u * 3 });
    nameTag(b, c, W * 0.04, H * 0.055, W * 0.28, { color: 'onPrimary', size: u * 2.4 });
    b.text(c.kicker ?? 'NUEVO SERVICIO', W * 0.38, H * 0.055, W * 0.56, { size: u * 3, font: 'b', weight: 700, color: 'primary', upper: true, ls: 2 });
    b.text(c.title, W * 0.06, H * 0.22, W * 0.56, { size: u * 11, font: 'd', color: 'text', lh: 1.02, fit: H * 0.34, upper: true });
    b.text(c.sub ?? '', W * 0.09, H * 0.67, W * 0.82, { size: u * 4, color: 'onSecondary', fit: H * 0.14 });
    button(b, W * 0.09, H * 0.84, W * 0.4, H * 0.07, c.cta ?? 'Agenda hoy', { size: u * 3.2 });
    contactLine(b, c, W * 0.52, H * 0.855, W * 0.4, { color: 'onSecondary', size: u * 2.6 });
  },
  // Texto vertical editorial (publicidad de negocio)
  negocioPublicidad: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(W * 0.28, H * 0.05, W * 0.67, H * 0.58, { r: 0 });
    b.rect(W * 0.05, H * 0.05, W * 0.15, H * 0.9, { fill: 'primary' });
    b.text(c.name ?? 'TU NEGOCIO', W * 0.05, H * 0.9, H * 0.82, { size: u * 6, font: 'd', weight: 800, color: 'onPrimary', upper: true, ls: u * 1.5, rot: -90, role: 'name', fit: W * 0.14 } as any);
    b.text(c.title, W * 0.28, H * 0.66, W * 0.67, { size: u * 12, font: 'd', color: 'text', lh: 1.02, fit: H * 0.16 });
    b.line(W * 0.28, H * 0.835, W * 0.14, { color: 'accent', sw: 5 });
    b.text(c.sub ?? '', W * 0.28, H * 0.85, W * 0.67, { size: u * 3.5, color: 'muted', fit: H * 0.08 });
    contactLine(b, c, W * 0.28, H * 0.93, W * 0.67, { color: 'text', size: u * 2.8 });
  },

  /* ---------------- Redes sociales ---------------- */
  // Cita centrada con comillas gigantes
  igCita: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.07, H * 0.07, W * 0.86, H * 0.86, { stroke: 'primary', sw: 3 });
    b.text('“', W * 0.1, H * 0.06, W * 0.3, { size: u * 50, font: 'd', color: 'accent', lh: 1 });
    b.text(c.title, W * 0.14, H * 0.3, W * 0.72, { size: u * 8.6, font: 'd', color: 'text', align: 'center', lh: 1.25, fit: H * 0.36 });
    b.line(W * 0.42, H * 0.72, W * 0.16, { color: 'primary', sw: 4 });
    b.text(c.sub ?? '', W * 0.14, H * 0.76, W * 0.72, { size: u * 3.6, font: 'b', weight: 700, color: 'primary', align: 'center', upper: true, ls: 3 });
    nameTag(b, c, W * 0.14, H * 0.84, W * 0.72, { size: u * 2.4, color: 'muted', align: 'center' });
  },
  // Historia: foto arriba + bloques abajo
  storyEvento: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(0, 0, W, H * 0.55, {});
    b.rect(0, H * 0.5, W, H * 0.5, { fill: 'primary' });
    b.tri(W * 0.62, H * 0.45, W * 0.38, H * 0.1, { fill: 'primary' });
    b.disc(W * 0.82, H * 0.51, u * 24, { fill: 'accent' });
    const ds = c.date ?? '15';
    b.text(ds, W * 0.82 - u * 11, H * 0.51 - u * 5.5, u * 22, { size: ds.length > 3 ? u * 12 * Math.max(0.35, 3.4 / ds.length) : u * 12, font: 'd', color: 'onAccent', align: 'center', fit: u * 12, min: 5 });
    b.text(c.kicker ?? 'EVENTO', W * 0.08, H * 0.58, W * 0.84, { size: u * 5, font: 'b', weight: 700, color: 'accent', upper: true, ls: u * 1.4 });
    b.text(c.title, W * 0.08, H * 0.63, W * 0.84, { size: u * 15, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.18, upper: true });
    b.text(c.sub ?? '', W * 0.08, H * 0.82, W * 0.84, { size: u * 4.6, color: 'onPrimary', op: 0.9, fit: H * 0.07 });
    b.text(c.place ?? '', W * 0.08, H * 0.9, W * 0.84, { size: u * 4.2, font: 'b', weight: 700, color: 'onPrimary', fit: H * 0.05 });
  },
  // Anuncio Facebook: texto izquierda, foto derecha, CTA
  fbAnuncio: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(W * 0.54, 0, W * 0.46, H, {});
    b.disc(W * 0.54, H * 0.5, u * 30, { fill: 'primary' });
    nameTag(b, c, W * 0.06, H * 0.09, W * 0.4, { size: u * 3.6 });
    b.text(c.title, W * 0.06, H * 0.24, W * 0.45, { size: u * 11, font: 'd', color: 'text', lh: 1.05, fit: H * 0.36 });
    b.text(c.sub ?? '', W * 0.06, H * 0.6, W * 0.4, { size: u * 4, color: 'muted', fit: H * 0.14 });
    button(b, W * 0.06, H * 0.78, W * 0.3, H * 0.13, c.cta ?? 'Más información', { size: u * 3.6 });
    b.icon('chevron-right', W * 0.5, H * 0.43, u * 8, u * 14, { fill: 'onPrimary' });
  },
  // Portada de publicación: minimalista centrada
  portadaPublicacion: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['bg', 'surface', 90] });
    b.rect(0, 0, W, H * 0.06, { fill: 'primary' });
    b.disc(W * 0.9, H * 0.9, u * 50, { fill: 'accent', op: 0.18 });
    b.text(c.kicker ?? 'BLOG', W * 0.1, H * 0.2, W * 0.8, { size: u * 5, font: 'b', weight: 700, color: 'primary', align: 'center', upper: true, ls: 6 });
    b.text(c.title, W * 0.1, H * 0.3, W * 0.8, { size: u * 15, font: 'd', color: 'text', align: 'center', lh: 1.08, fit: H * 0.4 });
    b.line(W * 0.45, H * 0.76, W * 0.1, { color: 'accent', sw: 4 });
    nameTag(b, c, W * 0.1, H * 0.82, W * 0.8, { align: 'center', size: u * 3.6, color: 'muted' });
  },
  // Publicación educativa: tarjetas numeradas
  educativoTips: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.24, { fill: 'primary' });
    b.text(c.kicker ?? 'TIPS', W * 0.07, H * 0.045, W * 0.5, { size: u * 3.4, font: 'b', weight: 700, color: 'accent', upper: true, ls: 4 });
    b.text(c.title, W * 0.07, H * 0.085, W * 0.86, { size: u * 8.6, font: 'd', color: 'onPrimary', lh: 1.05, fit: H * 0.13 });
    const list = c.list ?? ['Tip uno', 'Tip dos', 'Tip tres'];
    list.slice(0, 4).forEach((t, i) => {
      const y = H * 0.29 + i * H * 0.17;
      b.rect(W * 0.07, y, W * 0.86, H * 0.145, { fill: 'surface', r: u * 3 });
      b.disc(W * 0.07 + u * 8, y + H * 0.0725, u * 10, { fill: i % 2 ? 'accent' : 'primary' });
      b.text(String(i + 1), W * 0.07 + u * 3, y + H * 0.0725 - u * 3.2, u * 10, { size: u * 6, font: 'd', color: i % 2 ? 'onAccent' : 'onPrimary', align: 'center', fit: u * 8 });
      b.text(t, W * 0.07 + u * 16, y + H * 0.0725 - u * 3.4, W * 0.86 - u * 20, { size: u * 4.2, font: 'b', weight: 600, color: 'text', fit: H * 0.12 });
    });
    nameTag(b, c, W * 0.07, H * 0.95, W * 0.86, { size: u * 2.2, color: 'muted', align: 'right' });
  },
  // Frase promocional tipográfica con tamaños mezclados
  fraseBold: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'accent' });
    b.rect(W * 0.06, H * 0.06, W * 0.88, H * 0.88, { fill: 'bg' });
    b.text(c.kicker ?? 'HOY', W * 0.12, H * 0.12, W * 0.76, { size: u * 8, font: 'd', color: 'accent', upper: true });
    b.text(c.title, W * 0.12, H * 0.22, W * 0.76, { size: u * 14, font: 'd', color: 'text', lh: 0.98, upper: true, fit: H * 0.42 });
    b.rect(W * 0.12, H * 0.68, W * 0.2, u * 1.6, { fill: 'primary' });
    b.text(c.sub ?? '', W * 0.12, H * 0.72, W * 0.76, { size: u * 4.2, color: 'muted', fit: H * 0.1 });
    nameTag(b, c, W * 0.12, H * 0.86, W * 0.5, { size: u * 2.8, color: 'primary' });
  },
  // Portada de reel con número y botón de play
  reelCover: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['bg', 'secondary', 160] });
    b.disc(W * 0.5, H * 0.46, u * 90, { fill: 'primary', op: 0.25 });
    b.disc(W * 0.5, H * 0.46, u * 64, { fill: 'primary', op: 0.45 });
    b.text(c.pct ?? '5', 0, H * 0.14, W, { size: u * 70, font: 'd', color: 'accent', align: 'center', lh: 1, fit: H * 0.3 });
    b.text(c.title, W * 0.08, H * 0.46, W * 0.84, { size: u * 11, font: 'd', color: 'text', align: 'center', lh: 1.05, fit: H * 0.2, upper: true });
    b.disc(W * 0.5, H * 0.78, u * 20, { fill: 'accent' });
    b.icon('poly-3', W * 0.5 - u * 4, H * 0.78 - u * 5, u * 10, u * 10, { fill: 'onAccent', rot: 90 });
    nameTag(b, c, 0, H * 0.92, W, { align: 'center', size: u * 3 });
    b.text(c.kicker ?? 'MIRA EL VIDEO', 0, H * 0.87, W, { size: u * 3, font: 'b', color: 'muted', align: 'center', upper: true, ls: 4 });
  },
  // Testimonio: tarjeta con estrellas y avatar
  testimonio: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'primary' });
    b.disc(W * 0.9, H * 0.1, u * 40, { fill: 'accent', op: 0.35 });
    b.disc(W * 0.05, H * 0.95, u * 34, { fill: 'secondary', op: 0.6 });
    b.rect(W * 0.1, H * 0.2, W * 0.8, H * 0.62, { fill: 'bg', r: u * 4, sh: ['black', 30, 0, 12] });
    b.disc(W * 0.5, H * 0.2, u * 22, { fill: 'accent', stroke: 'bg', sw: 6 });
    b.icon('heart', W * 0.5 - u * 5, H * 0.2 - u * 4.5, u * 10, u * 9, { fill: 'onAccent' });
    stars(b, W * 0.5, H * 0.3, 5, u * 5, 'accent');
    b.text(c.title, W * 0.16, H * 0.39, W * 0.68, { size: u * 4.8, font: 'b', color: 'text', align: 'center', italic: true, lh: 1.35, fit: H * 0.24 });
    b.text(c.sub ?? '', W * 0.16, H * 0.7, W * 0.68, { size: u * 4, font: 'd', color: 'primary', align: 'center', fit: H * 0.05 });
    b.text(c.foot ?? 'Cliente feliz', W * 0.16, H * 0.755, W * 0.68, { size: u * 2.8, color: 'muted', align: 'center', upper: true, ls: 2 });
    nameTag(b, c, 0, H * 0.9, W, { align: 'center', color: 'onPrimary', size: u * 3 });
  },
  // Evento: fecha enorme
  eventoDate: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.46, { fill: 'primary' });
    b.text(c.date ?? '28', W * 0.04, H * 0.02, W * 0.92, { size: u * 78, font: 'd', color: 'onPrimary', align: 'center', lh: 1, fit: H * 0.3 });
    b.text(c.kicker ?? 'NOVIEMBRE', W * 0.06, H * 0.33, W * 0.88, { size: u * 8, font: 'b', weight: 800, color: 'accent', align: 'center', upper: true, ls: u * 2.4 });
    b.text(c.title, W * 0.08, H * 0.52, W * 0.84, { size: u * 12, font: 'd', color: 'text', lh: 1.05, fit: H * 0.2, upper: true });
    b.line(W * 0.08, H * 0.74, W * 0.16, { color: 'accent', sw: 5 });
    b.text(c.sub ?? '', W * 0.08, H * 0.77, W * 0.84, { size: u * 4.4, color: 'muted', fit: H * 0.08 });
    b.text(c.place ?? '', W * 0.08, H * 0.87, W * 0.84, { size: u * 4.2, font: 'b', weight: 700, color: 'text', fit: H * 0.05 });
    nameTag(b, c, W * 0.08, H * 0.94, W * 0.84, { size: u * 2.6, color: 'primary' });
  },
  // Carrusel de producto: foto + tarjeta + indicadores de deslizar
  carruselProducto: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.photo(W * 0.06, H * 0.06, W * 0.88, H * 0.62, { r: u * 3 });
    b.rect(W * 0.06, H * 0.62, W * 0.88, H * 0.3, { fill: 'bg', r: u * 3, sh: ['black', 20, 0, 6] });
    b.text(c.title, W * 0.1, H * 0.655, W * 0.55, { size: u * 6.6, font: 'd', color: 'text', lh: 1.1, fit: H * 0.12 });
    b.text(c.sub ?? '', W * 0.1, H * 0.76, W * 0.55, { size: u * 3.4, color: 'muted', fit: H * 0.08 });
    b.text(c.price ?? '$249', W * 0.6, H * 0.655, W * 0.3, { size: u * 9, font: 'd', color: 'primary', align: 'right', fit: H * 0.09 });
    button(b, W * 0.1, H * 0.84, W * 0.4, H * 0.06, c.cta ?? 'Lo quiero', { size: u * 2.8 });
    b.icon('chevron-right', W * 0.82, H * 0.845, u * 5, u * 6, { fill: 'primary' });
    dots(b, W * 0.58, H * 0.87, 3, 1, u * 4, u * 2, 'primary', 0.9);
  },
};