'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, X } from 'lucide-react';
import { APK_URL } from '@/lib/siteInfo';

// "Descargar la app": instala StyleFreds como app (PWA) con un toque en Android/Chrome,
// explica los pasos en iPhone y en otros navegadores, y ofrece el APK si se configuró APK_URL.
type Platform = 'ios' | 'android' | 'other';

// El navegador avisa una sola vez, al cargar la página: se guarda aquí para poder usarlo después.
let deferred: any = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => { e.preventDefault(); deferred = e; });
  window.addEventListener('appinstalled', () => { deferred = null; });
}

export function useInstallApp() {
  const [installed, setInstalled] = useState(false);
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>('other');

  useEffect(() => {
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) setPlatform('ios');
    else if (/Android/i.test(ua)) setPlatform('android');
    if (window.matchMedia('(display-mode: standalone)').matches) setInstalled(true);
    const onInstalled = () => { setInstalled(true); setOpen(false); };
    window.addEventListener('appinstalled', onInstalled);
    return () => window.removeEventListener('appinstalled', onInstalled);
  }, []);

  const start = useCallback(async () => {
    if (deferred) {
      const ev = deferred;
      deferred = null;
      try { ev.prompt(); await ev.userChoice; } catch { /* el navegador lo canceló */ }
      return;
    }
    setOpen(true);
  }, []);

  return { installed, open, setOpen, platform, start };
}

export function InstallAppDialog({ open, onClose, platform }: { open: boolean; onClose: () => void; platform: Platform }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const steps: string[] =
    platform === 'ios'
      ? ['Abre esta página en Safari.', 'Toca el botón Compartir (el cuadro con una flecha hacia arriba).', 'Elige “Añadir a pantalla de inicio”.', 'Toca “Añadir”. Listo: StyleFreds aparece como una app más.']
      : platform === 'android'
      ? ['Abre esta página en Chrome.', 'Toca los tres puntos (⋮) de arriba a la derecha.', 'Elige “Instalar aplicación” o “Añadir a pantalla de inicio”.', 'Confirma y StyleFreds aparece como una app más.']
      : ['Usa Chrome o Edge en tu computadora.', 'Busca el icono de instalar al final de la barra de direcciones (una pantalla con una flecha).', 'Haz clic en “Instalar”.', 'En el celular: abre esta página y sigue los mismos pasos desde el menú del navegador.'];

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/70" onClick={onClose} role="dialog" aria-modal="true" aria-label="Cómo instalar StyleFreds">
      <div className="w-full max-w-md rounded-2xl p-6 text-white relative" style={{ backgroundColor: '#161B2C', border: '1px solid rgba(255,255,255,0.12)' }} onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center" aria-label="Cerrar"><X size={18} /></button>
        <h2 className="text-lg font-bold flex items-center gap-2">{platform === 'ios' ? <Share size={18} /> : <Download size={18} />} Instalar StyleFreds</h2>
        <p className="text-sm mt-1" style={{ color: '#A1A1B5' }}>Se instala en segundos, no ocupa casi espacio y se abre como cualquier app.</p>
        <ol className="mt-4 space-y-2.5 text-sm list-decimal pl-5">
          {steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
        {APK_URL && platform !== 'ios' && (
          <a href={APK_URL} className="mt-5 flex items-center justify-center gap-2 h-11 rounded-xl text-sm font-semibold border border-white/20 hover:bg-white/10">
            <Download size={16} /> Descargar APK para Android
          </a>
        )}
      </div>
    </div>,
    document.body
  );
}

export default function InstallAppButton({ className = '', style, label = 'Descargar la app' }: { className?: string; style?: React.CSSProperties; label?: string }) {
  const { installed, open, setOpen, platform, start } = useInstallApp();
  if (installed) return null;
  return (
    <>
      <button type="button" onClick={start} className={className} style={style}>
        <Download size={18} aria-hidden /> {label}
      </button>
      <InstallAppDialog open={open} onClose={() => setOpen(false)} platform={platform} />
    </>
  );
}
