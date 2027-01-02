'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Download, Bell, ChevronDown, LogOut, Menu, Palette, X, Globe, CheckCircle2, UserCog, Crown } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { useInstallApp, InstallAppDialog } from '@/components/landing/InstallAppButton';
import { usePlan } from '@/lib/plan';

export interface Notice { id: string; text: string; href: string }
export interface HeaderBrand { businessName?: string | null; logoUrl?: string | null }

interface MenuItem { label: string; hint: string; href: string }
const MENUS: { id: string; label: string; items: MenuItem[] }[] = [
  { id: 'plantillas', label: 'Plantillas', items: [
    { label: 'Explorar plantillas', hint: '113 diseños listos para usar', href: '/dashboard/editor?plantillas=1' },
    { label: 'Posters', hint: 'Tus posters guardados', href: '/dashboard/posters' },
    { label: 'Anuncios', hint: 'Tus anuncios guardados', href: '/dashboard/anuncios' },
    { label: 'Catálogos', hint: 'Plantillas de página y productos', href: '/dashboard/catalogos' },
  ] },
  { id: 'herramientas', label: 'Herramientas', items: [
    { label: 'Editor en blanco', hint: 'Empieza desde cero', href: '/dashboard/editor' },
    { label: 'Editar fotos', hint: 'Filtros, recorte y quitar fondo', href: '/dashboard/fotos' },
    { label: 'Collage de fotos', hint: 'Junta varias fotos en una sola forma', href: '/dashboard/collage' },
    { label: 'Mi Marca', hint: 'Logo, colores y tipografía', href: '/dashboard/marca' },
  ] },
  { id: 'recursos', label: 'Recursos', items: [
    { label: 'Curso: aprende StyleFreds', hint: 'Lecciones cortas paso a paso', href: '/dashboard/aprende' },
    { label: 'Publicaciones', hint: 'Lo que ya compartiste', href: '/dashboard/publicaciones' },
    { label: 'Estadísticas', hint: 'Visitas y pedidos de tus catálogos', href: '/dashboard/estadisticas' },
    { label: 'Mis posters', hint: 'Todos tus posters', href: '/dashboard/posters' },
    { label: 'Mis anuncios', hint: 'Todos tus anuncios', href: '/dashboard/anuncios' },
    { label: 'Mis catálogos', hint: 'Todos tus catálogos', href: '/dashboard/catalogos' },
  ] },
];

function Pop({ children, align = 'left' }: { children: React.ReactNode; align?: 'left' | 'right' }) {
  return (
    <div className={`sf-pop absolute top-full mt-2 ${align === 'right' ? 'right-0' : 'left-0'} min-w-[240px] rounded-2xl border p-2 z-50`}
      style={{ backgroundColor: '#161A2A', borderColor: 'rgba(168,85,247,0.3)', boxShadow: '0 20px 50px -10px rgba(0,0,0,0.7)' }} role="menu">
      {children}
    </div>
  );
}

export default function DashboardHeader({ brand, notices }: { brand: HeaderBrand | null; notices: Notice[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const app = useInstallApp();
  const { isPro } = usePlan();

  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(null); setMobile(false); } };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);

  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));
  const logout = () => { try { localStorage.removeItem('token'); } catch { /* sin almacenamiento */ } router.push('/login'); };
  const initial = (brand?.businessName || 'U').trim().charAt(0).toUpperCase();
  const navBtn = 'h-10 px-3 rounded-lg text-sm font-medium flex items-center gap-1 transition hover:bg-white/10 hover:text-[#C4B5FD]';

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b backdrop-blur-xl" style={{ backgroundColor: 'rgba(13,15,23,0.82)', borderColor: D.border }}>
      <div className="max-w-[1400px] mx-auto h-16 px-4 sm:px-6 flex items-center gap-2">
        <Link href="/dashboard" className="flex items-center shrink-0 mr-2" aria-label="StyleFreds, ir al inicio">
          <img src="/icons/icon-192.png" alt="StyleFred's" width={44} height={44} className="rounded-xl" style={{ boxShadow: '0 0 0 1px rgba(168,85,247,0.4)' }} />
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Principal">
          <Link href="/dashboard" className={`${navBtn} text-white`} style={{ backgroundColor: D.violetSoft }}>Inicio</Link>
          {MENUS.map((m) => (
            <div key={m.id} className="relative">
              <button className={navBtn} aria-haspopup="menu" aria-expanded={open === m.id} onClick={() => toggle(m.id)}>
                {m.label}<ChevronDown size={14} className={`transition-transform ${open === m.id ? 'rotate-180' : ''}`} />
              </button>
              {open === m.id && (
                <Pop>
                  {m.items.map((it) => (
                    <Link key={it.href + it.label} href={it.href} role="menuitem" onClick={() => setOpen(null)} className="block rounded-xl px-3 py-2 transition hover:bg-[#7C3AED]/20">
                      <span className="block text-sm font-semibold">{it.label}</span>
                      <span className="block text-xs" style={{ color: D.muted }}>{it.hint}</span>
                    </Link>
                  ))}
                </Pop>
              )}
            </div>
          ))}
        </nav>

        <div className="flex-1" />

        <Link href="/dashboard/marca" className="hidden sm:flex h-10 px-4 rounded-full items-center gap-2 text-sm font-semibold border transition hover:brightness-125"
          style={{ borderColor: 'rgba(168,85,247,0.6)', background: 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(91,33,182,0.2))' }}>
          <Palette size={15} />Kit de Marca
        </Link>

        <div className="relative">
          <button className="relative w-10 h-10 rounded-full flex items-center justify-center transition hover:bg-white/10" aria-label="Notificaciones" aria-haspopup="menu" aria-expanded={open === 'bell'} onClick={() => toggle('bell')}>
            <Bell size={18} />
            {notices.length > 0 && <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center" style={{ backgroundColor: D.violet }}>{notices.length}</span>}
          </button>
          {open === 'bell' && (
            <Pop align="right">
              <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: D.muted }}>Notificaciones</p>
              {notices.length === 0 ? (
                <div className="px-3 py-4 text-sm flex items-center gap-2" style={{ color: D.muted }}><CheckCircle2 size={16} color="#34D399" />Estás al día. No hay pendientes.</div>
              ) : notices.map((n) => (
                <Link key={n.id} href={n.href} onClick={() => setOpen(null)} className="block rounded-xl px-3 py-2 text-sm transition hover:bg-[#7C3AED]/20 max-w-[300px]">{n.text}</Link>
              ))}
            </Pop>
          )}
        </div>

        <div className="relative">
          <button className="flex items-center gap-1.5 h-10 pl-1 pr-2 rounded-full transition hover:bg-white/10" aria-label="Menú de perfil" aria-haspopup="menu" aria-expanded={open === 'user'} onClick={() => toggle('user')}>
            {brand?.logoUrl ? (
              <img src={brand.logoUrl} alt="" className="w-8 h-8 rounded-full object-cover bg-white" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
            ) : (
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'linear-gradient(135deg,#A855F7,#5B21B6)' }}>{initial}</span>
            )}
            <ChevronDown size={14} className="hidden sm:block" style={{ color: D.muted }} />
          </button>
          {open === 'user' && (
            <Pop align="right">
              <div className="px-3 py-2 border-b mb-1" style={{ borderColor: D.border }}>
                <p className="text-sm font-semibold truncate max-w-[220px]">{brand?.businessName || 'Mi cuenta'}</p>
                <p className="text-xs" style={{ color: D.muted }}>StyleFreds</p>
              </div>
              <Link href="/dashboard/marca" onClick={() => setOpen(null)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition hover:bg-[#7C3AED]/20"><Palette size={15} />Mi Marca</Link>
              <Link href="/dashboard/publicaciones" onClick={() => setOpen(null)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition hover:bg-[#7C3AED]/20"><Globe size={15} />Publicaciones</Link>
              <Link href="/dashboard/plan" onClick={() => setOpen(null)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition hover:bg-[#7C3AED]/20"><Crown size={15} color="#FBBF24" />{isPro ? 'Mi plan PRO' : 'Pasarme a PRO'}</Link>
              <Link href="/dashboard/cuenta" onClick={() => setOpen(null)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition hover:bg-[#7C3AED]/20"><UserCog size={15} />Mi cuenta</Link>
              {!app.installed && (
                <button onClick={() => { setOpen(null); app.start(); }} className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-left transition hover:bg-[#7C3AED]/20"><Download size={15} />Descargar la app</button>
              )}
              <button onClick={logout} className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-left transition hover:bg-red-500/15 text-red-300"><LogOut size={15} />Cerrar sesión</button>
            </Pop>
          )}
        </div>

        <button className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white/10" aria-label={mobile ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={mobile} onClick={() => setMobile((v) => !v)}>
          {mobile ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobile && (
        <nav className="sf-pop lg:hidden border-t px-4 py-3 max-h-[75vh] overflow-y-auto" style={{ borderColor: D.border, backgroundColor: '#12151F' }} aria-label="Menú móvil">
          <Link href="/dashboard" onClick={() => setMobile(false)} className="block px-3 py-2.5 rounded-lg text-sm font-semibold" style={{ backgroundColor: D.violetSoft }}>Inicio</Link>
          {MENUS.map((m) => (
            <div key={m.id} className="mt-3">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: D.muted }}>{m.label}</p>
              {m.items.map((it) => (
                <Link key={it.href + it.label} href={it.href} onClick={() => setMobile(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-white/5">{it.label}</Link>
              ))}
            </div>
          ))}
          <Link href="/dashboard/plan" onClick={() => setMobile(false)} className="mt-4 flex items-center justify-center gap-2 h-11 rounded-full text-sm font-semibold border border-amber-300/40 hover:bg-white/5"><Crown size={16} color="#FBBF24" />{isPro ? 'Mi plan PRO' : 'Pasarme a PRO'}</Link>
          <Link href="/dashboard/marca" onClick={() => setMobile(false)} className="mt-2 flex items-center justify-center gap-2 h-11 rounded-full text-sm font-semibold border" style={{ borderColor: 'rgba(168,85,247,0.6)', background: 'linear-gradient(135deg, rgba(124,58,237,0.35), rgba(91,33,182,0.2))' }}><Palette size={15} />Kit de Marca</Link>
          {!app.installed && (
            <button onClick={() => { setMobile(false); app.start(); }} className="mt-2 w-full flex items-center justify-center gap-2 h-11 rounded-full text-sm font-semibold border border-white/15 hover:bg-white/5"><Download size={15} />Descargar la app</button>
          )}
        </nav>
      )}
      <InstallAppDialog open={app.open} onClose={() => app.setOpen(false)} platform={app.platform} />
    </header>
  );
}
