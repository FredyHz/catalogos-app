'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Clock, Lightbulb } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { LESSONS, lessonById } from '@/lib/courseData';
import { useCourseProgress } from '@/lib/courseProgress';

export default function LeccionPage() {
  const params = useParams<{ leccion: string }>();
  const lesson = lessonById(params?.leccion || '');
  const { isDone, toggle, ready } = useCourseProgress();

  if (!lesson) {
    return (
      <main className="min-h-screen px-4 py-8" style={{ backgroundColor: D.bg, color: D.text }}>
        <div className="mx-auto max-w-2xl">
          <p>Esa lección no existe.</p>
          <Link href="/dashboard/aprende" className="underline text-sm">Volver al curso</Link>
        </div>
      </main>
    );
  }

  const idx = LESSONS.indexOf(lesson);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const ok = ready && isDone(lesson.id);

  return (
    <main className="min-h-screen px-4 py-8" style={{ backgroundColor: D.bg, color: D.text }}>
      <div className="mx-auto max-w-2xl">
        <Link href="/dashboard/aprende" className="inline-flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: D.muted }}>
          <ArrowLeft size={16} />Todas las lecciones
        </Link>

        <p className="font-mono text-[11px] tracking-[0.2em] uppercase" style={{ color: D.violetBright }}>Lección {idx + 1} de {LESSONS.length}</p>
        <h1 className="text-3xl font-extrabold mt-1">{lesson.title}</h1>
        <p className="mt-2" style={{ color: D.muted }}>{lesson.summary}</p>
        <p className="mt-2 inline-flex items-center gap-1 text-xs" style={{ color: D.muted }}><Clock size={12} />{lesson.minutes} min</p>

        <ol className="mt-8 space-y-4">
          {lesson.steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-2xl border p-4 sm:p-5" style={{ borderColor: D.border, backgroundColor: D.card }}>
              <span className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-bold" style={{ backgroundColor: D.violetSoft, color: D.violetBright }}>{i + 1}</span>
              <div>
                <h2 className="font-semibold">{s.title}</h2>
                <p className="text-sm mt-1 leading-relaxed" style={{ color: D.muted }}>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {lesson.tip && (
          <div className="mt-5 flex gap-3 rounded-2xl border p-4 text-sm" style={{ borderColor: 'rgba(250,204,21,0.3)', backgroundColor: 'rgba(250,204,21,0.06)' }}>
            <Lightbulb size={18} className="shrink-0 mt-0.5" style={{ color: '#FACC15' }} />
            <p style={{ color: '#FDE68A' }}>{lesson.tip}</p>
          </div>
        )}

        <section className="mt-8 rounded-2xl border p-5" style={{ borderColor: 'rgba(168,85,247,0.3)', backgroundColor: D.card }}>
          <h2 className="font-semibold">Ponlo en práctica</h2>
          <p className="text-sm mt-1" style={{ color: D.muted }}>Se aprende más haciéndolo. Abre la herramienta y repite los pasos.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {lesson.practice.map((p) => (
              <Link key={p.href + p.label} href={p.href} className="inline-flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold" style={{ background: 'linear-gradient(135deg,#7C3AED,#A855F7)' }}>
                {p.label} <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            onClick={() => toggle(lesson.id)}
            aria-pressed={ok}
            className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl text-sm font-bold border transition"
            style={ok ? { borderColor: '#4ADE80', color: '#4ADE80', backgroundColor: 'rgba(74,222,128,0.1)' } : { borderColor: D.border }}
          >
            <Check size={16} />{ok ? 'Lección completada' : 'Marcar como completada'}
          </button>
          <div className="flex-1" />
          {prev && <Link href={`/dashboard/aprende/${prev.id}`} className="text-sm hover:underline" style={{ color: D.muted }}>← {prev.title}</Link>}
          {next ? (
            <Link href={`/dashboard/aprende/${next.id}`} className="text-sm font-semibold hover:underline" style={{ color: D.violetBright }}>Siguiente: {next.title} →</Link>
          ) : (
            <Link href="/dashboard/aprende" className="text-sm font-semibold hover:underline" style={{ color: D.violetBright }}>Ver el curso completo →</Link>
          )}
        </div>
      </div>
    </main>
  );
}
