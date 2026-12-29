'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, MessageCircle } from 'lucide-react';
import api from '@/lib/api';
import { D } from '@/lib/dashboardTheme';

interface Stats {
  totals: { views: number; orders: number };
  catalogs: { id: string; title: string; slug: string; isPublished: boolean; viewCount: number; orderCount: number }[];
  days: { day: string; views: number; orders: number }[];
}

const nf = (n: number) => n.toLocaleString('es-MX');
const dayLabel = (d: string) => { const [, m, dd] = d.split('-'); return `${dd}/${m}`; };

export default function EstadisticasPage() {
  const [data, setData] = useState<Stats | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => {
    api.get('/catalogs/stats/summary')
      .then((r: any) => { setData(r.data); setState('ok'); })
      .catch(() => setState('error'));
  }, []);

  const maxDay = data ? Math.max(1, ...data.days.map((d) => d.views)) : 1;
  const last14 = data ? data.days.reduce((a, d) => ({ views: a.views + d.views, orders: a.orders + d.orders }), { views: 0, orders: 0 }) : { views: 0, orders: 0 };
  const rate = data && data.totals.views > 0 ? Math.round((data.totals.orders / data.totals.views) * 100) : 0;

  return (
    <main className="min-h-screen px-4 py-8" style={{ backgroundColor: D.bg, color: D.text }}>
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: D.muted }}>
          <ArrowLeft size={16} />Volver al panel
        </Link>
        <h1 className="text-2xl font-bold mb-1">Estadísticas</h1>
        <p className="text-sm mb-8" style={{ color: D.muted }}>Cuánta gente ve tus catálogos publicados y cuántos te mandan su pedido por WhatsApp.</p>

        {state === 'loading' && <p style={{ color: D.muted }}>Cargando...</p>}
        {state === 'error' && <p className="text-sm text-red-300">No se pudieron cargar las estadísticas. Intenta de nuevo en un momento.</p>}

        {state === 'ok' && data && (
          <div className="space-y-6" data-testid="stats">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border p-4" style={{ borderColor: D.border, backgroundColor: D.card }}>
                <Eye size={18} style={{ color: D.violetBright }} />
                <p className="text-3xl font-extrabold mt-2">{nf(data.totals.views)}</p>
                <p className="text-xs" style={{ color: D.muted }}>Visitas en total</p>
              </div>
              <div className="rounded-2xl border p-4" style={{ borderColor: D.border, backgroundColor: D.card }}>
                <MessageCircle size={18} style={{ color: '#4ADE80' }} />
                <p className="text-3xl font-extrabold mt-2">{nf(data.totals.orders)}</p>
                <p className="text-xs" style={{ color: D.muted }}>Pedidos enviados por WhatsApp</p>
              </div>
              <div className="rounded-2xl border p-4 col-span-2 sm:col-span-1" style={{ borderColor: D.border, backgroundColor: D.card }}>
                <p className="text-3xl font-extrabold mt-7">{rate}%</p>
                <p className="text-xs" style={{ color: D.muted }}>De las visitas terminan en pedido</p>
              </div>
            </div>

            <section className="rounded-2xl border p-5" style={{ borderColor: D.border, backgroundColor: D.card }}>
              <h2 className="font-semibold">Últimos 14 días</h2>
              <p className="text-xs mb-4" style={{ color: D.muted }}>{nf(last14.views)} visitas · {nf(last14.orders)} pedidos</p>
              <div className="flex items-end gap-1 h-32" role="img" aria-label="Visitas por día de los últimos 14 días">
                {data.days.map((d) => (
                  <div key={d.day} className="flex-1 flex flex-col justify-end h-full" title={`${dayLabel(d.day)}: ${d.views} visitas, ${d.orders} pedidos`}>
                    <div className="w-full rounded-t" style={{ height: `${Math.max(d.views ? 6 : 2, (d.views / maxDay) * 100)}%`, background: d.views ? 'linear-gradient(180deg,#A855F7,#7C3AED)' : 'rgba(255,255,255,0.08)' }} />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] mt-1.5" style={{ color: D.muted }}>
                <span>{dayLabel(data.days[0].day)}</span><span>{dayLabel(data.days[data.days.length - 1].day)}</span>
              </div>
              <p className="text-[11px] mt-3" style={{ color: D.muted }}>Los días cuentan con la hora del servidor (UTC), así que pueden cambiar unas horas antes o después que tu hora local.</p>
            </section>

            <section className="rounded-2xl border p-5" style={{ borderColor: D.border, backgroundColor: D.card }}>
              <h2 className="font-semibold mb-3">Por catálogo</h2>
              {data.catalogs.length === 0 ? (
                <p className="text-sm" style={{ color: D.muted }}>Todavía no tienes catálogos. <Link href="/dashboard/catalogos" className="underline">Crea el primero</Link>.</p>
              ) : (
                <ul className="divide-y" style={{ borderColor: D.border }}>
                  {data.catalogs.map((c) => (
                    <li key={c.id} className="py-3 flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{c.title}</p>
                        <p className="text-[11px]" style={{ color: c.isPublished ? '#4ADE80' : D.muted }}>{c.isPublished ? 'Publicado' : 'Sin publicar'}</p>
                      </div>
                      <div className="text-right text-sm shrink-0">
                        <p>{nf(c.viewCount)} <span className="text-[11px]" style={{ color: D.muted }}>visitas</span></p>
                        <p>{nf(c.orderCount)} <span className="text-[11px]" style={{ color: D.muted }}>pedidos</span></p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-[11px] mt-3" style={{ color: D.muted }}>Un "pedido" cuenta cuando tu cliente toca "Enviar pedido por WhatsApp". Es una buena señal, pero no confirma la venta. Las visitas por día empiezan a contarse desde hoy.</p>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
