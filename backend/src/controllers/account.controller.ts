import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../config/prisma';
import { deleteCloudImage } from '../config/cloudinary';
import { AuthRequest } from '../middleware/auth.middleware';

const deleteSchema = z.object({
  password: z.string({ required_error: 'Escribe tu contraseña' }).min(1, 'Escribe tu contraseña').max(200),
});

// De una dirección de Cloudinary saca el identificador de la imagen (para poder borrarla).
// Solo funciona con imágenes de NUESTRA cuenta de Cloudinary; cualquier otra dirección se ignora.
export function cloudinaryPublicId(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const cloud = process.env.CLOUDINARY_CLOUD_NAME;
    if (u.hostname !== 'res.cloudinary.com') return null;
    const parts = u.pathname.split('/').filter(Boolean); // [cloud, image, upload, (transformaciones), v123, carpeta, archivo.png]
    if (cloud && parts[0] !== cloud) return null;
    const i = parts.indexOf('upload');
    if (i < 0) return null;
    let rest = parts.slice(i + 1);
    const v = rest.findIndex((p) => /^v\d+$/.test(p));
    if (v >= 0) rest = rest.slice(v + 1);
    if (rest.length === 0) return null;
    const joined = decodeURIComponent(rest.join('/'));
    return joined.replace(/\.[a-zA-Z0-9]+$/, '') || null;
  } catch {
    return null;
  }
}

// Borra la cuenta de quien la pide, con todo lo suyo. Pide la contraseña para confirmar.
export async function deleteAccount(req: AuthRequest, res: Response) {
  try {
    const parsed = deleteSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos inválidos' });
    }

    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    if (!user) return res.status(404).json({ error: 'La cuenta ya no existe' });

    const ok = await bcrypt.compare(parsed.data.password, user.password);
    if (!ok) return res.status(401).json({ error: 'La contraseña no es correcta' });

    // Antes de borrar, anotamos qué imágenes hay que quitar de Cloudinary
    const [gallery, products, posters] = await Promise.all([
      prisma.image.findMany({ where: { userId: user.id }, select: { publicId: true } }),
      prisma.product.findMany({ where: { catalog: { userId: user.id }, imageUrl: { not: null } }, select: { imageUrl: true } }),
      prisma.poster.findMany({ where: { userId: user.id, imageUrl: { not: null } }, select: { imageUrl: true } }),
    ]);
    const ids = new Set<string>();
    gallery.forEach((g: { publicId: string }) => g.publicId && ids.add(g.publicId));
    [user.logoUrl, ...products.map((p: { imageUrl: string | null }) => p.imageUrl), ...posters.map((p: { imageUrl: string | null }) => p.imageUrl)].forEach((u) => {
      const id = cloudinaryPublicId(u);
      if (id) ids.add(id);
    });

    // Lo importante primero: la base de datos. Catálogos, productos, posters, galería, uso de IA y
    // enlaces de recuperación se borran solos junto con el usuario (cascada).
    await prisma.user.delete({ where: { id: user.id } });

    // Después, las imágenes. Si alguna falla no pasa nada grave: la cuenta ya no existe.
    let failed = 0;
    for (const id of ids) {
      try { await deleteCloudImage(id); } catch { failed++; }
    }
    if (failed) console.warn(`deleteAccount: ${failed} imagen(es) no se pudieron borrar de Cloudinary`);

    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'No se pudo borrar la cuenta. Inténtalo otra vez.' });
  }
}
