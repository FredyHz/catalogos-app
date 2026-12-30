'use client';

import Link from 'next/link';
import { ArrowLeft, Check, Clock, GraduationCap, PlayCircle } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { LESSONS, MODULES } from '@/lib/courseData';
import { useCourseProgress } from '@/lib/courseProgress';

export default function AprendePage() {
  const { count, total, isDone } = useCourseProgress();
  const next = LESSONS.find((l) => !isDone(l.id));
  const minutes = LESSONS.reduce((a, l) => a + l.minutes, 0);

  return (
    <main className="min-h-screen px-4 py-8" style={{ backgroundColor: D.bg, color: D.text }}>
      <div className="mx-auto max-w-3xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: D.muted }}>
          <ArrowLeft size={16} />Volver al panel
        </Link>

        <header className="mb-8">
          <span className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: D.violetSoft, color: D.violetBright }}><GraduationCap size={26} /></span>
          <h1 className="text-3xl font-extrabold">Aprende StyleFreds</h1>
          <p className="mt-2" style={{ color: D.muted }}>{total} lecciones cortas, paso a paso, de unos {minutes} minutos en total. Cada una tiene un botón para practicar en la herramienta real.</p>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={total} aria-label="Avance del curso">
              <div className="h-full rounded-full" style={{ width: `${(count / total) * 100}%`, background: 'linear-gradient(90deg,#A855F7,#7C3AED)' }} />
            </div>
            <span className="text-sm font-semibold" data-testid="course-count">{count}/{total}</span>
          </div>
          {next ? (
            <Link href={`/dashboard/aprende/${next.id}`} className="mt-5 inline-flex items-center gap-2 px-5 h-11 rounded-xl text-sm font-bold" style={{ background: 'linear-gradient(135deg,#7C3AED,#A855F7)' }}>
              <PlayCircle size={18} />{count === 0 ? 'Empezar el curso' : `Continuar: ${next.title}`}
            </Link>
          ) : (
            <p className="mt-5 text-sm font-semibold" style={{ color: '#4ADE80' }}>¡Completaste todo el curso! Ya sabes usar StyleFreds de principio a fin.</p>
          )}
        </header>

        <div className="space-y-8">
          {MODULES.map((m, mi) => {
            const lessons = LESSONS.filter((l) => l.module === m.id);
            return (
              <section key={m.id} aria-labelledby={`m-${m.id}`}>
                <h2 id={`m-${m.id}`} className="text-lg font-bold">Módulo {mi + 1} · {m.title}</h2>
                <p className="text-sm mb-3" style={{ color: D.muted }}>{m.blurb}</p>
                <ul className="space-y-2">
                  {lessons.map((l) => {
                    const ok = isDone(l.id);
                    return (
                      <li key={l.id}>
                        <Link href={`/dashboard/aprende/${l.id}`} className="flex items-center gap-3 rounded-xl border p-4 transition hover:border-[#A855F7]/60" style={{ borderColor: D.border, backgroundColor: D.card }}>
                          <span className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold" style={ok ? { backgroundColor: 'rgba(74,222,128,0.2)', color: '#4ADE80' } : { backgroundColor: 'rgba(255,255,255,0.08)', color: D.muted }}>
                            {ok ? <Check size={14} aria-label="Completada" /> : LESSONS.indexOf(l) + 1}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm font-semibold">{l.title}</span>
                            <span className="block text-xs" style={{ color: D.muted }}>{l.summary}</span>
                          </span>
                          <span className="flex items-center gap-1 text-xs shrink-0" style={{ color: D.muted }}><Clock size={12} />{l.minutes} min</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
