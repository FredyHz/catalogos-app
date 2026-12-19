import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import prisma from '../config/prisma';
import { sendEmail, EmailUnavailable } from '../lib/email';

const TOKEN_MINUTES = 60;
const RESEND_SECONDS = 60;

const forgotSchema = z.object({
  email: z.string({ required_error: 'Falta el correo' }).trim().toLowerCase().email('El correo no es válido').max(254),
});

const resetSchema = z.object({
  token: z.string({ required_error: 'El enlace no es válido' }).min(20, 'El enlace no es válido').max(200, 'El enlace no es válido'),
  password: z
    .string({ required_error: 'Falta la contraseña' })
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(72, 'La contraseña es demasiado larga (máximo 72 caracteres)'),
});

const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex');
const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

// El enlace se arma con la dirección propia del sitio (nunca con datos que mande quien hace la petición)
function appUrl() {
  const base = process.env.APP_URL || (process.env.FRONTEND_URL || 'http://localhost:3000').split(',')[0];
  return base.trim().replace(/\/+$/, '');
}

function mailHtml(name: string, link: string) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,Helvetica,sans-serif;color:#111827">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="480" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px">
<tr><td>
<h1 style="margin:0 0 12px;font-size:22px">Cambia tu contraseña</h1>
<p style="margin:0 0 16px;line-height:1.5">Hola ${esc(name)}, recibimos una solicitud para cambiar la contraseña de tu cuenta de StyleFreds.</p>
<p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#7C3AED;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 24px;border-radius:8px">Elegir nueva contraseña</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#4b5563;line-height:1.5">El enlace funciona durante ${TOKEN_MINUTES} minutos y solo se puede usar una vez. Si el botón no abre, copia esta dirección en tu navegador:</p>
<p style="margin:0 0 20px;font-size:12px;word-break:break-all;color:#4b5563">${link}</p>
<p style="margin:0;font-size:13px;color:#6b7280;line-height:1.5">Si tú no lo pediste, ignora este correo: tu contraseña no cambia.</p>
</td></tr></table></td></tr></table></body></html>`;
}

const GENERIC = { message: 'Si ese correo está registrado, te enviamos un enlace para cambiar la contraseña. Revisa también tu carpeta de spam.' };

// Siempre responde lo mismo, exista o no el correo, para que nadie pueda averiguar quién tiene cuenta.
export async function forgotPassword(req: Request, res: Response) {
  const parsed = forgotSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos inválidos' });
  const { email } = parsed.data;

  // Se responde ya; el resto se hace después para que el tiempo de respuesta no delate si la cuenta existe
  res.json(GENERIC);

  try {
    const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: 'insensitive' } } });
    if (!user) return;

    // Un solo correo por minuto por cuenta: evita que alguien llene el buzón de otra persona
    const recent = await prisma.passwordReset.findFirst({
      where: { userId: user.id, createdAt: { gt: new Date(Date.now() - RESEND_SECONDS * 1000) } },
    });
    if (recent) return;

    const token = crypto.randomBytes(32).toString('hex');
    await prisma.$transaction([
      prisma.passwordReset.deleteMany({ where: { userId: user.id } }),
      prisma.passwordReset.create({
        data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + TOKEN_MINUTES * 60 * 1000) },
      }),
    ]);

    const link = `${appUrl()}/reset-password?token=${token}`;
    try {
      await sendEmail({ to: user.email, subject: 'Cambia tu contraseña de StyleFreds', html: mailHtml(user.name || 'Hola', link) });
    } catch (err) {
      if (err instanceof EmailUnavailable) {
        console.warn('[correo] No está configurado el envío de correos (BREVO_API_KEY / MAIL_FROM_EMAIL).');
        // Solo en tu computadora: se muestra el enlace en la terminal para poder probar sin correo
        if (process.env.NODE_ENV !== 'production') console.log(`[correo] Enlace de recuperación (solo desarrollo): ${link}`);
      } else {
        console.error('[correo] No se pudo enviar el correo de recuperación:', err);
      }
    }
  } catch (err) {
    console.error('Error en forgotPassword:', err);
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const parsed = resetSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos inválidos' });
    const { token, password } = parsed.data;

    const record = await prisma.passwordReset.findUnique({ where: { tokenHash: sha256(token) } });
    if (!record || record.expiresAt.getTime() < Date.now()) {
      return res.status(400).json({ error: 'El enlace no es válido o ya venció. Pide uno nuevo.' });
    }

    const hashed = await bcrypt.hash(password, 10);
    // Cambia la contraseña y borra todos los enlaces de esa cuenta en un solo paso (el enlace sirve una sola vez)
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { password: hashed } }),
      prisma.passwordReset.deleteMany({ where: { userId: record.userId } }),
    ]);

    return res.json({ message: 'Listo, tu contraseña se cambió. Ya puedes iniciar sesión.' });
  } catch (err) {
    console.error('Error en resetPassword:', err);
    return res.status(500).json({ error: 'No se pudo cambiar la contraseña. Inténtalo de nuevo.' });
  }
}
