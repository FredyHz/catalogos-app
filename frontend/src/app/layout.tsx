import './globals.css';
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import MascotNotification from '@/components/MascotNotification';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'StyleFreds — Crea catálogos y posters',
  description: 'Crea catálogos y posters profesionales para tu negocio',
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
        {children}
      </body>
    </html>
  );
}