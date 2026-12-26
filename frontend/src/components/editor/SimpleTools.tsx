'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { AlignCenter, AlignLeft, AlignRight, Bold, Check, ChevronDown, ChevronUp, Copy, ExternalLink, FileDown, FlipHorizontal2, ImageUp, Link2, Lock, Maximize2, MessageCircle, Minus, Plus, QrCode, Sparkles, Trash2, Unlock } from 'lucide-react';
import { T, ui } from '@/lib/editorTheme';
import { FONT_PAIRS, PALETTES, ThemePage, collectColors, normalizeHex } from '@/lib/catalogTheme';

const sectionTitle = 'text-[11px] font-semibold uppercase tracking-wider text-[#A1A1B5] mb-2';
const panelBtn =
  'w-full text-left px-3 py-2.5 rounded-lg border border-[#30364A] text-sm font-medium text-[#F8FAFC] transition hover:border-[#7C3AED] hover:bg-white/5 disabled:opacity-40';
const tool = 'h-9 min-w-[2.25rem] px-2 rounded-md border border-[#30364A] text-xs font-medium flex items-center justify-center gap-1 transition hover:bg-white/10 disabled:opacity-40';

export const BASE_SWATCHES = ['#111827', '#FFFFFF', '#DC2626', '#EA580C', '#CA8A04', '#16A34A', '#0891B2', '#2563EB', '#7C3AED', '#DB2777'];

export interface BrandKitLite {
  brandColor?: string | null;
  brandSecondaryColor?: string | null;
  brandAccentColor?: string | null;
  whatsappNumber?: string | null;
  businessName?: string | null;
}

export function brandSwatches(kit: BrandKitLite | null): string[] {
  const own = [kit?.brandColor, kit?.brandSecondaryColor, kit?.brandAccentColor].map((c) => normalizeHex(c || '')).filter(Boolean) as string[];
  return [...own, ...BASE_SWATCHES.filter((c) => !own.includes(c.toLowerCase()))];
}

function Swatches({ colors, value, onPick, label }: { colors: string[]; value?: string; onPick: (c: string) => void; label: string }) {
  const cur = normalizeHex(value || '');
  return (
    <div>
      <p className="text-xs text-[#A1A1B5] mb-1.5">{label}</p>
      <div className="flex flex-wrap gap-1.5 items-center">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => onPick(c)}
            title={c}
            aria-label={`Color ${c}`}
            className="w-7 h-7 rounded-full border flex items-center justify-center transition hover:scale-110"
            style={{ backgroundColor: c, borderColor: cur === normalizeHex(c) ? T.violet : 'rgba(255,255,255,0.25)', boxShadow: cur === normalizeHex(c) ? `0 0 0 2px ${T.violet}` : 'none' }}
          >
            {cur === normalizeHex(c) && <Check size={13} color={normalizeHex(c) === '#ffffff' ? '#111' : '#fff'} />}
          </button>
        ))}
        <label className="w-7 h-7 rounded-full border border-dashed border-[#A1A1B5] flex items-center justify-center cursor-pointer text-[#A1A1B5] hover:text-white" title="Elegir otro color">
          <Plus size={14} />
          <input type="color" value={cur || '#7c3aed'} onChange={(e) => onPick(e.target.value)} className="sr-only" aria-label="Elegir otro color" />
        </label>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Edición rápida del elemento seleccionado (modo Simple)
// ---------------------------------------------------------------------------
export interface QuickEditProps {
  el: any;
  kit: BrandKitLite | null;
  fontPicker: ReactNode;
  cutting: string;
  showAll: boolean;
  onToggleAll: () => void;
  onPatch: (p: Record<string, any>) => void;
  onSize: (delta: number) => void;
  onBold: () => void;
  onFlip: () => void;
  onReplaceImage: () => void;
  onRemoveBg: () => void;
  onFillPage: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onFront: () => void;
  onBack: () => void;
  onLock: () => void;
}

export function QuickEdit(p: QuickEditProps) {
  const { el } = p;
  const label = el.type === 'text' ? 'Texto' : el.type === 'image' ? 'Foto' : el.type === 'table' ? 'Tabla' : el.type === 'pen' ? 'Dibujo' : 'Forma';
  const colorable = el.type !== 'image' && el.type !== 'table' && el.type !== 'pen';
  const isPen = el.type === 'pen';
  return (
    <div className="space-y-4 pb-4 mb-4 border-b" style={{ borderColor: T.border }} data-testid="quick-edit">
      <div>
        <h3 className="font-semibold text-[#F8FAFC]">{label} seleccionado</h3>
        <p className="text-[11px] mt-0.5" style={{ color: T.textMuted }}>
          {el.type === 'text' ? 'Haz doble clic (o doble toque) sobre el texto para cambiar lo que dice.'
            : el.type === 'image' ? 'Arrástrala para moverla y usa las esquinas para cambiar su tamaño.'
            : el.type === 'table' ? 'Las opciones de la tabla están abajo, en “Todas las opciones”.'
            : 'Arrástrala para moverla y usa las esquinas para cambiar su tamaño.'}
        </p>
      </div>

      {el.type === 'text' && (
        <>
          <div>
            <p className="text-xs text-[#A1A1B5] mb-1.5">Tipo de letra</p>
            {p.fontPicker}
          </div>
          <div>
            <p className="text-xs text-[#A1A1B5] mb-1.5">Tamaño y estilo</p>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => p.onSize(-2)} className={tool} title="Letra más chica" aria-label="Letra más chica"><Minus size={14} />A</button>
              <span className="h-9 px-1 flex items-center text-sm w-8 justify-center">{el.fontSize || 18}</span>
              <button onClick={() => p.onSize(2)} className={tool} title="Letra más grande" aria-label="Letra más grande"><Plus size={14} />A</button>
              <button onClick={p.onBold} className={tool} title="Negritas" aria-label="Negritas" style={(el.fontWeight || 400) >= 600 ? { backgroundColor: T.violet, color: '#fff' } : undefined}><Bold size={15} /></button>
              <button onClick={() => p.onPatch({ align: 'left' })} className={tool} title="Alinear a la izquierda" aria-label="Alinear a la izquierda" style={el.align === 'left' ? { backgroundColor: T.violet, color: '#fff' } : undefined}><AlignLeft size={15} /></button>
              <button onClick={() => p.onPatch({ align: 'center' })} className={tool} title="Centrar" aria-label="Centrar" style={el.align === 'center' ? { backgroundColor: T.violet, color: '#fff' } : undefined}><AlignCenter size={15} /></button>
              <button onClick={() => p.onPatch({ align: 'right' })} className={tool} title="Alinear a la derecha" aria-label="Alinear a la derecha" style={el.align === 'right' ? { backgroundColor: T.violet, color: '#fff' } : undefined}><AlignRight size={15} /></button>
            </div>
          </div>
        </>
      )}

      {colorable && (
        <Swatches
          label={el.type === 'text' ? 'Color de la letra' : 'Color'}
          colors={brandSwatches(p.kit)}
          value={el.fill}
          onPick={(c) => p.onPatch({ fill: c, fillType: 'solid' })}
        />
      )}

      {el.type === 'image' && (
        <div className="grid grid-cols-2 gap-1.5">
          <button onClick={p.onReplaceImage} className={tool}><ImageUp size={14} />Cambiar foto</button>
          <button onClick={p.onRemoveBg} disabled={!!p.cutting} className={tool}><Sparkles size={14} />{p.cutting ? 'Quitando…' : 'Quitar fondo'}</button>
          <button onClick={p.onFlip} className={tool}><FlipHorizontal2 size={14} />Voltear</button>
          <button onClick={p.onFillPage} className={tool}><Maximize2 size={14} />Llenar la hoja</button>
          <button onClick={() => p.onPatch({ cornerRadius: (el.cornerRadius || 0) > 0 ? 0 : 24 })} className={`${tool} col-span-2`}>
            {(el.cornerRadius || 0) > 0 ? 'Esquinas cuadradas' : 'Esquinas redondeadas'}
          </button>
        </div>
      )}

      {!isPen && el.type !== 'table' && (
        <div>
          <p className="text-xs text-[#A1A1B5] mb-1.5">Transparencia</p>
          <input
            type="range" min="0.1" max="1" step="0.05"
            value={el.opacity ?? 1}
            onChange={(e) => p.onPatch({ opacity: parseFloat(e.target.value) })}
            className="w-full accent-[#7C3AED]"
            aria-label="Transparencia"
          />
        </div>
      )}

      <div>
        <p className="text-xs text-[#A1A1B5] mb-1.5">Acomodar</p>
        <div className="grid grid-cols-2 gap-1.5">
          <button onClick={p.onFront} className={tool}><ChevronUp size={14} />Al frente</button>
          <button onClick={p.onBack} className={tool}><ChevronDown size={14} />Al fondo</button>
          <button onClick={p.onDuplicate} className={tool}><Copy size={14} />Duplicar</button>
          <button onClick={p.onLock} className={tool}>{el.locked ? <><Unlock size={14} />Desbloquear</> : <><Lock size={14} />Bloquear</>}</button>
        </div>
        <button onClick={p.onDelete} className="mt-1.5 w-full h-9 rounded-md bg-red-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-red-700"><Trash2 size={14} />Eliminar</button>
      </div>

      {el.type !== 'table' && (
        <button onClick={p.onToggleAll} className="w-full text-xs flex items-center justify-center gap-1 text-[#A1A1B5] hover:text-white" aria-expanded={p.showAll}>
          {p.showAll ? <>Ocultar opciones avanzadas <ChevronUp size={13} /></> : <>Todas las opciones (sombras, bordes, degradados…) <ChevronDown size={13} /></>}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Diseño de todo el catálogo
// ---------------------------------------------------------------------------
export interface DesignPanelProps {
  /** true = un solo lienzo (posters y anuncios) */
  single?: boolean;
  pages: ThemePage[];
  kit: BrandKitLite | null;
  onReplaceColor: (from: string, to: string) => void;
  onPalette: (id: string) => void;
  onFontPair: (id: string) => void;
  onBackground: (color: string) => void;
  onBrandAll: () => void;
}

export function DesignPanel(p: DesignPanelProps) {
  const colors = collectColors(p.pages).slice(0, 8);
  return (
    <div className="space-y-5" data-testid="design-panel">
      <div>
        <h3 className={sectionTitle}>{p.single ? 'Cambiar todo el diseño' : 'Diseño de todo el catálogo'}</h3>
        <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>
          {p.single ? 'Cambia colores y letras de todo tu diseño de un solo clic.' : 'Cambia colores y letras de todas las hojas de un solo clic.'} Si no te gusta, usa “Deshacer”.
        </p>
      </div>

      <div>
        <h3 className={sectionTitle}>Estilos de color</h3>
        <div className="grid grid-cols-2 gap-2">
          {PALETTES.map((pal) => (
            <button key={pal.id} onClick={() => p.onPalette(pal.id)} className="rounded-lg border border-[#30364A] p-2 text-left transition hover:border-[#7C3AED] hover:bg-white/5" title={`Aplicar el estilo ${pal.name}`}>
              <span className="flex h-5 rounded overflow-hidden mb-1.5">
                {[pal.light, pal.primary, pal.accent, pal.dark].map((c) => <span key={c} className="flex-1" style={{ backgroundColor: c }} />)}
              </span>
              <span className="text-xs font-medium">{pal.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className={sectionTitle}>{p.single ? 'Colores de tu diseño' : 'Colores de tu catálogo'}</h3>
        {colors.length === 0 ? (
          <p className="text-[11px]" style={{ color: T.textMuted }}>Cuando agregues textos o formas con color, aparecerán aquí para cambiarlos todos juntos.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {colors.map(({ color, count }, i) => (
                <label key={i} className="relative w-9 h-9 rounded-lg border border-white/30 cursor-pointer overflow-hidden hover:scale-105 transition" style={{ backgroundColor: color }} title={`${color} · usado ${count} ${count === 1 ? 'vez' : 'veces'}. Toca para cambiarlo en todo el catálogo.`}>
                  <input type="color" value={color} onChange={(e) => p.onReplaceColor(color, e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" aria-label={`Cambiar el color ${color} en todo el catálogo`} />
                </label>
              ))}
            </div>
            <p className="text-[11px] mt-1.5" style={{ color: T.textMuted }}>Toca un color para cambiarlo en todas las hojas.</p>
          </>
        )}
      </div>

      <div>
        <h3 className={sectionTitle}>Combinaciones de letra</h3>
        <div className="space-y-1.5">
          {FONT_PAIRS.map((fp) => (
            <button key={fp.id} onClick={() => p.onFontPair(fp.id)} className="w-full rounded-lg border border-[#30364A] px-3 py-2 text-left transition hover:border-[#7C3AED] hover:bg-white/5">
              <span className="block text-sm font-semibold">{fp.name}</span>
              <span className="block text-[11px]" style={{ color: T.textMuted }}>Títulos: {fp.heading} · Texto: {fp.body}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h3 className={sectionTitle}>Más</h3>
        <label className={`${panelBtn} flex items-center justify-between cursor-pointer`}>
          <span>{p.single ? 'Color de fondo' : 'Mismo fondo en todas las hojas'}</span>
          <input type="color" defaultValue="#ffffff" onChange={(e) => p.onBackground(e.target.value)} className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer" aria-label="Color de fondo para todas las hojas" />
        </label>
        <button onClick={p.onBrandAll} className={panelBtn}>{p.single ? 'Aplicar mi marca' : 'Aplicar mi marca a todas las hojas'}</button>
        <Link href="/dashboard/marca" target="_blank" className={`${panelBtn} flex items-center justify-between`}>Editar mi marca <ExternalLink size={14} /></Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Compartir
// ---------------------------------------------------------------------------
export interface SharePanelProps {
  published: boolean;
  link: string;
  productsCount: number;
  kit: BrandKitLite | null;
  kitLoaded: boolean;
  onTogglePublish: () => void;
  onCopy: () => void;
  onPdf: () => void;
  onQr: () => void;
  onProducts: () => void;
}

function Check1({ ok, children, action }: { ok: boolean; children: ReactNode; action?: ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-xs">
      <span className="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: ok ? 'rgba(52,211,153,0.2)' : 'rgba(251,146,60,0.2)', color: ok ? T.ok : T.warn }}>{ok ? <Check size={11} /> : '!'}</span>
      <span className="flex-1">{children}{!ok && action}</span>
    </li>
  );
}

export function SharePanel(p: SharePanelProps) {
  const wa = p.link ? `https://wa.me/?text=${encodeURIComponent(`¡Mira mi catálogo! ${p.link}`)}` : '';
  const hasWhats = !!(p.kit?.whatsappNumber || '').trim();
  return (
    <div className="space-y-5" data-testid="share-panel">
      <div>
        <h3 className={sectionTitle}>Compartir tu catálogo</h3>
        <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>
          Publícalo y manda el enlace por WhatsApp. Tus clientes lo ven en su celular y te hacen el pedido por mensaje.
        </p>
      </div>

      <ul className="space-y-2 rounded-lg border p-3" style={{ borderColor: T.border }}>
        <Check1 ok={p.productsCount > 0} action={<> <button onClick={p.onProducts} className="underline">Agregar productos</button></>}>
          {p.productsCount > 0 ? `Tienes ${p.productsCount} ${p.productsCount === 1 ? 'producto' : 'productos'}` : 'Aún no tienes productos.'}
        </Check1>
        <Check1 ok={!p.kitLoaded || hasWhats} action={<> Sin esto tus clientes no pueden pedirte por WhatsApp. <Link href="/dashboard/marca" target="_blank" className="underline">Ponlo en Mi Marca</Link></>}>
          {!p.kitLoaded || hasWhats ? 'Tu número de WhatsApp está listo' : 'Falta tu número de WhatsApp.'}
        </Check1>
        <Check1 ok={p.published} action={<> Publícalo aquí abajo.</>}>
          {p.published ? 'Tu catálogo está publicado' : 'Todavía no está publicado.'}
        </Check1>
      </ul>

      <button
        onClick={p.onTogglePublish}
        className="w-full h-11 rounded-lg text-sm font-semibold text-white hover:brightness-110"
        style={p.published ? { backgroundColor: '#374151' } : { background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}
      >
        {p.published ? 'Dejar de publicar' : 'Publicar ahora'}
      </button>

      {p.published && p.link && (
        <div className="space-y-2">
          <div className="rounded-lg border px-3 py-2 text-xs break-all select-all" style={{ borderColor: T.border, color: T.textMuted }}>{p.link}</div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="w-full h-11 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 hover:brightness-110" style={{ backgroundColor: '#16A34A' }}>
            <MessageCircle size={16} />Enviar por WhatsApp
          </a>
          <button onClick={p.onCopy} className={`${panelBtn} flex items-center gap-2`}><Link2 size={16} />Copiar enlace</button>
          <a href={p.link} target="_blank" rel="noopener noreferrer" className={`${panelBtn} flex items-center gap-2`}><ExternalLink size={16} />Ver como lo ve tu cliente</a>
          <button onClick={p.onQr} className={`${panelBtn} flex items-center gap-2`}><QrCode size={16} />Poner código QR en esta hoja</button>
        </div>
      )}

      <div className="space-y-2">
        <h3 className={sectionTitle}>Para imprimir o mandar archivo</h3>
        <button onClick={p.onPdf} className={`${panelBtn} flex items-center gap-2`}><FileDown size={16} />Descargar en PDF</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Compartir (posters y anuncios)
// ---------------------------------------------------------------------------
export interface PosterSharePanelProps {
  busy?: boolean;
  onWhatsApp: () => void;
  onPng: () => void;
  onJpg: () => void;
  onPdf: () => void;
  onQr: () => void;
}

export function PosterSharePanel(p: PosterSharePanelProps) {
  return (
    <div className="space-y-5" data-testid="share-panel">
      <div>
        <h3 className={sectionTitle}>Compartir tu diseño</h3>
        <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>
          Mándalo por WhatsApp o descárgalo para subirlo a tus redes o imprimirlo.
        </p>
      </div>
      <button onClick={p.onWhatsApp} disabled={p.busy} className="w-full h-11 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-50" style={{ backgroundColor: '#16A34A' }}>
        <MessageCircle size={16} />Enviar por WhatsApp
      </button>
      <div className="space-y-2">
        <h3 className={sectionTitle}>Descargar</h3>
        <button onClick={p.onPng} disabled={p.busy} className={`${panelBtn} flex items-center gap-2`}><FileDown size={16} />Imagen PNG (calidad alta)</button>
        <button onClick={p.onJpg} disabled={p.busy} className={`${panelBtn} flex items-center gap-2`}><FileDown size={16} />Imagen JPG (más ligera)</button>
        <button onClick={p.onPdf} disabled={p.busy} className={`${panelBtn} flex items-center gap-2`}><FileDown size={16} />PDF para imprimir</button>
      </div>
      <div className="space-y-2">
        <h3 className={sectionTitle}>Extra</h3>
        <button onClick={p.onQr} className={`${panelBtn} flex items-center gap-2`}><QrCode size={16} />Poner un código QR en el diseño</button>
      </div>
    </div>
  );
}
