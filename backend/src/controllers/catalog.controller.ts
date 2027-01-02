import { Response } from 'express';
import { v4 as uuid } from 'uuid';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { getUserPlan, planOf, PLAN_LIMITS } from '../lib/plan';

const today = () => new Date().toISOString().slice(0, 10);

// Suma 1 visita o 1 pedido al conteo del dia. Si falla, no debe romper el catalogo publico.
async function bumpDaily(catalogId: string, field: 'views' | 'orders') {
  try {
    await prisma.catalogDaily.upsert({
      where: { catalogId_day: { catalogId, day: today() } },
      create: { catalogId, day: today(), [field]: 1 },
      update: { [field]: { increment: 1 } },
    });
  } catch (e) {
    console.error('No se pudo guardar la estadistica diaria', e);
  }
}

// Crear un nuevo catalogo
export async function createCatalog(req: AuthRequest, res: Response) {
  try {
    const { title, category, templateId } = req.body;
    if (typeof title !== 'string' || !title.trim() || title.length > 150) {
      return res.status(400).json({ error: 'El título del catálogo es obligatorio' });
    }
    const userId = req.userId as string;

    const plan = await getUserPlan(userId);
    const max = PLAN_LIMITS[plan].catalogs;
    if ((await prisma.catalog.count({ where: { userId } })) >= max) {
      return res.status(403).json({ code: 'PLAN_LIMIT', error: `El plan gratis permite ${max} catálogos. Borra alguno o pásate a PRO para crear más.` });
    }

    // genera un slug unico legible, ej: "carniceria-lopez-8f3a1b"
    const baseSlug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const slug = `${baseSlug}-${uuid().slice(0, 6)}`;

    const catalog = await prisma.catalog.create({
      data: { title, category, templateId, userId, slug },
    });

    return res.status(201).json(catalog);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al crear el catalogo' });
  }
}

// Listar catalogos del usuario autenticado
export async function getMyCatalogs(req: AuthRequest, res: Response) {
  const userId = req.userId as string;

  const catalogs = await prisma.catalog.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    include: { _count: { select: { products: true } } },
  });

  return res.json(catalogs);
}

// Obtener un catalogo por id (para editarlo, requiere ser el dueño)
export async function getCatalogById(req: AuthRequest, res: Response) {
  const { id } = req.params;

  const catalog = await prisma.catalog.findUnique({
    where: { id },
    include: { products: { orderBy: { order: 'asc' } }, template: true },
  });

  if (!catalog) return res.status(404).json({ error: 'Catalogo no encontrado' });
  if (catalog.userId !== req.userId) return res.status(403).json({ error: 'No autorizado' });

  return res.json(catalog);
}

// Obtener catalogo publico por slug (sin autenticacion, para el link compartible)
export async function getCatalogBySlug(req: AuthRequest, res: Response) {
  const { slug } = req.params;

  const catalog = await prisma.catalog.findUnique({
    where: { slug },
    include: {
      products: { orderBy: { order: 'asc' } },
      template: true,
      user: { select: { whatsappNumber: true, businessName: true, plan: true, proUntil: true } },
    },
  });

  if (!catalog || !catalog.isPublished) {
    return res.status(404).json({ error: 'Catalogo no encontrado' });
  }

  // incrementa el contador de vistas (salvo cuando solo se piden los datos
  // para la vista previa de WhatsApp/Facebook: ?preview=1)
  if (req.query.preview !== '1') {
    await prisma.catalog.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });
    await bumpDaily(catalog.id, 'views');
  }

  // Solo se manda si el dueño es PRO (para quitar "Hecho con StyleFreds"); nunca se manda su plan ni su vencimiento
  const { plan: _plan, proUntil: _until, ...ownerPublic } = catalog.user;
  return res.json({ ...catalog, user: { ...ownerPublic, isPro: planOf(catalog.user) === 'PRO' } });
}

// Un cliente envio su pedido por WhatsApp desde el enlace publico (sin autenticacion)
export async function registerOrder(req: AuthRequest, res: Response) {
  const { slug } = req.params;
  const catalog = await prisma.catalog.findUnique({ where: { slug }, select: { id: true, isPublished: true } });
  if (!catalog || !catalog.isPublished) return res.status(404).json({ error: 'Catalogo no encontrado' });
  await prisma.catalog.update({ where: { id: catalog.id }, data: { orderCount: { increment: 1 } } });
  await bumpDaily(catalog.id, 'orders');
  return res.status(204).end();
}

// Resumen de estadisticas de MIS catalogos: totales, por catalogo y ultimos 14 dias
export async function getMyStats(req: AuthRequest, res: Response) {
  const catalogs = await prisma.catalog.findMany({
    where: { userId: req.userId },
    select: { id: true, title: true, slug: true, isPublished: true, viewCount: true, orderCount: true },
    orderBy: { viewCount: 'desc' },
  });
  type CatRow = { id: string; title: string; slug: string; isPublished: boolean; viewCount: number; orderCount: number };
  type DayRow = { day: string; views: number; orders: number };
  const list: CatRow[] = catalogs;
  const ids = list.map((c: CatRow) => c.id);

  const DAYS = 14;
  const labels: string[] = [];
  for (let i = DAYS - 1; i >= 0; i--) labels.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));

  const rows = ids.length
    ? await prisma.catalogDaily.findMany({ where: { catalogId: { in: ids }, day: { gte: labels[0] } } })
    : [];
  const byDay: Record<string, { views: number; orders: number }> = {};
  labels.forEach((d) => (byDay[d] = { views: 0, orders: 0 }));
  (rows as DayRow[]).forEach((r: DayRow) => {
    if (byDay[r.day]) {
      byDay[r.day].views += r.views;
      byDay[r.day].orders += r.orders;
    }
  });

  return res.json({
    totals: {
      views: list.reduce((a: number, c: CatRow) => a + c.viewCount, 0),
      orders: list.reduce((a: number, c: CatRow) => a + c.orderCount, 0),
    },
    catalogs: list,
    days: labels.map((d) => ({ day: d, ...byDay[d] })),
  });
}

// Actualizar catalogo (diseño, titulo, categoria, publicacion)
export async function updateCatalog(req: AuthRequest, res: Response) {
  const { id } = req.params;

  const catalog = await prisma.catalog.findUnique({ where: { id } });
  if (!catalog) return res.status(404).json({ error: 'Catalogo no encontrado' });
  if (catalog.userId !== req.userId) return res.status(403).json({ error: 'No autorizado' });

  // Solo se pueden cambiar estos campos (no el dueño, el enlace, las visitas, etc.)
  const { title, category, design, isPublished } = req.body || {};
  const data: Record<string, unknown> = {};
  if (typeof title === 'string' && title.trim() && title.length <= 150) data.title = title.trim();
  if (typeof category === 'string' && category.length <= 60) data.category = category;
  if (design !== undefined) data.design = design;
  if (typeof isPublished === 'boolean') data.isPublished = isPublished;

  const updated = await prisma.catalog.update({
    where: { id },
    data,
  });

  return res.json(updated);
}

// Eliminar catalogo
export async function deleteCatalog(req: AuthRequest, res: Response) {
  const { id } = req.params;

  const catalog = await prisma.catalog.findUnique({ where: { id } });
  if (!catalog) return res.status(404).json({ error: 'Catalogo no encontrado' });
  if (catalog.userId !== req.userId) return res.status(403).json({ error: 'No autorizado' });

  await prisma.catalog.delete({ where: { id } });
  return res.status(204).send();
}
