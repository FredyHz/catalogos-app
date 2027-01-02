// Mercado Pago por HTTPS (sin instalar nada). La clave (MP_ACCESS_TOKEN) vive solo en las variables de entorno de Render.
const API = 'https://api.mercadopago.com';

export class MpUnavailable extends Error {}

const token = () => {
  const t = process.env.MP_ACCESS_TOKEN;
  if (!t) throw new MpUnavailable('Los pagos todavía no están activados.');
  return t;
};
export const mpConfigured = () => !!process.env.MP_ACCESS_TOKEN;

async function call(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { /* respuesta no JSON */ }
  if (!res.ok) {
    console.error('Mercado Pago respondió', res.status, text.slice(0, 300));
    throw new MpUnavailable('Mercado Pago no pudo procesar la solicitud.');
  }
  return data;
}

export interface MpPreferenceInput {
  title: string;
  price: number;
  userId: string;
  backUrl: string;      // donde vuelve la persona despues de pagar
  notificationUrl?: string;
}

/** Crea el pago (Checkout Pro) y devuelve la direccion a la que hay que mandar a la persona. */
export async function createPreference(i: MpPreferenceInput): Promise<{ id: string; url: string }> {
  const body: any = {
    items: [{ id: 'stylefreds-pro', title: i.title, quantity: 1, unit_price: i.price, currency_id: 'MXN' }],
    external_reference: i.userId,
    back_urls: { success: `${i.backUrl}?pago=ok`, pending: `${i.backUrl}?pago=pendiente`, failure: `${i.backUrl}?pago=error` },
    auto_return: 'approved',
    statement_descriptor: 'STYLEFREDS',
  };
  if (i.notificationUrl) body.notification_url = i.notificationUrl;
  const data = await call('/checkout/preferences', { method: 'POST', body: JSON.stringify(body) });
  const url = process.env.MP_SANDBOX === '1' ? data?.sandbox_init_point : data?.init_point;
  if (!data?.id || !url) throw new MpUnavailable('Mercado Pago no devolvió el enlace de pago.');
  return { id: data.id, url };
}

export interface MpPayment { id: string; status: string; amount: number; currency: string; externalReference: string }

/** Consulta un pago directamente a Mercado Pago (asi nadie puede inventar un pago falso avisando al servidor). */
export async function getPayment(paymentId: string): Promise<MpPayment | null> {
  if (!/^\d{3,20}$/.test(paymentId)) return null;
  try {
    const d = await call(`/v1/payments/${paymentId}`);
    if (!d?.id) return null;
    return { id: String(d.id), status: String(d.status || ''), amount: Number(d.transaction_amount) || 0, currency: String(d.currency_id || ''), externalReference: String(d.external_reference || '') };
  } catch {
    return null;
  }
}
