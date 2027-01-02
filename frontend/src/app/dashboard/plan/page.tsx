'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowLeft, Check, Crown, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { D } from '@/lib/dashboardTheme';
import { usePlan, refreshPlan } from '@/lib/plan';

const fmtDate = (s: string) => new Date(s).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

function Bar({ label, used, max }: { label: string; used: number; max: number }) {
  const pct = Math.min(100, Math.round((used / Math.max(1, max)) * 100));
  const big = max >= 1000;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1" style={{ color: D.muted }}>
        <span>{label}</span><span>{used}{big ? '' : ` de ${max}`}</span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}>
        <div className="h-full rounded-full" style={{ width: big ? '8%' : `${pct}%`, backgroundColor: pct >= 100 && !big ? '#F87171' : D.violetBright }} />
      </div>
    </div>
  );
}

function PlanInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { status, isPro } = usePlan();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const verified = useRef(false);

  // Al volver de Mercado Pago se confirma el pago (sin esperar el aviso automatico)
  useEffect(() => {
    const pago = params.get('pago');
    if (!pago || verified.current) return;
    verified.current = true;
    const pid = params.get('payment_id') || params.get('collection_id') || '';
    (async () => {
      if (pago === 'ok' && pid) {
        setBusy(true);
        try {
          const r = await api.post('/billing/verify', { paymentId: pid });
          await refreshPlan();
          setNotice(r.data.result === 'ignored'
            ? { text: 'Todavía no vemos tu pago aprobado. Si ya pagaste, espera unos minutos y recarga esta página.', ok: false }
            : { text: '¡Listo! Tu plan PRO ya está activo. Gracias por apoyar a StyleFreds.', ok: true });
        } catch {
          setNotice({ text: 'No pudimos confirmar tu pago ahora. Si ya pagaste, espera unos minutos y recarga.', ok: false });
        } finally { setBusy(false); }
      } else if (pago === 'pendiente') {
        setNotice({ text: 'Tu pago está pendiente (por ejemplo, un pago en OXXO). Cuando se acredite, tu plan PRO se activa solo.', ok: true });
      } else {
        setNotice({ text: 'El pago no se completó. No se te cobró nada. Puedes intentarlo de nuevo.', ok: false });
      }
      router.replace('/dashboard/plan');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buy = async () => {
    setBusy(true); setNotice(null);
    try {
      const r = await api.post('/billing/checkout');
      window.location.assign(r.data.url);
    } catch (e: any) {
      setNotice({ text: e?.response?.data?.error || 'No se pudo iniciar el pago. Inténtalo de nuevo.', ok: false });
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen px-4 py-8" style={{ backgroundColor: D.bg, color: D.text }}>
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: D.muted }}>
          <ArrowLeft size={16} />Volver al panel
        </Link>
        <h1 className="text-2xl font-bold mb-1">Mi plan</h1>
        <p className="text-sm mb-6" style={{ color: D.muted }}>Empieza gratis. Si necesitas más, el PRO se paga una sola vez.</p>

        {notice && <p role="status" className="rounded-xl border px-4 py-3 text-sm mb-5" style={{ borderColor: notice.ok ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.4)', backgroundColor: notice.ok ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)' }}>{notice.text}</p>}

        {!status ? (
          <div className="flex items-center gap-2 text-sm" style={{ color: D.muted }}><Loader2 size={16} className="animate-spin" />Cargando…</div>
        ) : (
          <>
            <section className="rounded-2xl border p-5 mb-5" style={{ borderColor: D.border, backgroundColor: D.card }}>
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider" style={{ color: D.muted }}>Tu plan ahora</p>
                  <p className="text-xl font-bold flex items-center gap-2">{isPro && <Crown size={18} color="#FBBF24" />}{isPro ? 'PRO' : 'Gratis'}</p>
                  {isPro && status.proUntil && <p className="text-xs mt-0.5" style={{ color: D.muted }}>Activo hasta el {fmtDate(status.proUntil)}</p>}
                  {isPro && status.lifetime && <p className="text-xs mt-0.5" style={{ color: D.muted }}>Sin fecha de vencimiento</p>}
                  {status.expired && <p className="text-xs mt-0.5 text-amber-300">Tu plan PRO venció. Tus diseños siguen guardados.</p>}
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Bar label="Catálogos" used={status.usage.catalogs} max={status.limits.catalogs} />
                <Bar label="Posters y anuncios" used={status.usage.posters} max={status.limits.posters} />
                <Bar label="Imágenes en tu galería" used={status.usage.images} max={status.limits.images} />
                <Bar label="Usos de IA este mes" used={status.usage.ai} max={status.limits.ai} />
              </div>
            </section>

            <section className="rounded-2xl border p-5 sm:p-6" style={{ borderColor: 'rgba(168,85,247,0.5)', background: 'linear-gradient(160deg,#241a45,#1A1E2E)' }}>
              <div className="flex items-end justify-between flex-wrap gap-2 mb-1">
                <h2 className="text-lg font-bold flex items-center gap-2"><Crown size={18} color="#FBBF24" />StyleFreds PRO</h2>
                <p><span className="text-3xl font-extrabold">${status.price}</span> <span className="text-sm" style={{ color: D.muted }}>MXN · pago único por {status.days >= 360 ? '1 año' : `${status.days} días`}</span></p>
              </div>
              <ul className="mt-4 space-y-2">
                {status && [
                  `Catálogos y posters sin tope (gratis: ${status.free.catalogs} catálogos y ${status.free.posters} posters)`,
                  `Asistente de IA: ${status.pro.ai} usos al mes (gratis: ${status.free.ai})`,
                  `Galería de ${status.pro.images} imágenes (gratis: ${status.free.images})`,
                  'Tus catálogos públicos sin “Hecho con StyleFreds”',
                  'Plantillas de temporada y formas exclusivas (flechas y símbolos)',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-sm"><Check size={16} className="mt-0.5 shrink-0" color="#4ADE80" />{t}</li>
                ))}
              </ul>
              <button onClick={buy} disabled={busy || !status.paymentsEnabled} className="mt-5 w-full h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition hover:brightness-110 disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#7C3AED,#9333EA)' }}>
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Crown size={16} />}
                {isPro ? 'Renovar / agregar otro año' : 'Pasarme a PRO'}
              </button>
              {!status.paymentsEnabled && <p className="text-xs mt-2 text-amber-300">Los pagos todavía no están activados.</p>}
              <p className="text-xs mt-3" style={{ color: D.muted }}>
                Pagas en Mercado Pago con tarjeta, OXXO o transferencia. No se renueva solo: al terminar el periodo vuelves al plan gratis y tus diseños se conservan. Si ya tienes PRO, el tiempo nuevo se suma al final.
              </p>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default function PlanPage() {
  return <Suspense fallback={null}><PlanInner /></Suspense>;
}
