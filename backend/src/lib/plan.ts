import prisma from '../config/prisma';

// Limites de cada plan. Se pueden cambiar con variables de entorno en Render, sin tocar el codigo.
export const PLAN_LIMITS = {
  FREE: {
    catalogs: Number(process.env.LIMIT_CATALOGS_FREE) || 3,
    posters: Number(process.env.LIMIT_POSTERS_FREE) || 10,
    images: 60,
    ai: Number(process.env.AI_LIMIT_FREE) || 15,
  },
  PRO: {
    catalogs: Number(process.env.LIMIT_CATALOGS_PRO) || 1000,
    posters: Number(process.env.LIMIT_POSTERS_PRO) || 1000,
    images: 500,
    ai: Number(process.env.AI_LIMIT_PRO) || 300,
  },
} as const;

export type PlanName = 'FREE' | 'PRO';

// Precio y duracion del PRO (pago unico)
export const PRO_PRICE_MXN = Number(process.env.PRO_PRICE_MXN) || 199;
export const PRO_DAYS = Number(process.env.PRO_DAYS) || 365;

/** PRO vigente: plan PRO y (sin fecha de vencimiento, o fecha todavia en el futuro). */
export function planOf(u: { plan: string; proUntil: Date | null } | null | undefined): PlanName {
  if (!u || u.plan !== 'PRO') return 'FREE';
  if (!u.proUntil) return 'PRO';
  return u.proUntil.getTime() > Date.now() ? 'PRO' : 'FREE';
}

export async function getUserPlan(userId: string): Promise<PlanName> {
  const u = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true, proUntil: true } });
  return planOf(u);
}
