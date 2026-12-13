'use client';

// Vista previa ligera de una plantilla: dibuja los mismos elementos del editor con HTML/SVG
// (sin Konva), por lo que se puede mostrar por decenas sin frenar la página.
import React from 'react';
import { SHAPES, ShapeDef } from '@/lib/shapes';
import { cssFamily } from '@/lib/fontLoader';
import { listDisplay } from '@/lib/catalogText';
import type { PageBg, TplElement } from '@/lib/templateLibrary/kit';

type Fillish = { fill?: string; fillType?: 'solid' | 'linear' | 'radial'; gradientStart?: string; gradientEnd?: string; gradientAngle?: number };

export function cssFill(e: Fillish): string | undefined {
  if (e.fillType === 'linear' && e.gradientStart && e.gradientEnd) return `linear-gradient(${(e.gradientAngle ?? 0) + 90}deg, ${e.gradientStart}, ${e.gradientEnd})`;
  if (e.fillType === 'radial' && e.gradientStart && e.gradientEnd) return `radial-gradient(circle at 50% 50%, ${e.gradientStart}, ${e.gradientEnd})`;
  return e.fill;
}

const f2 = (n: number) => Math.round(n * 100) / 100;

function shapePath(def: ShapeDef, w: number, h: number): { d?: string; transform?: string; ring?: boolean } {
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
  const poly = (pts: [number, number][]) => 'M' + pts.map((p) => `${f2(p[0])} ${f2(p[1])}`).join(' L') + ' Z';
  if (def.kind === 'polygon') {
    const n = def.sides || 3;
    return { d: poly(Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number]; })) };
  }
  if (def.kind === 'star') {
    const n = def.points || 5; const ir = r * (def.innerRatio ?? 0.5);
    return { d: poly(Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n; const rr = i % 2 ? ir : r; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as [number, number]; })) };
  }
  if (def.kind === 'ring') {
    const ir = r * (def.innerRatio ?? 0.5);
    const c = (rad: number) => `M ${f2(cx - rad)} ${f2(cy)} a ${f2(rad)} ${f2(rad)} 0 1 0 ${f2(rad * 2)} 0 a ${f2(rad)} ${f2(rad)} 0 1 0 ${f2(-rad * 2)} 0 Z`;
    return { d: c(r) + ' ' + c(ir), ring: true };
  }
  if (def.kind === 'arc' || def.kind === 'wedge') {
    const ang = ((def.angle || 90) * Math.PI) / 180;
    const ir = def.kind === 'arc' ? r * 0.55 : 0;
    const p = (rad: number, a: number) => `${f2(cx + rad * Math.cos(a))} ${f2(cy + rad * Math.sin(a))}`;
    const large = ang > Math.PI ? 1 : 0;
    const d = def.kind === 'wedge'
      ? `M ${f2(cx)} ${f2(cy)} L ${p(r, 0)} A ${f2(r)} ${f2(r)} 0 ${large} 1 ${p(r, ang)} Z`
      : `M ${p(r, 0)} A ${f2(r)} ${f2(r)} 0 ${large} 1 ${p(r, ang)} L ${p(ir, ang)} A ${f2(ir)} ${f2(ir)} 0 ${large} 0 ${p(ir, 0)} Z`;
    return { d };
  }
  if (def.kind === 'path' && def.path) return { d: def.path, transform: `scale(${f2(w / 100)} ${f2(h / 100)})` };
  return { d: poly([[cx, 0], [w, h], [0, h]]) };
}

const STAR5 = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / 5; const rr = i % 2 ? 25 : 50;
    pts.push(`${f2(50 + rr * Math.cos(a))}% ${f2(50 + rr * Math.sin(a))}%`);
  }
  return `polygon(${pts.join(',')})`;
})();

function IconEl({ e, idx }: { e: TplElement; idx: number }) {
  const def = SHAPES.find((s) => s.id === e.shapeId);
  const w = e.width || 100, h = e.height || 100;
  const sp = def ? shapePath(def, w, h) : { d: `M0 0 H${w} V${h} H0 Z` };
  const gid = `tg${idx}`;
  const grad = (e.fillType === 'linear' || e.fillType === 'radial') && e.gradientStart && e.gradientEnd;
  const a = ((e.gradientAngle ?? 0) * Math.PI) / 180;
  return (
    <svg
      width={w} height={h} viewBox={`0 0 ${w} ${h}`}
      style={{ position: 'absolute', left: e.x, top: e.y, overflow: 'visible', opacity: e.opacity ?? 1, transform: `rotate(${e.rotation || 0}deg)`, transformOrigin: '50% 50%', filter: e.shadowColor ? `drop-shadow(${e.shadowOffsetX || 0}px ${e.shadowOffsetY || 0}px ${(e.shadowBlur || 0) / 2}px ${e.shadowColor})` : undefined }}
    >
      {grad && (e.fillType === 'linear' ? (
        <defs><linearGradient id={gid} x1={0.5 - Math.cos(a) / 2} y1={0.5 - Math.sin(a) / 2} x2={0.5 + Math.cos(a) / 2} y2={0.5 + Math.sin(a) / 2}><stop offset="0" stopColor={e.gradientStart} /><stop offset="1" stopColor={e.gradientEnd} /></linearGradient></defs>
      ) : (
        <defs><radialGradient id={gid}><stop offset="0" stopColor={e.gradientStart} /><stop offset="1" stopColor={e.gradientEnd} /></radialGradient></defs>
      ))}
      <path d={sp.d} transform={sp.transform} fill={grad ? `url(#${gid})` : e.fill || '#000'} fillRule={sp.ring ? 'evenodd' : undefined} stroke={e.strokeColor} strokeWidth={e.strokeWidth || 0} />
    </svg>
  );
}

function El({ e, idx }: { e: TplElement; idx: number }) {
  const w = e.width || 0, h = e.height || 0;
  const common: React.CSSProperties = { position: 'absolute', left: e.x, top: e.y, opacity: e.opacity ?? 1, boxSizing: 'border-box' };
  const rot = e.rotation ? `rotate(${e.rotation}deg)` : undefined;
  const shadow = e.shadowColor ? `${e.shadowOffsetX || 0}px ${e.shadowOffsetY || 0}px ${e.shadowBlur || 0}px ${e.shadowColor}` : undefined;
  const border = e.strokeColor && e.strokeWidth ? `${e.strokeWidth}px solid ${e.strokeColor}` : undefined;

  switch (e.type) {
    case 'rect':
      return <div style={{ ...common, width: w, height: h, background: cssFill(e), borderRadius: e.cornerRadius || 0, border, boxShadow: shadow, transform: rot, transformOrigin: '0 0' }} />;
    case 'circle':
      return <div style={{ ...common, width: w, height: h, background: cssFill(e), borderRadius: '50%', border, boxShadow: shadow, transform: rot, transformOrigin: '50% 50%' }} />;
    case 'triangle':
      return <div style={{ ...common, width: w, height: h, background: cssFill(e), clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', transform: rot, transformOrigin: '0 0' }} />;
    case 'star':
      return <div style={{ ...common, width: w, height: h, background: cssFill(e), clipPath: STAR5, transform: rot, transformOrigin: '50% 50%' }} />;
    case 'line': {
      const sw = e.strokeWidth || 4;
      return <div style={{ ...common, top: e.y - sw / 2, width: w, height: sw, background: e.fill, transform: rot, transformOrigin: '0 50%' }} />;
    }
    case 'icon':
      return <IconEl e={e} idx={idx} />;
    case 'image':
      // eslint-disable-next-line @next/next/no-img-element
      return <img src={e.src} alt="" draggable={false} style={{ ...common, width: w, height: h, objectFit: 'cover', borderRadius: e.cornerRadius || 0, border, boxShadow: shadow, transform: rot, transformOrigin: '0 0' }} />;
    case 'text': {
      const grad = e.fillType === 'linear' || e.fillType === 'radial';
      return (
        <div
          style={{
            ...common, width: w || 200, fontFamily: cssFamily(e.fontFamily), fontSize: e.fontSize, fontWeight: e.fontWeight ?? (e.fontStyle?.includes('bold') ? 700 : 400),
            fontStyle: e.italic ? 'italic' : 'normal', lineHeight: e.lineHeight || 1.2, letterSpacing: e.letterSpacing || 0, textAlign: (e.align as any) || 'left',
            textTransform: e.uppercase ? 'uppercase' : undefined, whiteSpace: 'pre-wrap', wordBreak: 'normal', overflowWrap: 'break-word',
            color: grad ? 'transparent' : e.fill, background: grad ? cssFill(e) : undefined, WebkitBackgroundClip: grad ? 'text' : undefined, backgroundClip: grad ? 'text' : undefined,
            textShadow: shadow, WebkitTextStroke: e.strokeColor && e.strokeWidth ? `${e.strokeWidth}px ${e.strokeColor}` : undefined,
            transform: rot, transformOrigin: '0 0',
          }}
        >
          {listDisplay(e.text || '', (e as any).listStyle)}
        </div>
      );
    }
    case 'table': {
      const t: any = e;
      const rows = t.rows || 1, cols = t.cols || 1;
      const head = !!t.headerRow;
      return (
        <div style={{ ...common, width: w, height: h, transform: rot, transformOrigin: '0 0', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
          {Array.from({ length: rows * cols }).map((_, i) => {
            const r = Math.floor(i / cols), c = i % cols;
            const isHead = head && r === 0;
            const bgc = isHead ? t.headerFill : t.altFill && (r - (head ? 1 : 0)) % 2 === 1 ? t.altFill : t.cellFill;
            return (
              <div key={i} style={{ background: bgc, color: isHead ? t.headerColor : t.textColor, border: t.lineWidth ? `${t.lineWidth}px solid ${t.lineColor}` : undefined, fontFamily: cssFamily(t.fontFamily), fontSize: t.fontSize, fontWeight: isHead ? 700 : 400, textAlign: (t.colAlign?.[c] as any) || 'left', display: 'flex', alignItems: 'center', justifyContent: t.colAlign?.[c] === 'right' ? 'flex-end' : t.colAlign?.[c] === 'center' ? 'center' : 'flex-start', padding: '0 8px', overflow: 'hidden', boxSizing: 'border-box', whiteSpace: 'nowrap' }}>{t.cells?.[r]?.[c] ?? ''}</div>
            );
          })}
        </div>
      );
    }
    default:
      return null;
  }
}

export interface TemplateCanvasProps {
  elements: TplElement[];
  bg: PageBg;
  w: number;
  h: number;
  /** Ancho en pantalla (px); el alto se calcula por proporción. */
  width: number;
  className?: string;
  style?: React.CSSProperties;
}

export function TemplateCanvas({ elements, bg, w, h, width, className, style }: TemplateCanvasProps) {
  const s = width / w;
  return (
    <div className={className} style={{ position: 'relative', width, height: h * s, overflow: 'hidden', background: cssFill(bg as Fillish) || '#fff', ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transform: `scale(${s})`, transformOrigin: '0 0' }}>
        {elements.map((e, i) => <El key={e.id} e={e} idx={i} />)}
      </div>
    </div>
  );
}