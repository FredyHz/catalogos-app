import Link from 'next/link';
import { D } from '@/lib/dashboardTheme';
import { CONTACT_EMAIL, LEGAL_UPDATED } from '@/lib/siteInfo';

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
  /** Párrafo final, después de la lista */
  after?: string;
}

// Plantilla común de las páginas legales (misma presentación para privacidad y términos)
export default function LegalPage({ title, intro, sections, other }: { title: string; intro: string; sections: LegalSection[]; other: { href: string; label: string } }) {
  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: D.bg }}>
      <header className="border-b" style={{ borderColor: D.border }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="StyleFreds, inicio">
            <img src="/icons/icon-192.png" alt="" width={32} height={32} className="rounded-lg" />
            <span className="text-lg font-extrabold tracking-tight"><span className="text-white">Style</span><span style={{ color: '#C4B5FD' }}>Freds</span></span>
          </Link>
          <Link href="/" className="text-sm hover:text-white" style={{ color: D.muted }}>← Volver al inicio</Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm" style={{ color: D.muted }}>Última actualización: {LEGAL_UPDATED}</p>
        <p className="mt-6 leading-relaxed" style={{ color: '#D6D3E8' }}>{intro}</p>

        <nav aria-label="Contenido" className="mt-8 rounded-2xl border p-5" style={{ borderColor: D.border, backgroundColor: D.card }}>
          <p className="text-xs font-mono tracking-[0.2em] uppercase mb-3" style={{ color: D.muted }}>En esta página</p>
          <ol className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm list-decimal list-inside">
            {sections.map((s, i) => (
              <li key={i}><a href={`#s${i + 1}`} className="hover:underline" style={{ color: '#C4B5FD' }}>{s.title}</a></li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-9">
          {sections.map((s, i) => (
            <section key={i} id={`s${i + 1}`} className="scroll-mt-6">
              <h2 className="text-xl font-bold">{i + 1}. {s.title}</h2>
              {s.paragraphs?.map((p, k) => <p key={k} className="mt-3 leading-relaxed" style={{ color: '#D6D3E8' }}>{p}</p>)}
              {s.items && (
                <ul className="mt-3 space-y-2 list-disc pl-5" style={{ color: '#D6D3E8' }}>
                  {s.items.map((it, k) => <li key={k} className="leading-relaxed">{it}</li>)}
                </ul>
              )}
              {s.after && <p className="mt-3 leading-relaxed" style={{ color: '#D6D3E8' }}>{s.after}</p>}
            </section>
          ))}
        </div>

        {CONTACT_EMAIL && (
          <p className="mt-12 rounded-2xl border p-5 text-sm" style={{ borderColor: 'rgba(168,85,247,0.4)', backgroundColor: D.violetSoft }}>
            ¿Dudas sobre este texto o sobre tus datos? Escríbenos a{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">{CONTACT_EMAIL}</a>.
          </p>
        )}
      </main>

      <footer className="border-t" style={{ borderColor: D.border }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-3 text-sm" style={{ color: D.muted }}>
          <span>© {new Date().getFullYear()} StyleFreds</span>
          <nav className="flex gap-5" aria-label="Legal">
            <Link href={other.href} className="hover:text-white">{other.label}</Link>
            <Link href="/" className="hover:text-white">Inicio</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
