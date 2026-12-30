'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Image as ImageIcon, Megaphone, BookOpen, Pencil, Globe, Palette, Wand2, ArrowRight } from 'lucide-react';
import api from '@/lib/api';
import { D } from '@/lib/dashboardTheme';
import DashboardBackground from '@/components/dashboard/DashboardBackground';
import DashboardHeader, { Notice, HeaderBrand } from '@/components/dashboard/DashboardHeader';
import DashboardWelcome from '@/components/dashboard/DashboardWelcome';
import { CreationCard, ManagementCard } from '@/components/dashboard/Cards';
import RecentDesigns, { RecentItem } from '@/components/dashboard/RecentDesigns';
import FeaturedTemplates from '@/components/dashboard/FeaturedTemplates';
import GettingStarted, { GuideState } from '@/components/dashboard/GettingStarted';
import LearnBanner from '@/components/dashboard/LearnBanner';
import { autoCompleteLessons } from '@/lib/courseProgress';
import { PosterArt, AdArt, CatalogArt, EditorArt, GlobeArt, BrandArt } from '@/components/dashboard/illustrations';

const ic = 20;

function posterItem(p: any): RecentItem {
  const d = p.design;
  const els = Array.isArray(d) ? d : d?.elements || [];
  return {
    id: p.id, kind: p.type === 'ANUNCIO' ? 'Anuncio' : 'Poster', title: p.title, updatedAt: p.updatedAt,
    href: `/dashboard/editor?id=${p.id}`, elements: els, bg: d?.canvasBg || null,
    w: d?.size?.w || 800, h: d?.size?.h || 600, imageUrl: p.imageUrl,
  };
}
function catalogItem(c: any): RecentItem {
  const page = c.design?.pages?.[0];
  return {
    id: c.id, kind: 'Catálogo', title: c.title, updatedAt: c.updatedAt, href: `/dashboard/catalogos/editor?id=${c.id}`,
    elements: page?.elements || [], bg: page?.bg || null, w: page?.size?.w || 800, h: page?.size?.h || 600, imageUrl: c.thumbnailUrl,
  };
}

export default function DashboardHome() {
  const [items, setItems] = useState<RecentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState<HeaderBrand | null>(null);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [guide, setGuide] = useState<GuideState | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([api.get('/posters'), api.get('/catalogs'), api.get('/brand-kit')]).then(([po, ca, bk]) => {
      if (!alive) return;
      const posters: any[] = po.status === 'fulfilled' && Array.isArray(po.value.data) ? po.value.data : [];
      const catalogs: any[] = ca.status === 'fulfilled' && Array.isArray(ca.value.data) ? ca.value.data : [];
      const kit = bk.status === 'fulfilled' ? bk.value.data : null;
      const merged = [...posters.map(posterItem), ...catalogs.map(catalogItem)].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
      setItems(merged);
      setBrand(kit ? { businessName: kit.businessName, logoUrl: kit.logoUrl } : null);

      const n: Notice[] = [];
      if (kit && !kit.logoUrl && !kit.brandColor) n.push({ id: 'brand', text: 'Configura tu Kit de Marca para que tus diseños usen tu logo y colores.', href: '/dashboard/marca' });
      if (kit && kit.logoUrl && !kit.whatsappNumber) n.push({ id: 'wa', text: 'Agrega tu WhatsApp en Mi Marca para recibir pedidos de tus catálogos.', href: '/dashboard/marca' });
      catalogs.filter((c) => !c.isPublished).slice(0, 3).forEach((c) => n.push({ id: `pub-${c.id}`, text: `Tu catálogo “${c.title}” aún no está publicado.`, href: `/dashboard/catalogos/editor?id=${c.id}` }));
      setNotices(n);
      // Lecciones del curso que la persona ya cumplió de verdad
      const doneLessons: string[] = [];
      if (kit && (kit.logoUrl || kit.brandColor) && kit.whatsappNumber) doneLessons.push('mi-marca');
      if (catalogs.length > 0) doneLessons.push('primer-catalogo');
      if (catalogs.some((c) => c.isPublished)) doneLessons.push('publicar-catalogo');
      if (posters.length > 0) doneLessons.push('primer-poster');
      autoCompleteLessons(doneLessons);
      setGuide({
        hasBrand: !!(kit && (kit.logoUrl || kit.brandColor || kit.businessName)),
        catalogCount: catalogs.length,
        anyPublished: catalogs.some((c) => c.isPublished),
        lastCatalogId: catalogs[0]?.id || null,
        brand: kit || null,
      });
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const recent = useMemo(() => items, [items]);

  return (
    <DashboardBackground>
      <DashboardHeader brand={brand} notices={notices} />
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <DashboardWelcome />

        {!loading && guide && <GettingStarted state={guide} />}

        <LearnBanner />

        <section aria-label="Crear">
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase mb-4" style={{ color: D.muted }}>Crear</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <CreationCard delay={60} title="Posters" description="Crea posters llamativos para tu negocio" href="/dashboard/posters" icon={<ImageIcon size={ic} />} art={<PosterArt />} />
            <CreationCard delay={120} title="Anuncios" description="Diseña anuncios para promocionar tus productos" href="/dashboard/anuncios" icon={<Megaphone size={ic} />} art={<AdArt />} />
            <CreationCard delay={180} title="Catálogos" description="Organiza tus productos en catálogos" href="/dashboard/catalogos" icon={<BookOpen size={ic} />} art={<CatalogArt />} />
            <CreationCard delay={240} title="Edición" description="Abre el editor visual en blanco" href="/dashboard/editor" icon={<Pencil size={ic} />} art={<EditorArt />} />
          </div>

        </section>

        <section className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-5" aria-label="Gestionar">
          <div className="lg:col-span-2">
            <p className="font-mono text-[11px] tracking-[0.25em] uppercase mb-4" style={{ color: D.muted }}>Gestionar</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <ManagementCard delay={320} title="Publicaciones" description="Tus diseños ya compartidos públicamente" href="/dashboard/publicaciones" icon={<Globe size={ic} />} art={<GlobeArt />} />
              <ManagementCard delay={380} title="Mi Marca" description="Configura tu logo y colores de marca" href="/dashboard/marca" icon={<Palette size={ic} />} art={<BrandArt />} />
            </div>
            <Link href="/dashboard/fotos" className="sf-rise sf-lift group relative mt-5 flex items-center gap-4 rounded-2xl border px-5 py-4 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]"
              style={{ borderColor: 'rgba(168,85,247,0.35)', background: 'linear-gradient(100deg, rgba(124,58,237,0.28), rgba(26,30,46,0.9) 60%)', animationDelay: '440ms' }}>
              <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg,#8B5CF6,#5B21B6)' }}><Wand2 size={ic} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">Editar fotos <span className="ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full align-middle" style={{ backgroundColor: D.violet }}>Nuevo</span></span>
                <span className="block text-sm" style={{ color: D.muted }}>Filtros, recorte, ajustes de luz y color, y quitar fondo, todo en tu navegador.</span>
              </span>
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="lg:pt-[31px]"><RecentDesigns items={recent} loading={loading} /></div>
        </section>

        <FeaturedTemplates />
      </main>
    </DashboardBackground>
  );
}
