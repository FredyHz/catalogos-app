// Catálogo de ejemplo para quien entra por primera vez: se crea con productos de muestra
// y páginas ya diseñadas (portada, productos, quiénes somos y contacto) usando la marca del usuario si la tiene.
import api from '@/lib/api';
import { CATALOG_STYLES, buildCatalogPage, buildProductPages, BuiltPage } from '@/lib/templateLibrary/catalogPages';
import type { BrandKit } from '@/lib/templateLibrary/brand';

export type SampleKind = 'comida' | 'moda' | 'servicios';

interface SampleProduct { name: string; description: string; price: number }
interface Sample { label: string; emoji: string; title: string; category: string; style: string; products: SampleProduct[] }

export const SAMPLES: Record<SampleKind, Sample> = {
  comida: {
    label: 'Comida y postres', emoji: '🍰', title: 'Catálogo de ejemplo · Comida', category: 'comida', style: 'calido',
    products: [
      { name: 'Pastel de chocolate', description: 'Esponjoso, con relleno de ganache y cobertura brillante.', price: 320 },
      { name: 'Cheesecake de fresa', description: 'Base de galleta, queso cremoso y mermelada casera.', price: 280 },
      { name: 'Caja de galletas', description: 'Seis galletas decoradas, ideales para regalo.', price: 150 },
      { name: 'Cupcakes (6 piezas)', description: 'Sabores surtidos: vainilla, chocolate y limón.', price: 190 },
      { name: 'Brownies', description: 'Caja con 8 brownies con nuez.', price: 170 },
      { name: 'Café de olla', description: 'Preparado al momento, con canela y piloncillo.', price: 45 },
    ],
  },
  moda: {
    label: 'Ropa y accesorios', emoji: '👗', title: 'Catálogo de ejemplo · Moda', category: 'ropa', style: 'rosa',
    products: [
      { name: 'Vestido floral', description: 'Tela ligera y fresca. Tallas CH, M y G.', price: 450 },
      { name: 'Blusa blanca', description: 'Corte clásico, combina con todo.', price: 260 },
      { name: 'Jeans de tiro alto', description: 'Mezclilla cómoda con un poco de elástico.', price: 520 },
      { name: 'Bolsa de mano', description: 'Material resistente, con espacio para lo esencial.', price: 380 },
      { name: 'Aretes dorados', description: 'Acabado dorado, ligeros para todo el día.', price: 120 },
      { name: 'Chamarra de mezclilla', description: 'Perfecta para las noches frescas.', price: 640 },
    ],
  },
  servicios: {
    label: 'Servicios', emoji: '🛠️', title: 'Catálogo de ejemplo · Servicios', category: 'servicios', style: 'corporativo',
    products: [
      { name: 'Diseño de logotipo', description: 'Tres propuestas y entrega en todos los formatos.', price: 1500 },
      { name: 'Sesión de fotos de producto', description: 'Hasta 15 fotos editadas para tus redes.', price: 1200 },
      { name: 'Administración de redes', description: 'Publicaciones y respuestas durante un mes.', price: 2500 },
      { name: 'Asesoría personalizada', description: 'Una hora por videollamada para resolver tus dudas.', price: 600 },
      { name: 'Mantenimiento mensual', description: 'Revisión y soporte para que todo siga funcionando.', price: 900 },
      { name: 'Paquete completo', description: 'Todos los servicios con un descuento especial.', price: 4800 },
    ],
  },
};

/** Crea el catálogo con sus productos y páginas. Devuelve el id para abrirlo en el editor. */
export async function createSampleCatalog(kind: SampleKind, brand: BrandKit | null): Promise<string> {
  const s = SAMPLES[kind];
  const style = CATALOG_STYLES.find((x) => x.id === s.style) || CATALOG_STYLES[0];
  const hasBrand = !!(brand && (brand.brandColor || brand.businessName || brand.brandFont));
  const opts = { style, orient: 'v' as const, brand: hasBrand ? brand : null, logo: null };

  const { data: catalog } = await api.post('/catalogs', { title: s.title, category: s.category });
  const id: string = catalog.id;

  // Si algo falla a la mitad, se borra lo que se alcanzó a crear para no dejar catálogos a medias.
  try {
    for (let i = 0; i < s.products.length; i++) {
      const p = s.products[i];
      await api.post('/products', { catalogId: id, name: p.name, description: p.description, price: p.price, order: i });
    }
    const built: BuiltPage[] = [
      buildCatalogPage('portadaColor', opts),
      ...buildProductPages(6, s.products, opts),
      buildCatalogPage('nosotros', opts),
      buildCatalogPage('contacto', opts),
    ];
    const pages = built.map((b, i) => ({
      id: `page-${Date.now()}-${i}`,
      elements: b.elements,
      bg: { ...(b.bg as any) },
      size: { w: b.size.w, h: b.size.h, ratio: b.size.ratio || 2 },
    }));
    await api.put(`/catalogs/${id}`, { design: { pages } });
  } catch (err) {
    try { await api.delete(`/catalogs/${id}`); } catch { /* si tampoco se puede borrar, no pasa nada grave */ }
    throw err;
  }
  return id;
}
