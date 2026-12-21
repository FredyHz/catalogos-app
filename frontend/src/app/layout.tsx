import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import MascotNotification from '@/components/MascotNotification';
import RegisterSW from '@/components/RegisterSW';
import { Analytics } from '@vercel/analytics/react';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'StyleFreds — Crea catálogos y posters',
  description: 'Crea catálogos y posters profesionales para tu negocio',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: { capable: true, title: "StyleFred's", statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  themeColor: '#11131D',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={poppins.variable}>
      <head>
        {/* Las tipografías del editor se cargan bajo demanda (lib/fontLoader.ts) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="font-sans">
        <MascotNotification />
        <RegisterSW />
        {children}
        <Analytics />
      </body>
    </html>
  );
}