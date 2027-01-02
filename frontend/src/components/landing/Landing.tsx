'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight, Check, ChevronDown, FileDown, LayoutTemplate, MessageCircle, Palette, Smartphone, Sparkles, Wand2 } from 'lucide-react';
import { D } from '@/lib/dashboardTheme';
import { warmBackend } from '@/lib/warmBackend';
import InstallAppButton from './InstallAppButton';

// Las páginas de ejemplo se arman solo en el navegador (usan las plantillas reales del editor)
const LandingShowcase = dynamic(() => import('./LandingShowcase'), { ssr: false, loading: () => <div aria-hidden style={{ height: 400 }} /> });

const WORDMARK = (
  <span className="text-xl font-extrabold tracking-tight">
    <span className="text-white">Style</span>
    <span style={{ color: '#C4B5FD' }}>Freds</span>
  </span>
);

const GRADIENT = 'linear-gradient(135deg,#8B5CF6,#6D28D9)';

const STEPS = [
  { n: '1', title: 'Elige cómo empezar', text: 'Parte de un catálogo de ejemplo o de una plantilla lista. Ya viene con portada, productos y contacto.' },
  { n: '2', title: 'Pon tus productos', text: 'Agrega fotos, nombres y precios. Tu logo y tus colores se aplican solos en todas las páginas.' },
  { n: '3', title: 'Publica y comparte', text: 'Mandas un enlace por WhatsApp. Tus clientes arman su pedido y te llega ya listo a tu WhatsApp.' },
];

const FEATURES = [
  { icon: MessageCircle, title: 'Pedidos por WhatsApp', text: 'Tu catálogo en línea tiene botón de “Agregar al pedido”. El cliente elige y tú recibes el mensaje con todo el detalle.' },
  { icon: LayoutTemplate, title: 'Plantillas listas', text: 'Más de 100 diseños para posters y anuncios, y 23 tipos de páginas de catálogo en 10 estilos: portadas, menús, ofertas, precios y más.' },
  { icon: Palette, title: 'Tu marca en todo', text: 'Guarda tu logo, colores y tipografía una sola vez. Elige entre 259 fuentes y todo se ve como tu negocio.' },
  { icon: Sparkles, title: 'Asistente con IA', text: 'Pídele “pon el título más grande” o que escriba las descripciones de tus productos. Tú revisas y puedes deshacer.' },
  { icon: Wand2, title: 'Editor de fotos', text: 'Quita el fondo, recorta, ajusta la luz y aplica filtros sin salir de la página y sin instalar nada.' },
  { icon: Smartphone, title: 'Desde el celular', text: 'Funciona en el navegador y se instala como app. Descarga tu diseño en PDF o imagen cuando lo necesites.' },
];

const FOR_WHO = ['Comida y postres', 'Ropa y accesorios', 'Belleza y cuidado personal', 'Tiendas de barrio', 'Servicios y asesorías', 'Emprendedores en casa'];

const FAQ = [
  { q: '¿Es gratis?', a: 'Crear tu cuenta y empezar a diseñar es gratis, sin tarjeta. El plan gratis tiene límites (3 catálogos y 10 posters). Si necesitas más, el plan PRO se paga una sola vez, sin suscripción.' },
  { q: '¿Necesito saber de diseño?', a: 'No. Las páginas ya vienen diseñadas: solo cambias textos, fotos y precios. Si algo no te gusta, puedes deshacerlo.' },
  { q: '¿Cómo me llegan los pedidos?', a: 'Configuras tu número de WhatsApp una vez. Cuando un cliente termina su pedido en tu catálogo, se abre WhatsApp con el mensaje armado para enviártelo.' },
  { q: '¿Funciona en el celular?', a: 'Sí. Puedes crear y editar desde el navegador de tu teléfono, e incluso instalarlo como una app.' },
  { q: '¿Puedo descargar mi catálogo?', a: 'Sí, en PDF para imprimirlo o mandarlo, y los posters como imagen (PNG o JPG).' },
];

export default function Landing() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    warmBackend(); // despierta el servidor mientras la persona lee
    let token: string | null = null;
    try { token = localStorage.getItem('token'); } catch { /* sin almacenamiento */ }
    setLoggedIn(!!token);
    // La app instalada (celular) no debe abrir la página de presentación
    const standalone = window.matchMedia('(display-mode: standalone)').matches || document.referrer.startsWith('android-app://');
    if (standalone) window.location.replace(token ? '/dashboard' : '/login');
  }, []);

  const primaryHref = loggedIn ? '/dashboard' : '/register';
  const primaryLabel = loggedIn ? 'Ir a mi panel' : 'Crear mi catálogo gratis';

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: D.bg }}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:rounded-md">Saltar al contenido</a>

      {/* Barra superior */}
      <header className="sticky top-0 z-50 border-b backdrop-blur-md" style={{ borderColor: D.border, backgroundColor: 'rgba(13,15,23,0.85)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="StyleFreds, inicio">
            <img src="/icons/icon-192.png" alt="" width={34} height={34} className="rounded-lg" />
            {WORDMARK}
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm" style={{ color: D.muted }} aria-label="Secciones">
            <a href="#como" className="hover:text-white transition-colors">Cómo funciona</a>
            <a href="#funciones" className="hover:text-white transition-colors">Funciones</a>
            <a href="#preguntas" className="hover:text-white transition-colors">Preguntas</a>
          </nav>
          <div className="flex items-center gap-0.5 sm:gap-2">
            <InstallAppButton label="App" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-white/10 transition-colors" />
            {!loggedIn && <Link href="/login" className="px-2 sm:px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap hover:bg-white/10 transition-colors">Iniciar sesión</Link>}
            <Link href={primaryHref} className="px-2.5 sm:px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap" style={{ background: GRADIENT }}>
              {loggedIn ? 'Ir a mi panel' : <>Crear cuenta<span className="hidden sm:inline"> gratis</span></>}
            </Link>
          </div>
        </div>
      </header>

      <main id="contenido">
        {/* Portada */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 70% 55% at 75% 20%, rgba(124,58,237,0.28), transparent 70%), radial-gradient(ellipse 50% 40% at 5% 90%, rgba(99,102,241,0.18), transparent 70%)' }} />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="inline-block font-mono text-[11px] tracking-[0.2em] uppercase px-3 py-1.5 rounded-full border mb-5" style={{ color: '#C4B5FD', borderColor: 'rgba(168,85,247,0.4)', backgroundColor: D.violetSoft }}>
                Catálogos y posters para tu negocio
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.08] tracking-tight">
                Tu catálogo profesional,{' '}
                <span className="bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg,#C084FC,#7C3AED 60%,#6366F1)' }}>listo para vender por WhatsApp</span>
              </h1>
              <p className="mt-5 text-lg leading-relaxed max-w-xl" style={{ color: D.muted }}>
                Arma tu catálogo en minutos con diseños ya hechos, ponle tus productos y compártelo con un enlace. Tus clientes eligen y el pedido te llega a tu WhatsApp.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link href={primaryHref} className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-base shadow-lg" style={{ background: GRADIENT, boxShadow: '0 12px 30px -10px rgba(124,58,237,0.7)' }}>
                  {primaryLabel} <ArrowRight size={18} />
                </Link>
                <a href="#como" className="inline-flex items-center justify-center px-6 py-3.5 rounded-xl font-semibold text-base border hover:bg-white/5 transition-colors" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
                  Ver cómo funciona
                </a>
              </div>
              <div className="mt-3">
                <InstallAppButton label="Descargar la app" className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border hover:bg-white/5 transition-colors" style={{ borderColor: 'rgba(255,255,255,0.2)', color: '#C4B5FD' }} />
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ color: D.muted }}>
                {['Sin tarjeta', 'Sin saber diseñar', 'Desde tu celular'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5"><Check size={15} style={{ color: '#4ADE80' }} /> {t}</li>
                ))}
              </ul>
            </div>
            <LandingShowcase />
          </div>
        </section>

        {/* Para quién */}
        <section aria-label="Para quién es" className="border-y" style={{ borderColor: D.border, backgroundColor: D.surface }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-center">
            <p className="text-sm mb-4" style={{ color: D.muted }}>Pensado para negocios que venden por WhatsApp y redes</p>
            <ul className="flex flex-wrap justify-center gap-2.5">
              {FOR_WHO.map((w) => (
                <li key={w} className="px-4 py-2 rounded-full text-sm border" style={{ borderColor: D.border, backgroundColor: D.card }}>{w}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cómo funciona */}
        <section id="como" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 scroll-mt-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center">De cero a tu primer pedido en 3 pasos</h2>
          <p className="mt-3 text-center max-w-2xl mx-auto" style={{ color: D.muted }}>Sin instalar nada y sin contratar a un diseñador.</p>
          <ol className="mt-12 grid md:grid-cols-3 gap-5">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-[20px] border p-6" style={{ borderColor: D.border, background: `linear-gradient(160deg, ${D.cardHi}, ${D.card} 50%, ${D.surface})` }}>
                <span className="w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-lg" style={{ background: GRADIENT }}>{s.n}</span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: D.muted }}>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Funciones */}
        <section id="funciones" className="border-t scroll-mt-16" style={{ borderColor: D.border, backgroundColor: D.surface }}>
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center">Todo lo que necesitas en un solo lugar</h2>
            <p className="mt-3 text-center max-w-2xl mx-auto" style={{ color: D.muted }}>Catálogos, posters y anuncios con el mismo estilo de tu marca.</p>
            <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <li key={title} className="rounded-[20px] border p-6" style={{ borderColor: D.border, backgroundColor: D.card }}>
                  <span className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: GRADIENT, boxShadow: '0 6px 18px -4px rgba(124,58,237,0.7)' }}><Icon size={20} /></span>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: D.muted }}>{text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 flex items-center justify-center gap-2 text-sm" style={{ color: D.muted }}><FileDown size={16} /> Descarga en PDF, PNG o JPG cuando quieras imprimir o mandar tu diseño.</p>
          </div>
        </section>

        {/* Preguntas */}
        <section id="preguntas" className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24 scroll-mt-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center">Preguntas frecuentes</h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border px-5 py-4" style={{ borderColor: D.border, backgroundColor: D.card }}>
                <summary className="flex items-center justify-between gap-4 cursor-pointer font-semibold list-none [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" style={{ color: D.muted }} />
                </summary>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: D.muted }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Cierre */}
        <section className="px-4 sm:px-6 pb-16 sm:pb-24">
          <div className="max-w-4xl mx-auto rounded-[28px] border p-8 sm:p-14 text-center relative overflow-hidden" style={{ borderColor: 'rgba(168,85,247,0.4)', background: 'linear-gradient(120deg, rgba(124,58,237,0.35), rgba(26,30,46,0.95) 65%)' }}>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Empieza hoy, tu primer catálogo está a unos minutos</h2>
            <p className="mt-3 max-w-xl mx-auto" style={{ color: '#D6D3E8' }}>Crea tu cuenta, elige un ejemplo y cámbialo por tus productos.</p>
            <Link href={primaryHref} className="mt-8 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-base" style={{ background: '#ffffff', color: '#4C1D95' }}>
              {primaryLabel} <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t" style={{ borderColor: D.border }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm" style={{ color: D.muted }}>
          <div className="flex items-center gap-2">{WORDMARK}<span>© {new Date().getFullYear()}</span></div>
          <nav className="flex flex-wrap justify-center items-center gap-x-5 gap-y-2" aria-label="Cuenta y legal">
            <Link href="/login" className="hover:text-white">Iniciar sesión</Link>
            <Link href="/register" className="hover:text-white">Crear cuenta</Link>
            <Link href="/privacidad" className="hover:text-white">Privacidad</Link>
            <Link href="/terminos" className="hover:text-white">Términos</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
