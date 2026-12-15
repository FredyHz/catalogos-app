'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { TemplateCanvas } from '@/components/TemplateThumb';
import { ensureFont, usedFonts, subscribeFonts } from '@/lib/fontLoader';

// Plantillas reales de la biblioteca (se buscan por nombre; si alguna no existe, simplemente no se muestra)
const PICKS = [
  { name: 'Menú de cafetería', label: 'Cafetería', text: 'Menús que abren el apetito', tint: '#C2410C' },
  { name: 'Descuento gigante cálido', label: 'Venta especial', text: 'Descuentos que llaman la atención', tint: '#BE185D' },
  { name: 'Gran apertura con marco', label: 'Gran apertura', text: 'Anuncia tu negocio con estilo', tint: '#6D28D9' },
];

interface Banner { id: string; label: string; text: string; tint: string; tpl: any; w: number; h: number }

export default function FeaturedTemplates() {
  const [banners, setBanners] = useState<Banner[] | null>(null);
  const [, tick] = useState(0);

  useEffect(() => {
    let alive = true;
    import('@/lib/templateLibrary/catalog').then((m) => {
      if (!alive) return;
      const out: Banner[] = [];
      for (const p of PICKS) {
        const meta = m.TEMPLATE_INDEX.find((t) => t.name === p.name);
        const tpl = meta ? m.buildTemplate(meta.id) : null;
        if (meta && tpl) {
          usedFonts(tpl.elements as any).forEach((_u, n) => { void ensureFont(n, { preview: true }); });
          out.push({ id: meta.id, label: p.label, text: p.text, tint: p.tint, tpl, w: meta.w, h: meta.h });
        }
      }
      setBanners(out);
    }).catch(() => setBanners([]));
    const un = subscribeFonts(() => tick((t) => t + 1));
    return () => { alive = false; un(); };
  }, []);

  return (
    <section className="mt-12" aria-labelledby="destacadas">
      <div className="flex items-center justify-between mb-4">
        <h2 id="destacadas" className="text-xl font-bold">Plantillas destacadas</h2>
        <Link href="/dashboard/editor?plantillas=1" className="text-sm font-medium flex items-center gap-1 transition hover:text-white" style={{ color: D.violetBright }}>Ver más plantillas<ArrowRight size={14} /></Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {banners === null && [0, 1, 2].map((i) => <div key={i} className="h-52 rounded-[20px] animate-pulse" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }} />)}
        {banners?.map((b, i) => {
          const th = 190;
          const k = th / b.h;
          return (
            <Link key={b.id} href={`/dashboard/editor?plantilla=${encodeURIComponent(b.id)}`} className="sf-rise sf-lift group relative h-52 rounded-[20px] border overflow-hidden flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]"
              style={{ borderColor: D.border, boxShadow: D.shadow, animationDelay: `${i * 90 + 400}ms`, background: `linear-gradient(120deg, ${b.tint} 0%, #1A1033 70%)` }}>
              <div className="sf-glow absolute inset-0 pointer-events-none" />
              <div className="relative z-10 p-6 max-w-[58%]">
                <span className="text-[11px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.16)' }}>{b.label}</span>
                <p className="text-xl font-extrabold leading-tight mt-3">{b.text}</p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold mt-4 px-4 h-9 rounded-full bg-white text-[#2E1065] transition group-hover:gap-2.5">Usar plantilla<ArrowRight size={14} /></span>
              </div>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 transition-transform duration-500 group-hover:scale-105">
                <TemplateCanvas elements={b.tpl.elements} bg={b.tpl.bg} w={b.w} h={b.h} width={Math.round(b.w * k)} style={{ borderRadius: 8, boxShadow: '0 12px 30px rgba(0,0,0,0.55)', transform: 'rotate(4deg)' }} />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
