'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

// Lo que es exclusivo del plan PRO en el editor (categorias de plantillas y de formas)
export const PRO_TEMPLATE_CATS = ['temporada'];
export const PRO_SHAPE_CATS = ['Flechas', 'Símbolos'];

export interface PlanStatus {
  plan: 'FREE' | 'PRO';
  proUntil: string | null;
  expired: boolean;
  lifetime: boolean;
  limits: { catalogs: number; posters: number; images: number; ai: number };
  free: { catalogs: number; posters: number; images: number; ai: number };
  pro: { catalogs: number; posters: number; images: number; ai: number };
  usage: { catalogs: number; posters: number; images: number; ai: number };
  price: number;
  days: number;
  paymentsEnabled: boolean;
}

let cache: PlanStatus | null = null;
let inflight: Promise<PlanStatus | null> | null = null;
const listeners = new Set<(s: PlanStatus | null) => void>();

/** Vuelve a pedir el plan al servidor (siempre trae datos nuevos, por ejemplo despues de pagar). */
export function refreshPlan(): Promise<PlanStatus | null> {
  return api.get('/billing/status')
    .then((r: any) => { cache = r.data as PlanStatus; return cache; })
    .catch(() => cache)
    .then((c: PlanStatus | null) => { listeners.forEach((l) => l(c)); return c; });
}
function loadPlanOnce() {
  if (!inflight) inflight = refreshPlan().finally(() => { inflight = null; });
  return inflight;
}

/** Plan de la persona. Mientras carga, isPro es false (no se muestra nada "de pago" por error). */
export function usePlan() {
  const [status, setStatus] = useState<PlanStatus | null>(cache);
  useEffect(() => {
    listeners.add(setStatus);
    if (!cache) loadPlanOnce(); else setStatus(cache);
    return () => { listeners.delete(setStatus); };
  }, []);
  return { status, isPro: status?.plan === 'PRO', loaded: !!status };
}

/** Si el servidor respondio "llegaste al limite del plan", devuelve su mensaje. */
export function planLimitMessage(err: any): string | null {
  const d = err?.response?.data;
  return err?.response?.status === 403 && d?.code === 'PLAN_LIMIT' ? String(d.error) : null;
}
