'use client';

import { useEffect, useState } from 'react';

// Aviso breve cuando alguien acaba de borrar su cuenta (llega con /?cuenta=eliminada)
export default function AccountDeletedNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get('cuenta') === 'eliminada') {
        setShow(true);
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch { /* nada */ }
  }, []);
  if (!show) return null;
  return (
    <div role="status" className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-32px)] max-w-md rounded-xl border px-4 py-3 text-sm flex items-start gap-3 shadow-xl"
      style={{ backgroundColor: '#1A1E2E', borderColor: 'rgba(168,85,247,0.5)', color: '#F8FAFC' }}>
      <span className="flex-1">Tu cuenta y tus datos se borraron. Gracias por haber probado StyleFreds.</span>
      <button onClick={() => setShow(false)} aria-label="Cerrar aviso" className="text-lg leading-none opacity-70 hover:opacity-100">×</button>
    </div>
  );
}
