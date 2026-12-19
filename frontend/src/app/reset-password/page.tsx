'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import SpaceBackground from '@/components/SpaceBackground';
import Logo from '@/components/Logo';
import { Eye, EyeOff } from 'lucide-react';

const GOLD = '#E8C97A';
const inputStyle = { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(232,201,122,0.25)' };

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [badLink, setBadLink] = useState(false);

  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => router.push('/login'), 3000);
    return () => clearTimeout(t);
  }, [done, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('La contraseña debe tener al menos 8 caracteres.'); return; }
    if (password !== confirm) { setError('Las dos contraseñas no son iguales.'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setDone(true); return; }
      if (res.status === 400 && /enlace/i.test(data.error || '')) { setBadLink(true); return; }
      setError(data.error || 'No se pudo cambiar la contraseña. Inténtalo de nuevo.');
    } catch {
      setError('No se pudo conectar con el servidor. Revisa tu internet e inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  const missing = !token || badLink;

  return (
    <div
      className="rounded-2xl shadow-2xl p-8 border"
      style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(232,201,122,0.2)', backdropFilter: 'blur(12px)' }}
    >
      {done ? (
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold text-white">¡Contraseña cambiada!</h1>
          <p role="status" className="text-sm text-green-200 bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-3">Ya puedes iniciar sesión con tu contraseña nueva. Te llevamos al inicio de sesión…</p>
          <Link href="/login" className="block w-full text-center py-2.5 rounded-lg font-semibold shadow-lg" style={{ backgroundColor: GOLD, color: '#0B0E1A' }}>Iniciar sesión</Link>
        </div>
      ) : missing ? (
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold text-white">Este enlace ya no sirve</h1>
          <p className="text-sm text-gray-400">El enlace venció, ya se usó o está incompleto. No pasa nada: pide uno nuevo y llega en un momento.</p>
          <Link href="/forgot-password" className="block w-full text-center py-2.5 rounded-lg font-semibold shadow-lg" style={{ backgroundColor: GOLD, color: '#0B0E1A' }}>Pedir un enlace nuevo</Link>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-semibold text-white mb-1">Elige tu nueva contraseña</h1>
          <p className="text-sm text-gray-400 mb-6">Usa al menos 8 caracteres.</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="pw" className="block text-sm font-medium text-gray-300 mb-1.5">Contraseña nueva</label>
              <div className="relative">
                <input
                  id="pw"
                  type={show ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoFocus
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pr-11 rounded-lg border focus:ring-2 focus:ring-[#E8C97A] outline-none transition text-white placeholder-gray-500"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  tabIndex={-1}
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="pw2" className="block text-sm font-medium text-gray-300 mb-1.5">Repite la contraseña</label>
              <input
                id="pw2"
                type={show ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-[#E8C97A] outline-none transition text-white placeholder-gray-500"
                style={inputStyle}
              />
            </div>

            {error && <p role="alert" className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold transition disabled:opacity-60 shadow-lg"
              style={{ backgroundColor: GOLD, color: '#0B0E1A' }}
            >
              {loading ? 'Guardando...' : 'Cambiar contraseña'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <SpaceBackground className="min-h-screen flex items-center justify-center px-4">
      <div className="relative z-10 w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg">
            <Logo size="lg" />
          </div>
        </div>
        <Suspense fallback={null}>
          <ResetForm />
        </Suspense>
      </div>
    </SpaceBackground>
  );
}
