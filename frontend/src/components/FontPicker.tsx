'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Search, X as XIcon, ChevronDown, ChevronRight, Star, Check, Eye, Loader2, Type, TriangleAlert } from 'lucide-react';
import { T } from '@/lib/editorTheme';
import { FONT_LIBRARY, FontDef } from '@/lib/fontData';
import {
  ensureFont, getFontDef, subscribeFonts, isFontLoaded, isFontFailed, cssFamily,
  getFavorites, getRecents, toggleFavorite, pushRecent, preloadFavoritesAndRecents,
} from '@/lib/fontLoader';

/* ---------- utilidades ---------- */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function useFontsTick() {
  const [, setTick] = useState(0);
  useEffect(() => subscribeFonts(() => setTick((t) => t + 1)), []);
}

const CATEGORY_ORDER = [
  'Sans Serif', 'Serif', 'Manuscritas', 'Caligráficas', 'Decorativas', 'Retro', 'Monoespaciadas',
  'Elegantes', 'Modernas', 'Para títulos', 'Para certificados', 'Para posters', 'Para invitaciones', 'Para documentos',
];
const STYLE_FILTERS = ['Elegantes', 'Minimalistas', 'Modernas', 'Clásicas', 'Formales', 'Creativas', 'Manuscritas', 'Gruesas', 'Delgadas', 'Decorativas'];

const WEIGHT_NAMES: Record<number, string> = {
  100: 'Thin', 200: 'Extra Light', 300: 'Light', 400: 'Regular', 500: 'Medium',
  600: 'Semibold', 700: 'Bold', 800: 'Extra Bold', 900: 'Black',
};

/* ---------- fila de fuente ---------- */
function FontRow({
  def, selected, fav, onPick, onFav, onHover, sample, showSample,
}: {
  def: FontDef; selected: boolean; fav: boolean;
  onPick: () => void; onFav: () => void; onHover: (n: string | null) => void;
  sample: string; showSample: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useFontsTick();

  // Carga la fuente solo cuando la fila aparece en pantalla.
  useEffect(() => {
    const el = ref.current;
    if (!el || def.system) { setSeen(true); return; }
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); }
    }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [def.name, def.system]);

  useEffect(() => { if (seen && !def.system) void ensureFont(def.name, { preview: true, text: def.name + sample }); }, [seen, def.name, def.system, sample]);

  const ready = def.system || isFontLoaded(def.name, true);
  const failed = isFontFailed(def.name);

  return (
    <div
      ref={ref}
      onMouseEnter={() => onHover(def.name)}
      onMouseLeave={() => onHover(null)}
      className="group flex items-center gap-2 px-2.5 py-1.5 cursor-pointer"
      style={{ background: selected ? 'rgba(124,58,237,0.22)' : undefined }}
      onClick={onPick}
      role="option"
      aria-selected={selected}
    >
      <div className="w-4 shrink-0 flex justify-center">
        {selected ? <Check size={14} color={T.violetBright} /> : null}
      </div>
      <div className="min-w-0 flex-1">
        <div
          className="truncate leading-tight"
          style={{
            fontFamily: ready ? cssFamily(def.name) : 'system-ui, sans-serif',
            fontSize: 18,
            color: T.text,
            opacity: ready ? 1 : 0.45,
          }}
        >
          {def.name}
        </div>
        {showSample && (
          <div className="truncate" style={{ fontFamily: ready ? cssFamily(def.name) : 'system-ui', fontSize: 13, color: T.textMuted, opacity: ready ? 1 : 0.4 }}>
            {sample || 'Texto de muestra'}
          </div>
        )}
      </div>
      <div className="shrink-0 flex items-center gap-1.5">
        {!ready && !failed && <Loader2 size={12} className="animate-spin" color={T.textMuted} />}
        {failed && <span title="No se pudo cargar"><TriangleAlert size={13} color={T.warn} /></span>}
        {def.system && <span className="text-[9px] px-1 rounded border" style={{ color: T.textMuted, borderColor: T.border }}>Sistema</span>}
        <button
          onClick={(e) => { e.stopPropagation(); onFav(); }}
          title={fav ? 'Quitar de favoritas' : 'Agregar a favoritas'}
          className={fav ? '' : 'opacity-0 group-hover:opacity-100'}
          style={{ transition: 'opacity .12s' }}
        >
          <Star size={14} color={fav ? '#FBBF24' : T.textMuted} fill={fav ? '#FBBF24' : 'none'} />
        </button>
      </div>
    </div>
  );
}

/* ---------- sección desplegable ---------- */
function Section({ title, count, open, onToggle, children }: { title: string; count: number; open: boolean; onToggle: () => void; children?: React.ReactNode }) {
  return (
    <div style={{ borderBottom: `1px solid ${T.border}` }}>
      <button onClick={onToggle} className="w-full flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold hover:bg-white/5" style={{ color: T.text }}>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <span>{title}</span>
        <span className="ml-auto font-normal" style={{ color: T.textMuted }}>{count}</span>
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

/* ---------- selector principal ---------- */
export default function FontPicker({ value, onChange }: { value: string; onChange: (name: string) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<string[]>([]);
  const [sample, setSample] = useState('');
  const [showSample, setShowSample] = useState(false);
  const [big, setBig] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [favs, setFavs] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [openSecs, setOpenSecs] = useState<Record<string, boolean>>({ Favoritas: true, Recientes: true });
  const [pos, setPos] = useState<{ left: number; top: number; maxH: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useFontsTick();

  const current = getFontDef(value);
  const currentReady = !current || current.system || isFontLoaded(value);

  // Se carga lo guardado en el navegador al abrir (favoritas y recientes se precargan).
  useEffect(() => {
    if (!open) return;
    setFavs(getFavorites());
    setRecents(getRecents());
    preloadFavoritesAndRecents();
    setTimeout(() => searchRef.current?.focus(), 30);
  }, [open]);

  // Posición del menú junto al botón (portal para que el panel lateral no lo recorte).
  useEffect(() => {
    if (!open) return;
    const place = () => {
      const r = btnRef.current?.getBoundingClientRect();
      if (!r) return;
      const W = 340;
      let left = r.left - W - 10;
      if (left < 8) left = Math.min(window.innerWidth - W - 8, r.right + 10);
      const maxH = Math.min(window.innerHeight - 16, 620);
      const top = Math.max(8, Math.min(r.top - 40, window.innerHeight - maxH - 8));
      setPos({ left: Math.max(8, left), top, maxH });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const byName = useMemo(() => new Map(FONT_LIBRARY.map((f) => [f.name, f])), []);

  const searching = query.trim() !== '' || filters.length > 0;
  const results = useMemo(() => {
    if (!searching) return [];
    const q = norm(query.trim());
    return FONT_LIBRARY.filter((f) => {
      if (filters.length && !filters.every((s) => f.styles.includes(s))) return false;
      if (!q) return true;
      return norm(f.name).includes(q) || f.cats.some((c) => norm(c).includes(q)) || f.styles.some((s) => norm(s).includes(q));
    });
  }, [query, filters, searching]);

  const pick = (name: string) => {
    onChange(name);
    setRecents(pushRecent(name));
    setOpen(false);
  };
  const fav = (name: string) => setFavs(toggleFavorite(name));
  const toggleSec = (k: string, def = false) => setOpenSecs((s) => ({ ...s, [k]: !(s[k] ?? def) }));
  const isOpen = (k: string, def = false) => openSecs[k] ?? def;

  const row = (f: FontDef) => (
    <FontRow
      key={f.name} def={f} selected={f.name === value} fav={favs.includes(f.name)}
      onPick={() => pick(f.name)} onFav={() => fav(f.name)} onHover={setHover}
      sample={sample} showSample={showSample}
    />
  );
  const list = (names: string[]) => names.map((n) => byName.get(n)).filter(Boolean).map((f) => row(f as FontDef));

  const catList = (cat: string) => FONT_LIBRARY.filter((f) => f.cats.includes(cat));
  const previewDef = getFontDef(hover || value);
  const previewReady = previewDef && (previewDef.system || isFontLoaded(previewDef.name));

  return (
    <>
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 border rounded-md px-2.5 py-2 text-left hover:border-[#7C3AED]"
        style={{ borderColor: open ? T.violet : T.border, background: T.bg, color: T.text }}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span
          className="truncate"
          style={{ fontFamily: currentReady ? cssFamily(value) : 'system-ui', fontSize: 17, lineHeight: 1.2 }}
        >
          {value || 'Poppins'}
        </span>
        <ChevronDown size={15} color={T.textMuted} />
      </button>

      {open && pos && typeof document !== 'undefined' && createPortal(
        <div
          ref={panelRef}
          className="fixed z-[9999] flex flex-col rounded-xl shadow-2xl overflow-hidden"
          style={{ left: pos.left, top: pos.top, width: 340, maxHeight: pos.maxH, background: T.panel, border: `1px solid ${T.border}`, color: T.text }}
        >
          {/* Buscador */}
          <div className="p-2.5 space-y-2" style={{ borderBottom: `1px solid ${T.border}` }}>
            <div className="flex items-center gap-2 rounded-md px-2" style={{ background: T.bg, border: `1px solid ${T.border}` }}>
              <Search size={14} color={T.textMuted} />
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && results[0]) pick(results[0].name); }}
                placeholder="Buscar por nombre, categoría o estilo"
                className="flex-1 bg-transparent py-2 text-sm outline-none"
                style={{ color: T.text }}
              />
              {query && (
                <button onClick={() => setQuery('')} title="Limpiar búsqueda"><XIcon size={14} color={T.textMuted} /></button>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {STYLE_FILTERS.map((s) => {
                const on = filters.includes(s);
                return (
                  <button
                    key={s}
                    onClick={() => setFilters((f) => (on ? f.filter((x) => x !== s) : [...f, s]))}
                    className="text-[11px] px-2 py-0.5 rounded-full border"
                    style={{ borderColor: on ? T.violet : T.border, background: on ? T.violet : 'transparent', color: on ? '#fff' : T.textMuted }}
                  >
                    {s}
                  </button>
                );
              })}
              {filters.length > 0 && (
                <button onClick={() => setFilters([])} className="text-[11px] px-2 py-0.5 underline" style={{ color: T.textMuted }}>Limpiar</button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={sample}
                onChange={(e) => setSample(e.target.value)}
                placeholder="Texto de muestra (opcional)"
                className="flex-1 rounded-md px-2 py-1 text-xs outline-none"
                style={{ background: T.bg, border: `1px solid ${T.border}`, color: T.text }}
              />
              <button
                onClick={() => setShowSample((s) => !s)}
                title="Mostrar vista previa bajo cada nombre"
                className="w-7 h-7 rounded-md flex items-center justify-center border"
                style={{ borderColor: showSample ? T.violet : T.border, background: showSample ? 'rgba(124,58,237,.3)' : 'transparent' }}
              >
                <Eye size={14} />
              </button>
            </div>
          </div>

          {/* Lista */}
          <div className="flex-1 overflow-y-auto min-h-[200px]" role="listbox">
            {searching ? (
              results.length === 0 ? (
                <div className="p-6 text-center text-sm" style={{ color: T.textMuted }}>
                  <Type size={22} className="mx-auto mb-2 opacity-60" />
                  No hay fuentes que coincidan con tu búsqueda.
                  <div className="mt-2">
                    <button className="underline" style={{ color: T.violetBright }} onClick={() => { setQuery(''); setFilters([]); }}>Ver todas</button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="px-2.5 py-1.5 text-[11px]" style={{ color: T.textMuted }}>{results.length} resultado{results.length === 1 ? '' : 's'}</div>
                  {results.slice(0, 120).map(row)}
                  {results.length > 120 && <div className="p-2 text-center text-[11px]" style={{ color: T.textMuted }}>Afina la búsqueda para ver más</div>}
                </>
              )
            ) : (
              <>
                <Section title="★ Fuentes favoritas" count={favs.length} open={isOpen('Favoritas', true)} onToggle={() => toggleSec('Favoritas', true)}>
                  {favs.length ? list(favs) : <div className="px-3 pb-3 text-xs" style={{ color: T.textMuted }}>Toca la estrella de una fuente para guardarla aquí.</div>}
                </Section>
                <Section title="Fuentes recientes" count={recents.length} open={isOpen('Recientes', true)} onToggle={() => toggleSec('Recientes', true)}>
                  {recents.length ? list(recents) : <div className="px-3 pb-3 text-xs" style={{ color: T.textMuted }}>Aún no usaste otras fuentes.</div>}
                </Section>
                {CATEGORY_ORDER.map((c) => {
                  const items = catList(c);
                  return (
                    <Section key={c} title={c} count={items.length} open={isOpen(c)} onToggle={() => toggleSec(c)}>
                      {isOpen(c) && items.map(row)}
                    </Section>
                  );
                })}
                <Section title="Todas las fuentes" count={FONT_LIBRARY.length} open={isOpen('Todas')} onToggle={() => toggleSec('Todas')}>
                  {isOpen('Todas') && FONT_LIBRARY.map(row)}
                </Section>
              </>
            )}
          </div>

          {/* Vista ampliada */}
          <div style={{ borderTop: `1px solid ${T.border}`, background: T.bgAlt }}>
            <button onClick={() => setBig((b) => !b)} className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-[11px]" style={{ color: T.textMuted }}>
              {big ? <ChevronDown size={13} /> : <ChevronRight size={13} />} Vista ampliada · {previewDef?.name}
            </button>
            {big && previewDef && (
              <div className="px-3 pb-3 space-y-1 overflow-hidden" style={{ fontFamily: previewReady ? cssFamily(previewDef.name) : 'system-ui', opacity: previewReady ? 1 : 0.5 }}>
                <div style={{ fontSize: 26, lineHeight: 1.1 }}>{sample || previewDef.name}</div>
                <div className="text-[15px] break-all">ABCDEFGHIJKLMNÑOPQRSTUVWXYZ</div>
                <div className="text-[15px] break-all">abcdefghijklmnñopqrstuvwxyz</div>
                <div className="text-[15px]">0123456789</div>
                <div className="text-[15px] break-all">!¡?¿@#$%&amp;*()+=/\</div>
                <div className="text-[15px]">áéíóúüñ ÁÉÍÓÚÜÑ</div>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/* ---------- Panel de variantes (solo lo que la fuente soporta) ---------- */
export interface VariantValue { fontFamily?: string; fontStyle?: string; fontWeight?: number; italic?: boolean }

export function FontVariants({
  el, onPatch,
}: {
  el: VariantValue;
  onPatch: (p: { fontWeight?: number; italic?: boolean; fontStyle?: string }) => void;
}) {
  const def = getFontDef(el.fontFamily || 'Poppins');
  const weight = typeof el.fontWeight === 'number' ? el.fontWeight : (el.fontStyle || '').includes('bold') ? 700 : 400;
  const italic = !!el.italic || (el.fontStyle || '').includes('italic');
  if (!def) return null;

  const setWeight = (w: number) => {
    void ensureFont(def.name, { weights: [w], italic });
    onPatch({ fontWeight: w, fontStyle: w >= 600 ? 'bold' : 'normal' });
  };
  const setItalic = (v: boolean) => {
    void ensureFont(def.name, { weights: [weight], italic: v });
    onPatch({ italic: v });
  };

  const chips = def.weights;
  const hasBoldItalic = def.italic && chips.some((w) => w >= 600);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {chips.map((w) => (
          <button
            key={w}
            onClick={() => setWeight(w)}
            className="text-[11px] px-2 py-1 rounded-md border"
            style={{
              borderColor: weight === w ? T.violet : T.border,
              background: weight === w ? T.violet : 'transparent',
              color: weight === w ? '#fff' : T.textMuted,
              fontWeight: w,
            }}
          >
            {WEIGHT_NAMES[w] || w}
          </button>
        ))}
        {def.italic && (
          <button
            onClick={() => setItalic(!italic)}
            className="text-[11px] px-2 py-1 rounded-md border italic"
            style={{ borderColor: italic ? T.violet : T.border, background: italic ? T.violet : 'transparent', color: italic ? '#fff' : T.textMuted }}
          >
            Italic
          </button>
        )}
        {hasBoldItalic && (
          <button
            onClick={() => { const w = chips.includes(700) ? 700 : chips[chips.length - 1]; void ensureFont(def.name, { weights: [w], italic: true }); onPatch({ fontWeight: w, italic: true, fontStyle: 'bold' }); }}
            className="text-[11px] px-2 py-1 rounded-md border italic font-bold"
            style={{ borderColor: T.border, color: T.textMuted }}
          >
            Bold Italic
          </button>
        )}
      </div>
      {def.vw && (
        <div>
          <div className="flex justify-between text-[11px]" style={{ color: T.textMuted }}>
            <span>Grosor variable</span><span>{weight}</span>
          </div>
          <input
            type="range" min={def.vw[0]} max={def.vw[1]} step={10} value={weight}
            onChange={(e) => setWeight(parseInt(e.target.value, 10))}
            className="w-full accent-[#7C3AED]"
          />
        </div>
      )}
      {chips.length <= 1 && !def.italic && !def.vw && (
        <div className="text-[11px]" style={{ color: T.textMuted }}>Esta fuente tiene un solo estilo.</div>
      )}
    </div>
  );
}