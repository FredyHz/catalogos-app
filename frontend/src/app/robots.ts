import type { MetadataRoute } from 'next';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://stylefreds.vercel.app';

// Los buscadores pueden ver la página de inicio, pero no el panel ni las pantallas privadas
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/dashboard', '/reset-password'] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
