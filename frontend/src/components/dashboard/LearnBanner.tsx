'use client';

import Link from 'next/link';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { LESSONS } from '@/lib/courseData';
import { useCourseProgress } from '@/lib/courseProgress';

// Tarjeta del panel que invita al curso y muestra el avance.
export default function LearnBanner() {
  const { count, total, ready, isDone } = useCourseProgress();
  if (!ready) return null;
  const next = LESSONS.find((l) => !isDone(l.id));
  const finished = count >= total;
  return (
    <section aria-label="Curso" className="mb-10">
      <Link href={next ? `/dashboard/aprende/${next.id}` : '/dashboard/aprende'} className="block rounded-2xl border p-5 sm:p-6 transition hover:brightness-110" style={{ borderColor: 'rgba(168,85,247,0.3)', backgroundColor: D.card }}>
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: D.violetSoft, color: D.violetBright }}><GraduationCap size={24} /></span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold">{finished ? '¡Terminaste el curso!' : count === 0 ? 'Aprende a usar StyleFreds' : 'Sigue con tu curso'}</p>
            <p className="text-sm truncate" style={{ color: D.muted }}>
              {finished ? 'Puedes repasar cualquier lección cuando quieras.' : next ? `Siguiente: ${next.title} · ${next.minutes} min` : ''}
            </p>
            <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.08)' }} role="progressbar" aria-valuenow={count} aria-valuemin={0} aria-valuemax={total} aria-label="Avance del curso">
              <div className="h-full rounded-full" style={{ width: `${(count / total) * 100}%`, background: 'linear-gradient(90deg,#A855F7,#7C3AED)' }} />
            </div>
          </div>
          <span className="hidden sm:flex items-center gap-1 text-sm font-semibold shrink-0" style={{ color: D.violetBright }}>{count}/{total} <ArrowRight size={16} /></span>
        </div>
      </Link>
    </section>
  );
}
