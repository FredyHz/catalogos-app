'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { D, cardBg } from '@/lib/dashboardTheme';

interface BaseProps { title: string; description: string; href: string; icon: React.ReactNode; art: React.ReactNode; delay?: number }

function Arrow() {
  return (
    <span className="w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-300 group-hover:bg-[#7C3AED] group-hover:border-[#A855F7] group-hover:shadow-[0_0_18px_rgba(168,85,247,0.6)]"
      style={{ borderColor: 'rgba(255,255,255,0.18)', backgroundColor: 'rgba(255,255,255,0.04)' }}>
      <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-0.5" />
    </span>
  );
}

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg,#8B5CF6,#5B21B6)', boxShadow: '0 6px 18px -4px rgba(124,58,237,0.7)' }}>
      {children}
    </span>
  );
}

const shell = 'sf-rise sf-lift group relative block rounded-[20px] border overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A855F7]';

/** Tarjeta grande para crear (Posters, Anuncios, Catálogos, Edición). */
export function CreationCard({ title, description, href, icon, art, delay = 0 }: BaseProps) {
  return (
    <Link href={href} className={shell} style={{ background: cardBg, borderColor: D.border, boxShadow: D.shadow, animationDelay: `${delay}ms` }}>
      <div className="sf-glow absolute inset-0 pointer-events-none" />
      <div className="relative h-36 px-4 pt-4" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.28), transparent 70%)' }}>
        <div className="h-full transition-transform duration-500 group-hover:scale-[1.05] group-hover:-translate-y-0.5">{art}</div>
      </div>
      <div className="relative p-5 pt-3 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <IconBox>{icon}</IconBox>
          <h2 className="text-lg font-bold mt-3">{title}</h2>
          <p className="text-sm mt-1 leading-snug" style={{ color: D.muted }}>{description}</p>
        </div>
        <Arrow />
      </div>
    </Link>
  );
}

/** Tarjeta horizontal de Gestionar (Publicaciones, Mi Marca). */
export function ManagementCard({ title, description, href, icon, art, delay = 0 }: BaseProps) {
  return (
    <Link href={href} className={`${shell} flex flex-col sm:flex-row min-h-[190px]`} style={{ background: cardBg, borderColor: D.border, boxShadow: D.shadow, animationDelay: `${delay}ms` }}>
      <div className="sf-glow absolute inset-0 pointer-events-none" />
      <div className="relative p-5 flex-1 flex flex-col">
        <IconBox>{icon}</IconBox>
        <h2 className="text-lg font-bold mt-3">{title}</h2>
        <p className="text-sm mt-1 leading-snug" style={{ color: D.muted }}>{description}</p>
        <div className="mt-auto pt-4"><Arrow /></div>
      </div>
      <div className="relative sm:w-[46%] h-32 sm:h-auto px-3 py-3 transition-transform duration-500 group-hover:scale-[1.05]" style={{ background: 'radial-gradient(ellipse at 60% 50%, rgba(124,58,237,0.28), transparent 70%)' }}>
        {art}
      </div>
    </Link>
  );
}
