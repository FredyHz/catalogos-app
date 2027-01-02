import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';
import { uploadGalleryImage, deleteCloudImage } from '../config/cloudinary';
import { planOf, PLAN_LIMITS } from '../lib/plan';

const prisma = new PrismaClient();

// Cuántas imágenes puede guardar cada persona (se puede subir el límite del plan PRO después)
const LIMITS: Record<string, number> = { FREE: PLAN_LIMITS.FREE.images, PRO: PLAN_LIMITS.PRO.images };

export const listImages = async (req: AuthRequest, res: Response) => {
  try {
    const images = await prisma.image.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      take: 500,
      select: { id: true, url: true, name: true, width: true, height: true, createdAt: true },
    });
    const user = await prisma.user.findUnique({ where: { id: req.userId }, select: { plan: true, proUntil: true } });
    return res.json({ images, limit: LIMITS[planOf(user)] });
  } catch (error) {
    console.error('Error al listar imágenes:', error);
    return res.status(500).json({ error: 'No se pudo cargar tu galería' });
  }
};

export const uploadImage = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No se subió ninguna imagen' });

    const user = await prisma.user.findUnique({ where: { id: req.userId }, select: { plan: true, proUntil: true } });
    const limit = LIMITS[planOf(user)];
    const count = await prisma.image.count({ where: { userId: req.userId } });
    if (count >= limit) {
      return res.status(403).json({ error: `Tu galería está llena (${limit} imágenes). Borra alguna para subir más.` });
    }

    const up = await uploadGalleryImage(req.file.buffer, `stylefreds/galeria/${req.userId}`);
    const name = (req.file.originalname || 'imagen').replace(/[^\w.\- ]+/g, '').slice(0, 80) || 'imagen';
    const image = await prisma.image.create({
      data: {
        userId: req.userId!,
        url: up.url,
        publicId: up.publicId,
        name,
        width: up.width,
        height: up.height,
        bytes: up.bytes,
      },
      select: { id: true, url: true, name: true, width: true, height: true, createdAt: true },
    });
    return res.status(201).json(image);
  } catch (error) {
    console.error('Error al subir imagen:', error);
    return res.status(500).json({ error: 'No se pudo subir la imagen' });
  }
};

export const deleteImage = async (req: AuthRequest, res: Response) => {
  try {
    const image = await prisma.image.findFirst({ where: { id: req.params.id, userId: req.userId } });
    if (!image) return res.status(404).json({ error: 'Imagen no encontrada' });
    await prisma.image.delete({ where: { id: image.id } });
    // Si Cloudinary falla no pasa nada grave: ya no aparece en la galería
    deleteCloudImage(image.publicId).catch((e) => console.error('No se pudo borrar de Cloudinary:', e));
    return res.json({ ok: true });
  } catch (error) {
    console.error('Error al borrar imagen:', error);
    return res.status(500).json({ error: 'No se pudo borrar la imagen' });
  }
};
