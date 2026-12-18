'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Palette, BookOpen, Share2, X, Loader2, ArrowRight } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { SAMPLES, SampleKind, createSampleCatalog } from '@/lib/sampleCatalog';
import type { BrandKit } from '@/lib/templateLibrary/brand';

export interface GuideState {
  hasBrand: boolean;
  catalogCount: number;
  anyPublished: boolean;
  /** Catálogo más reciente (para el paso de publicar). */
  lastCatalogId: string | null;
  brand: BrandKit | null;
}

const KEY = 'sf-guide-hidden';

// Guía de inicio: 3 pasos reales (se marcan solos según lo que el usuario ya hizo) y un catálogo de ejemplo con un clic.
export default function GettingStarted({ state }: { state: GuideState }) {
  const router = useRouter();
  const [hidden, setHidden] = useState(true); // empieza oculta para que no parpadee antes de leer localStorage
  const [kind, setKind] = useState<SampleKind>('comida');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    try { setHidden(localStorage.getItem(KEY) === '1'); } catch { setHidden(false); }
  }, []);

  const done = [state.hasBrand, state.catalogCount > 0, state.anyPublished];
  const doneCount = done.filter(Boolean).length;
  if (hidden || doneCount === 3) return null;

  const hide = () => { setHidden(true); try { localStorage.setItem(KEY, '1'); } catch { /* sin almacenamiento: solo se oculta ahora */ } };

  const makeSample = async () => {
    setBusy(true); setError('');
    try {
      const id = await createSampleCatalog(kind, state.brand);
      router.push(`/dashboard/catalogos/editor?id=${id}`);
    } catch {
      setError('No se pudo crear el catálogo de ejemplo. Revisa tu conexión e inténtalo de nuevo.');
      setBusy(false);
    }
  };

  const stepBox = (i: number) => (
    <span className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold border"
      style={done[i] ? { background: '#16A34A', borderColor: '#16A34A' } : { borderColor: 'rgba(255,255,255,0.25)', color: D.muted }}>
      {done[i] ? <Check size={15} /> : i + 1}
    </span>
  );
  const title = (i: number, text: string) => (
    <span className="font-semibold" style={done[i] ? { color: D.muted, textDecoration: 'line-through' } : undefined}>{text}</span>
  );

  return (
    <section aria-label="Guía de inicio" className="sf-rise mb-10 rounded-[20px] border p-5 sm:p-6"
      style={{ borderColor: 'rgba(168,85,247,0.4)', background: 'linear-gradient(120deg, rgba(124,58,237,0.22), rgba(26,30,46,0.95) 55%)', animationDelay: '40ms' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.25em] uppercase mb-1" style={{ color: D.violetBright }}>Empieza aquí</p>
          <h2 className="text-xl sm:text-2xl font-extrabold">Tu primer catálogo en 3 pasos</h2>
          <p className="text-sm mt-1" style={{ color: D.muted }}>Llevas {doneCount} de 3. Son pocos minutos y puedes cambiarlo todo después.</p>
        </div>
        <button onClick={hide} title="Ocultar esta guía" aria-label="Ocultar esta guía" className="p-2 rounded-lg hover:bg-white/10 shrink-0" style={{ color: D.muted }}>
          <X size={18} />
        </button>
      </div>

      <div className="mt-3 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(doneCount / 3) * 100}%`, background: 'linear-gradient(90deg,#7C3AED,#C084FC)' }} />
      </div>

      <ol className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Paso 1 */}
        <li className="rounded-2xl border p-4 flex flex-col" style={{ borderColor: D.border, backgroundColor: 'rgba(13,15,23,0.55)' }}>
          <div className="flex items-center gap-3">{stepBox(0)}{title(0, 'Pon tu marca')}<Palette size={16} className="ml-auto" style={{ color: D.muted }} /></div>
          <p className="text-sm mt-2 flex-1" style={{ color: D.muted }}>Sube tu logo y elige tus colores y tu WhatsApp. Todos tus diseños los usarán solos.</p>
          <Link href="/dashboard/marca" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline" style={{ color: '#C4B5FD' }}>
            {done[0] ? 'Revisar mi marca' : 'Configurar mi marca'} <ArrowRight size={15} />
          </Link>
        </li>

        {/* Paso 2 */}
        <li className="rounded-2xl border p-4 flex flex-col" style={{ borderColor: done[1] ? D.border : 'rgba(168,85,247,0.5)', backgroundColor: 'rgba(13,15,23,0.55)' }}>
          <div className="flex items-center gap-3">{stepBox(1)}{title(1, 'Crea tu catálogo')}<BookOpen size={16} className="ml-auto" style={{ color: D.muted }} /></div>
          {done[1] ? (
            <>
              <p className="text-sm mt-2 flex-1" style={{ color: D.muted }}>Ya tienes {state.catalogCount === 1 ? 'un catálogo' : `${state.catalogCount} catálogos`}. Agrega tus productos y fotos reales.</p>
              <Link href="/dashboard/catalogos" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline" style={{ color: '#C4B5FD' }}>Ver mis catálogos <ArrowRight size={15} /></Link>
            </>
          ) : (
            <>
              <p className="text-sm mt-2" style={{ color: D.muted }}>¿Qué vendes? Te armamos un ejemplo listo para cambiar por tus productos.</p>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de negocio">
                {(Object.keys(SAMPLES) as SampleKind[]).map((k) => (
                  <button key={k} role="radio" aria-checked={kind === k} onClick={() => setKind(k)} disabled={busy}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
                    style={kind === k ? { backgroundColor: D.violet, borderColor: D.violetBright } : { borderColor: 'rgba(255,255,255,0.2)', color: D.muted }}>
                    {SAMPLES[k].emoji} {SAMPLES[k].label}
                  </button>
                ))}
              </div>
              <button onClick={makeSample} disabled={busy}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-70"
                style={{ background: 'linear-gradient(135deg,#8B5CF6,#6D28D9)' }}>
                {busy ? <><Loader2 size={16} className="animate-spin" /> Armando tu catálogo…</> : 'Crear catálogo de ejemplo'}
              </button>
              <Link href="/dashboard/catalogos" className="mt-2 text-xs text-center hover:underline" style={{ color: D.muted }}>o empezar desde cero</Link>
              {error && <p role="alert" className="mt-2 text-xs" style={{ color: '#FCA5A5' }}>{error}</p>}
            </>
          )}
        </li>

        {/* Paso 3 */}
        <li className="rounded-2xl border p-4 flex flex-col" style={{ borderColor: D.border, backgroundColor: 'rgba(13,15,23,0.55)' }}>
          <div className="flex items-center gap-3">{stepBox(2)}{title(2, 'Publícalo y compártelo')}<Share2 size={16} className="ml-auto" style={{ color: D.muted }} /></div>
          <p className="text-sm mt-2 flex-1" style={{ color: D.muted }}>Cuando esté listo, pulsa Publicar y manda el enlace por WhatsApp. Tus clientes podrán hacerte pedidos.</p>
          {state.lastCatalogId ? (
            <Link href={`/dashboard/catalogos/editor?id=${state.lastCatalogId}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline" style={{ color: '#C4B5FD' }}>
              Abrir mi catálogo <ArrowRight size={15} />
            </Link>
          ) : (
            <span className="mt-3 text-xs" style={{ color: D.muted }}>Disponible después del paso 2.</span>
          )}
        </li>
      </ol>
    </section>
  );
}
