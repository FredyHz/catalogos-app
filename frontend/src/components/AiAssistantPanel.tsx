'use client';

import { useEffect, useRef, useState } from 'react';
import { Sparkles, Undo2, Loader2, Send } from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';
import { applyAiOps, summarizeForAi, AiOp } from '@/lib/aiOps';

interface Props {
  elements: any[];
  canvas: { w: number; h: number };
  background?: string;
  selectedId?: string | null;
  brandFont?: string;
  fonts: string[];
  /** El editor reemplaza sus elementos (y el fondo, si cambió) */
  onApply: (elements: any[], background?: string) => void;
}

const IDEAS = [
  'Haz el título más grande y en negritas',
  'Cambia los colores a tonos más cálidos',
  'Pon una tipografía más elegante',
  'Centra todos los textos',
  'Agrega un texto de oferta abajo',
];

// Panel "Asistente": la persona escribe qué quiere y la IA propone los cambios
export default function AiAssistantPanel({ elements, canvas, background, selectedId, brandFont, fonts, onApply }: Props) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<{ ok: boolean; text: string } | null>(null);
  const [usage, setUsage] = useState<{ used: number; limit: number; remaining: number; enabled: boolean } | null>(null);
  const undoRef = useRef<{ elements: any[]; background?: string } | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  useEffect(() => {
    api.get('/ai/usage').then((r) => setUsage(r.data)).catch(() => setUsage(null));
  }, []);

  const run = async () => {
    const instruction = text.trim();
    if (instruction.length < 2 || busy) return;
    setBusy(true);
    setReply(null);
    try {
      const sel = selectedId && elements.some((e) => e.id === selectedId) ? ` (El usuario tiene seleccionado el elemento con id ${selectedId}.)` : '';
      const res = await api.post('/ai/edit', {
        instruction: (instruction + sel).slice(0, 500),
        canvas,
        background: background || null,
        elements: summarizeForAi(elements),
      });
      const ops: AiOp[] = res.data.ops || [];
      const out = applyAiOps(elements, ops, { w: canvas.w, h: canvas.h, fonts, brandFont });
      if (!out.changed) {
        setReply({ ok: false, text: 'La IA no propuso cambios que se puedan aplicar. Prueba con otra instrucción.' });
      } else {
        undoRef.current = { elements, background };
        setCanUndo(true);
        onApply(out.elements, out.background);
        setReply({ ok: true, text: res.data.message || 'Listo, apliqué los cambios.' });
        setText('');
      }
      setUsage((u) => (u ? { ...u, used: u.used + 1, remaining: typeof res.data.remaining === 'number' ? res.data.remaining : Math.max(0, u.remaining - 1) } : u));
    } catch (e: any) {
      setReply({ ok: false, text: e?.response?.data?.error || 'No se pudo conectar con el asistente.' });
    } finally {
      setBusy(false);
    }
  };

  const undo = () => {
    const prev = undoRef.current;
    if (!prev) return;
    onApply(prev.elements, prev.background);
    undoRef.current = null;
    setCanUndo(false);
    setReply({ ok: true, text: 'Deshice el último cambio de la IA.' });
  };

  const off = usage && !usage.enabled;
  const empty = usage && usage.remaining <= 0;

  return (
    <div className="space-y-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1B5] mb-2 flex items-center gap-1.5"><Sparkles size={13} /> Asistente de diseño</h3>
      <p className="text-xs leading-snug" style={{ color: T.textMuted }}>
        Escribe qué quieres cambiar en esta página y la IA lo hace por ti. Puedes seleccionar un elemento antes para que se enfoque en él.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run(); }}
        maxLength={400}
        rows={4}
        disabled={busy || !!off || !!empty}
        placeholder="Ej. Pon el título en verde y agrega un texto de oferta abajo"
        className="w-full rounded-lg border px-3 py-2 text-sm resize-none focus:outline-none focus:border-[#7C3AED]"
        style={{ backgroundColor: T.bg, borderColor: T.border, color: T.text }}
        aria-label="Instrucción para la IA"
      />

      <button onClick={run} disabled={busy || text.trim().length < 2 || !!off || !!empty}
        className="w-full px-3 py-2.5 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
        style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>
        {busy ? <><Loader2 size={16} className="animate-spin" /> Pensando…</> : <><Send size={15} /> Aplicar con IA</>}
      </button>

      {canUndo && (
        <button onClick={undo} className={`${ui.ghostBtn} w-full flex items-center justify-center gap-2`}><Undo2 size={15} /> Deshacer el último cambio de la IA</button>
      )}

      {reply && (
        <div className="rounded-lg px-3 py-2 text-xs leading-snug" style={{ backgroundColor: reply.ok ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)', color: reply.ok ? '#6EE7B7' : '#FCA5A5' }}>{reply.text}</div>
      )}

      {off && <div className="rounded-lg px-3 py-2 text-xs" style={{ backgroundColor: 'rgba(251,191,36,0.12)', color: '#FCD34D' }}>El asistente todavía no está activado en este servidor.</div>}
      {empty && !off && <div className="rounded-lg px-3 py-2 text-xs" style={{ backgroundColor: 'rgba(251,191,36,0.12)', color: '#FCD34D' }}>Ya usaste tus {usage!.limit} peticiones de IA de este mes.</div>}

      <div>
        <p className="text-[11px] mb-1.5" style={{ color: T.textMuted }}>Ideas para probar</p>
        <div className="flex flex-wrap gap-1.5">
          {IDEAS.map((i) => (
            <button key={i} onClick={() => setText(i)} disabled={busy} className="text-[11px] px-2 py-1 rounded-full border hover:bg-white/10 text-left" style={{ borderColor: T.border, color: T.text }}>{i}</button>
          ))}
        </div>
      </div>

      {usage && usage.enabled && <p className="text-[11px]" style={{ color: T.textMuted }}>Te quedan {Math.max(0, usage.remaining)} de {usage.limit} peticiones de IA este mes.</p>}
      <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>La IA puede equivocarse: revisa el resultado. Si algo no te gusta, usa Deshacer.</p>
    </div>
  );
}
