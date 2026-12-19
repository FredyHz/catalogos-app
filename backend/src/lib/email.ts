// Envío de correos con Brevo por internet (HTTPS).
// No se usa SMTP porque Render, en su plan gratis, bloquea esos puertos.
// La llave vive solo en las variables de entorno de Render (BREVO_API_KEY), nunca en el código.

export class EmailUnavailable extends Error {}

interface Mail { to: string; subject: string; html: string }

export async function sendEmail({ to, subject, html }: Mail): Promise<void> {
  const apiKey = process.env.BREVO_API_KEY;
  const fromEmail = process.env.MAIL_FROM_EMAIL;
  if (!apiKey || !fromEmail) throw new EmailUnavailable('Falta BREVO_API_KEY o MAIL_FROM_EMAIL');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15_000);
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': apiKey, accept: 'application/json', 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { name: process.env.MAIL_FROM_NAME || 'StyleFreds', email: fromEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Brevo respondió ${res.status}: ${detail.slice(0, 300)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}
