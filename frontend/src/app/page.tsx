import type { Metadata } from 'next';
import Landing from '@/components/landing/Landing';
import AccountDeletedNotice from '@/components/landing/AccountDeletedNotice';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://stylefreds.vercel.app';
const TITLE = 'StyleFreds — Catálogos para vender por WhatsApp';
const DESCRIPTION = 'Crea tu catálogo, posters y anuncios con diseños ya hechos. Ponle tus productos, compártelo con un enlace y recibe los pedidos en tu WhatsApp.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: SITE,
    siteName: 'StyleFreds',
    locale: 'es_MX',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: `${SITE}/icons/icon-512.png`, width: 512, height: 512, alt: 'StyleFreds' }],
  },
  twitter: { card: 'summary', title: TITLE, description: DESCRIPTION, images: [`${SITE}/icons/icon-512.png`] },
};

export default function HomePage() {
  return (
    <>
      <AccountDeletedNotice />
      <Landing />
    </>
  );
}
