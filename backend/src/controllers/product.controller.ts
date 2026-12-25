import { Response } from 'express';
import { z } from 'zod';
import prisma from '../config/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const MAX_PRODUCTS_PER_CATALOG = 300;

// Solo se aceptan estos campos (así nadie puede cambiar el catálogo al que pertenece un producto, etc.)
const productSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(120, 'El nombre es muy largo'),
  description: z.string().trim().max(1000, 'La descripción es muy larga').nullish(),
  price: z.number().min(0, 'El precio no puede ser negativo').max(1_000_000_000, 'Precio demasiado grande').nullish(),
  imageUrl: z.string().trim().max(2000).regex(/^https?:\/\//, 'La imagen debe ser un enlace https').nullish(),
  attributes: z.record(z.any()).nullish(),
  order: z.number().int().min(0).max(100000).optional(),
});

// Ayudante: verifica que el catalogo pertenezca al usuario autenticado
async function verifyCatalogOwnership(catalogId: string, userId: string) {
  if (typeof catalogId !== 'string') return false;
  const catalog = await prisma.catalog.findUnique({ where: { id: catalogId } });
  if (!catalog || catalog.userId !== userId) return false;
  return true;
}

export async function addProduct(req: AuthRequest, res: Response) {
  const catalogId = req.body?.catalogId;

  const isOwner = await verifyCatalogOwnership(catalogId, req.userId as string);
  if (!isOwner) return res.status(403).json({ error: 'No autorizado' });

  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos inválidos' });

  const count = await prisma.product.count({ where: { catalogId } });
  if (count >= MAX_PRODUCTS_PER_CATALOG) {
    return res.status(403).json({ error: `Este catálogo ya tiene el máximo de ${MAX_PRODUCTS_PER_CATALOG} productos` });
  }

  const { name, description, price, imageUrl, attributes, order } = parsed.data;
  const product = await prisma.product.create({
    data: { catalogId, name, description, price, imageUrl, attributes: attributes ?? undefined, order: order ?? count },
  });

  return res.status(201).json(product);
}

const MAX_BULK = 60;

const bulkSchema = z.object({
  catalogId: z.string().min(1),
  items: z.array(productSchema.omit({ order: true, attributes: true })).min(1, 'No hay productos para crear').max(MAX_BULK, `Máximo ${MAX_BULK} productos por vez`),
});

// Crea varios productos de una vez, respetando el orden en que llegan (el primero queda primero en el catálogo)
export async function addProductsBulk(req: AuthRequest, res: Response) {
  const parsed = bulkSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos inválidos' });
  const { catalogId, items } = parsed.data;

  const isOwner = await verifyCatalogOwnership(catalogId, req.userId as string);
  if (!isOwner) return res.status(403).json({ error: 'No autorizado' });

  const count = await prisma.product.count({ where: { catalogId } });
  if (count + items.length > MAX_PRODUCTS_PER_CATALOG) {
    return res.status(403).json({ error: `Este catálogo solo admite ${MAX_PRODUCTS_PER_CATALOG} productos. Ya tiene ${count}.` });
  }

  const created = await prisma.$transaction(
    items.map((it, i) =>
      prisma.product.create({
        data: { catalogId, name: it.name, description: it.description ?? null, price: it.price ?? null, imageUrl: it.imageUrl ?? null, order: count + i },
      })
    )
  );
  return res.status(201).json(created);
}

const reorderSchema = z.object({
  catalogId: z.string().min(1),
  ids: z.array(z.string().min(1)).min(1).max(MAX_PRODUCTS_PER_CATALOG),
});

// Guarda el orden de los productos: el primer id pasa a ser el número 0, el segundo el 1, etc.
export async function reorderProducts(req: AuthRequest, res: Response) {
  const parsed = reorderSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Datos inválidos' });
  const { catalogId, ids } = parsed.data;

  const isOwner = await verifyCatalogOwnership(catalogId, req.userId as string);
  if (!isOwner) return res.status(403).json({ error: 'No autorizado' });

  const mine = await prisma.product.findMany({ where: { catalogId }, select: { id: true } });
  const mineIds = new Set(mine.map((m: { id: string }) => m.id));
  if (new Set(ids).size !== ids.length || ids.some((id) => !mineIds.has(id))) {
    return res.status(400).json({ error: 'La lista de productos no coincide con tu catálogo' });
  }

  await prisma.$transaction(ids.map((id, i) => prisma.product.update({ where: { id }, data: { order: i } })));
  return res.json({ ok: true });
}

export async function updateProduct(req: AuthRequest, res: Response) {
  const { id } = req.params;

  const product = await prisma.product.findUnique({ where: { id }, include: { catalog: true } });
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (product.catalog.userId !== req.userId) return res.status(403).json({ error: 'No autorizado' });

  const parsed = productSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos inválidos' });

  const { attributes, ...rest } = parsed.data;
  const updated = await prisma.product.update({
    where: { id },
    data: { ...rest, ...(attributes !== undefined ? { attributes: attributes ?? undefined } : {}) },
  });
  return res.json(updated);
}

export async function deleteProduct(req: AuthRequest, res: Response) {
  const { id } = req.params;

  const product = await prisma.product.findUnique({ where: { id }, include: { catalog: true } });
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (product.catalog.userId !== req.userId) return res.status(403).json({ error: 'No autorizado' });

  await prisma.product.delete({ where: { id } });
  return res.status(204).send();
}
