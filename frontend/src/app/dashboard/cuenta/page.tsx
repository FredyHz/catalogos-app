'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Trash2 } from 'lucide-react';
import api from '@/lib/api';
import { D } from '@/lib/dashboardTheme';

export default function CuentaPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete(e: React.FormEvent) {
    e.preventDefault();
    if (!confirm || !password || loading) return;
    setError('');
    setLoading(true);
    try {
      await api.delete('/auth/account', { data: { password } });
      try {
        // Fuera la sesión y las preferencias guardadas en este navegador
        localStorage.removeItem('token');
        Object.keys(localStorage).filter((k) => k.startsWith('sf-')).forEach((k) => localStorage.removeItem(k));
      } catch { /* sin almacenamiento */ }
      router.replace('/?cuenta=eliminada');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 401 && err?.response?.data?.error === 'La contraseña no es correcta') {
        setError('La contraseña no es correcta.');
      } else if (status === 401) {
        router.replace('/login');
        return;
      } else {
        setError(err?.response?.data?.error || 'No se pudo borrar la cuenta. Inténtalo otra vez en un momento.');
      }
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-8" style={{ backgroundColor: D.bg, color: D.text }}>
      <div className="mx-auto max-w-xl">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm mb-6 hover:underline" style={{ color: D.muted }}>
          <ArrowLeft size={16} />Volver al panel
        </Link>
        <h1 className="text-2xl font-bold mb-1">Mi cuenta</h1>
        <p className="text-sm mb-8" style={{ color: D.muted }}>Aquí puedes decidir qué pasa con tus datos en StyleFreds.</p>

        <section className="rounded-2xl border p-5 sm:p-6" style={{ borderColor: 'rgba(248,113,113,0.35)', backgroundColor: D.card }}>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-red-300">
            <AlertTriangle size={18} />Borrar mi cuenta
          </h2>
          <p className="text-sm mt-3" style={{ color: D.muted }}>
            Se borra todo y <strong className="text-white">no se puede deshacer</strong>:
          </p>
          <ul className="text-sm mt-2 space-y-1 list-disc pl-5" style={{ color: D.muted }}>
            <li>Tu cuenta y tu Kit de Marca.</li>
            <li>Todos tus catálogos, productos, posters y anuncios.</li>
            <li>Las imágenes que subiste a tu galería.</li>
            <li>Los enlaces públicos de tus catálogos dejarán de funcionar.</li>
          </ul>
          <p className="text-sm mt-3" style={{ color: D.muted }}>
            Si quieres conservar algo, descarga antes tus catálogos en PDF o tus diseños como imagen.
          </p>

          <form onSubmit={handleDelete} className="mt-5 space-y-4">
            <div>
              <label htmlFor="pw" className="block text-sm mb-1.5">Escribe tu contraseña para confirmar</label>
              <input
                id="pw"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 rounded-xl border px-3 text-sm outline-none focus:border-red-300"
                style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderColor: D.border }}
              />
            </div>
            <label className="flex items-start gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} className="mt-1" />
              <span>Entiendo que se borrará todo lo mío y que no se puede recuperar.</span>
            </label>
            {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
            <button
              type="submit"
              disabled={!confirm || !password || loading}
              className="w-full h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#DC2626' }}
            >
              <Trash2 size={16} />{loading ? 'Borrando…' : 'Borrar mi cuenta para siempre'}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
