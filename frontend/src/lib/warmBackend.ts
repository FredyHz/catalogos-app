// "Despierta" el servidor y la base de datos apenas se abre el login o el registro.
// En el plan gratis ambos se duermen si nadie los usa; así ya están listos cuando la persona termina de escribir.
export function warmBackend() {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL;
    if (!base) return;
    const last = Number(sessionStorage.getItem('sf-warm') || 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem('sf-warm', String(Date.now()));
    fetch(`${base}/health/warm`, { cache: 'no-store', keepalive: true }).catch(() => {});
  } catch {
    /* si falla, no pasa nada: solo se pierde el precalentamiento */
  }
}
