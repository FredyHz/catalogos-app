'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import SpaceBackground from '@/components/SpaceBackground';
import Logo from '@/components/Logo';
import { Eye, EyeOff } from 'lucide-react';
import { warmBackend } from '@/lib/warmBackend';

const GOLD = '#E8C97A';
const inputStyle = { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(232,201,122,0.25)' };

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slow, setSlow] = useState(false);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Despierta el servidor mientras la persona escribe, y adelanta la carga del panel
  useEffect(() => {
    warmBackend();
    router.prefetch('/dashboard');
    return () => { if (slowTimer.current) clearTimeout(slowTimer.current); };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setSlow(false);
    let navigating = false;
    slowTimer.current = setTimeout(() => setSlow(true), 4000);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'No se pudo crear la cuenta');
      }
      const data = await res.json();
      localStorage.setItem('token', data.token);
      navigating = true; // se queda el botón en "cargando" hasta que abra el panel
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error. Intenta de nuevo.');
    } finally {
      if (slowTimer.current) clearTimeout(slowTimer.current);
      setSlow(false);
      if (!navigating) setLoading(false);
    }
  }

  return (
    <SpaceBackground className="min-h-screen flex items-center justify-center px-4">
      <div className="relative z-10 w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg">
            <Logo size="lg" />
          </div>
        </div>

        <div
          className="rounded-2xl shadow-2xl p-8 border"
          style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(232,201,122,0.2)', backdropFilter: 'blur(12px)' }}
        >
          <h1 className="text-2xl font-semibold text-white mb-1">Crea tu cuenta</h1>
          <p className="text-sm text-gray-400 mb-6">Empieza a diseñar gratis en segundos</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Nombre</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-[#E8C97A] outline-none transition text-white placeholder-gray-500"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Correo electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@empresa.com"
                className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-[#E8C97A] outline-none transition text-white placeholder-gray-500"
                style={inputStyle}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="w-full px-4 py-2.5 pr-11 rounded-lg border focus:ring-2 focus:ring-[#E8C97A] outline-none transition text-white placeholder-gray-500"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg font-semibold transition disabled:opacity-60 shadow-lg"
              style={{ backgroundColor: GOLD, color: '#0B0E1A' }}
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta gratis'}
            </button>
            <p className="text-xs text-center text-gray-500 leading-relaxed">
              Al crear tu cuenta aceptas los{' '}
              <a href="/terminos" target="_blank" rel="noopener" className="underline hover:text-gray-300">Términos de uso</a>
              {' '}y el{' '}
              <a href="/privacidad" target="_blank" rel="noopener" className="underline hover:text-gray-300">Aviso de privacidad</a>.
            </p>
            {loading && slow && (
              <p className="text-xs text-center text-gray-400" role="status">
                El servidor estaba dormido y se está despertando. La primera vez puede tardar hasta un minuto; después será rápido.
              </p>
            )}
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            ¿Ya tienes cuenta?{' '}
            <a href="/login" className="font-medium hover:underline" style={{ color: GOLD }}>
              Inicia sesión
            </a>
          </p>
        </div>
      </div>
    </SpaceBackground>
  );
}