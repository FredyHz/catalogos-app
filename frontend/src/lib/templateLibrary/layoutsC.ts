// Composiciones: Negocios y empresas + Eventos y celebraciones.
import { LayoutFn, button, nameTag, contactLine, stars, dots, qrBox } from './layoutBase';

const list = (c: { list?: string[] }, d: string[]) => (c.list && c.list.length ? c.list : d);

export const LAYOUTS_C: Record<string, LayoutFn> = {
  /* ---------------- Negocios ---------------- */
  // Tarjeta horizontal: bloque de color + datos
  tarjetaClasica: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.36, H, { fill: 'primary' });
    b.rect(W * 0.36, 0, W * 0.012, H, { fill: 'accent' });
    b.disc(W * 0.18, H * 0.36, u * 17, { fill: 'accent', op: 0.95 });
    b.text((c.name ?? 'TN').split(/\s+/).map((s) => s[0]).join('').slice(0, 2).toUpperCase(), W * 0.18 - u * 12, H * 0.36 - u * 6.5, u * 24, { size: u * 11, font: 'd', color: 'onAccent', align: 'center', fit: u * 14 });
    b.logo(W * 0.05, H * 0.66, W * 0.26, H * 0.2, 'center');
    nameTag(b, c, W * 0.42, H * 0.12, W * 0.52, { size: u * 5.4 });
    b.text(c.title, W * 0.42, H * 0.27, W * 0.52, { size: u * 3.4, font: 'b', color: 'accent', upper: true, ls: 2, fit: H * 0.1 });
    b.line(W * 0.42, H * 0.42, W * 0.1, { color: 'primary', sw: 3 });
    contactLine(b, c, W * 0.42, H * 0.5, W * 0.52, { size: u * 3 });
    b.text(c.foot ?? '', W * 0.42, H * 0.82, W * 0.52, { size: u * 2.6, color: 'muted', fit: H * 0.1 });
  },
  // Tarjeta oscura con diagonal
  tarjetaOscura: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(-W * 0.2, H * 0.55, W * 1.5, H * 0.18, { fill: 'primary', rot: -14 });
    b.rect(-W * 0.2, H * 0.72, W * 1.5, H * 0.03, { fill: 'accent', rot: -14 });
    nameTag(b, c, W * 0.08, H * 0.12, W * 0.8, { size: u * 8, ls: 4 });
    b.text(c.title, W * 0.08, H * 0.645, W * 0.6, { size: u * 3.4, color: 'accent', upper: true, ls: 3, fit: H * 0.09 });
    b.logo(W * 0.72, H * 0.1, W * 0.2, H * 0.2, 'right');
    contactLine(b, c, W * 0.08, H * 0.8, W * 0.84, { size: u * 3.1, color: 'text' });
  },
  // Portada de servicios (slide): título + 3 tarjetas
  presentacionServicios: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.012, H, { fill: 'accent' });
    nameTag(b, c, W * 0.06, H * 0.07, W * 0.5, { size: u * 3, color: 'primary' });
    b.text(c.title, W * 0.06, H * 0.16, W * 0.66, { size: u * 11, font: 'd', color: 'text', lh: 1.02, fit: H * 0.3 });
    b.text(c.sub ?? '', W * 0.06, H * 0.46, W * 0.6, { size: u * 3.6, color: 'muted', fit: H * 0.1 });
    const items = list(c, ['Estrategia', 'Diseño', 'Resultados']);
    items.slice(0, 3).forEach((t, i) => {
      const x = W * 0.06 + i * W * 0.3;
      b.rect(x, H * 0.62, W * 0.27, H * 0.28, { fill: i === 1 ? 'primary' : 'surface', r: u * 2 });
      b.text(`0${i + 1}`, x + W * 0.02, H * 0.65, W * 0.2, { size: u * 8, font: 'd', color: i === 1 ? 'onPrimary' : 'accent', fit: H * 0.1 });
      b.text(t, x + W * 0.02, H * 0.78, W * 0.23, { size: u * 4, font: 'b', weight: 700, color: i === 1 ? 'onPrimary' : 'text', fit: H * 0.09 });
    });
    b.disc(W * 0.88, H * 0.28, u * 34, { fill: 'primary', op: 0.9 });
    b.disc(W * 0.8, H * 0.4, u * 20, { fill: 'accent', op: 0.9 });
  },
  // Anuncio corporativo: foto + puntos clave
  corpAnuncio: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(0, 0, W, H * 0.46, {});
    b.rect(0, H * 0.4, W, H * 0.6, { fill: 'bg' });
    b.rect(W * 0.07, H * 0.34, W * 0.3, H * 0.08, { fill: 'accent' });
    b.text(c.kicker ?? 'EMPRESAS', W * 0.07, H * 0.358, W * 0.3, { size: u * 3, font: 'b', weight: 800, color: 'onAccent', align: 'center', upper: true, ls: 3 });
    b.text(c.title, W * 0.07, H * 0.46, W * 0.86, { size: u * 9, font: 'd', color: 'text', lh: 1.05, fit: H * 0.18 });
    list(c, ['Atención personalizada', 'Resultados medibles', 'Soporte permanente']).slice(0, 3).forEach((t, i) => {
      const y = H * 0.66 + i * H * 0.065;
      b.icon('check-mark', W * 0.07, y, u * 4.2, u * 4.2, { fill: 'primary' });
      b.text(t, W * 0.07 + u * 6.5, y - u * 0.4, W * 0.7, { size: u * 3.8, color: 'text', fit: H * 0.05 });
    });
    button(b, W * 0.07, H * 0.88, W * 0.42, H * 0.065, c.cta ?? 'Cotiza hoy', { size: u * 3.2 });
    nameTag(b, c, W * 0.55, H * 0.9, W * 0.38, { size: u * 2.6, align: 'right', color: 'muted' });
  },
  // Propuesta comercial (portada A4)
  propuestaComercial: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.62, { fill: 'primary' });
    b.disc(W * 0.9, H * 0.12, u * 40, { fill: 'secondary', op: 0.8 });
    b.disc(W * 0.78, H * 0.52, u * 14, { fill: 'accent' });
    nameTag(b, c, W * 0.09, H * 0.07, W * 0.6, { color: 'onPrimary', size: u * 3 });
    b.text(c.kicker ?? 'PROPUESTA COMERCIAL', W * 0.09, H * 0.3, W * 0.7, { size: u * 3.2, font: 'b', weight: 700, color: 'accent', upper: true, ls: 4 });
    b.text(c.title, W * 0.09, H * 0.34, W * 0.82, { size: u * 11, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.22 });
    b.line(W * 0.09, H * 0.7, W * 0.14, { color: 'accent', sw: 4 });
    b.text(c.sub ?? '', W * 0.09, H * 0.73, W * 0.8, { size: u * 3.6, color: 'text', fit: H * 0.08 });
    b.text(c.date ?? '', W * 0.09, H * 0.86, W * 0.5, { size: u * 3.2, font: 'b', weight: 700, color: 'primary', fit: H * 0.04 });
    contactLine(b, c, W * 0.09, H * 0.91, W * 0.82, { size: u * 2.6 });
    b.logo(W * 0.68, H * 0.84, W * 0.23, H * 0.07, 'right');
  },
  // Flyer empresarial: encabezado + 3 beneficios con icono
  flyerEmpresarial: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.rect(0, 0, W, H * 0.3, { fill: 'secondary' });
    b.tri(W * 0.7, 0, W * 0.3, H * 0.3, { fill: 'primary', rot: 0 });
    nameTag(b, c, W * 0.07, H * 0.05, W * 0.5, { color: 'onSecondary', size: u * 2.8 });
    b.text(c.title, W * 0.07, H * 0.11, W * 0.62, { size: u * 8.6, font: 'd', color: 'onSecondary', lh: 1.04, fit: H * 0.17 });
    const icons = ['target', 'shield', 'lightning'];
    list(c, ['Enfoque en resultados', 'Respaldo y seguridad', 'Respuesta rápida']).slice(0, 3).forEach((t, i) => {
      const y = H * 0.36 + i * H * 0.15;
      b.rect(W * 0.07, y, W * 0.86, H * 0.12, { fill: 'bg', r: u * 2 });
      b.disc(W * 0.07 + H * 0.06, y + H * 0.06, H * 0.085, { fill: 'accent' });
      b.iconC(icons[i], W * 0.07 + H * 0.06, y + H * 0.06, H * 0.045, { fill: 'onAccent' });
      b.text(t, W * 0.07 + H * 0.14, y + H * 0.035, W * 0.6, { size: u * 4.4, font: 'b', weight: 700, color: 'text', fit: H * 0.06 });
    });
    b.text(c.sub ?? '', W * 0.07, H * 0.82, W * 0.86, { size: u * 3.4, color: 'muted', fit: H * 0.06 });
    button(b, W * 0.07, H * 0.9, W * 0.4, H * 0.06, c.cta ?? 'Contáctanos', { size: u * 3 });
    contactLine(b, c, W * 0.5, H * 0.915, W * 0.43, { align: 'right', size: u * 2.4 });
  },
  // Contratación: tipografía enorme
  contratacion: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'primary' });
    b.rect(W * 0.06, H * 0.05, W * 0.88, H * 0.9, { stroke: 'onPrimary', sw: 3, op: 0.5 });
    b.text(c.kicker ?? 'ESTAMOS', W * 0.1, H * 0.1, W * 0.8, { size: u * 8, font: 'b', weight: 700, color: 'accent', upper: true, ls: 6, align: 'center' });
    b.text(c.title, W * 0.08, H * 0.17, W * 0.84, { size: u * 18, font: 'd', color: 'onPrimary', align: 'center', lh: 0.98, fit: H * 0.3, upper: true });
    b.rect(W * 0.1, H * 0.5, W * 0.8, H * 0.28, { fill: 'bg', r: u * 2 });
    list(c, ['Experiencia mínima 1 año', 'Trabajo en equipo', 'Disponibilidad inmediata']).slice(0, 3).forEach((t, i) => {
      b.disc(W * 0.15, H * 0.555 + i * H * 0.08, u * 2.6, { fill: 'accent' });
      b.text(t, W * 0.2, H * 0.535 + i * H * 0.08, W * 0.66, { size: u * 3.8, color: 'text', fit: H * 0.06 });
    });
    button(b, W * 0.25, H * 0.82, W * 0.5, H * 0.075, c.cta ?? 'Envía tu CV', { size: u * 3.4 });
    contactLine(b, c, W * 0.1, H * 0.91, W * 0.8, { align: 'center', color: 'onPrimary', size: u * 2.6 });
  },
  // Servicio profesional: círculo con foto central
  servicioProfesional: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    const cy = H * 0.56;
    b.oval(W * 0.5 - u * 28, cy - u * 28, u * 56, u * 56, { stroke: 'accent', sw: 3 });
    b.oval(W * 0.5 - u * 23.5, cy - u * 23.5, u * 47, u * 47, { fill: 'primary' });
    b.photo(W * 0.5 - u * 21, cy - u * 21, u * 42, u * 42, { r: u * 21 });
    nameTag(b, c, W * 0.08, H * 0.06, W * 0.84, { align: 'center', size: u * 3.4, color: 'primary' });
    b.text(c.title, W * 0.08, H * 0.12, W * 0.84, { size: u * 8.4, font: 'd', color: 'text', align: 'center', lh: 1.05, fit: H * 0.15 });
    const items = list(c, ['Asesoría', 'Gestión', 'Soporte', 'Informes']);
    const pos: [number, number, 'left' | 'right'][] = [[0.04, 0.5, 'left'], [0.96, 0.5, 'right'], [0.04, 0.66, 'left'], [0.96, 0.66, 'right']];
    items.slice(0, 4).forEach((t, i) => {
      const [px, py, al] = pos[i];
      const x = al === 'left' ? W * px : W * px - W * 0.2;
      b.text(t, x, H * py, W * 0.2, { size: u * 3.6, font: 'b', weight: 700, color: 'text', align: al, fit: H * 0.06 });
    });
    b.text(c.sub ?? '', W * 0.12, H * 0.84, W * 0.76, { size: u * 3.2, color: 'muted', align: 'center', fit: H * 0.06 });
    contactLine(b, c, W * 0.08, H * 0.93, W * 0.84, { align: 'center', size: u * 2.5 });
  },
  // Inmobiliaria: foto + precio + características
  inmobiliaria: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(0, 0, W, H * 0.5, {});
    b.rect(W * 0.07, H * 0.43, W * 0.5, H * 0.1, { fill: 'accent', r: u * 1.5, sh: ['black', 18, 0, 6] });
    b.text(c.price ?? '$1,850,000', W * 0.07, H * 0.455, W * 0.5, { size: u * 6.4, font: 'd', color: 'onAccent', align: 'center', fit: H * 0.06 });
    b.icon('banner', W * 0.7, H * 0.05, W * 0.24, H * 0.1, { fill: 'primary' });
    b.text(c.badge ?? 'EN VENTA', W * 0.7, H * 0.078, W * 0.24, { size: u * 3, font: 'b', weight: 800, color: 'onPrimary', align: 'center', upper: true, ls: 2 });
    b.text(c.title, W * 0.07, H * 0.57, W * 0.86, { size: u * 8.4, font: 'd', color: 'text', lh: 1.04, fit: H * 0.14 });
    b.text(c.sub ?? '', W * 0.07, H * 0.7, W * 0.86, { size: u * 3.4, color: 'muted', fit: H * 0.06 });
    ['house', 'rhombus', 'cross-shape'].forEach((ic, i) => {
      const x = W * 0.07 + i * W * 0.3;
      b.rect(x, H * 0.78, W * 0.27, H * 0.08, { fill: 'surface', r: u * 1.5 });
      b.icon(ic, x + u * 2, H * 0.78 + H * 0.02, u * 4, u * 4, { fill: 'primary' });
      b.text(list(c, ['3 recámaras', '2 baños', '120 m²'])[i] ?? '', x + u * 7.5, H * 0.797, W * 0.18, { size: u * 2.8, font: 'b', weight: 700, color: 'text', fit: H * 0.05 });
    });
    contactLine(b, c, W * 0.07, H * 0.91, W * 0.86, { size: u * 3, color: 'text' });
    nameTag(b, c, W * 0.07, H * 0.95, W * 0.86, { size: u * 2.2, color: 'muted' });
  },
  // Consultoría (horizontal): texto + cifras
  consultoria: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.6, 0, W * 0.4, H, { fill: 'primary' });
    nameTag(b, c, W * 0.06, H * 0.1, W * 0.5, { size: u * 3.4, color: 'primary' });
    b.text(c.title, W * 0.06, H * 0.24, W * 0.5, { size: u * 11, font: 'd', color: 'text', lh: 1.04, fit: H * 0.42 });
    b.text(c.sub ?? '', W * 0.06, H * 0.7, W * 0.5, { size: u * 3.4, color: 'muted', fit: H * 0.14 });
    contactLine(b, c, W * 0.06, H * 0.88, W * 0.5, { size: u * 2.6 });
    (c.items ?? [['+250', 'clientes'], ['12', 'años'], ['98%', 'satisfacción']]).slice(0, 3).forEach((it, i) => {
      const y = H * 0.08 + i * H * 0.3;
      b.text(it[0], W * 0.64, y, W * 0.32, { size: u * 13, font: 'd', color: 'onPrimary', fit: H * 0.18 });
      b.text(it[1] ?? '', W * 0.64, y + H * 0.17, W * 0.32, { size: u * 3.2, color: 'accent', upper: true, ls: 2, fit: H * 0.06 });
      if (i < 2) b.line(W * 0.64, y + H * 0.26, W * 0.3, { color: 'onPrimary', sw: 1, op: 0.3 });
    });
  },
  // Pequeña empresa: apoyo local, zigzag de bloques
  pequenaEmpresa: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    for (let i = 0; i < 6; i++) b.tri(i * (W / 6), H * 0.9, W / 6, H * 0.1, { fill: i % 2 ? 'accent' : 'primary' });
    b.disc(W * 0.5, H * 0.34, u * 52, { fill: 'surface' });
    b.iconC('heart', W * 0.5, H * 0.22, u * 12, { fill: 'alert' });
    b.text(c.title, W * 0.14, H * 0.3, W * 0.72, { size: u * 9.4, font: 'd', color: 'text', align: 'center', lh: 1.05, fit: H * 0.22 });
    b.text(c.sub ?? '', W * 0.16, H * 0.56, W * 0.68, { size: u * 3.6, color: 'muted', align: 'center', fit: H * 0.12 });
    nameTag(b, c, 0, H * 0.74, W, { align: 'center', size: u * 4.4, color: 'primary' });
    contactLine(b, c, W * 0.1, H * 0.82, W * 0.8, { align: 'center', size: u * 2.8 });
  },

  /* ---------------- Eventos ---------------- */
  // Cumpleaños: globos (círculos) y número grande
  cumpleGlobos: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['bg', 'surface', 90] });
    const balloons: [number, number, number, string][] = [[0.18, 0.2, 13, 'primary'], [0.38, 0.12, 11, 'accent'], [0.62, 0.18, 14, 'secondary'], [0.84, 0.12, 11, 'alert']];
    balloons.forEach(([x, y, d, f]) => {
      b.oval(W * x - u * d * 0.5, H * y - u * d * 0.6, u * d, u * d * 1.2, { fill: f });
      b.line(W * x, H * y + u * d * 0.6, H * 0.12, { color: 'muted', sw: 1.5, rot: 90, op: 0.6 });
    });
    b.text(c.kicker ?? '¡Te invito a mi fiesta!', W * 0.08, H * 0.36, W * 0.84, { size: u * 5, font: 'b', color: 'primary', align: 'center', weight: 700, fit: H * 0.06 });
    b.text(c.pct ?? '15', W * 0.1, H * 0.4, W * 0.8, { size: u * 46, font: 'd', color: 'text', align: 'center', lh: 1, fit: H * 0.28 });
    b.text(c.title, W * 0.08, H * 0.68, W * 0.84, { size: u * 8, font: 'd', color: 'primary', align: 'center', fit: H * 0.09 });
    b.text(c.date ?? '', W * 0.08, H * 0.79, W * 0.84, { size: u * 4.4, font: 'b', weight: 700, color: 'text', align: 'center', fit: H * 0.05 });
    b.text(c.place ?? '', W * 0.08, H * 0.85, W * 0.84, { size: u * 3.6, color: 'muted', align: 'center', fit: H * 0.08 });
  },
  // Boda: marco fino, nombres caligráficos
  bodaElegante: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.06, H * 0.04, W * 0.88, H * 0.92, { stroke: 'accent', sw: 1.5 });
    b.rect(W * 0.08, H * 0.055, W * 0.84, H * 0.89, { stroke: 'accent', sw: 0.8 });
    b.text(c.kicker ?? 'NOS CASAMOS', W * 0.1, H * 0.12, W * 0.8, { size: u * 3, font: 'b', color: 'muted', align: 'center', upper: true, ls: u * 1.4 });
    b.text(c.title, W * 0.1, H * 0.2, W * 0.8, { size: u * 14, font: 'd', color: 'primary', align: 'center', lh: 1.1, fit: H * 0.3 });
    b.line(W * 0.4, H * 0.55, W * 0.2, { color: 'accent', sw: 1.5 });
    b.iconC('heart', W * 0.5, H * 0.55, u * 4, { fill: 'accent' });
    b.text(c.date ?? '', W * 0.1, H * 0.6, W * 0.8, { size: u * 5, font: 'b', weight: 600, color: 'text', align: 'center', upper: true, ls: u * 1.2, fit: H * 0.06 });
    b.text(c.place ?? '', W * 0.14, H * 0.68, W * 0.72, { size: u * 3.4, color: 'muted', align: 'center', fit: H * 0.1 });
    b.text(c.sub ?? '', W * 0.14, H * 0.8, W * 0.72, { size: u * 3, color: 'muted', align: 'center', italic: true, fit: H * 0.08 });
  },
  // Fiesta neón (vertical, oscuro)
  fiestaNeon: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.disc(W * 0.1, H * 0.12, u * 44, { fill: 'primary', op: 0.45 });
    b.disc(W * 0.92, H * 0.5, u * 52, { fill: 'secondary', op: 0.55 });
    b.disc(W * 0.3, H * 0.92, u * 40, { fill: 'accent', op: 0.3 });
    b.oval(W * 0.12, H * 0.18, W * 0.76, W * 0.76, { stroke: 'accent', sw: 4 });
    b.text(c.kicker ?? 'NOCHE DE', W * 0.1, H * 0.12, W * 0.8, { size: u * 6, font: 'b', weight: 700, color: 'accent', align: 'center', upper: true, ls: u * 3 });
    b.text(c.title, W * 0.1, H * 0.34, W * 0.8, { size: u * 17, font: 'd', color: 'text', align: 'center', lh: 1, fit: H * 0.26, sh: ['primary', 24, 0, 0], upper: true });
    b.text(c.date ?? '', W * 0.1, H * 0.64, W * 0.8, { size: u * 8, font: 'd', color: 'accent', align: 'center', fit: H * 0.08 });
    b.text(c.place ?? '', W * 0.1, H * 0.74, W * 0.8, { size: u * 4, color: 'text', align: 'center', fit: H * 0.08 });
    button(b, W * 0.2, H * 0.86, W * 0.6, H * 0.065, c.cta ?? 'Reserva tu lugar', { size: u * 3.2 });
  },
  // Evento empresarial (horizontal): agenda
  eventoEmpresarial: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.42, H, { fill: 'primary' });
    nameTag(b, c, W * 0.05, H * 0.08, W * 0.34, { color: 'onPrimary', size: u * 3 });
    b.text(c.kicker ?? 'CONFERENCIA', W * 0.05, H * 0.28, W * 0.34, { size: u * 3, font: 'b', weight: 700, color: 'accent', upper: true, ls: 3 });
    b.text(c.title, W * 0.05, H * 0.36, W * 0.34, { size: u * 9, font: 'd', color: 'onPrimary', lh: 1.04, fit: H * 0.34 });
    b.text(c.date ?? '', W * 0.05, H * 0.76, W * 0.34, { size: u * 4, font: 'b', weight: 700, color: 'onPrimary', fit: H * 0.08 });
    b.text(c.place ?? '', W * 0.05, H * 0.86, W * 0.34, { size: u * 3, color: 'onPrimary', op: 0.85, fit: H * 0.08 });
    (c.items ?? [['9:00', 'Registro'], ['10:00', 'Conferencia magistral'], ['12:00', 'Panel de expertos'], ['14:00', 'Networking']]).slice(0, 4).forEach((it, i) => {
      const y = H * 0.1 + i * H * 0.2;
      b.text(it[0], W * 0.48, y, W * 0.14, { size: u * 5.4, font: 'd', color: 'primary', fit: H * 0.1 });
      b.text(it[1] ?? '', W * 0.64, y + H * 0.01, W * 0.32, { size: u * 4, font: 'b', weight: 600, color: 'text', fit: H * 0.14 });
      b.line(W * 0.48, y + H * 0.16, W * 0.48, { color: 'muted', sw: 1, op: 0.35 });
    });
  },
  // Concierto: franjas diagonales y cartel de artistas
  concierto: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    for (let i = 0; i < 6; i++) b.rect(-W * 0.3, H * (0.05 + i * 0.07), W * 1.6, H * 0.035, { fill: i % 2 ? 'accent' : 'primary', rot: -12, op: 0.9 });
    b.rect(W * 0.06, H * 0.36, W * 0.88, H * 0.34, { fill: 'bg', r: u * 1 });
    b.text(c.kicker ?? 'EN VIVO', W * 0.08, H * 0.38, W * 0.84, { size: u * 5, font: 'b', weight: 800, color: 'accent', upper: true, ls: u * 3 });
    b.text(c.title, W * 0.08, H * 0.43, W * 0.84, { size: u * 15, font: 'd', color: 'text', lh: 0.98, fit: H * 0.18, upper: true });
    list(c, ['Artista uno', 'Artista dos', 'Artista tres']).slice(0, 3).forEach((t, i) => {
      b.text(t, W * 0.08, H * 0.6 + i * H * 0.034, W * 0.84, { size: u * 3.6, font: 'b', weight: 700, color: 'muted', upper: true, ls: 4, fit: H * 0.03 });
    });
    b.text(c.date ?? '', W * 0.08, H * 0.76, W * 0.84, { size: u * 8, font: 'd', color: 'primary', fit: H * 0.08 });
    b.text(c.place ?? '', W * 0.08, H * 0.84, W * 0.84, { size: u * 3.6, color: 'text', fit: H * 0.05 });
    button(b, W * 0.08, H * 0.91, W * 0.5, H * 0.06, c.cta ?? 'Boletos', { size: u * 3 });
    qrBox(b, W * 0.74, H * 0.84, u * 18);
  },
  // Evento escolar: tarjetas de colores y estrellas
  eventoEscolar: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.rect(0, 0, W, H * 0.34, { fill: 'primary' });
    for (let i = 0; i < 7; i++) b.star(W * (0.08 + i * 0.14), H * (0.28 + (i % 2) * 0.04), u * 5, { fill: i % 2 ? 'accent' : 'bg' });
    b.text(c.kicker ?? 'ESCUELA', W * 0.07, H * 0.06, W * 0.86, { size: u * 3.6, font: 'b', weight: 800, color: 'accent', upper: true, ls: 4, align: 'center' });
    b.text(c.title, W * 0.07, H * 0.11, W * 0.86, { size: u * 11, font: 'd', color: 'onPrimary', lh: 1.02, align: 'center', fit: H * 0.18 });
    const card = (x: number, y: number, w: number, h: number, label: string, val: string, f: string) => {
      b.rect(x, y, w, h, { fill: f, r: u * 2.4 });
      b.text(label, x, y + h * 0.16, w, { size: u * 2.6, font: 'b', weight: 700, color: 'onAccent', align: 'center', upper: true, ls: 2 });
      b.text(val, x + w * 0.05, y + h * 0.42, w * 0.9, { size: u * 5.6, font: 'd', color: 'onAccent', align: 'center', lh: 1.05, fit: h * 0.5 });
    };
    card(W * 0.07, H * 0.42, W * 0.4, H * 0.16, 'Fecha', c.date ?? '15 de mayo', 'accent');
    card(W * 0.53, H * 0.42, W * 0.4, H * 0.16, 'Hora', '10:00 a. m.', 'secondary');
    b.rect(W * 0.07, H * 0.63, W * 0.86, H * 0.2, { fill: 'bg', r: u * 2.4 });
    b.text(c.sub ?? '', W * 0.11, H * 0.655, W * 0.78, { size: u * 3.8, color: 'text', fit: H * 0.15 });
    b.text(c.place ?? '', W * 0.07, H * 0.88, W * 0.86, { size: u * 3.6, font: 'b', weight: 700, color: 'primary', align: 'center', fit: H * 0.05 });
  },
  // Navidad / temporada: esferas colgantes
  navidadEsferas: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['bg', 'surface', 90] });
    [[0.14, 0.2], [0.34, 0.1], [0.62, 0.22], [0.84, 0.12]].forEach(([x, y], i) => {
      b.line(W * x, 0, H * y, { color: 'muted', sw: 1.5, rot: 90, op: 0.6 });
      b.disc(W * x, H * y + u * 7, u * 14, { fill: ['primary', 'accent', 'secondary', 'alert'][i] });
      b.disc(W * x - u * 2, H * y + u * 4.4, u * 3, { fill: 'white', op: 0.5 });
    });
    b.text(c.kicker ?? 'FELIZ', W * 0.08, H * 0.4, W * 0.84, { size: u * 6, font: 'b', weight: 700, color: 'accent', align: 'center', upper: true, ls: u * 4 });
    b.text(c.title, W * 0.06, H * 0.46, W * 0.88, { size: u * 15, font: 'd', color: 'text', align: 'center', lh: 1.02, fit: H * 0.22 });
    b.icon('star-8-soft', W * 0.44, H * 0.7, W * 0.12, W * 0.12, { fill: 'accent' });
    b.text(c.sub ?? '', W * 0.12, H * 0.8, W * 0.76, { size: u * 3.8, color: 'muted', align: 'center', fit: H * 0.08 });
    nameTag(b, c, 0, H * 0.92, W, { align: 'center', size: u * 2.8, color: 'primary' });
  },
  // Inauguración: cinta cortada
  inauguracionCinta: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(-W * 0.1, H * 0.34, W * 0.62, H * 0.1, { fill: 'alert', rot: -6 });
    b.rect(W * 0.5, H * 0.45, W * 0.66, H * 0.1, { fill: 'alert', rot: 8 });
    b.disc(W * 0.5, H * 0.42, u * 11, { fill: 'accent', stroke: 'bg', sw: 4 });
    b.icon('star-12', W * 0.5 - u * 4.5, H * 0.42 - u * 4.5, u * 9, u * 9, { fill: 'onAccent' });
    b.text(c.kicker ?? 'GRAN', W * 0.1, H * 0.08, W * 0.8, { size: u * 6, font: 'b', weight: 700, color: 'accent', align: 'center', upper: true, ls: u * 4 });
    b.text(c.title, W * 0.06, H * 0.14, W * 0.88, { size: u * 13, font: 'd', color: 'text', align: 'center', lh: 1, fit: H * 0.17, upper: true });
    b.text(c.date ?? '', W * 0.1, H * 0.62, W * 0.8, { size: u * 8, font: 'd', color: 'primary', align: 'center', fit: H * 0.08 });
    b.text(c.place ?? '', W * 0.12, H * 0.72, W * 0.76, { size: u * 3.8, color: 'text', align: 'center', fit: H * 0.08 });
    b.text(c.sub ?? '', W * 0.12, H * 0.82, W * 0.76, { size: u * 3.4, color: 'muted', align: 'center', fit: H * 0.07 });
    nameTag(b, c, 0, H * 0.92, W, { align: 'center', size: u * 3, color: 'primary' });
  },
  // Invitación minimalista: mucho espacio negativo
  invitacionMinimal: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.text(c.kicker ?? 'INVITACIÓN', W * 0.12, H * 0.1, W * 0.76, { size: u * 2.8, font: 'b', color: 'muted', upper: true, ls: u * 3 });
    b.line(W * 0.12, H * 0.145, W * 0.08, { color: 'accent', sw: 2 });
    b.text(c.title, W * 0.12, H * 0.38, W * 0.76, { size: u * 11, font: 'd', color: 'text', lh: 1.06, fit: H * 0.26 });
    b.text(c.date ?? '', W * 0.12, H * 0.7, W * 0.76, { size: u * 4.2, font: 'b', weight: 700, color: 'text', upper: true, ls: 2, fit: H * 0.04 });
    b.text(c.place ?? '', W * 0.12, H * 0.75, W * 0.76, { size: u * 3.4, color: 'muted', fit: H * 0.06 });
    b.disc(W * 0.84, H * 0.84, u * 9, { fill: 'accent' });
  },
  // Cartel de evento: tipografía apilada
  cartelEvento: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'accent' });
    const words = c.title.split(/\s+/).slice(0, 3);
    words.forEach((w, i) => {
      b.text(w, W * 0.06, H * (0.06 + i * 0.2), W * 0.88, { size: u * 30, font: 'd', color: i === 1 ? 'primary' : 'onAccent', lh: 0.9, upper: true, fit: H * 0.2, min: 24 });
    });
    b.rect(0, H * 0.7, W, H * 0.3, { fill: 'primary' });
    b.text(c.date ?? '', W * 0.06, H * 0.73, W * 0.88, { size: u * 9, font: 'd', color: 'onPrimary', fit: H * 0.08 });
    b.text(c.place ?? '', W * 0.06, H * 0.82, W * 0.88, { size: u * 4.2, color: 'onPrimary', fit: H * 0.06 });
    b.text(c.sub ?? '', W * 0.06, H * 0.88, W * 0.88, { size: u * 3.2, color: 'onPrimary', op: 0.8, fit: H * 0.08 });
    b.icon('arrow-up-right', W * 0.8, H * 0.74, u * 12, u * 12, { fill: 'accent' });
  },
};