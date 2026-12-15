import { D } from '@/lib/dashboardTheme';

export default function DashboardWelcome() {
  return (
    <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
      <div className="sf-rise">
        <p className="font-mono text-[11px] tracking-[0.25em] uppercase mb-3" style={{ color: D.violetBright }}>Panel de control</p>
        <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.1] tracking-tight">
          ¿Qué quieres{' '}
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg,#C084FC,#7C3AED 60%,#6366F1)' }}>CREAR</span>{' '}
          hoy?
        </h1>
        <p className="mt-3 text-base sm:text-lg" style={{ color: D.muted }}>Convierte tus ideas en diseños profesionales en solo unos clics.</p>
      </div>
      <div className="sf-rise lg:text-right" style={{ animationDelay: '120ms' }}>
        <p className="text-2xl sm:text-3xl italic font-semibold tracking-wide" style={{ fontFamily: '"Playfair Display", Georgia, serif', color: '#E9D5FF' }}>
          “Diseña. Publica. Crece.”
        </p>
        <span className="inline-block mt-2 h-[3px] w-24 rounded-full" style={{ background: 'linear-gradient(90deg,#7C3AED,#C084FC)', boxShadow: '0 0 14px rgba(168,85,247,0.8)' }} />
      </div>
    </section>
  );
}
