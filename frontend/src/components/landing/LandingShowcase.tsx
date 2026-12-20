'use client';

import { Component, ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { TemplateCanvas } from '@/components/TemplateThumb';
import { ensureFont, subscribeFonts, usedFonts } from '@/lib/fontLoader';
import { CATALOG_STYLES, buildCatalogPage, BuiltPage } from '@/lib/templateLibrary/catalogPages';

class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}

// Páginas reales del editor (las mismas plantillas que usa la gente), armadas con un negocio de ejemplo.
export default function LandingShowcase() {
  const [, tick] = useState(0);
  const [ready, setReady] = useState(false);

  const pages = useMemo<BuiltPage[] | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const style = CATALOG_STYLES.find((s) => s.id === 'calido') || CATALOG_STYLES[0];
      const opts = { style, orient: 'v' as const, brand: { businessName: 'Dulce Aurora' }, logo: null };
      return ['menu', 'portadaColor', 'ofertas'].map((k) => buildCatalogPage(k, opts));
    } catch {
      return null;
    }
  }, []);

  useEffect(() => { setReady(true); }, []);

  useEffect(() => {
    if (!pages) return;
    pages.forEach((p) => usedFonts(p.elements as any).forEach((_u, name) => { void ensureFont(name, { preview: true }); }));
    return subscribeFonts(() => tick((t) => t + 1));
  }, [pages]);

  // El escenario mide 560×400 y se encoge entero para caber en pantallas chicas
  const outer = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const fit = () => setK(Math.min(1, el.clientWidth / 560));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  if (!ready || !pages) return <div aria-hidden className="w-full" style={{ height: 400 }} />;

  const spec = [
    { p: pages[0], x: 0, y: 52, w: 196, rot: -7, z: 10 },
    { p: pages[2], x: 364, y: 52, w: 196, rot: 7, z: 10 },
    { p: pages[1], x: 164, y: 0, w: 232, rot: 0, z: 20 },
  ];

  return (
    <div ref={outer} className="relative mx-auto w-full max-w-[560px]" style={{ height: 400 * k }} role="img" aria-label="Ejemplos de páginas de catálogo hechas con StyleFreds">
      <div className="absolute left-0 top-0 origin-top-left" style={{ width: 560, height: 400, transform: `scale(${k})` }}>
        <div className="absolute inset-x-10 inset-y-6 rounded-full blur-3xl opacity-60" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.6), transparent 65%)' }} />
        {spec.map((s, i) => (
          <div key={i} className="absolute" style={{ left: s.x, top: s.y, zIndex: s.z, transform: `rotate(${s.rot}deg)`, filter: 'drop-shadow(0 22px 28px rgba(0,0,0,0.55))' }}>
            <Safe>
              <TemplateCanvas elements={s.p.elements as any} bg={s.p.bg as any} w={s.p.size.w} h={s.p.size.h} width={s.w} style={{ borderRadius: 6 }} />
            </Safe>
          </div>
        ))}
      </div>
    </div>
  );
}
