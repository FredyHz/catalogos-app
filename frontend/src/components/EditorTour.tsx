'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { T } from '@/lib/editorTheme';

export interface TourStep {
  /** Valor del atributo data-tour del elemento a señalar. Sin target, el paso sale al centro. */
  target?: string;
  title: string;
  text: string;
}

const EVENT = 'sf-tour-start';
const storageKey = (id: string) => `sf-tour-${id}`;

/** Abre la guía de nuevo desde cualquier botón de ayuda. */
export function startTour(id: string) {
  try { window.dispatchEvent(new CustomEvent(EVENT, { detail: id })); } catch { /* sin eventos: no hay guía */ }
}

// Si hay varios elementos con el mismo data-tour (versión escritorio y celular), se usa el que se ve.
function findTarget(name?: string): HTMLElement | null {
  if (!name) return null;
  const list = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`));
  return list.find((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }) || null;
}

interface Box { x: number; y: number; w: number; h: number }
const PAD = 6;
const GAP = 14;

// Recorrido de bienvenida: se muestra solo la primera vez y se puede saltar o volver a abrir.
export default function EditorTour({ id, steps }: { id: string; steps: TourStep[] }) {
  const [active, setActive] = useState<TourStep[] | null>(null);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const goRef = useRef<() => void>(() => {});

  const begin = useCallback(() => {
    // Solo entran los pasos cuyo elemento existe y se ve (en el celular algunos no están)
    const usable = steps.filter((s) => !s.target || findTarget(s.target));
    if (usable.length === 0) return;
    setI(0);
    setActive(usable);
  }, [steps]);

  const finish = useCallback(() => {
    setActive(null);
    try { localStorage.setItem(storageKey(id), '1'); } catch { /* no se pudo recordar: saldrá otra vez */ }
  }, [id]);

  // Primera vez: arranca sola, un momento después de abrir el editor
  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(storageKey(id)) === '1'; } catch { /* sin almacenamiento */ }
    if (seen) return;
    const t = setTimeout(begin, 1400);
    return () => clearTimeout(t);
  }, [id, begin]);

  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent).detail === id) begin(); };
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, [id, begin]);

  const step = active ? active[i] : null;

  // Mide el elemento señalado y coloca la tarjeta junto a él (se recalcula si cambia el tamaño de la pantalla)
  useLayoutEffect(() => {
    if (!step) return;
    const place = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const el = findTarget(step.target);
      const c = card.current;
      const cw = c?.offsetWidth || 320, ch = c?.offsetHeight || 180;
      if (!el) { setBox(null); setPos({ left: (vw - cw) / 2, top: Math.max(16, (vh - ch) / 2) }); return; }
      const r = el.getBoundingClientRect();
      const b: Box = { x: Math.max(0, r.left - PAD), y: Math.max(0, r.top - PAD), w: Math.min(vw, r.width + PAD * 2), h: Math.min(vh, r.height + PAD * 2) };
      setBox(b);
      const clampX = (x: number) => Math.min(Math.max(12, x), vw - cw - 12);
      const clampY = (y: number) => Math.min(Math.max(12, y), vh - ch - 12);
      const narrowTall = b.w < 150 && b.h > vh * 0.35;
      const huge = b.w > vw * 0.55 && b.h > vh * 0.45;
      if (narrowTall && b.x + b.w + GAP + cw <= vw) setPos({ left: b.x + b.w + GAP, top: clampY(b.y + 24) });
      else if (huge) setPos({ left: clampX((vw - cw) / 2), top: clampY(vh - ch - 90) });
      else if (b.y + b.h + GAP + ch <= vh) setPos({ left: clampX(b.x + b.w / 2 - cw / 2), top: b.y + b.h + GAP });
      else if (b.y - GAP - ch >= 0) setPos({ left: clampX(b.x + b.w / 2 - cw / 2), top: b.y - GAP - ch });
      else setPos({ left: clampX((vw - cw) / 2), top: clampY(vh / 2 - ch / 2) });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [step, i]);

  useEffect(() => { if (step) nextBtn.current?.focus(); }, [step, i]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goRef.current(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setI((n) => Math.max(0, n - 1)); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, finish]);

  if (!active || !step) return null;
  const last = i === active.length - 1;
  const go = () => (last ? finish() : setI(i + 1));
  goRef.current = go;

  return (
    <div className="fixed inset-0 z-[300]" role="dialog" aria-modal="true" aria-labelledby="sf-tour-title">
      {/* Capa que atrapa los clics para que no se toque el editor sin querer durante la guía */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} style={box ? undefined : { backgroundColor: 'rgba(5,6,12,0.72)' }} />
      {box && (
        <div
          className="absolute rounded-xl pointer-events-none transition-all duration-300"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h, boxShadow: '0 0 0 9999px rgba(5,6,12,0.72), 0 0 0 2px #A855F7, 0 0 24px 2px rgba(168,85,247,0.55)' }}
        />
      )}
      <div
        ref={card}
        className="absolute rounded-2xl border p-4 shadow-2xl"
        style={{
          left: pos?.left ?? 12, top: pos?.top ?? 12, width: 'min(320px, calc(100vw - 24px))', visibility: pos ? 'visible' : 'hidden',
          backgroundColor: T.panel, borderColor: 'rgba(168,85,247,0.5)', color: T.text,
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-mono tracking-widest uppercase" style={{ color: '#C4B5FD' }}>Paso {i + 1} de {active.length}</span>
          <button onClick={finish} className="text-xs underline-offset-2 hover:underline" style={{ color: T.textMuted }}>Saltar guía</button>
        </div>
        <h2 id="sf-tour-title" className="text-base font-bold">{step.title}</h2>
        <p className="text-sm mt-1 leading-snug" style={{ color: T.textMuted }}>{step.text}</p>
        <div className="flex items-center justify-between mt-4">
          <div className="flex gap-1.5" aria-hidden>
            {active.map((_, n) => <span key={n} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: n === i ? '#A855F7' : 'rgba(255,255,255,0.25)' }} />)}
          </div>
          <div className="flex gap-2">
            {i > 0 && <button onClick={() => setI(i - 1)} className="px-3 py-1.5 rounded-lg text-sm border" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>Atrás</button>}
            <button ref={nextBtn} onClick={go} className="px-4 py-1.5 rounded-lg text-sm font-semibold" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>
              {last ? '¡Entendido!' : 'Siguiente'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
