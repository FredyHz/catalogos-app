// Composiciones: Educación e información + Papelería y documentos.
import { LayoutFn, button, nameTag, contactLine, dots } from './layoutBase';

const list = (c: { list?: string[] }, d: string[]) => (c.list && c.list.length ? c.list : d);

export const LAYOUTS_D: Record<string, LayoutFn> = {
  /* ---------------- Educación ---------------- */
  // Infografía en pasos (zigzag vertical)
  infografiaPasos: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.16, { fill: 'primary' });
    b.text(c.title, W * 0.07, H * 0.035, W * 0.86, { size: u * 8.4, font: 'd', color: 'onPrimary', fit: H * 0.1, lh: 1.04 });
    b.line(W * 0.5, H * 0.2, H * 0.66, { color: 'muted', sw: 2, rot: 90, op: 0.4 });
    const steps = c.items ?? [['Observa', 'Identifica el problema'], ['Planea', 'Define los pasos'], ['Ejecuta', 'Pon manos a la obra'], ['Evalúa', 'Mide y mejora']];
    steps.slice(0, 4).forEach((s, i) => {
      const left = i % 2 === 0;
      const y = H * 0.2 + i * H * 0.17;
      const x = left ? W * 0.08 : W * 0.54;
      b.disc(W * 0.5, y + H * 0.05, u * 9, { fill: 'accent', stroke: 'bg', sw: 4 });
      b.text(String(i + 1), W * 0.5 - u * 4.5, y + H * 0.05 - u * 3.2, u * 9, { size: u * 5.6, font: 'd', color: 'onAccent', align: 'center' });
      b.rect(x, y, W * 0.38, H * 0.12, { fill: 'surface', r: u * 2 });
      b.text(s[0], x + W * 0.03, y + H * 0.018, W * 0.32, { size: u * 4.6, font: 'd', color: 'primary', fit: H * 0.045 });
      b.text(s[1] ?? '', x + W * 0.03, y + H * 0.06, W * 0.32, { size: u * 2.8, color: 'muted', fit: H * 0.05 });
    });
    nameTag(b, c, 0, H * 0.94, W, { align: 'center', size: u * 2.4, color: 'muted' });
  },
  // Mapa conceptual: nodo central con 4 ramas
  mapaConceptual: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    const cx = W / 2, cy = H / 2;
    const nodes: [number, number][] = [[-0.3, -0.26], [0.3, -0.26], [-0.3, 0.26], [0.3, 0.26]];
    const labels = list(c, ['Idea uno', 'Idea dos', 'Idea tres', 'Idea cuatro']);
    nodes.forEach(([dx, dy], i) => {
      const tx = cx + W * dx, ty = cy + H * dy;
      const len = Math.hypot(tx - cx, ty - cy);
      const ang = (Math.atan2(ty - cy, tx - cx) * 180) / Math.PI;
      b.line(cx, cy, len, { color: 'primary', sw: 3, rot: ang, op: 0.7 });
      b.rect(tx - W * 0.12, ty - H * 0.065, W * 0.24, H * 0.13, { fill: i % 2 ? 'accent' : 'bg', r: u * 3, stroke: 'primary', sw: 2 });
      b.text(labels[i] ?? '', tx - W * 0.11, ty - H * 0.035, W * 0.22, { size: u * 3.6, font: 'b', weight: 700, color: i % 2 ? 'onAccent' : 'text', align: 'center', fit: H * 0.08 });
    });
    b.disc(cx, cy, u * 30, { fill: 'primary', sh: ['black', 20, 0, 6] });
    b.text(c.title, cx - u * 13, cy - u * 6, u * 26, { size: u * 4.8, font: 'd', color: 'onPrimary', align: 'center', lh: 1.05, fit: u * 14, min: 9 });
    nameTag(b, c, W * 0.04, H * 0.93, W * 0.4, { size: u * 2.2, color: 'muted' });
  },
  // Anuncio educativo / clases
  educativoClases: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'primary' });
    b.disc(W * 0.86, H * 0.16, u * 40, { fill: 'accent', op: 0.9 });
    b.disc(W * 0.1, H * 0.88, u * 30, { fill: 'secondary', op: 0.8 });
    b.icon('puzzle', W * 0.7, H * 0.06, u * 22, u * 22, { fill: 'primary' });
    b.text(c.kicker ?? 'CLASES DE', W * 0.08, H * 0.14, W * 0.6, { size: u * 5, font: 'b', weight: 700, color: 'accent', upper: true, ls: 4 });
    b.text(c.title, W * 0.08, H * 0.22, W * 0.84, { size: u * 15, font: 'd', color: 'onPrimary', lh: 1, fit: H * 0.3, upper: true });
    b.rect(W * 0.08, H * 0.56, W * 0.84, H * 0.26, { fill: 'bg', r: u * 3 });
    list(c, ['Grupos reducidos', 'Material incluido', 'Todos los niveles']).slice(0, 3).forEach((t, i) => {
      b.icon('check-mark', W * 0.12, H * 0.595 + i * H * 0.065, u * 3.6, u * 3.6, { fill: 'primary' });
      b.text(t, W * 0.12 + u * 6, H * 0.59 + i * H * 0.065, W * 0.66, { size: u * 3.6, color: 'text', fit: H * 0.05 });
    });
    button(b, W * 0.08, H * 0.87, W * 0.5, H * 0.07, c.cta ?? 'Inscríbete', { size: u * 3.4, fill: 'accent' });
    contactLine(b, c, W * 0.6, H * 0.89, W * 0.32, { color: 'onPrimary', align: 'right', size: u * 2.4 });
  },
  // Portada escolar
  portadaEscolar: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    for (let i = 0; i < 5; i++) b.rect(0, H * (0.0 + i * 0.045), W, H * 0.03, { fill: ['primary', 'accent', 'secondary', 'alert', 'primary'][i], op: 0.9 });
    b.disc(W * 0.86, H * 0.4, u * 44, { fill: 'surface' });
    b.icon('star-5-soft', W * 0.74, H * 0.3, u * 20, u * 20, { fill: 'accent' });
    b.text(c.kicker ?? 'TRABAJO ESCOLAR', W * 0.09, H * 0.32, W * 0.7, { size: u * 3, font: 'b', weight: 700, color: 'primary', upper: true, ls: 4 });
    b.text(c.title, W * 0.09, H * 0.37, W * 0.8, { size: u * 11, font: 'd', color: 'text', lh: 1.04, fit: H * 0.2 });
    b.line(W * 0.09, H * 0.6, W * 0.2, { color: 'accent', sw: 4 });
    ['Nombre:', 'Grupo:', 'Materia:', 'Fecha:'].forEach((t, i) => {
      b.text(t, W * 0.09, H * 0.67 + i * H * 0.065, W * 0.2, { size: u * 3.2, font: 'b', weight: 700, color: 'text' });
      b.line(W * 0.29, H * 0.695 + i * H * 0.065, W * 0.55, { color: 'muted', sw: 1, op: 0.6 });
    });
    nameTag(b, c, W * 0.09, H * 0.94, W * 0.8, { size: u * 2.4, color: 'muted' });
  },
  // Horario semanal (A4 horizontal)
  horarioSemanal: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.16, { fill: 'primary' });
    b.text(c.title, W * 0.04, H * 0.035, W * 0.6, { size: u * 8, font: 'd', color: 'onPrimary', fit: H * 0.1 });
    nameTag(b, c, W * 0.62, H * 0.06, W * 0.34, { size: u * 2.6, align: 'right', color: 'accent' });
    const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
    const cw = (W * 0.92 - W * 0.1) / 5;
    days.forEach((d, i) => {
      b.rect(W * 0.1 + W * 0.04 + i * cw, H * 0.2, cw - 4, H * 0.07, { fill: 'secondary', r: u * 1 });
      b.text(d, W * 0.14 + i * cw, H * 0.222, cw - 4, { size: u * 3.2, font: 'b', weight: 700, color: 'onSecondary', align: 'center', upper: true });
    });
    for (let r = 0; r < 5; r++) {
      const y = H * 0.29 + r * H * 0.135;
      b.rect(W * 0.04, y, W * 0.09, H * 0.12, { fill: 'accent', r: u * 1 });
      b.text(`${8 + r * 1}:00`, W * 0.04, y + H * 0.04, W * 0.09, { size: u * 2.8, font: 'b', weight: 700, color: 'onAccent', align: 'center' });
      for (let q = 0; q < 5; q++) b.rect(W * 0.14 + q * cw, y, cw - 4, H * 0.12, { fill: (r + q) % 2 ? 'surface' : 'bg', stroke: 'surface', sw: 1.5, r: u * 1 });
    }
  },
  // Certificado (A4 horizontal)
  certificado: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(W * 0.03, H * 0.045, W * 0.94, H * 0.91, { stroke: 'accent', sw: 5 });
    b.rect(W * 0.045, H * 0.07, W * 0.91, H * 0.86, { stroke: 'primary', sw: 1.5 });
    [[0.03, 0.045], [0.97, 0.045], [0.03, 0.955], [0.97, 0.955]].forEach(([x, y]) => b.disc(W * x, H * y, u * 5, { fill: 'accent' }));
    b.text(c.kicker ?? 'CERTIFICADO DE RECONOCIMIENTO', W * 0.1, H * 0.14, W * 0.8, { size: u * 4.4, font: 'b', weight: 700, color: 'primary', align: 'center', upper: true, ls: u * 1.6, fit: H * 0.06 });
    b.text('Se otorga a', W * 0.1, H * 0.27, W * 0.8, { size: u * 3.6, color: 'muted', align: 'center', italic: true });
    b.text(c.title, W * 0.1, H * 0.34, W * 0.8, { size: u * 14, font: 'd', color: 'text', align: 'center', lh: 1.05, fit: H * 0.2 });
    b.line(W * 0.25, H * 0.58, W * 0.5, { color: 'accent', sw: 2 });
    b.text(c.sub ?? '', W * 0.16, H * 0.62, W * 0.68, { size: u * 3.6, color: 'muted', align: 'center', fit: H * 0.12 });
    b.line(W * 0.14, H * 0.84, W * 0.24, { color: 'text', sw: 1 });
    b.text('Firma', W * 0.14, H * 0.855, W * 0.24, { size: u * 2.6, color: 'muted', align: 'center', upper: true, ls: 2 });
    b.line(W * 0.62, H * 0.84, W * 0.24, { color: 'text', sw: 1 });
    b.text(c.date ?? 'Fecha', W * 0.62, H * 0.855, W * 0.24, { size: u * 2.6, color: 'muted', align: 'center', upper: true, ls: 2 });
    b.icon('badge-seal', W * 0.5 - u * 9, H * 0.74, u * 18, u * 18, { fill: 'accent' });
    b.icon('star-5-soft', W * 0.5 - u * 4.5, H * 0.74 + u * 4.5, u * 9, u * 9, { fill: 'onAccent' });
  },
  // Presentación informativa (slide): cifra + puntos
  presentacionInfo: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.4, H, { fill: 'primary' });
    b.text(c.pct ?? '85%', W * 0.03, H * 0.22, W * 0.34, { size: u * 30, font: 'd', color: 'onPrimary', align: 'center', lh: 1, fit: H * 0.4 });
    b.text(c.kicker ?? 'DATO CLAVE', W * 0.03, H * 0.66, W * 0.34, { size: u * 3.2, font: 'b', weight: 700, color: 'accent', align: 'center', upper: true, ls: 3 });
    b.text(c.title, W * 0.46, H * 0.12, W * 0.5, { size: u * 9, font: 'd', color: 'text', lh: 1.05, fit: H * 0.28 });
    list(c, ['Primer punto importante', 'Segundo punto importante', 'Tercer punto importante']).slice(0, 3).forEach((t, i) => {
      b.disc(W * 0.475, H * 0.55 + i * H * 0.14, u * 3.4, { fill: 'accent' });
      b.text(t, W * 0.51, H * 0.52 + i * H * 0.14, W * 0.44, { size: u * 3.6, color: 'text', fit: H * 0.1 });
    });
    nameTag(b, c, W * 0.46, H * 0.92, W * 0.5, { size: u * 2.4, color: 'muted' });
  },
  // Ficha informativa: encabezado con icono + datos
  fichaInformativa: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.rect(W * 0.07, H * 0.05, W * 0.86, H * 0.9, { fill: 'bg', r: u * 3, sh: ['black', 24, 0, 8] });
    b.disc(W * 0.5, H * 0.16, u * 22, { fill: 'primary' });
    b.iconC('sun', W * 0.5, H * 0.16, u * 11, { fill: 'accent' });
    b.text(c.title, W * 0.12, H * 0.27, W * 0.76, { size: u * 8.4, font: 'd', color: 'text', align: 'center', lh: 1.05, fit: H * 0.12 });
    (c.items ?? [['Dato 1', 'Descripción'], ['Dato 2', 'Descripción'], ['Dato 3', 'Descripción'], ['Dato 4', 'Descripción']]).slice(0, 4).forEach((it, i) => {
      const y = H * 0.42 + i * H * 0.1;
      b.rect(W * 0.12, y, W * 0.76, H * 0.085, { fill: i % 2 ? 'bg' : 'surface', r: u * 1.5 });
      b.text(it[0], W * 0.15, y + H * 0.024, W * 0.26, { size: u * 3.4, font: 'b', weight: 700, color: 'primary', fit: H * 0.05 });
      b.text(it[1] ?? '', W * 0.42, y + H * 0.025, W * 0.44, { size: u * 3.2, color: 'text', fit: H * 0.05 });
    });
    nameTag(b, c, 0, H * 0.9, W, { align: 'center', size: u * 2.4, color: 'muted' });
  },
  // Prevención: alerta
  prevencionAlerta: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.12, { fill: 'alert' });
    for (let i = 0; i < 10; i++) b.rect(i * W * 0.11 - W * 0.02, 0, W * 0.05, H * 0.12, { fill: 'black', rot: 0, op: 0.85 });
    b.tri(W * 0.2, H * 0.17, W * 0.6, W * 0.52, { fill: 'alert' });
    b.text('!', W * 0.2, H * 0.17 + W * 0.17, W * 0.6, { size: u * 30, font: 'd', color: 'white', align: 'center', lh: 1 });
    b.text(c.title, W * 0.08, H * 0.52, W * 0.84, { size: u * 13, font: 'd', color: 'text', align: 'center', lh: 1, fit: H * 0.18, upper: true });
    b.text(c.sub ?? '', W * 0.1, H * 0.7, W * 0.8, { size: u * 4, color: 'muted', align: 'center', fit: H * 0.1 });
    b.rect(W * 0.08, H * 0.83, W * 0.84, H * 0.12, { fill: 'primary', r: u * 2 });
    b.text(c.cta ?? 'Cuídate, cuídanos', W * 0.1, H * 0.863, W * 0.8, { size: u * 5, font: 'd', color: 'onPrimary', align: 'center', fit: H * 0.06 });
  },
  // Curso o taller
  cursoTaller: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(W * 0.06, H * 0.05, W * 0.88, H * 0.36, { r: u * 3 });
    b.rect(W * 0.06, H * 0.34, W * 0.34, H * 0.08, { fill: 'accent', r: u * 4 });
    b.text(c.badge ?? 'TALLER', W * 0.06, H * 0.358, W * 0.34, { size: u * 3, font: 'b', weight: 800, color: 'onAccent', align: 'center', upper: true, ls: 3 });
    b.text(c.title, W * 0.06, H * 0.46, W * 0.88, { size: u * 9.4, font: 'd', color: 'text', lh: 1.04, fit: H * 0.18 });
    const chips = [c.date ?? 'Sábados', c.place ?? 'En línea', c.price ?? '$499'];
    chips.forEach((t, i) => {
      const x = W * 0.06 + i * W * 0.3;
      b.rect(x, H * 0.68, W * 0.28, H * 0.075, { fill: 'surface', r: u * 4 });
      b.text(t, x, H * 0.695, W * 0.28, { size: u * 3, font: 'b', weight: 700, color: 'primary', align: 'center', fit: H * 0.05 });
    });
    b.text(c.sub ?? '', W * 0.06, H * 0.79, W * 0.88, { size: u * 3.4, color: 'muted', fit: H * 0.08 });
    button(b, W * 0.06, H * 0.89, W * 0.5, H * 0.065, c.cta ?? 'Reserva tu lugar', { size: u * 3 });
    contactLine(b, c, W * 0.58, H * 0.905, W * 0.36, { align: 'right', size: u * 2.3 });
  },

  /* ---------------- Papelería y documentos ---------------- */
  // Carta con membrete
  cartaMembrete: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.1, { fill: 'primary' });
    b.rect(0, H * 0.1, W, H * 0.008, { fill: 'accent' });
    nameTag(b, c, W * 0.08, H * 0.032, W * 0.5, { size: u * 3.6, color: 'onPrimary' });
    b.logo(W * 0.72, H * 0.015, W * 0.2, H * 0.07, 'right');
    b.text(c.date ?? 'Ciudad, 1 de enero de 2026', W * 0.08, H * 0.16, W * 0.84, { size: u * 2.8, color: 'muted', align: 'right' });
    b.text(c.title, W * 0.08, H * 0.22, W * 0.84, { size: u * 3.4, font: 'd', color: 'text', fit: H * 0.04 });
    for (let i = 0; i < 12; i++) b.rect(W * 0.08, H * 0.3 + i * H * 0.04, W * 0.84 * (i % 4 === 3 ? 0.55 : 1), H * 0.008, { fill: 'surface' });
    b.text(c.sub ?? 'Atentamente,', W * 0.08, H * 0.8, W * 0.5, { size: u * 3, color: 'text' });
    b.line(W * 0.08, H * 0.88, W * 0.3, { color: 'text', sw: 1 });
    contactLine(b, c, W * 0.08, H * 0.94, W * 0.84, { align: 'center', size: u * 2.2 });
  },
  // Currículum: barra lateral
  curriculum: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.34, H, { fill: 'primary' });
    b.disc(W * 0.17, H * 0.13, u * 24, { fill: 'accent' });
    b.photo(W * 0.17 - u * 11, H * 0.13 - u * 11, u * 22, u * 22, { r: u * 11 });
    b.text('CONTACTO', W * 0.04, H * 0.27, W * 0.26, { size: u * 2.8, font: 'b', weight: 800, color: 'accent', upper: true, ls: 3 });
    b.text(c.contact ?? 'correo@ejemplo.com\n+52 000 000 0000\nTu ciudad', W * 0.04, H * 0.3, W * 0.27, { size: u * 2.5, color: 'onPrimary', lh: 1.5, fit: H * 0.14 });
    b.text('HABILIDADES', W * 0.04, H * 0.5, W * 0.26, { size: u * 2.8, font: 'b', weight: 800, color: 'accent', upper: true, ls: 3 });
    list(c, ['Comunicación', 'Liderazgo', 'Excel', 'Inglés']).slice(0, 5).forEach((t, i) => {
      b.text(t, W * 0.04, H * 0.54 + i * H * 0.04, W * 0.26, { size: u * 2.6, color: 'onPrimary', fit: H * 0.03 });
      b.rect(W * 0.04, H * 0.572 + i * H * 0.04, W * 0.26, 3, { fill: 'onPrimary', op: 0.2 });
      b.rect(W * 0.04, H * 0.572 + i * H * 0.04, W * (0.26 - i * 0.03), 3, { fill: 'accent' });
    });
    b.text(c.title, W * 0.4, H * 0.06, W * 0.54, { size: u * 9, font: 'd', color: 'text', lh: 1.02, fit: H * 0.13, upper: true });
    b.text(c.sub ?? 'Puesto profesional', W * 0.4, H * 0.19, W * 0.54, { size: u * 3.4, color: 'primary', upper: true, ls: 3, font: 'b', weight: 700, fit: H * 0.04 });
    ['PERFIL', 'EXPERIENCIA', 'EDUCACIÓN'].forEach((sec, i) => {
      const y = H * (0.28 + i * 0.24);
      b.text(sec, W * 0.4, y, W * 0.54, { size: u * 3.2, font: 'd', color: 'primary', ls: 3, fit: H * 0.04 });
      b.line(W * 0.4, y + H * 0.04, W * 0.54, { color: 'accent', sw: 1.5 });
      for (let k = 0; k < 4; k++) b.rect(W * 0.4, y + H * 0.06 + k * H * 0.03, W * 0.54 * (k === 3 ? 0.6 : 1), H * 0.007, { fill: 'surface' });
    });
  },
  // Hoja informativa en 2 columnas
  hojaInformativa: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.2, { fill: 'secondary' });
    b.text(c.kicker ?? 'INFORMACIÓN', W * 0.08, H * 0.04, W * 0.6, { size: u * 2.8, font: 'b', weight: 700, color: 'accent', upper: true, ls: 4 });
    b.text(c.title, W * 0.08, H * 0.075, W * 0.84, { size: u * 8.4, font: 'd', color: 'onSecondary', lh: 1.04, fit: H * 0.11 });
    [0, 1].forEach((col) => {
      const x = W * 0.08 + col * W * 0.44;
      b.text(col ? 'Beneficios' : 'Resumen', x, H * 0.25, W * 0.4, { size: u * 4.4, font: 'd', color: 'primary', fit: H * 0.05 });
      b.rect(x, H * 0.305, W * 0.08, 3, { fill: 'accent' });
      for (let k = 0; k < 9; k++) b.rect(x, H * 0.33 + k * H * 0.032, W * 0.4 * (k % 5 === 4 ? 0.6 : 1), H * 0.007, { fill: 'surface' });
    });
    b.rect(W * 0.08, H * 0.69, W * 0.84, H * 0.2, { fill: 'primary', r: u * 2 });
    b.text(c.sub ?? 'Un dato destacado que quieres resaltar.', W * 0.12, H * 0.72, W * 0.76, { size: u * 4.4, font: 'd', color: 'onPrimary', fit: H * 0.14 });
    contactLine(b, c, W * 0.08, H * 0.93, W * 0.84, { align: 'center', size: u * 2.4 });
  },
  // Portada de documento (geométrica)
  portadaDocumento: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.tri(0, 0, W * 0.9, H * 0.5, { fill: 'primary', rot: 0 });
    b.rect(W * 0.66, 0, W * 0.34, H * 0.22, { fill: 'accent' });
    b.oval(W * 0.58, H * 0.3, W * 0.5, W * 0.5, { stroke: 'secondary', sw: 14, op: 0.9 });
    b.text(c.kicker ?? 'DOCUMENTO', W * 0.08, H * 0.58, W * 0.7, { size: u * 3, font: 'b', weight: 700, color: 'primary', upper: true, ls: 4 });
    b.text(c.title, W * 0.08, H * 0.63, W * 0.84, { size: u * 11, font: 'd', color: 'text', lh: 1.02, fit: H * 0.2 });
    b.text(c.sub ?? '', W * 0.08, H * 0.84, W * 0.7, { size: u * 3.4, color: 'muted', fit: H * 0.06 });
    nameTag(b, c, W * 0.08, H * 0.93, W * 0.5, { size: u * 2.6, color: 'primary' });
    b.text(c.date ?? '', W * 0.6, H * 0.93, W * 0.32, { size: u * 2.6, color: 'muted', align: 'right' });
  },
  // Folleto: hero + 3 secciones
  folleto: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.photo(0, 0, W, H * 0.36, {});
    b.rect(0, H * 0.3, W, H * 0.12, { fill: 'primary' });
    b.text(c.title, W * 0.07, H * 0.317, W * 0.86, { size: u * 8.4, font: 'd', color: 'onPrimary', fit: H * 0.08 });
    (c.items ?? [['Quiénes somos', 'Breve descripción de la empresa y su misión.'], ['Servicios', 'Lista de servicios principales para tus clientes.'], ['Contacto', 'Visítanos o escríbenos para más información.']]).slice(0, 3).forEach((it, i) => {
      const y = H * 0.46 + i * H * 0.16;
      b.disc(W * 0.1, y + H * 0.04, u * 9, { fill: 'accent' });
      b.text(String(i + 1), W * 0.1 - u * 4.5, y + H * 0.04 - u * 3.2, u * 9, { size: u * 5.6, font: 'd', color: 'onAccent', align: 'center' });
      b.text(it[0], W * 0.18, y, W * 0.72, { size: u * 4.8, font: 'd', color: 'primary', fit: H * 0.05 });
      b.text(it[1] ?? '', W * 0.18, y + H * 0.05, W * 0.72, { size: u * 3, color: 'text', fit: H * 0.09 });
    });
    contactLine(b, c, W * 0.07, H * 0.94, W * 0.86, { align: 'center', size: u * 2.4 });
  },
  // Tríptico (A4 horizontal, 3 paneles)
  triptico: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    const pw = W / 3;
    b.rect(0, 0, pw, H, { fill: 'primary' });
    b.rect(pw * 2, 0, pw, H, { fill: 'surface' });
    b.line(pw, H * 0.04, H * 0.92, { color: 'muted', sw: 1, rot: 90, op: 0.3 });
    b.text(c.kicker ?? 'BIENVENIDOS', pw * 0.12, H * 0.1, pw * 0.76, { size: u * 2.6, font: 'b', weight: 700, color: 'accent', upper: true, ls: 4 });
    b.text(c.title, pw * 0.12, H * 0.2, pw * 0.76, { size: u * 9, font: 'd', color: 'onPrimary', lh: 1.04, fit: H * 0.4 });
    nameTag(b, c, pw * 0.12, H * 0.84, pw * 0.76, { size: u * 2.4, color: 'onPrimary' });
    b.text('Nuestros servicios', pw * 1.12, H * 0.1, pw * 0.76, { size: u * 4.6, font: 'd', color: 'text', fit: H * 0.08 });
    list(c, ['Asesoría personalizada', 'Atención rápida', 'Planes a tu medida']).slice(0, 3).forEach((t, i) => {
      b.icon('check-mark', pw * 1.12, H * 0.28 + i * H * 0.14, u * 3.6, u * 3.6, { fill: 'primary' });
      b.text(t, pw * 1.12 + u * 6, H * 0.275 + i * H * 0.14, pw * 0.66, { size: u * 3, color: 'text', fit: H * 0.1 });
    });
    b.photo(pw * 2.1, H * 0.08, pw * 0.8, H * 0.38, { r: u * 2 });
    b.text('Contáctanos', pw * 2.12, H * 0.54, pw * 0.76, { size: u * 4.6, font: 'd', color: 'text', fit: H * 0.08 });
    contactLine(b, c, pw * 2.12, H * 0.66, pw * 0.76, { size: u * 2.6, color: 'text' });
    button(b, pw * 2.12, H * 0.84, pw * 0.5, H * 0.08, c.cta ?? 'Visítanos', { size: u * 2.6 });
  },
  // Reporte visual: tarjetas con cifras
  reporteVisual: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'surface' });
    b.rect(0, 0, W, H * 0.18, { fill: 'secondary' });
    b.text(c.title, W * 0.07, H * 0.045, W * 0.7, { size: u * 8.4, font: 'd', color: 'onSecondary', fit: H * 0.1 });
    b.text(c.date ?? '', W * 0.07, H * 0.13, W * 0.5, { size: u * 2.8, color: 'accent', upper: true, ls: 3, font: 'b', weight: 700 });
    (c.items ?? [['+24%', 'Ventas'], ['1,280', 'Clientes'], ['98%', 'Satisfacción'], ['$85K', 'Ingresos']]).slice(0, 4).forEach((it, i) => {
      const x = W * 0.07 + (i % 2) * W * 0.45;
      const y = H * 0.23 + Math.floor(i / 2) * H * 0.17;
      b.rect(x, y, W * 0.41, H * 0.14, { fill: 'bg', r: u * 2, sh: ['black', 12, 0, 4] });
      b.rect(x, y, W * 0.012, H * 0.14, { fill: i % 2 ? 'accent' : 'primary' });
      b.text(it[0], x + W * 0.04, y + H * 0.02, W * 0.34, { size: u * 8, font: 'd', color: 'primary', fit: H * 0.07 });
      b.text(it[1] ?? '', x + W * 0.04, y + H * 0.09, W * 0.34, { size: u * 3, color: 'muted', upper: true, ls: 2, fit: H * 0.035 });
    });
    [0.5, 0.75, 0.4, 0.9, 0.65].forEach((v, i) => {
      b.rect(W * 0.1 + i * W * 0.17, H * 0.9 - H * 0.28 * v, W * 0.12, H * 0.28 * v, { fill: i % 2 ? 'accent' : 'primary', r: u * 1 });
    });
    b.line(W * 0.07, H * 0.9, W * 0.86, { color: 'muted', sw: 1.5 });
  },
  // Portada de presentación (slide)
  portadaPresentacion: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ grad: ['primary', 'secondary', 135] });
    b.disc(W * 0.86, H * 0.2, u * 60, { fill: 'accent', op: 0.18 });
    b.disc(W * 0.78, H * 0.86, u * 34, { fill: 'white', op: 0.1 });
    b.oval(W * 0.6, H * 0.12, H * 0.76, H * 0.76, { stroke: 'onPrimary', sw: 2, op: 0.35 });
    nameTag(b, c, W * 0.07, H * 0.09, W * 0.4, { size: u * 2.8, color: 'onPrimary' });
    b.text(c.kicker ?? 'PRESENTACIÓN', W * 0.07, H * 0.34, W * 0.6, { size: u * 3, font: 'b', weight: 700, color: 'accent', upper: true, ls: 5 });
    b.text(c.title, W * 0.07, H * 0.4, W * 0.62, { size: u * 11, font: 'd', color: 'onPrimary', lh: 1.02, fit: H * 0.36 });
    b.line(W * 0.07, H * 0.8, W * 0.1, { color: 'accent', sw: 4 });
    b.text(c.sub ?? '', W * 0.07, H * 0.84, W * 0.6, { size: u * 3, color: 'onPrimary', op: 0.85, fit: H * 0.08 });
  },
  // Hoja de trabajo
  hojaTrabajo: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W, H * 0.13, { fill: 'accent' });
    b.text(c.title, W * 0.07, H * 0.035, W * 0.6, { size: u * 7.6, font: 'd', color: 'onAccent', fit: H * 0.08 });
    b.rect(W * 0.7, H * 0.02, W * 0.25, H * 0.09, { fill: 'bg', r: u * 1.5 });
    b.text('Nombre', W * 0.72, H * 0.035, W * 0.2, { size: u * 2.4, color: 'muted' });
    b.line(W * 0.72, H * 0.095, W * 0.21, { color: 'muted', sw: 1 });
    for (let i = 0; i < 5; i++) {
      const y = H * 0.19 + i * H * 0.16;
      b.disc(W * 0.1, y + H * 0.02, u * 7, { fill: 'primary' });
      b.text(String(i + 1), W * 0.1 - u * 3.5, y + H * 0.02 - u * 2.6, u * 7, { size: u * 4.4, font: 'd', color: 'onPrimary', align: 'center' });
      b.text(i === 0 ? c.sub ?? 'Escribe la instrucción o pregunta aquí.' : 'Escribe la instrucción o pregunta aquí.', W * 0.16, y, W * 0.76, { size: u * 3, color: 'text', fit: H * 0.04 });
      b.line(W * 0.16, y + H * 0.07, W * 0.76, { color: 'muted', sw: 1, op: 0.6 });
      b.line(W * 0.16, y + H * 0.11, W * 0.76, { color: 'muted', sw: 1, op: 0.6 });
    }
  },
  // Documento comercial / cotización
  cotizacion: (b, c) => {
    const { w: W, h: H, u } = b;
    b.setBg({ fill: 'bg' });
    b.rect(0, 0, W * 0.5, H * 0.16, { fill: 'primary' });
    b.tri(W * 0.5, 0, W * 0.12, H * 0.16, { fill: 'primary', rot: 0 });
    nameTag(b, c, W * 0.06, H * 0.055, W * 0.42, { size: u * 3.6, color: 'onPrimary' });
    b.text(c.title, W * 0.55, H * 0.04, W * 0.4, { size: u * 8.4, font: 'd', color: 'text', align: 'right', fit: H * 0.06 });
    b.text(c.date ?? 'Folio 0001', W * 0.55, H * 0.1, W * 0.4, { size: u * 2.8, color: 'muted', align: 'right' });
    b.rect(W * 0.06, H * 0.22, W * 0.88, H * 0.045, { fill: 'secondary', r: u * 1 });
    ['Concepto', 'Cant.', 'Precio', 'Total'].forEach((t, i) => b.text(t, W * [0.08, 0.5, 0.64, 0.8][i], H * 0.231, W * 0.16, { size: u * 2.6, font: 'b', weight: 700, color: 'onSecondary', upper: true }));
    (c.items ?? [['Servicio uno', '1', '$000', '$000'], ['Servicio dos', '2', '$000', '$000'], ['Servicio tres', '1', '$000', '$000']]).slice(0, 5).forEach((it, i) => {
      const y = H * 0.28 + i * H * 0.06;
      if (i % 2 === 0) b.rect(W * 0.06, y, W * 0.88, H * 0.055, { fill: 'surface' });
      it.slice(0, 4).forEach((t, k) => b.text(t, W * [0.08, 0.5, 0.64, 0.8][k], y + H * 0.015, k === 0 ? W * 0.4 : W * 0.14, { size: u * 2.8, color: 'text', fit: H * 0.035 }));
    });
    b.rect(W * 0.6, H * 0.64, W * 0.34, H * 0.08, { fill: 'accent', r: u * 1.5 });
    b.text('TOTAL', W * 0.62, H * 0.665, W * 0.14, { size: u * 3, font: 'b', weight: 800, color: 'onAccent' });
    b.text(c.price ?? '$0,000', W * 0.74, H * 0.658, W * 0.19, { size: u * 5, font: 'd', color: 'onAccent', align: 'right', fit: H * 0.05 });
    b.text(c.body ?? 'Condiciones de pago y vigencia de la cotización.', W * 0.06, H * 0.78, W * 0.88, { size: u * 2.6, color: 'muted', fit: H * 0.08 });
    contactLine(b, c, W * 0.06, H * 0.93, W * 0.88, { align: 'center', size: u * 2.3 });
  },
};