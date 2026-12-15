'use client';

import { Component, ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileImage, Plus } from 'lucide-react';
import { D, cardBg } from '@/lib/dashboardTheme';
import { TemplateCanvas } from '@/components/TemplateThumb';
import { ensureFont, subscribeFonts, usedFonts } from '@/lib/fontLoader';

export interface RecentItem {
  id: string;
  kind: 'Poster' | 'Anuncio' | 'Catálogo';
  title: string;
  updatedAt: string;
  href: string;
  elements: any[] | null;
  bg: any;
  w: number;
  h: number;
  imageUrl?: string | null;
}

class Safe extends Component<{ children: ReactNode; fallback: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? this.props.fallback : this.props.children; }
}

export function timeAgo(iso: string): string {
  const d = new Date(iso);
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'Hace un momento';
  if (min < 60) return `Hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `Hace ${h} ${h === 1 ? 'hora' : 'horas'}`;
  const days = Math.round(h / 24);
  if (days < 7) return `Hace ${days} ${days === 1 ? 'día' : 'días'}`;
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
}

function Thumb({ it, width }: { it: RecentItem; width: number }) {
  const [, tick] = useState(0);
  useEffect(() => {
    if (!it.elements) return;
    usedFonts(it.elements as any).forEach((_u, name) => { void ensureFont(name, { preview: true }); });
    return subscribeFonts(() => tick((t) => t + 1));
  }, [it.elements]);
  const box = { width, height: Math.round(width * 0.75) };
  const k = Math.min(box.width / it.w, box.height / it.h);
  const tw = Math.round(it.w * k);
  const empty = <div className="flex items-center justify-center rounded-md" style={{ ...box, backgroundColor: '#242a42', color: D.muted }}><FileImage size={22} /></div>;
  if (!it.elements || it.elements.length === 0) {
    return it.imageUrl ? <img src={it.imageUrl} alt="" className="rounded-md object-cover" style={box} /> : empty;
  }
  return (
    <div className="flex items-center justify-center" style={box}>
      <Safe fallback={empty}>
        <TemplateCanvas elements={it.elements as any} bg={it.bg || { fill: '#ffffff' }} w={it.w} h={it.h} width={tw} style={{ borderRadius: 6, boxShadow: '0 4px 14px rgba(0,0,0,0.5)' }} />
      </Safe>
    </div>
  );
}

export default function RecentDesigns({ items, loading }: { items: RecentItem[]; loading: boolean }) {
  const [all, setAll] = useState(false);
  const shown = items.slice(0, all ? 9 : 3);
  return (
    <section className="sf-rise rounded-[20px] border p-5 h-full flex flex-col" style={{ background: cardBg, borderColor: D.border, boxShadow: D.shadow, animationDelay: '300ms' }} aria-labelledby="recientes">
      <div className="flex items-center justify-between mb-4">
        <h2 id="recientes" className="text-lg font-bold">Tus diseños recientes</h2>
        {items.length > 3 && (
          <button onClick={() => setAll((v) => !v)} className="text-sm font-medium flex items-center gap-1 transition hover:text-white" style={{ color: D.violetBright }}>
            {all ? 'Ver menos' : 'Ver todos'}<ArrowRight size={14} />
          </button>
        )}
      </div>

      {loading && (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-[88px] rounded-xl animate-pulse" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }} />)}
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3" style={{ backgroundColor: D.violetSoft }}><Plus size={24} color={D.violetBright} /></div>
          <p className="font-semibold">Aún no tienes diseños</p>
          <p className="text-sm mt-1 mb-4 max-w-[240px]" style={{ color: D.muted }}>Crea tu primer diseño y aquí aparecerá para que lo continúes cuando quieras.</p>
          <Link href="/dashboard/editor?plantillas=1" className="h-10 px-5 rounded-full text-sm font-semibold flex items-center transition hover:brightness-110" style={{ background: 'linear-gradient(135deg,#8B5CF6,#5B21B6)' }}>Crear mi primer diseño</Link>
        </div>
      )}

      {!loading && items.length > 0 && (
        <ul className="space-y-3">
          {shown.map((it) => (
            <li key={`${it.kind}-${it.id}`}>
              <Link href={it.href} className="group flex items-center gap-4 rounded-xl p-2.5 border transition hover:-translate-y-0.5 hover:border-[#A855F7]/60 hover:bg-white/[0.04]" style={{ borderColor: D.border }}>
                <Thumb it={it} width={96} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate">{it.title || 'Sin título'}</p>
                  <p className="text-xs mt-0.5" style={{ color: D.muted }}>{it.kind} · {timeAgo(it.updatedAt)}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-medium mt-2 px-2.5 py-1 rounded-full" style={{ backgroundColor: D.violetSoft, color: '#DDD6FE' }}>
                    Continuar editando<ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
