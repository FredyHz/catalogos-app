// Aplica las operaciones que devuelve el asistente de IA sobre los elementos del editor.
// Aunque el servidor ya valida, aquí se vuelve a filtrar todo: solo se tocan propiedades permitidas.

export type AiOp = {
  op: 'update' | 'add' | 'delete' | 'background';
  id?: string;
  kind?: 'text' | 'rect' | 'circle';
  set?: Record<string, any>;
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const clamp = (v: any, min: number, max: number) => (typeof v === 'number' && isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined);

/** Deja pasar solo propiedades conocidas, con valores dentro de rango. */
export function cleanSet(set: Record<string, any> | undefined, fonts: string[]): Record<string, any> {
  const s = set || {};
  const o: Record<string, any> = {};
  if (typeof s.text === 'string') o.text = s.text.slice(0, 600);
  if (typeof s.fill === 'string' && HEX.test(s.fill)) o.fill = s.fill;
  if (clamp(s.fontSize, 8, 300) !== undefined) o.fontSize = Math.round(clamp(s.fontSize, 8, 300)!);
  if (typeof s.fontFamily === 'string' && fonts.includes(s.fontFamily)) o.fontFamily = s.fontFamily;
  if (s.fontStyle === 'normal' || s.fontStyle === 'bold') o.fontStyle = s.fontStyle;
  if (['left', 'center', 'right'].includes(s.align)) o.align = s.align;
  if (typeof s.uppercase === 'boolean') o.uppercase = s.uppercase;
  for (const k of ['x', 'y']) { const v = clamp(s[k], -2000, 6000); if (v !== undefined) o[k] = Math.round(v); }
  for (const k of ['width', 'height']) { const v = clamp(s[k], 1, 6000); if (v !== undefined) o[k] = Math.round(v); }
  const op = clamp(s.opacity, 0, 1); if (op !== undefined) o.opacity = op;
  const cr = clamp(s.cornerRadius, 0, 500); if (cr !== undefined) o.cornerRadius = cr;
  const ro = clamp(s.rotation, -360, 360); if (ro !== undefined) o.rotation = ro;
  return o;
}

export interface ApplyResult { elements: any[]; background?: string; changed: number }

export function applyAiOps(elements: any[], ops: AiOp[], ctx: { w: number; h: number; fonts: string[]; brandFont?: string }): ApplyResult {
  let list = elements.map((e) => ({ ...e }));
  let background: string | undefined;
  let changed = 0;
  const stamp = Date.now();

  ops.slice(0, 30).forEach((op, i) => {
    if (op.op === 'delete' && op.id) {
      const before = list.length;
      list = list.filter((e) => e.id !== op.id);
      if (list.length < before) changed++;
    } else if (op.op === 'update' && op.id) {
      const set = cleanSet(op.set, ctx.fonts);
      const idx = list.findIndex((e) => e.id === op.id);
      if (idx < 0 || !Object.keys(set).length) return;
      const el = list[idx];
      if (el.locked) return; // los elementos bloqueados no se tocan
      // el texto solo se cambia en elementos de texto; el color solo en formas y texto
      if (el.type !== 'text') { delete set.text; delete set.fontSize; delete set.fontFamily; delete set.fontStyle; delete set.align; delete set.uppercase; }
      if (el.type === 'image') delete set.fill;
      if (Object.keys(set).length) { list[idx] = { ...el, ...set }; changed++; }
    } else if (op.op === 'add' && op.kind) {
      const set = cleanSet(op.set, ctx.fonts);
      const id = `ai-${stamp}-${i}`;
      const x = set.x ?? 40, y = set.y ?? 40;
      if (op.kind === 'text') {
        list.push({
          id, type: 'text', x, y, width: set.width ?? Math.min(400, ctx.w - 80), text: set.text || 'Tu texto aquí',
          fontSize: set.fontSize ?? 32, fontFamily: set.fontFamily || ctx.brandFont || 'Poppins', fontStyle: set.fontStyle || 'normal',
          textDecoration: '', uppercase: !!set.uppercase, align: set.align || 'left', fill: set.fill || '#111827', rotation: set.rotation ?? 0, opacity: set.opacity ?? 1,
        });
        changed++;
      } else {
        list.push({
          id, type: op.kind, x, y, width: set.width ?? 160, height: set.height ?? (op.kind === 'circle' ? set.width ?? 160 : 100),
          fill: set.fill || '#7C3AED', rotation: set.rotation ?? 0, opacity: set.opacity ?? 1, ...(op.kind === 'rect' ? { cornerRadius: set.cornerRadius ?? 0 } : {}),
        });
        changed++;
      }
    } else if (op.op === 'background') {
      const f = op.set?.fill;
      if (typeof f === 'string' && HEX.test(f)) { background = f; changed++; }
    }
  });
  return { elements: list, background, changed };
}

/** Datos mínimos que se mandan al servidor (sin imágenes, que pesan mucho). */
export function summarizeForAi(elements: any[]) {
  return elements.filter((e) => !e.hidden && e.type !== 'pen').slice(0, 120).map((e) => ({
    id: e.id, type: e.type, x: e.x, y: e.y, width: e.width ?? null, height: e.height ?? null,
    text: e.type === 'text' ? String(e.text || '').slice(0, 200) : null,
    fontSize: e.fontSize ?? null, fontFamily: e.fontFamily ?? null,
    fill: typeof e.fill === 'string' ? e.fill : null, align: e.align ?? null,
  }));
}
