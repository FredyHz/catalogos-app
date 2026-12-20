import type { MetadataRoute } from 'next';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://stylefreds.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE}/`, lastModified: now, priority: 1 },
    { url: `${SITE}/register`, lastModified: now, priority: 0.8 },
    { url: `${SITE}/login`, lastModified: now, priority: 0.5 },
    { url: `${SITE}/privacidad`, lastModified: now, priority: 0.3 },
    { url: `${SITE}/terminos`, lastModified: now, priority: 0.3 },
  ];
}
