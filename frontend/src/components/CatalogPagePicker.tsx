'use client';

import { useEffect, useMemo, useState } from 'react';
import { X as XIcon } from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';
import { TemplateCanvas } from './TemplateThumb';
import { PALETTES } from '@/lib/templateLibrary/kit';
import { loadImageSize, BrandKit } from '@/lib/templateLibrary/brand';
import { CATALOG_STYLES, PAGE_KINDS, PAGE_PACKS, ORIENT_SIZE, Orient, BuiltPage, ProductLite, buildCatalogPage, buildProductPages, gridDims } from '@/lib/templateLibrary/catalogPages';
import { ensureFont, subscribeFonts } from '@/lib/fontLoader';
import { FONT_PAIRS } from '@/lib/templateLibrary/kit';

interface Props {
  onClose: () => void;
  /** Recibe una o varias páginas ya construidas para insertarlas en el catálogo. */
  onAdd: (pages: BuiltPage[], what: string) => void;
  /** Productos reales del catálogo (si hay, se ofrece armar las páginas con ellos). */
  products?: ProductLite[];
}

// Selector de páginas de catálogo: se elige un estilo y una orientación, y se agrega una página o el catálogo completo.
export default function CatalogPagePicker({ onClose, onAdd, products = [] }: Props) {
  const [styleId, setStyleId] = useState(CATALOG_STYLES[0].id);
  const [orient, setOrient] = useState<Orient>('v');
  const [brand, setBrand] = useState<BrandKit | null>(null);
  const [useBrand, setUseBrand] = useState(true);
  const [logo, setLogo] = useState<{ src: string; w: number; h: number } | null>(null);
  const [tick, setTick] = useState(0);

  const style = CATALOG_STYLES.find((s) => s.id === styleId)!;

  useEffect(() => {
    let alive = true;
    api
      .get('/brand-kit')
      .then(async (res) => {
        if (!alive) return;
        const kit: BrandKit = res.data;
        setBrand(kit);
        if (kit?.logoUrl && /^https?:\/\//.test(kit.logoUrl)) {
          const size = await loadImageSize(kit.logoUrl);
          if (alive && size) setLogo({ src: kit.logoUrl, w: size.w, h: size.h });
        }
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Carga las tipografías del estilo elegido y vuelve a dibujar cuando estén listas
  useEffect(() => {
    const f = FONT_PAIRS[style.fonts];
    void ensureFont(f.d, { weights: [400, 700, 800] });
    void ensureFont(f.b, { weights: [400, 600, 700] });
    return subscribeFonts(() => setTick((t) => t + 1));
  }, [style]);

  const hasBrand = !!(brand && (brand.brandColor || brand.businessName || brand.brandFont));
  const opts = useMemo(
    () => ({ style, orient, brand: useBrand && hasBrand ? brand : null, logo: useBrand && hasBrand ? logo : null }),
    [style, orient, brand, useBrand, hasBrand, logo]
  );
  const pages = useMemo(() => {
    const out: Record<string, BuiltPage> = {};
    for (const k of PAGE_KINDS) out[k.id] = buildCatalogPage(k.id, opts);
    return out;
  }, [opts]);

  const size = ORIENT_SIZE[orient];
  const thumbW = orient === 'v' ? 118 : 170;

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="w-full sm:w-[860px] max-w-full flex flex-col rounded-t-2xl sm:rounded-2xl border overflow-hidden"
        style={{ backgroundColor: T.panel, borderColor: T.border, height: 'min(90dvh, 720px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 h-14 shrink-0 border-b" style={{ borderColor: T.border }}>
          <div>
            <div className="text-sm font-semibold" style={{ color: T.text }}>Plantillas de catálogo</div>
            <div className="text-[11px]" style={{ color: T.textMuted }}>Elige un estilo y agrega páginas listas para editar</div>
          </div>
          <button onClick={onClose} title="Cerrar" className={ui.iconBtn}><XIcon size={18} /></button>
        </div>

        <div className="px-4 py-3 shrink-0 border-b space-y-3" style={{ borderColor: T.border }}>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CATALOG_STYLES.map((s) => {
              const p = PALETTES[s.palette];
              const on = s.id === styleId;
              return (
                <button
                  key={s.id}
                  onClick={() => setStyleId(s.id)}
                  className="shrink-0 rounded-lg px-2.5 py-1.5 flex items-center gap-2 text-xs transition"
                  style={{ border: `1px solid ${on ? T.violet : T.border}`, backgroundColor: on ? 'rgba(124,58,237,0.18)' : 'transparent', color: T.text }}
                >
                  <span className="flex">
                    {[p.bg, p.primary, p.accent].map((c, i) => (
                      <span key={i} className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: c, marginLeft: i ? -4 : 0 }} />
                    ))}
                  </span>
                  {s.label}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: T.border }}>
              {([['v', 'Vertical'], ['h', 'Horizontal']] as [Orient, string][]).map(([id, label]) => (
                <button key={id} onClick={() => setOrient(id)} className="px-3 h-8 text-xs" style={{ backgroundColor: orient === id ? T.violet : 'transparent', color: '#fff' }}>{label}</button>
              ))}
            </div>
            {hasBrand && (
              <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: T.text }}>
                <input type="checkbox" checked={useBrand} onChange={(e) => setUseBrand(e.target.checked)} />
                Usar mis colores y logo de Mi Marca
              </label>
            )}
          </div>
        </div>

        <div className="px-4 py-3 shrink-0 border-b" style={{ borderColor: T.border }}>
          <div className="text-xs font-semibold mb-2" style={{ color: T.text }}>Paquetes listos (varias páginas de una vez)</div>
          <div className="flex flex-wrap gap-2">
            {PAGE_PACKS.map((pk) => (
              <button
                key={pk.id}
                onClick={() => onAdd(pk.kinds.map((k) => pages[k]), pk.label)}
                className="px-3 h-9 rounded-lg text-xs font-medium border hover:border-[#7C3AED] hover:bg-[#7C3AED]/25 transition"
                style={{ color: T.text, borderColor: T.border }}
              >
                {pk.label} · {pk.kinds.length} pág.
              </button>
            ))}
          </div>
        </div>

        {products.length > 0 && (
          <div className="px-4 py-3 shrink-0 border-b" style={{ borderColor: T.border, backgroundColor: 'rgba(124,58,237,0.08)' }}>
            <div className="text-xs font-semibold mb-2" style={{ color: T.text }}>Con tus {products.length} productos</div>
            <div className="flex flex-wrap gap-2">
              {([4, 6, 9] as const).map((per) => {
                const [c, r] = gridDims(per, orient);
                const n = Math.ceil(products.length / (c * r));
                return (
                  <button
                    key={per}
                    onClick={() => onAdd(buildProductPages(per, products, opts), 'Páginas de productos')}
                    className="px-3 h-9 rounded-lg text-xs font-medium border border-[#7C3AED] hover:bg-[#7C3AED]/25 transition"
                    style={{ color: T.text }}
                  >
                    {c * r} por página · {n} {n === 1 ? 'página' : 'páginas'}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${thumbW}px, 1fr))` }}>
            {PAGE_KINDS.map((k) => {
              const pg = pages[k.id];
              return (
                <button
                  key={k.id}
                  onClick={() => onAdd([pg], k.label)}
                  className="text-left group"
                  title={`Agregar: ${k.label}`}
                >
                  <div
                    className="rounded-md overflow-hidden border group-hover:border-[#7C3AED] transition"
                    style={{ borderColor: T.border, width: thumbW }}
                  >
                    <TemplateCanvas key={`${k.id}-${tick}`} elements={pg.elements} bg={pg.bg} w={size.w} h={size.h} width={thumbW} />
                  </div>
                  <div className="mt-1.5 text-xs font-medium" style={{ color: T.text }}>{k.label}</div>
                  <div className="text-[11px]" style={{ color: T.textMuted }}>{k.hint}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
