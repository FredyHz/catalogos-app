import { Request, Response } from 'express';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { PLAN_LIMITS, PRO_PRICE_MXN, PRO_DAYS, planOf } from '../lib/plan';
import { createPreference, getPayment, mpConfigured, MpUnavailable } from '../lib/mercadopago';

const monthKey = () => new Date().toISOString().slice(0, 7);
const appUrl = () => (process.env.APP_URL || (process.env.FRONTEND_URL || 'http://localhost:3000').split(',')[0]).trim().replace(/\/$/, '');

/** Suma los dias de PRO por un pago aprobado. Es seguro repetirla: cada pago de Mercado Pago cuenta una sola vez. */
export async function activatePro(userId: string, paymentId: string): Promise<'activated' | 'already' | 'ignored'> {
  const pay = await getPayment(paymentId);
  if (!pay || pay.status !== 'approved') return 'ignored';
  if (pay.externalReference !== userId) return 'ignored';
  // Pago por menos de lo que cuesta el PRO (o en otra moneda): no se activa
  if (pay.currency && pay.currency !== 'MXN') return 'ignored';
  if (pay.amount + 0.001 < PRO_PRICE_MXN) return 'ignored';

  const exists = await prisma.payment.findUnique({ where: { mpPaymentId: pay.id } });
  if (exists) return 'already';

  try {
    await prisma.$transaction(async (tx: any) => {
      await tx.payment.create({ data: { userId, mpPaymentId: pay.id, amount: pay.amount, currency: 'MXN', days: PRO_DAYS } });
      const u = await tx.user.findUnique({ where: { id: userId }, select: { plan: true, proUntil: true } });
      // Si todavia tiene PRO vigente, los dias nuevos se suman al final; si no, cuentan desde hoy
      const base = u && planOf(u) === 'PRO' && u.proUntil && u.proUntil.getTime() > Date.now() ? u.proUntil.getTime() : Date.now();
      await tx.user.update({ where: { id: userId }, data: { plan: 'PRO', proUntil: new Date(base + PRO_DAYS * 86400000) } });
    });
    return 'activated';
  } catch (e: any) {
    if (e?.code === 'P2002') return 'already'; // llegaron dos avisos a la vez del mismo pago
    throw e;
  }
}

// Estado del plan de quien pregunta: plan, vencimiento, limites y cuanto lleva usado
export async function getStatus(req: AuthRequest, res: Response) {
  const userId = req.userId as string;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { plan: true, proUntil: true } });
  const plan = planOf(user);
  const limits = PLAN_LIMITS[plan];
  const [catalogs, posters, images, ai] = await Promise.all([
    prisma.catalog.count({ where: { userId } }),
    prisma.poster.count({ where: { userId } }),
    prisma.image.count({ where: { userId } }),
    prisma.aiUsage.findUnique({ where: { userId_month: { userId, month: monthKey() } } }),
  ]);
  return res.json({
    plan,
    proUntil: plan === 'PRO' ? user?.proUntil ?? null : null,
    expired: user?.plan === 'PRO' && plan === 'FREE',
    lifetime: plan === 'PRO' && !user?.proUntil,
    limits,
    free: PLAN_LIMITS.FREE,
    pro: PLAN_LIMITS.PRO,
    usage: { catalogs, posters, images, ai: ai?.count || 0 },
    price: PRO_PRICE_MXN,
    days: PRO_DAYS,
    paymentsEnabled: mpConfigured(),
  });
}

// Empieza el pago: devuelve la direccion de Mercado Pago a la que hay que mandar a la persona
export async function checkout(req: AuthRequest, res: Response) {
  try {
    const apiPublic = (process.env.API_PUBLIC_URL || '').trim().replace(/\/$/, '');
    const pref = await createPreference({
      title: `StyleFreds PRO (${PRO_DAYS >= 360 ? '1 año' : `${PRO_DAYS} días`})`,
      price: PRO_PRICE_MXN,
      userId: req.userId as string,
      backUrl: `${appUrl()}/dashboard/plan`,
      notificationUrl: apiPublic ? `${apiPublic}/api/billing/webhook` : undefined,
    });
    return res.json({ url: pref.url });
  } catch (e: any) {
    if (e instanceof MpUnavailable) return res.status(503).json({ error: e.message });
    console.error('Error al crear el pago:', e);
    return res.status(500).json({ error: 'No se pudo iniciar el pago.' });
  }
}

// La persona vuelve de Mercado Pago con el numero de su pago: se confirma sin esperar el aviso automatico
export async function verify(req: AuthRequest, res: Response) {
  const paymentId = String(req.body?.paymentId || '');
  try {
    const r = await activatePro(req.userId as string, paymentId);
    return res.json({ result: r });
  } catch (e) {
    console.error('Error al confirmar el pago:', e);
    return res.status(500).json({ error: 'No se pudo confirmar el pago. Si ya pagaste, espera unos minutos y recarga.' });
  }
}

// Aviso automatico de Mercado Pago. No se confia en lo que diga: se consulta el pago directo a Mercado Pago.
export async function webhook(req: Request, res: Response) {
  try {
    const type = String(req.body?.type || req.query.type || req.query.topic || '');
    const id = String(req.body?.data?.id || req.query['data.id'] || req.query.id || '');
    if (type === 'payment' && id) {
      const pay = await getPayment(id);
      if (pay?.externalReference) await activatePro(pay.externalReference, id);
    }
    return res.sendStatus(200);
  } catch (e) {
    console.error('Error en el aviso de pago:', e);
    return res.sendStatus(500); // Mercado Pago lo vuelve a intentar
  }
}
