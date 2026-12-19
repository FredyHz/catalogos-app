'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import SpaceBackground from '@/components/SpaceBackground';
import Logo from '@/components/Logo';
import { warmBackend } from '@/lib/warmBackend';

const GOLD = '#E8C97A';
const inputStyle = { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(232,201,122,0.25)' };

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { warmBackend(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'No se pudo enviar. Inténtalo de nuevo.');
        return;
      }
      setMessage(data.message || 'Si ese correo está registrado, te enviamos un enlace.');
      setSent(true);
    } catch {
      setError('No se pudo conectar con el servidor. Revisa tu internet e inténtalo de nuevo.');
    } finally {
      setLoading(false);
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
          <h1 className="text-2xl font-semibold text-white mb-1">¿Olvidaste tu contraseña?</h1>

          {sent ? (
            <div className="space-y-4 mt-3">
              <p role="status" className="text-sm text-green-200 bg-green-500/10 border border-green-500/30 rounded-lg px-3 py-3">{message}</p>
              <p className="text-sm text-gray-400">El enlace dura 1 hora. Si no te llega en unos minutos, revisa spam o promociones, o vuelve a intentarlo con el mismo correo con el que te registraste.</p>
              <Link href="/login" className="block w-full text-center py-2.5 rounded-lg font-semibold shadow-lg" style={{ backgroundColor: GOLD, color: '#0B0E1A' }}>
                Volver a iniciar sesión
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-400 mb-6">Escribe tu correo y te mandamos un enlace para elegir una contraseña nueva.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1.5">Correo electrónico</label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@empresa.com"
                    className="w-full px-4 py-2.5 rounded-lg border focus:ring-2 focus:ring-[#E8C97A] outline-none transition text-white placeholder-gray-500"
                    style={inputStyle}
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg font-semibold transition disabled:opacity-60 shadow-lg"
                  style={{ backgroundColor: GOLD, color: '#0B0E1A' }}
                >
                  {loading ? 'Enviando...' : 'Enviarme el enlace'}
                </button>
              </form>
              <p className="text-center text-sm text-gray-400 mt-6">
                <Link href="/login" className="font-medium hover:underline" style={{ color: GOLD }}>← Volver a iniciar sesión</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </SpaceBackground>
  );
}
