'use client';

// Biblioteca de plantillas de StyleFreds.
// - Los metadatos son ligeros (TEMPLATE_INDEX); los elementos se construyen solo cuando una
//   miniatura entra en pantalla (IntersectionObserver) y quedan en caché.
// - Categorías desplegables, buscador, filtros compactos, favoritas, recientes, destacadas,
//   tendencias y recomendadas. Vista previa grande con opción de aplicar el Kit de Marca.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, Star, Clock, Flame, Sparkles, ChevronDown, ChevronRight, LayoutTemplate, Wand2, Heart, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { TemplateCanvas } from './TemplateThumb';
import { TEMPLATE_INDEX, META_BY_ID, CATEGORIES, STYLES, buildTemplate, normText, FullTemplate, TplMeta } from '@/lib/templateLibrary/catalog';
import { FORMATS, CanvasSize, TplElement, PageBg } from '@/lib/templateLibrary/kit';
import { COLOR_FAMILIES, FAMILY_SWATCH, ColorFamily } from '@/lib/templateLibrary/color';
import { applyBrandColors, logoElement, loadImageSize, isDarkColor, BrandKit } from '@/lib/templateLibrary/brand';
import { ensureFont, subscribeFonts, usedFonts } from '@/lib/fontLoader';
import { usePlan, PRO_TEMPLATE_CATS } from '@/lib/plan';

export interface TemplateResult {
  elements: TplElement[];
  bg: PageBg;
  size: CanvasSize;
  meta: TplMeta;
  notes: string[];
}

/* ------------------------------ Favoritas y recientes ------------------------------ */
const FAV_KEY = 'sf_tpl_fav_v1';
const REC_KEY = 'sf_tpl_recent_v1';
const readList = (k: string): string[] => {
  try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && META_BY_ID.has(x)) : []; } catch { return []; }
};
const writeList = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

/* ------------------------------ Miniatura perezosa ------------------------------ */
function useVisible<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return { ref, seen };
}

function fitBox(w: number, h: number, bw: number, bh: number) {
  const k = Math.min(bw / w, bh / h);
  return { width: Math.round(w * k), height: Math.round(h * k) };
}

/** Pide solo la fuente (un peso) de lo que se ve en la miniatura. */
function warmFonts(elements: TplElement[]) {
  usedFonts(elements as any).forEach((_u, name) => { void ensureFont(name, { preview: true }); });
}

function Thumb({ meta, boxW, boxH, tick }: { meta: TplMeta; boxW: number; boxH: number; tick: number }) {
  const { ref, seen } = useVisible<HTMLDivElement>();
  const tpl = useMemo(() => (seen ? buildTemplate(meta.id) : null), [seen, meta.id]);
  useEffect(() => { if (tpl) warmFonts(tpl.elements); }, [tpl]);
  const dim = fitBox(meta.w, meta.h, boxW, boxH);
  return (
    <div ref={ref} className="flex items-center justify-center" style={{ width: boxW, height: boxH }}>
      {tpl ? (
        <TemplateCanvas key={tick} elements={tpl.elements} bg={tpl.bg} w={meta.w} h={meta.h} width={dim.width} style={{ borderRadius: 4, boxShadow: '0 2px 10px rgba(0,0,0,.45)' }} />
      ) : (
        <div className="animate-pulse rounded" style={{ width: dim.width, height: dim.height, background: '#2A3045' }} />
      )}
    </div>
  );
}

/* ------------------------------ Tarjeta ------------------------------ */
function Card({ meta, selected, fav, onOpen, onFav, tick }: { meta: TplMeta; selected: boolean; fav: boolean; onOpen: () => void; onFav: () => void; tick: number }) {
  return (
    <div
      className={`group relative rounded-lg border bg-[#191D2B] transition cursor-pointer ${selected ? 'border-[#7C3AED] ring-1 ring-[#7C3AED]' : 'border-[#30364A] hover:border-[#7C3AED]/70'}`}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onOpen(); }}
      title={meta.name}
    >
      <div className="pt-2 px-2"><Thumb meta={meta} boxW={148} boxH={170} tick={tick} /></div>
      <div className="px-2.5 pb-2 pt-1.5">
        <div className="text-[12px] font-medium text-[#F8FAFC] truncate">{meta.name}</div>
        <div className="text-[10.5px] text-[#A1A1B5] truncate">{meta.formatLabel} · {meta.dims}</div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onFav(); }}
        className={`absolute top-1.5 right-1.5 h-6 w-6 rounded-full flex items-center justify-center transition ${fav ? 'bg-[#7C3AED] text-white opacity-100' : 'bg-black/50 text-white/80 opacity-0 group-hover:opacity-100 hover:bg-[#7C3AED]'}`}
        title={fav ? 'Quitar de favoritas' : 'Agregar a favoritas'}
      >
        <Heart size={12} fill={fav ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
}

/* ------------------------------ Utilidades de UI ------------------------------ */
function Group({ title, count, open, onToggle, children }: { title: string; count?: number; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="border-b border-[#30364A]/70 last:border-0">
      <button onClick={onToggle} className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1B5] hover:text-white">
        <span>{title}{typeof count === 'number' ? <span className="ml-1.5 normal-case text-[#6B7088]">{count}</span> : null}</span>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {open && <div className="px-2 pb-2">{children}</div>}
    </div>
  );
}

const sideBtn = (active: boolean) =>
  `w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-[12.5px] text-left transition ${active ? 'bg-[#7C3AED] text-white' : 'text-[#D7D9E3] hover:bg-white/10'}`;

const chip = (active: boolean) =>
  `px-2 py-1 rounded-md text-[11px] border transition ${active ? 'bg-[#7C3AED] border-[#7C3AED] text-white' : 'border-[#30364A] text-[#A1A1B5] hover:border-[#7C3AED]/70 hover:text-white'}`;

type CatKey = 'all' | 'featured' | 'trending' | 'recommended' | 'favorites' | 'recents' | (typeof CATEGORIES)[number]['id'];
const PAGE = 24;

/* ------------------------------ Componente principal ------------------------------ */
function TemplateLibraryInner({
  open, onClose, onUse, hasContent,
}: {
  open: boolean;
  onClose: () => void;
  onUse: (r: TemplateResult) => void;
  hasContent: boolean;
}) {
  const [cat, setCat] = useState<CatKey>('all');
  const [q, setQ] = useState('');
  const [style, setStyle] = useState('');
  const [format, setFormat] = useState('');
  const [orient, setOrient] = useState('');
  const [color, setColor] = useState<ColorFamily | ''>('');
  const [limit, setLimit] = useState(PAGE);
  const [favs, setFavs] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [selId, setSelId] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ cats: true, filters: false });
  const [tick, setTick] = useState(0);
  const [kit, setKit] = useState<BrandKit | null>(null);
  const [useBrand, setUseBrand] = useState(false);
  const [logoNat, setLogoNat] = useState<{ w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const { isPro } = usePlan();
  const [proNotice, setProNotice] = useState(false);

  // Modo celular: la biblioteca ocupa toda la pantalla y el panel de categorías se pliega
  const [mob, setMob] = useState(false);
  const [mobSide, setMobSide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 819px), (max-height: 520px)');
    const update = () => setMob(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  useEffect(() => { setMobSide(false); }, [cat]);

  // Al abrir: favoritas/recientes guardadas y Kit de Marca del usuario.
  useEffect(() => {
    if (!open) return;
    setFavs(readList(FAV_KEY));
    setRecents(readList(REC_KEY));
    setConfirmReplace(false);
    let alive = true;
    api.get('/brand-kit').then((res: any) => {
      if (!alive) return;
      const k = res.data as BrandKit;
      setKit(k);
      setUseBrand(!!(k.brandColor || k.logoUrl || k.brandFont));
    }).catch(() => { if (alive) setKit(null); });
    return () => { alive = false; };
  }, [open]);

  // Cuando llega una fuente, las miniaturas se vuelven a dibujar.
  useEffect(() => {
    if (!open) return;
    let t: any = null;
    const off = subscribeFonts(() => { if (t) return; t = setTimeout(() => { t = null; setTick((n) => n + 1); }, 150); });
    return () => { off(); if (t) clearTimeout(t); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => { setLimit(PAGE); }, [cat, q, style, format, orient, color]);

  const toggleFav = useCallback((id: string) => {
    setFavs((prev) => { const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]; writeList(FAV_KEY, next); return next; });
  }, []);

  /* ---------- Recomendadas: se parecen a lo que el usuario usa o guarda ---------- */
  const recommended = useMemo(() => {
    const seeds = [...recents, ...favs].map((id) => META_BY_ID.get(id)).filter(Boolean) as TplMeta[];
    const taken = new Set(seeds.map((s) => s.id));
    const pool = TEMPLATE_INDEX.filter((m) => !taken.has(m.id));
    if (!seeds.length) return pool.filter((m) => m.featured).slice(0, 12);
    return pool
      .map((m) => ({ m, s: seeds.reduce((a, s) => a + (s.cat === m.cat ? 2 : 0) + (s.style === m.style ? 2 : 0) + (s.palette === m.palette ? 1 : 0) + (s.format === m.format ? 1 : 0), 0) + (m.featured ? 1 : 0) }))
      .sort((a, b) => b.s - a.s).slice(0, 12).map((x) => x.m);
  }, [recents, favs]);

  const nq = normText(q.trim());
  const hasFilter = !!(nq || style || format || orient || color);

  const base: TplMeta[] = useMemo(() => {
    switch (cat) {
      case 'featured': return TEMPLATE_INDEX.filter((m) => m.featured);
      case 'trending': return TEMPLATE_INDEX.filter((m) => m.trending);
      case 'recommended': return recommended;
      case 'favorites': return favs.map((id) => META_BY_ID.get(id)!).filter(Boolean);
      case 'recents': return recents.map((id) => META_BY_ID.get(id)!).filter(Boolean);
      case 'all': return TEMPLATE_INDEX;
      default: return TEMPLATE_INDEX.filter((m) => m.cat === cat);
    }
  }, [cat, favs, recents, recommended]);

  const filtered = useMemo(() => base.filter((m) =>
    (!nq || m.search.includes(nq)) &&
    (!style || m.style === style) &&
    (!format || m.format === format) &&
    (!orient || m.orientation === orient) &&
    (!color || m.colors.includes(color))
  ), [base, nq, style, format, orient, color]);

  const home = cat === 'all' && !hasFilter;
  const sel = selId ? META_BY_ID.get(selId) || null : null;

  /* ---------- Vista previa (con o sin marca) ---------- */
  const baseTpl: FullTemplate | null = useMemo(() => (selId ? buildTemplate(selId) : null), [selId]);

  const logoSrc = useMemo(() => {
    if (!kit?.logoUrl) return null;
    const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace('/api', '');
    return kit.logoUrl.startsWith('http') ? kit.logoUrl : `${API_BASE}${kit.logoUrl}`;
  }, [kit]);

  useEffect(() => {
    setLogoNat(null);
    if (!logoSrc || !useBrand) return;
    let alive = true;
    loadImageSize(logoSrc).then((n) => { if (alive) setLogoNat(n); });
    return () => { alive = false; };
  }, [logoSrc, useBrand, selId]);

  const composed = useMemo(() => {
    if (!baseTpl) return null;
    let elements: TplElement[] = baseTpl.elements.map((e) => ({ ...e }));
    let bg: PageBg = { ...baseTpl.bg };
    let notes: string[] = [];
    if (useBrand && kit) {
      const r = applyBrandColors(baseTpl, kit);
      elements = r.elements; bg = r.bg; notes = r.notes;
      if (logoSrc && baseTpl.logo) {
        elements = [...elements, logoElement(baseTpl.logo, logoSrc, logoNat, isDarkColor(bg.fill || '#FFFFFF'))];
      } else if (logoSrc && !baseTpl.logo) {
        notes = [...notes, 'Esta plantilla no tiene espacio reservado para el logo; puedes agregarlo con “Aplicar mi marca”.'];
      }
    }
    return { elements, bg, notes };
  }, [baseTpl, useBrand, kit, logoSrc, logoNat]);

  useEffect(() => { if (composed) warmFonts(composed.elements); }, [composed]);

  const openTemplate = (id: string) => { setSelId(id); setConfirmReplace(false); setProNotice(false); };

  const doUse = async () => {
    if (!baseTpl || !composed) return;
    if (!isPro && PRO_TEMPLATE_CATS.includes(baseTpl.meta.cat)) { setProNotice(true); return; }
    if (hasContent && !confirmReplace) { setConfirmReplace(true); return; }
    setBusy(true);
    const stamp = Date.now();
    const elements = composed.elements.map((e) => {
      const { tk: _tk, ...rest } = e as TplElement & { tk?: unknown };
      return { ...rest, id: e.id.startsWith('brand-logo') ? e.id : `${e.id}-${stamp}` } as TplElement;
    });
    const { tk: _bgTk, ...bgClean } = composed.bg as PageBg & { tk?: unknown };
    setRecents((prev) => { const next = [baseTpl.meta.id, ...prev.filter((x) => x !== baseTpl.meta.id)].slice(0, 16); writeList(REC_KEY, next); return next; });
    onUse({ elements, bg: bgClean as PageBg, size: baseTpl.size, meta: baseTpl.meta, notes: composed.notes });
    setBusy(false);
  };

  const clearFilters = () => { setQ(''); setStyle(''); setFormat(''); setOrient(''); setColor(''); setCat('all'); };
  const toggleGroup = (k: string) => setOpenGroups((g) => ({ ...g, [k]: !g[k] }));

  const catCount = (id: string) => TEMPLATE_INDEX.filter((m) => m.cat === id).length;

  if (!open) return null;

  const row = (title: string, icon: React.ReactNode, list: TplMeta[], key: CatKey) => list.length ? (
    <section key={title} className="mb-6">
      <div className="flex items-center justify-between mb-2.5">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold text-[#F8FAFC]">{icon}{title}</h3>
        <button onClick={() => setCat(key)} className="text-[11px] text-[#C4B5FD] hover:text-white">Ver todas ({list.length})</button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {list.slice(0, 10).map((m) => (
          <div key={m.id} className="shrink-0" style={{ width: 168 }}>
            <Card meta={m} selected={selId === m.id} fav={favs.includes(m.id)} onOpen={() => openTemplate(m.id)} onFav={() => toggleFav(m.id)} tick={tick} />
          </div>
        ))}
      </div>
    </section>
  ) : null;

  const grid = (list: TplMeta[]) => (
    <>
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        {list.slice(0, limit).map((m) => (
          <Card key={m.id} meta={m} selected={selId === m.id} fav={favs.includes(m.id)} onOpen={() => openTemplate(m.id)} onFav={() => toggleFav(m.id)} tick={tick} />
        ))}
      </div>
      {list.length > limit && (
        <div className="flex justify-center mt-4">
          <button onClick={() => setLimit((n) => n + PAGE)} className="px-4 h-9 rounded-md border border-[#30364A] text-[12.5px] text-[#F8FAFC] hover:bg-white/10">
            Mostrar más ({list.length - limit} restantes)
          </button>
        </div>
      )}
    </>
  );

  const catTitle = cat === 'all' ? 'Todas las plantillas' : cat === 'featured' ? 'Destacadas' : cat === 'trending' ? 'Tendencias' : cat === 'recommended' ? 'Recomendadas para ti' : cat === 'favorites' ? 'Favoritas' : cat === 'recents' ? 'Recientes' : CATEGORIES.find((c) => c.id === cat)?.label;

  const modal = (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center ${mob ? 'p-0' : 'p-3 sm:p-6'}`} style={{ background: 'rgba(8,10,18,0.72)', backdropFilter: 'blur(3px)' }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`flex flex-col w-full h-full overflow-hidden shadow-2xl ${mob ? '' : 'max-w-[1280px] max-h-[780px] rounded-xl border border-[#30364A]'}`} style={{ background: '#11131D', color: '#F8FAFC' }} role="dialog" aria-label="Biblioteca de plantillas">
        {/* Encabezado */}
        <div className={`flex items-center gap-3 px-4 ${mob ? 'h-12' : 'h-14'} border-b border-[#30364A] shrink-0`} style={{ background: '#191D2B' }}>
          <LayoutTemplate size={18} className="text-[#9333EA]" />
          <div className={`font-semibold text-[14px] ${mob ? 'hidden' : ''}`}>Plantillas</div>
          <div className="text-[11.5px] text-[#A1A1B5] hidden sm:block">{TEMPLATE_INDEX.length} diseños editables</div>
          <div className="relative flex-1 max-w-[420px] ml-2">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#A1A1B5]" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar: oferta, menú, boda, curriculum…"
              className="w-full h-9 pl-8 pr-8 rounded-md bg-[#11131D] border border-[#30364A] text-[13px] text-[#F8FAFC] placeholder:text-[#6B7088] focus:outline-none focus:border-[#7C3AED]"
            />
            {q && <button onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A1A1B5] hover:text-white" title="Limpiar"><X size={14} /></button>}
          </div>
          <div className="flex-1" />
          <button onClick={onClose} className={`${mob ? 'h-10 w-10' : 'h-8 w-8'} rounded-md flex items-center justify-center text-[#A1A1B5] hover:bg-white/10 hover:text-white shrink-0`} title="Cerrar (Esc)"><X size={18} /></button>
        </div>

        <div className={`flex flex-1 min-h-0 ${mob ? 'flex-col' : ''}`}>
          {mob && (
            <button onClick={() => setMobSide((v) => !v)} className="shrink-0 flex items-center justify-between px-4 h-11 border-b border-[#30364A] text-[13px] font-medium" style={{ background: '#191D2B' }}>
              <span className="truncate">{catTitle}</span>
              <span className="text-[11.5px] text-[#A78BFA] shrink-0 ml-3">{mobSide ? 'Ocultar ▴' : 'Categorías y filtros ▾'}</span>
            </button>
          )}
          {/* Panel izquierdo */}
          <aside className={`${mob ? (mobSide ? 'w-full shrink-0 max-h-[55%] border-b' : 'hidden') : 'w-[210px] shrink-0 border-r'} border-[#30364A] overflow-y-auto`} style={{ background: '#191D2B' }}>
            <div className="p-2 space-y-0.5 border-b border-[#30364A]/70">
              <button className={sideBtn(cat === 'all')} onClick={() => setCat('all')}><span className="flex items-center gap-2"><LayoutTemplate size={14} />Todas</span><span className="text-[10.5px] opacity-70">{TEMPLATE_INDEX.length}</span></button>
              <button className={sideBtn(cat === 'featured')} onClick={() => setCat('featured')}><span className="flex items-center gap-2"><Sparkles size={14} />Destacadas</span></button>
              <button className={sideBtn(cat === 'trending')} onClick={() => setCat('trending')}><span className="flex items-center gap-2"><Flame size={14} />Tendencias</span></button>
              <button className={sideBtn(cat === 'recommended')} onClick={() => setCat('recommended')}><span className="flex items-center gap-2"><Wand2 size={14} />Recomendadas</span></button>
              <button className={sideBtn(cat === 'favorites')} onClick={() => setCat('favorites')}><span className="flex items-center gap-2"><Heart size={14} />Favoritas</span><span className="text-[10.5px] opacity-70">{favs.length}</span></button>
              <button className={sideBtn(cat === 'recents')} onClick={() => setCat('recents')}><span className="flex items-center gap-2"><Clock size={14} />Recientes</span><span className="text-[10.5px] opacity-70">{recents.length}</span></button>
            </div>
            <Group title="Categorías" open={!!openGroups.cats} onToggle={() => toggleGroup('cats')}>
              <div className="space-y-0.5">
                {CATEGORIES.map((c) => (
                  <button key={c.id} className={sideBtn(cat === c.id)} onClick={() => setCat(c.id)}>
                    <span className="truncate">{c.short}</span><span className="text-[10.5px] opacity-70">{catCount(c.id)}</span>
                  </button>
                ))}
              </div>
            </Group>
            <Group title="Filtros" open={!!openGroups.filters} onToggle={() => toggleGroup('filters')}>
              <div className="space-y-3 px-1 pt-1">
                <div>
                  <label className="text-[11px] text-[#A1A1B5] block mb-1">Estilo</label>
                  <select value={style} onChange={(e) => setStyle(e.target.value)} className="w-full h-8 rounded-md bg-[#11131D] border border-[#30364A] text-[12px] px-1.5">
                    <option value="">Todos</option>
                    {STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[#A1A1B5] block mb-1">Formato</label>
                  <select value={format} onChange={(e) => setFormat(e.target.value)} className="w-full h-8 rounded-md bg-[#11131D] border border-[#30364A] text-[12px] px-1.5">
                    <option value="">Todos</option>
                    {FORMATS.filter((f) => TEMPLATE_INDEX.some((m) => m.format === f.id)).map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[#A1A1B5] block mb-1">Orientación</label>
                  <div className="flex gap-1 flex-wrap">
                    {['Vertical', 'Horizontal', 'Cuadrado'].map((o) => <button key={o} className={chip(orient === o)} onClick={() => setOrient(orient === o ? '' : o)}>{o}</button>)}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-[#A1A1B5] block mb-1">Color predominante</label>
                  <div className="flex gap-1.5 flex-wrap">
                    {COLOR_FAMILIES.map((c) => (
                      <button
                        key={c}
                        title={c}
                        onClick={() => setColor(color === c ? '' : c)}
                        className={`h-6 w-6 rounded-full border-2 transition ${color === c ? 'border-[#9333EA] scale-110' : 'border-[#30364A] hover:border-white/60'}`}
                        style={{ background: FAMILY_SWATCH[c] }}
                      />
                    ))}
                  </div>
                </div>
                {hasFilter && <button onClick={clearFilters} className="text-[11.5px] text-[#C4B5FD] hover:text-white">Limpiar filtros</button>}
              </div>
            </Group>
          </aside>

          {/* Contenido */}
          <main className="flex-1 min-w-0 overflow-y-auto p-4">
            {hasFilter && (
              <div className="flex items-center flex-wrap gap-1.5 mb-3 text-[11.5px]">
                <span className="text-[#A1A1B5]">{filtered.length} resultado{filtered.length === 1 ? '' : 's'}</span>
                {style && <span className={chip(true)}>{style}</span>}
                {format && <span className={chip(true)}>{FORMATS.find((f) => f.id === format)?.label}</span>}
                {orient && <span className={chip(true)}>{orient}</span>}
                {color && <span className={chip(true)}>{color}</span>}
                <button onClick={clearFilters} className="ml-1 text-[#C4B5FD] hover:text-white">Limpiar</button>
              </div>
            )}

            {home ? (
              <>
                {row('Destacadas', <Sparkles size={14} className="text-[#C4B5FD]" />, TEMPLATE_INDEX.filter((m) => m.featured), 'featured')}
                {row('Tendencias', <Flame size={14} className="text-[#FB923C]" />, TEMPLATE_INDEX.filter((m) => m.trending), 'trending')}
                {row('Recientes', <Clock size={14} className="text-[#A1A1B5]" />, recents.map((id) => META_BY_ID.get(id)!).filter(Boolean), 'recents')}
                {row('Recomendadas para ti', <Wand2 size={14} className="text-[#34D399]" />, recommended, 'recommended')}
                <h3 className="text-[13px] font-semibold mb-2.5">Todas las plantillas</h3>
                {grid(TEMPLATE_INDEX)}
              </>
            ) : (
              <>
                <h3 className="text-[13px] font-semibold mb-3">{catTitle}</h3>
                {filtered.length > 0 ? grid(filtered) : (
                  <div className="text-center py-16 text-[#A1A1B5]">
                    <div className="text-[14px] text-[#F8FAFC] mb-1">
                      {cat === 'favorites' && !hasFilter ? 'Aún no tienes favoritas' : cat === 'recents' && !hasFilter ? 'Aún no usas plantillas' : 'Sin resultados'}
                    </div>
                    <div className="text-[12.5px]">
                      {cat === 'favorites' && !hasFilter ? 'Toca el corazón de una plantilla para guardarla aquí.' : cat === 'recents' && !hasFilter ? 'Las que uses aparecerán en esta sección.' : 'Prueba con otra palabra o quita algún filtro.'}
                    </div>
                    {(hasFilter || cat !== 'all') && <button onClick={clearFilters} className="mt-3 px-3 h-8 rounded-md border border-[#30364A] text-[12px] hover:bg-white/10 text-[#F8FAFC]">Ver todas</button>}
                  </div>
                )}
              </>
            )}
          </main>

          {/* Vista previa */}
          {sel && baseTpl && composed && (
            <aside className={`${mob ? 'fixed inset-0 z-[110] w-full [&>*]:shrink-0' : 'w-[330px] shrink-0 border-l'} border-[#30364A] overflow-y-auto flex flex-col`} style={{ background: '#191D2B' }}>
              <div className="flex items-start justify-between gap-2 p-3 pb-2">
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold leading-tight">{sel.name}</div>
                  <div className="text-[11.5px] text-[#A1A1B5] mt-0.5">{sel.catLabel} · {sel.sub}</div>
                </div>
                <button onClick={() => setSelId(null)} className="text-[#A1A1B5] hover:text-white shrink-0" title="Cerrar vista previa"><X size={16} /></button>
              </div>
              <div className="flex items-center justify-center px-3 py-2" style={{ minHeight: 300 }}>
                <TemplateCanvas key={tick} elements={composed.elements} bg={composed.bg} w={sel.w} h={sel.h} width={mob ? fitBox(sel.w, sel.h, Math.min(360, window.innerWidth - 32), Math.max(200, Math.round(window.innerHeight * 0.55))).width : fitBox(sel.w, sel.h, 296, 400).width} style={{ borderRadius: 4, boxShadow: '0 6px 24px rgba(0,0,0,.55)' }} />
              </div>
              <div className="px-3 pb-3 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                  <div className="rounded-md border border-[#30364A] px-2 py-1.5"><div className="text-[#6B7088] text-[10px] uppercase">Formato</div>{sel.formatLabel}</div>
                  <div className="rounded-md border border-[#30364A] px-2 py-1.5"><div className="text-[#6B7088] text-[10px] uppercase">Dimensiones</div>{sel.dims} px</div>
                  <div className="rounded-md border border-[#30364A] px-2 py-1.5"><div className="text-[#6B7088] text-[10px] uppercase">Estilo</div>{sel.style}</div>
                  <div className="rounded-md border border-[#30364A] px-2 py-1.5">
                    <div className="text-[#6B7088] text-[10px] uppercase">Paleta</div>
                    <div className="flex gap-1 mt-0.5">{sel.swatches.map((c, i) => <span key={i} className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ background: c }} />)}</div>
                  </div>
                </div>

                <label className={`flex items-start gap-2 rounded-md border px-2.5 py-2 cursor-pointer ${useBrand ? 'border-[#7C3AED] bg-[#7C3AED]/10' : 'border-[#30364A]'} ${!kit ? 'opacity-60' : ''}`}>
                  <input type="checkbox" className="mt-0.5 accent-[#7C3AED]" checked={useBrand} disabled={!kit} onChange={(e) => setUseBrand(e.target.checked)} />
                  <span className="text-[12px] leading-snug">
                    <span className="font-medium">Aplicar mi marca</span>
                    <span className="block text-[11px] text-[#A1A1B5]">{kit ? 'Colores, tipografía de títulos, nombre y logo de tu Kit de Marca. Los rojos de oferta y los neutros se respetan.' : 'Configura tu Kit de Marca en “Mi Marca” para usarla aquí.'}</span>
                  </span>
                </label>
                {composed.notes.length > 0 && <ul className="text-[11px] text-[#FB923C] space-y-1">{composed.notes.map((n, i) => <li key={i}>• {n}</li>)}</ul>}

                {proNotice && (
                  <div className="rounded-md border border-[#FBBF24]/60 bg-[#FBBF24]/10 px-2.5 py-2 text-[11.5px] text-[#FDE68A]">
                    Esta plantilla es del plan PRO. Ve a tu panel &gt; “Pasarme a PRO” para usarla (pago único).
                  </div>
                )}
                {confirmReplace && (
                  <div className="rounded-md border border-[#FB923C]/60 bg-[#FB923C]/10 px-2.5 py-2 text-[11.5px] text-[#FDBA74]">
                    Esto reemplazará tu diseño actual (el lienzo tomará el tamaño de la plantilla). Pulsa de nuevo para confirmar.
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={doUse}
                    disabled={busy}
                    className="flex-1 h-10 rounded-md font-semibold text-[13px] text-white flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg,#7C3AED,#9333EA)' }}
                  >
                    {busy ? <Loader2 size={15} className="animate-spin" /> : null}
                    {confirmReplace ? 'Sí, usar plantilla' : !isPro && PRO_TEMPLATE_CATS.includes(sel.cat) ? 'Usar plantilla (PRO)' : 'Usar plantilla'}
                  </button>
                  <button
                    onClick={() => toggleFav(sel.id)}
                    className={`h-10 w-10 rounded-md border flex items-center justify-center transition ${favs.includes(sel.id) ? 'bg-[#7C3AED] border-[#7C3AED] text-white' : 'border-[#30364A] text-[#A1A1B5] hover:text-white hover:border-[#7C3AED]'}`}
                    title={favs.includes(sel.id) ? 'Quitar de favoritas' : 'Agregar a favoritas'}
                  >
                    <Heart size={16} fill={favs.includes(sel.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <p className="text-[10.5px] text-[#6B7088]">Todos los elementos son editables: textos, formas, colores, fondo y fotos de ejemplo (reemplázalas con las tuyas).</p>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );

  // Sin portal: el modal vive dentro del árbol de React (position: fixed) para que ninguna
  // extensión o traductor del navegador pueda desincronizar el DOM al cerrarlo.
  return modal;
}

/* ------------------------------ Red de seguridad ------------------------------ */
// Si algo dentro de la biblioteca fallara, el editor no se cae: se muestra el detalle del error.
class LibraryBoundary extends React.Component<{ onClose: () => void; children: React.ReactNode }, { err: Error | null; stack: string }> {
  state = { err: null as Error | null, stack: '' };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error, info: React.ErrorInfo) {
    this.setState({ stack: (info.componentStack || '').split('\n').slice(0, 8).join('\n') });
    console.error('[TemplateLibrary]', err, info.componentStack);
  }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-6" style={{ background: 'rgba(8,10,18,0.72)' }}>
        <div className="max-w-[560px] w-full rounded-xl border border-[#30364A] p-5" style={{ background: '#191D2B', color: '#F8FAFC' }}>
          <div className="font-semibold mb-1">La biblioteca tuvo un problema</div>
          <div className="text-[12px] text-[#FB923C] mb-2 break-words">{String(this.state.err.message).slice(0, 300)}</div>
          <pre className="text-[10.5px] text-[#A1A1B5] whitespace-pre-wrap max-h-48 overflow-auto">{this.state.stack}</pre>
          <button onClick={() => { this.setState({ err: null, stack: '' }); this.props.onClose(); }} className="mt-3 px-4 h-9 rounded-md text-white text-[13px]" style={{ background: '#7C3AED' }}>Cerrar</button>
        </div>
      </div>
    );
  }
}

export default function TemplateLibrary(props: { open: boolean; onClose: () => void; onUse: (r: TemplateResult) => void; hasContent: boolean }) {
  return <LibraryBoundary onClose={props.onClose}><TemplateLibraryInner {...props} /></LibraryBoundary>;
}