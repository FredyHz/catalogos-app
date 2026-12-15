// Fondo ambiental del panel: degradados violetas que se mueven muy despacio (sin JavaScript).
import { D } from '@/lib/dashboardTheme';

export default function DashboardBackground({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden" style={{ backgroundColor: D.bg, color: D.text }}>
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="sf-drift absolute -top-40 -left-32 w-[620px] h-[620px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.28), transparent 65%)' }} />
        <div className="sf-drift-b absolute top-1/3 -right-40 w-[700px] h-[700px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.20), transparent 65%)' }} />
        <div className="sf-drift absolute -bottom-52 left-1/4 w-[640px] h-[640px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(79,70,229,0.18), transparent 65%)' }} />
        <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black, transparent 80%)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 80%)' }} />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
