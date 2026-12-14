import type { Metadata } from 'next';

// Vista previa al compartir el enlace (WhatsApp, Facebook, Telegram, etc.).
// Se arma en el servidor para que los bots que no ejecutan JavaScript la vean.
const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://stylefreds.vercel.app';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  try {
    const res = await fetch(`${API}/catalogs/public/${params.slug}?preview=1`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error('no encontrado');
    const c = await res.json();

    const business: string | undefined = c.user?.businessName || undefined;
    const title: string = c.title || 'Catálogo';
    const count: number = Array.isArray(c.products) ? c.products.length : 0;
    const withPrice = (c.products || []).filter((p: any) => typeof p.price === 'number');
    const first = (c.products || []).find((p: any) => p.imageUrl && /^https:\/\//.test(p.imageUrl));

    const description = [
      business ? `Catálogo de ${business}` : 'Catálogo en línea',
      count ? `${count} producto${count === 1 ? '' : 's'}` : '',
      withPrice.length ? 'con precios' : '',
      'Toca para verlo y hacer tu pedido por WhatsApp.',
    ]
      .filter(Boolean)
      .join(' · ')
      .replace('· Toca', '— Toca');

    const image: string | undefined = c.thumbnailUrl || first?.imageUrl || undefined;
    const fullTitle = business ? `${title} — ${business}` : title;
    const url = `${SITE}/c/${params.slug}`;

    return {
      title: fullTitle,
      description,
      openGraph: {
        type: 'website',
        url,
        title: fullTitle,
        description,
        siteName: 'StyleFreds',
        locale: 'es_MX',
        images: image ? [{ url: image }] : undefined,
      },
      twitter: {
        card: image ? 'summary_large_image' : 'summary',
        title: fullTitle,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: 'Catálogo — StyleFreds', robots: { index: false } };
  }
}

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
