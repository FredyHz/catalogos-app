// Catálogo de plantillas de StyleFreds.
// Aquí solo viven los METADATOS y el texto de cada plantilla (ligeros). Los elementos del editor
// se construyen bajo demanda (buildTemplate) y se guardan en caché: abrir la biblioteca nunca
// genera cientos de plantillas a la vez. Para ampliar: agrega una línea con T(...).
import { B, FORMAT_BY_ID, PALETTES, FONT_PAIRS, PaletteKey, FontPairKey, BuiltTemplate, CanvasSize, sizeOfFormat, orientationOf } from './kit';
import { Content, LayoutFn } from './layoutBase';
import { LAYOUTS_A } from './layoutsA';
import { LAYOUTS_B } from './layoutsB';
import { LAYOUTS_C } from './layoutsC';
import { LAYOUTS_D } from './layoutsD';
import { colorFamily, ColorFamily } from './color';

export const LAYOUTS: Record<string, LayoutFn> = { ...LAYOUTS_A, ...LAYOUTS_B, ...LAYOUTS_C, ...LAYOUTS_D };

/* ------------------------------ Categorías ------------------------------ */
export const CATEGORIES = [
  { id: 'publicidad', label: 'Publicidad y promociones', short: 'Publicidad' },
  { id: 'redes', label: 'Redes sociales', short: 'Redes sociales' },
  { id: 'catalogos', label: 'Catálogos y productos', short: 'Catálogos' },
  { id: 'restaurantes', label: 'Restaurantes y alimentos', short: 'Restaurantes' },
  { id: 'negocios', label: 'Negocios y empresas', short: 'Negocios' },
  { id: 'eventos', label: 'Eventos y celebraciones', short: 'Eventos' },
  { id: 'educacion', label: 'Educación e información', short: 'Educación' },
  { id: 'papeleria', label: 'Papelería y documentos', short: 'Papelería' },
  { id: 'temporada', label: 'Fechas y temporadas', short: 'Temporadas' },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const STYLES = ['Minimalista', 'Elegante', 'Lujo', 'Corporativo', 'Moderno', 'Editorial', 'Retro', 'Vintage', 'Geométrico', 'Abstracto', 'Tecnológico', 'Juvenil', 'Creativo', 'Natural', 'Comercial', 'Artístico', 'Futurista', 'Profesional', 'Divertido', 'Premium'] as const;
export type StyleName = (typeof STYLES)[number];

/* ------------------------------ Definiciones ------------------------------ */
export interface TplDef {
  id: string;
  name: string;
  cat: CategoryId;
  sub: string;
  layout: string;
  format: string;
  palette: PaletteKey;
  fonts: FontPairKey;
  style: StyleName;
  tags: string[];
  content: Content;
  featured?: boolean;
  trending?: boolean;
}

const CT = '@tunegocio · 000 000 0000';
const defs: TplDef[] = [];
const counter: Record<string, number> = {};
function T(name: string, cat: CategoryId, sub: string, layout: string, format: string, palette: PaletteKey, fonts: FontPairKey, style: StyleName, content: Content, flags = '', tags: string[] = []) {
  counter[layout] = (counter[layout] || 0) + 1;
  defs.push({
    id: `${layout}-${counter[layout]}`, name, cat, sub, layout, format, palette, fonts, style, content: { contact: CT, ...content },
    tags: [...tags, sub.toLowerCase(), style.toLowerCase()],
    featured: flags.includes('f') || undefined, trending: flags.includes('t') || undefined,
  });
}

/* A. Publicidad y promociones */
T('Oferta diagonal', 'publicidad', 'Ofertas especiales', 'ofertaDiagonal', 'poster', 'rojoNegro', 'impacto', 'Comercial', { title: 'Mega oferta de la semana', kicker: 'SOLO ESTE FIN', pct: '-40%', sub: 'En productos seleccionados. Hasta agotar existencias.', cta: 'Compra ahora' }, 'ft', ['oferta', 'descuento']);
T('Oferta diagonal vibrante', 'publicidad', 'Descuentos porcentuales', 'ofertaDiagonal', 'story', 'vibrante', 'fuerte', 'Juvenil', { title: 'Rebajas de locura', kicker: 'HOY', pct: '-30%', sub: 'En toda la tienda. Aprovecha antes de que termine.', cta: 'Ver ofertas' }, 't');
T('Descuento gigante', 'publicidad', 'Descuentos porcentuales', 'descuentoGigante', 'square', 'grafitoVioleta', 'moderna', 'Moderno', { title: 'En toda nuestra colección de temporada', kicker: 'HASTA', pct: '50%', cta: 'Aprovecha' }, 'f');
T('Descuento gigante cálido', 'publicidad', 'Promociones de temporada', 'descuentoGigante', 'flyer', 'naranjaAmarillo', 'negra', 'Creativo', { title: 'Verano de descuentos en todo el catálogo', kicker: 'HASTA', pct: '35%', cta: 'Quiero el mío' });
T('Lanzamiento dividido', 'publicidad', 'Lanzamientos de productos', 'lanzamientoSplit', 'flyer', 'azulCorp', 'serifSuave', 'Corporativo', { title: 'Nueva línea 2026', kicker: 'LANZAMIENTO', sub: 'Diseñada para ti, pensada en los detalles. Descubre lo nuevo.', cta: 'Descúbrelo' }, 'f');
T('Lanzamiento tech', 'publicidad', 'Lanzamientos de productos', 'lanzamientoSplit', 'square', 'tech', 'grotesk', 'Tecnológico', { title: 'El futuro ya llegó', kicker: 'NUEVO', sub: 'Tecnología que simplifica tu día a día.', cta: 'Conócelo' }, 't');
T('Liquidación en bandas', 'publicidad', 'Liquidaciones', 'liquidacionBandas', 'flyer', 'naranjaAmarillo', 'staat', 'Comercial', { title: 'Todo debe irse', kicker: 'LIQUIDACIÓN', pct: '70%', sub: 'Últimos días de liquidación total en piezas seleccionadas.', body: 'Tallas y modelos limitados', cta: 'Ver todo' });
T('Temporada en círculos', 'publicidad', 'Promociones de temporada', 'temporadaCirculos', 'square', 'coralTurquesa', 'fatface', 'Abstracto', { title: 'Nueva temporada', kicker: 'PRIMAVERA', pct: '20% OFF', sub: 'Colores frescos para empezar con todo.' }, 'f');
T('Temporada otoño', 'publicidad', 'Promociones de temporada', 'temporadaCirculos', 'flyer', 'tierra', 'editorial', 'Natural', { title: 'Hola, otoño', kicker: 'TEMPORADA', pct: '15% OFF', sub: 'Tonos cálidos y ofertas para consentirte.' });
T('Gran apertura con marco', 'publicidad', 'Anuncios de apertura', 'aperturaMarco', 'flyer', 'negroDorado', 'clasica', 'Lujo', { title: 'Inauguración', kicker: 'GRAN', date: '15 de marzo · 6:00 p. m.', sub: 'Música, brindis y sorpresas para los primeros visitantes.', place: 'Av. Principal #123, Centro' }, 'f');
T('Apertura vino', 'publicidad', 'Anuncios de apertura', 'aperturaMarco', 'a4v', 'vino', 'bodoni', 'Elegante', { title: 'Ya abrimos', kicker: 'BIENVENIDOS', date: 'Desde el 1 de abril', sub: 'Te esperamos con promociones de apertura.', place: 'Calle Reforma #45' });
T('Tiempo limitado', 'publicidad', 'Promociones de tiempo limitado', 'tiempoLimitado', 'horizontal', 'azulElectrico', 'impacto', 'Moderno', { title: 'Precios especiales en todo', kicker: 'SOLO POR', pct: '48 HRS', cta: 'Aprovecha' }, 't');
T('Producto hero', 'publicidad', 'Anuncios de productos', 'productoHero', 'flyer', 'rosaPastel', 'serifSuave', 'Elegante', { title: 'Tu nuevo favorito', sub: 'Calidad que se nota desde el primer día.', price: '$499', old: '$699', badge: 'NUEVO', cta: 'Pídelo hoy' }, 'f');
T('Producto hero oscuro', 'publicidad', 'Anuncios de productos', 'productoHero', 'square', 'marinoDorado', 'bodoni', 'Premium', { title: 'Edición especial', sub: 'Acabados premium en cantidad limitada.', price: '$1,290', old: '$1,590', badge: 'EXCLUSIVO', cta: 'Reservar' });
T('Servicio nuevo', 'publicidad', 'Anuncios de nuevos servicios', 'servicioNuevo', 'square', 'salud', 'redonda', 'Natural', { title: 'Nuevo servicio a domicilio', kicker: 'YA DISPONIBLE', sub: 'Agenda tu cita y recibe atención profesional donde estés.', cta: 'Agenda hoy' });
T('Publicidad de negocio', 'publicidad', 'Publicidad de negocios', 'negocioPublicidad', 'flyer', 'minimal', 'editorial', 'Editorial', { title: 'Hecho con dedicación', kicker: 'DESDE 2015', sub: 'Un negocio local que cuida cada detalle para ti.', cta: 'Visítanos' }, 't');

/* B. Redes sociales */
T('Cita para Instagram', 'redes', 'Frases promocionales', 'igCita', 'square', 'pastelLila', 'serifSuave', 'Minimalista', { title: 'Cada día es una oportunidad para empezar de nuevo', sub: '@tunegocio' }, 't');
T('Cita nocturna', 'redes', 'Frases promocionales', 'igCita', 'square', 'noche', 'garamond', 'Artístico', { title: 'Sueña en grande, empieza en pequeño', sub: '@tunegocio' });
T('Historia de evento', 'redes', 'Historias verticales', 'storyEvento', 'story', 'neonRetro', 'arcade', 'Retro', { title: 'Noche de música en vivo', kicker: 'ESTE VIERNES', date: '21:00', place: 'Terraza Central', cta: 'Reserva' }, 't');
T('Historia de promoción', 'redes', 'Historias verticales', 'storyEvento', 'story', 'rojoNegro', 'fuerte', 'Comercial', { title: '2×1 en toda la carta', kicker: 'SOLO HOY', date: '10 PM', sub: 'Válido hasta las 10 p. m.', place: 'Presenta esta historia', cta: 'Pide ya' });
T('Anuncio Facebook', 'redes', 'Anuncios para Facebook', 'fbAnuncio', 'horizontal', 'azulCorp', 'moderna', 'Corporativo', { title: 'Haz crecer tu negocio con nosotros', sub: 'Soluciones simples para resultados reales.', cta: 'Más información' });
T('Anuncio Facebook cálido', 'redes', 'Anuncios para Facebook', 'fbAnuncio', 'horizontal', 'calidoComida', 'redonda', 'Divertido', { title: 'Prueba lo nuevo de la casa', sub: 'Sabor casero con ingredientes frescos.', cta: 'Pedir ahora' });
T('Portada de publicación', 'redes', 'Portadas para publicaciones', 'portadaPublicacion', 'horizontal', 'minimal', 'editorial', 'Minimalista', { title: 'Guía completa para emprendedores', kicker: 'BLOG' }, 'f');
T('Portada de publicación pastel', 'redes', 'Portadas para publicaciones', 'portadaPublicacion', 'horizontal', 'pastelMenta', 'comfortaa', 'Natural', { title: 'Hábitos que cambian tu semana', kicker: 'CONSEJOS' });
T('Tips educativos', 'redes', 'Publicaciones educativas', 'educativoTips', 'square', 'azulCielo', 'moderna', 'Moderno', { title: '3 consejos para cuidar tu piel', kicker: 'APRENDE', list: ['Hidrátate a diario', 'Usa protector solar', 'Descansa lo suficiente'] });
T('Tips educativos juvenil', 'redes', 'Publicaciones educativas', 'educativoTips', 'flyer', 'limaJuvenil', 'grotesk', 'Juvenil', { title: '3 trucos para ahorrar tiempo', kicker: 'TIPS', list: ['Planea tu semana', 'Automatiza lo repetitivo', 'Aprende a decir no'] }, 't');
T('Frase en negrita', 'redes', 'Frases promocionales', 'fraseBold', 'square', 'vibrante', 'impacto', 'Creativo', { title: 'Haz lo que amas y hazlo con todo', sub: '@tunegocio' }, 'ft');
T('Frase tipográfica oscura', 'redes', 'Frases promocionales', 'fraseBold', 'story', 'grafitoVioleta', 'fuerte', 'Moderno', { title: 'Tu marca merece destacar', sub: '@tunegocio' });
T('Portada de reel', 'redes', 'Diseños para reels y videos', 'reelCover', 'story', 'azulElectrico', 'impacto', 'Futurista', { title: 'Mira cómo lo hacemos', pct: '5', kicker: 'PASOS' }, 't');
T('Testimonio de cliente', 'redes', 'Publicaciones de testimonios', 'testimonio', 'square', 'coralTurquesa', 'serifSuave', 'Profesional', { title: 'Excelente atención y resultados increíbles. ¡Totalmente recomendado!', sub: 'María González', foot: 'Cliente feliz' }, 'f');
T('Testimonio elegante', 'redes', 'Publicaciones de testimonios', 'testimonio', 'flyer', 'marinoDorado', 'clasica', 'Elegante', { title: 'Un servicio impecable, volveré sin duda.', sub: 'Carlos Ramírez', foot: 'Cliente' });
T('Anuncio de evento (fecha)', 'redes', 'Anuncios de eventos', 'eventoDate', 'flyer', 'azulElectrico', 'impacto', 'Moderno', { title: 'Feria de emprendedores', kicker: 'NOVIEMBRE', date: '28', sub: 'Música, talleres y mucho más.', place: 'Plaza Mayor · 10:00 a. m.' });
T('Carrusel de producto', 'redes', 'Carruseles de productos', 'carruselProducto', 'flyer', 'pastelMenta', 'redonda', 'Natural', { title: 'Vela aromática', sub: 'Aromas relajantes hechos a mano.', price: '$249', cta: 'Lo quiero' }, 't');
T('Carrusel de moda', 'redes', 'Carruseles de productos', 'carruselProducto', 'square', 'rosaPastel', 'bodoni', 'Elegante', { title: 'Bolso Aurora', sub: 'Cuero vegano, edición limitada.', price: '$890', cta: 'Comprar' });

/* C. Catálogos y productos */
T('Portada de catálogo', 'catalogos', 'Catálogos de ropa', 'catalogoPortada', 'a4v', 'negroDorado', 'editorial', 'Lujo', { title: 'Colección 2026', kicker: 'NUEVA TEMPORADA', sub: 'Estilo que te acompaña todo el año.' }, 'f');
T('Portada de catálogo fresca', 'catalogos', 'Catálogos de accesorios', 'catalogoPortada', 'a4v', 'coralTurquesa', 'moderna', 'Moderno', { title: 'Accesorios verano', kicker: 'CATÁLOGO', sub: 'Detalles que completan tu look.' });
T('Cuadrícula de productos', 'catalogos', 'Catálogos de calzado', 'catalogoGrid', 'a4v', 'minimal', 'moderna', 'Minimalista', { title: 'Calzado casual', items: [['Tenis Urban', 'Ligero y cómodo', '$899'], ['Mocasín Clásico', 'Piel genuina', '$1,190'], ['Sandalia Sol', 'Suela flexible', '$650'], ['Bota Trek', 'Impermeable', '$1,450']] }, 'f');
T('Cuadrícula tecnología', 'catalogos', 'Catálogos de productos tecnológicos', 'catalogoGrid', 'a4v', 'tech', 'grotesk', 'Tecnológico', { title: 'Gadgets destacados', items: [['Audífonos Pro', 'Cancelación de ruido', '$1,299'], ['Reloj S2', 'GPS y salud', '$2,490'], ['Cargador Rápido', '65 W USB-C', '$450'], ['Bocina Mini', 'Resistente al agua', '$780']] });
T('Lista de productos', 'catalogos', 'Catálogos de muebles', 'catalogoLista', 'a4v', 'tierra', 'serifSuave', 'Natural', { title: 'Muebles de sala', items: [['Sofá Nórdico', 'Tela antimanchas, 3 plazas', '$8,900'], ['Mesa de Centro', 'Madera de roble', '$2,350'], ['Librero Alto', '5 repisas ajustables', '$3,100'], ['Sillón Relax', 'Reclinable y suave', '$4,600']] });
T('Lista de cosméticos', 'catalogos', 'Catálogos de cosméticos', 'catalogoLista', 'a4v', 'rosaPastel', 'bodoni', 'Elegante', { title: 'Cuidado facial', items: [['Sérum Glow', 'Vitamina C, 30 ml', '$420'], ['Crema Hidratante', 'Piel sensible', '$350'], ['Mascarilla Calm', 'Efecto relajante', '$180'], ['Limpiador Suave', 'Uso diario', '$220']] });
T('Mosaico de fotos', 'catalogos', 'Catálogos de ropa', 'catalogoMosaico', 'a4v', 'vibrante', 'fatface', 'Creativo', { title: 'Lo más pedido' }, 't');
T('Catálogo tipo revista', 'catalogos', 'Catálogos de ropa', 'catalogoMagazine', 'a4v', 'marinoDorado', 'editorial', 'Editorial', { title: 'Estilo de temporada', kicker: 'EDITORIAL', sub: 'Las piezas que marcan tendencia.' }, 'f');
T('Lista de precios', 'catalogos', 'Listas de precios', 'listaPrecios', 'a4v', 'corpGris', 'moderna', 'Profesional', { title: 'Lista de precios', items: [['Consulta general', '', '$350'], ['Limpieza', '', '$500'], ['Valoración', '', '$250'], ['Tratamiento', '', '$1,200'], ['Seguimiento', '', '$300'], ['Paquete completo', '', '$2,400'], ['Urgencias', '', '$900'], ['Domicilio', '', '$650'], ['Estudios', '', '$780'], ['Certificado', '', '$200']] });
T('Producto destacado', 'catalogos', 'Catálogos de productos tecnológicos', 'catalogoDestacado', 'a4h', 'azulCorp', 'moderna', 'Corporativo', { title: 'Laptop Ultra 14', sub: 'Ligera, potente y con batería para todo el día.', price: '$14,990', list: ['Pantalla 14" 2K', '16 GB RAM', 'SSD 512 GB'], cta: 'Cotizar' });
T('Tres columnas de tarjetas', 'catalogos', 'Catálogos de servicios', 'catalogoTres', 'a4h', 'verdeCrema', 'serifSuave', 'Natural', { title: 'Nuestros paquetes', items: [['Básico', 'Ideal para empezar', '$499'], ['Plus', 'El más elegido', '$899'], ['Premium', 'Todo incluido', '$1,499']] });
T('Menú de productos', 'catalogos', 'Menús de productos', 'menuProductos', 'a4v', 'cafe', 'serifSuave', 'Vintage', { title: 'Nuestros productos', items: [['Café de olla', 'Canela y piloncillo', '$45'], ['Pan artesanal', 'Horneado cada mañana', '$38'], ['Mermelada casera', 'Frasco 250 g', '$75'], ['Granola', 'Bolsa 300 g', '$90']] });
T('Lookbook de moda', 'catalogos', 'Catálogos de ropa', 'catalogoLookbook', 'story', 'minimal', 'bodoni', 'Editorial', { title: 'Lookbook', pct: '01', kicker: 'PRIMAVERA', sub: 'Piezas esenciales' }, 't');

/* D. Restaurantes y alimentos */
T('Menú elegante', 'restaurantes', 'Menús elegantes', 'menuElegante', 'a4v', 'negroDorado', 'clasica', 'Lujo', { title: 'Menú', name: 'RESTAURANTE', items: [['Carpaccio de res', 'Parmesano y rúcula', '$185'], ['Risotto de hongos', 'Cremoso, con trufa', '$220'], ['Salmón a la plancha', 'Puré de camote', '$260'], ['Filete mignon', 'Salsa de vino tinto', '$340'], ['Pasta al pesto', 'Albahaca fresca', '$190'], ['Tiramisú', 'Receta de la casa', '$110']], foot: 'Precios en pesos mexicanos' }, 'f');
T('Menú elegante vino', 'restaurantes', 'Menús de restaurantes', 'menuElegante', 'a4v', 'vino', 'bodoni', 'Elegante', { title: 'Carta de vinos', name: 'BODEGA', items: [['Malbec reserva', 'Argentina', '$680'], ['Cabernet Sauvignon', 'Chile', '$590'], ['Tempranillo crianza', 'España', '$720'], ['Chardonnay', 'California', '$640']], foot: 'Pregunta por la copa del día' });
T('Menú de cafetería', 'restaurantes', 'Menús de cafeterías', 'menuCafe', 'a4v', 'cafe', 'serifSuave', 'Vintage', { title: 'Cafetería', name: 'CAFÉ DEL BARRIO', items: [['Espresso', 'Doble, intenso', '$35'], ['Capuchino', 'Espuma cremosa', '$55'], ['Latte vainilla', 'Suave y dulce', '$60'], ['Cold brew', '12 h de extracción', '$65'], ['Chai latte', 'Especias frescas', '$58'], ['Croissant', 'Mantequilla', '$45'], ['Moka', 'Chocolate y espresso', '$62'], ['Té verde', 'Hojas selectas', '$40'], ['Pan de elote', 'Receta casera', '$48'], ['Brownie', 'Con nuez', '$52']] }, 't');
T('Menú de restaurante', 'restaurantes', 'Menús de restaurantes', 'menuRestaurante', 'a4v', 'calidoComida', 'serifSuave', 'Comercial', { title: 'Nuestra carta', name: 'LA COCINA', items: [['Entradas', 'Guacamole, nachos, sopa del día', '$95'], ['Platos fuertes', 'Parrilla, pastas y mariscos', '$180'], ['Postres', 'Pastel de chocolate, flan', '$85'], ['Bebidas', 'Aguas frescas, cerveza, vino', '$45']] });
T('Menú de restaurante natural', 'restaurantes', 'Menús de restaurantes', 'menuRestaurante', 'a4v', 'verdeCrema', 'garamond', 'Natural', { title: 'Cocina de temporada', name: 'HUERTO', items: [['Ensaladas', 'Hojas verdes y vegetales asados', '$110'], ['Bowls', 'Granos, proteína y aderezos', '$150'], ['Sopas', 'Del día, caseras', '$90'], ['Jugos', 'Naturales y prensados', '$60']] });
T('Comida rápida', 'restaurantes', 'Promociones de comida rápida', 'comidaRapida', 'flyer', 'rojoNegro', 'fuerte', 'Comercial', { title: 'Hamburguesa doble', price: '$89', kicker: 'COMBO', sub: 'Con papas y refresco', cta: 'Pide ya' }, 'ft');
T('Comida rápida juvenil', 'restaurantes', 'Promociones de comida rápida', 'comidaRapida', 'story', 'naranjaAmarillo', 'arcade', 'Divertido', { title: 'Tacos al pastor', price: '3×$49', kicker: 'MARTES DE', sub: 'Con salsa de la casa', cta: 'Ordena' });
T('Anuncio de bebida', 'restaurantes', 'Anuncios de bebidas', 'bebidaAnuncio', 'flyer', 'coralTurquesa', 'redonda', 'Divertido', { title: 'Refréscate', kicker: 'NUEVAS BEBIDAS', sub: 'Frappés, smoothies y aguas frescas', price: '2×$99', cta: 'Pídelo' }, 't');
T('Anuncio de postre', 'restaurantes', 'Publicidad de postres', 'postreAnuncio', 'square', 'rosaPastel', 'sacramento', 'Elegante', { title: 'Dulces momentos', sub: 'Postres artesanales hechos con amor', price: 'Desde $55' }, 'f');
T('Menú digital con QR', 'restaurantes', 'Menús digitales con QR', 'menuQR', 'flyer', 'grafitoVioleta', 'moderna', 'Moderno', { title: 'Escanea y pide', sub: 'Consulta nuestro menú digital desde tu mesa.', cta: 'Menú digital' }, 'ft');
T('Menú digital claro', 'restaurantes', 'Menús digitales con QR', 'menuQR', 'a4v', 'papel', 'grotesk', 'Minimalista', { title: 'Nuestro menú', sub: 'Escanea el código con la cámara de tu celular.', cta: 'Ver carta' });
T('Combos', 'restaurantes', 'Promociones de combos', 'combos', 'horizontal', 'calidoComida', 'fuerte', 'Comercial', { title: 'Combos', items: [['Combo Uno', 'Hamburguesa + papas', '$99'], ['Combo Dos', '2 tacos + refresco', '$79'], ['Combo Familiar', 'Para 4 personas', '$299']] });
T('Nuevo platillo', 'restaurantes', 'Anuncios de nuevos platillos', 'nuevoPlatillo', 'square', 'verdeCrema', 'serifSuave', 'Natural', { title: 'Pasta cremosa de la casa', kicker: 'NUEVO PLATILLO', price: '$165', sub: 'Con hierbas frescas y queso parmesano.' });
T('Repostería', 'restaurantes', 'Negocios de repostería', 'reposteria', 'flyer', 'pastelLila', 'sacramento', 'Artístico', { title: 'Pasteles personalizados', sub: 'Para cumpleaños, bodas y toda ocasión especial.', cta: 'Haz tu pedido' }, 'f');

/* E. Negocios y empresas */
T('Tarjeta clásica', 'negocios', 'Tarjetas de presentación', 'tarjetaClasica', 'card', 'azulCorp', 'moderna', 'Corporativo', { name: 'ANA MARTÍNEZ', title: 'Directora comercial', contact: 'ana@tunegocio.com\n+52 000 000 0000\nwww.tunegocio.com', foot: 'Tu Negocio S.A. de C.V.' }, 'f');
T('Tarjeta clásica verde', 'negocios', 'Tarjetas de presentación', 'tarjetaClasica', 'card', 'verdeCrema', 'serifSuave', 'Natural', { name: 'LUIS HERRERA', title: 'Paisajismo y jardines', contact: 'luis@tunegocio.com\n+52 000 000 0000\nTu ciudad' });
T('Tarjeta oscura', 'negocios', 'Tarjetas de presentación', 'tarjetaOscura', 'card', 'negroDorado', 'clasica', 'Premium', { name: 'TU NEGOCIO', title: 'Consultoría estratégica', contact: 'contacto@tunegocio.com  ·  +52 000 000 0000' }, 't');
T('Tarjeta oscura tech', 'negocios', 'Tarjetas de presentación', 'tarjetaOscura', 'card', 'tech', 'grotesk', 'Tecnológico', { name: 'NOVA LABS', title: 'Desarrollo de software', contact: 'hola@novalabs.com  ·  +52 000 000 0000' });
T('Presentación de servicios', 'negocios', 'Presentaciones de servicios', 'presentacionServicios', 'slide', 'azulCorp', 'moderna', 'Corporativo', { title: 'Soluciones para tu empresa', sub: 'Estrategia, diseño y resultados que impulsan tu crecimiento.', list: ['Estrategia', 'Diseño', 'Resultados'] }, 'f');
T('Anuncio corporativo', 'negocios', 'Anuncios corporativos', 'corpAnuncio', 'flyer', 'corpGris', 'moderna', 'Profesional', { title: 'Impulsa tu empresa al siguiente nivel', kicker: 'EMPRESAS', list: ['Atención personalizada', 'Resultados medibles', 'Soporte permanente'], cta: 'Cotiza hoy' });
T('Propuesta comercial', 'negocios', 'Propuestas comerciales', 'propuestaComercial', 'a4v', 'marinoDorado', 'editorial', 'Premium', { title: 'Propuesta de servicios 2026', kicker: 'PROPUESTA COMERCIAL', sub: 'Preparada especialmente para tu empresa.', date: 'Enero 2026' });
T('Flyer empresarial', 'negocios', 'Flyers empresariales', 'flyerEmpresarial', 'a4v', 'azulElectrico', 'impacto', 'Moderno', { title: 'Tecnología que impulsa tu negocio', list: ['Enfoque en resultados', 'Respaldo y seguridad', 'Respuesta rápida'], sub: 'Más de 10 años acompañando a empresas como la tuya.', cta: 'Contáctanos' });
T('Estamos contratando', 'negocios', 'Anuncios de contratación', 'contratacion', 'flyer', 'rojoNegro', 'fuerte', 'Comercial', { title: 'Contratando', kicker: 'ESTAMOS', list: ['Experiencia mínima 1 año', 'Trabajo en equipo', 'Disponibilidad inmediata'], cta: 'Envía tu CV' }, 't');
T('Servicio profesional', 'negocios', 'Promociones de servicios profesionales', 'servicioProfesional', 'square', 'salud', 'moderna', 'Profesional', { title: 'Cuidamos de lo que más importa', list: ['Asesoría', 'Gestión', 'Soporte', 'Informes'], sub: 'Atención cercana, profesional y de confianza.' });
T('Inmobiliaria', 'negocios', 'Diseños para inmobiliarias', 'inmobiliaria', 'flyer', 'azulCorp', 'serifSuave', 'Profesional', { title: 'Casa en zona residencial', price: '$1,850,000', badge: 'EN VENTA', sub: 'Excelente ubicación, cerca de escuelas y comercios.', list: ['3 recámaras', '2 baños', '120 m²'] }, 'f');
T('Inmobiliaria premium', 'negocios', 'Diseños para inmobiliarias', 'inmobiliaria', 'square', 'negroDorado', 'bodoni', 'Lujo', { title: 'Residencia con vista al mar', price: '$7,900,000', badge: 'EXCLUSIVO', sub: 'Diseño contemporáneo y acabados de lujo.', list: ['4 recámaras', '5 baños', '420 m²'] });
T('Consultoría', 'negocios', 'Publicidad de consultorías', 'consultoria', 'horizontal', 'corpGris', 'serifSuave', 'Corporativo', { title: 'Consultoría que genera resultados', sub: 'Acompañamos a tu empresa desde la estrategia hasta la ejecución.', items: [['+250', 'clientes'], ['12', 'años'], ['98%', 'satisfacción']] });
T('Negocio local', 'negocios', 'Anuncios para pequeñas empresas', 'pequenaEmpresa', 'square', 'coralTurquesa', 'redonda', 'Divertido', { title: 'Gracias por apoyar el comercio local', sub: 'Cada compra ayuda a un sueño a seguir creciendo.' }, 't');

/* F. Eventos y celebraciones */
T('Cumpleaños con globos', 'eventos', 'Invitaciones de cumpleaños', 'cumpleGlobos', 'flyer', 'vibrante', 'divertida', 'Divertido', { title: '¡Mis XV años!', kicker: '¡Te invito a mi fiesta!', pct: '15', date: 'Sábado 14 de junio · 5:00 p. m.', place: 'Salón Jardín Real' }, 'f');
T('Cumpleaños infantil', 'eventos', 'Invitaciones de cumpleaños', 'cumpleGlobos', 'square', 'azulCielo', 'redonda', 'Divertido', { title: 'Mateo cumple', kicker: '¡Ven a celebrar!', pct: '5', date: 'Domingo 8 de junio · 4:00 p. m.', place: 'Casa de Mateo' });
T('Boda elegante', 'eventos', 'Invitaciones de bodas', 'bodaElegante', 'a4v', 'marinoDorado', 'sacramento', 'Elegante', { title: 'Sofía & Daniel', kicker: 'NOS CASAMOS', date: '20 de septiembre de 2026', place: 'Hacienda Los Olivos · 5:00 p. m.', sub: 'Será un honor contar con tu presencia.' }, 'ft');
T('Boda romántica', 'eventos', 'Invitaciones elegantes', 'bodaElegante', 'flyer', 'rosaPastel', 'tangerine', 'Artístico', { title: 'Laura & Andrés', kicker: 'CELEBRA CON NOSOTROS', date: '12 de octubre de 2026', place: 'Jardín Las Rosas', sub: 'Recepción a continuación.' });
T('Fiesta neón', 'eventos', 'Anuncios de fiestas', 'fiestaNeon', 'story', 'neonRetro', 'arcade', 'Retro', { title: 'Noche retro', kicker: 'NOCHE DE', date: 'Sáb 22 · 10 PM', place: 'Club Central · Entrada libre', cta: 'Reserva tu lugar' }, 't');
T('Evento empresarial', 'eventos', 'Eventos empresariales', 'eventoEmpresarial', 'slide', 'azulCorp', 'moderna', 'Corporativo', { title: 'Cumbre de innovación', kicker: 'CONFERENCIA', date: '12 de mayo', place: 'Centro de Convenciones', items: [['9:00', 'Registro y bienvenida'], ['10:00', 'Conferencia magistral'], ['12:00', 'Panel de expertos'], ['14:00', 'Networking y comida']] });
T('Concierto', 'eventos', 'Anuncios de conciertos', 'concierto', 'poster', 'rojoNegro', 'impacto', 'Creativo', { title: 'Festival Rock Fest', kicker: 'EN VIVO', list: ['Los Cometas', 'Ruido Blanco', 'Vía Láctea'], date: '5 de julio', place: 'Foro Sol · Puertas 6 p. m.', cta: 'Boletos' }, 'ft');
T('Concierto eléctrico', 'eventos', 'Anuncios de conciertos', 'concierto', 'story', 'azulElectrico', 'staat', 'Futurista', { title: 'Noche Electro', kicker: 'DJ SET', list: ['DJ Nova', 'Kira', 'Beta'], date: '18 de agosto', place: 'Arena Norte · 9 p. m.', cta: 'Boletos' });
T('Evento escolar', 'eventos', 'Eventos escolares', 'eventoEscolar', 'flyer', 'naranjaAmarillo', 'redonda', 'Juvenil', { title: 'Festival de primavera', kicker: 'ESCUELA PRIMARIA', date: '15 de mayo', sub: 'Habrá juegos, música y concursos para toda la familia. ¡Te esperamos!', place: 'Patio principal de la escuela' });
T('Navidad con esferas', 'eventos', 'Celebraciones de temporada', 'navidadEsferas', 'square', 'vino', 'fatface', 'Artístico', { title: 'Felices fiestas', kicker: 'FELIZ', sub: 'Que tu hogar se llene de paz y alegría.' });
T('Inauguración con cinta', 'eventos', 'Anuncios de inauguraciones', 'inauguracionCinta', 'square', 'rosaRojo', 'fatface', 'Comercial', { title: 'Inauguración', kicker: 'GRAN', date: '10 de abril', place: 'Av. Reforma #200, Centro', sub: 'Música, regalos y descuentos de apertura.' }, 'f');
T('Invitación minimalista', 'eventos', 'Invitaciones elegantes', 'invitacionMinimal', 'a4v', 'minimal', 'editorial', 'Minimalista', { title: 'Cena de gala anual', kicker: 'INVITACIÓN', date: 'Viernes 9 de octubre · 8 p. m.', place: 'Hotel Gran Plaza, Salón Cristal' });
T('Cartel de evento', 'eventos', 'Carteles de eventos', 'cartelEvento', 'poster', 'naranjaAmarillo', 'fuerte', 'Creativo', { title: 'Gran Feria Local', date: '3 y 4 de mayo', place: 'Parque Central · 10:00 a 20:00', sub: 'Entrada libre · Música en vivo' }, 't');

/* G. Educación e información */
T('Infografía en pasos', 'educacion', 'Infografías', 'infografiaPasos', 'a4v', 'azulCielo', 'moderna', 'Moderno', { title: 'Cómo resolver un problema', items: [['Observa', 'Identifica el problema'], ['Planea', 'Define los pasos'], ['Ejecuta', 'Pon manos a la obra'], ['Evalúa', 'Mide y mejora']] }, 'f');
T('Infografía pastel', 'educacion', 'Fichas informativas', 'infografiaPasos', 'poster', 'pastelMenta', 'comfortaa', 'Natural', { title: 'Rutina saludable', items: [['Despierta', 'Hidrátate al levantarte'], ['Muévete', '20 minutos de ejercicio'], ['Nutre', 'Come variado y fresco'], ['Descansa', 'Duerme 8 horas']] });
T('Mapa conceptual', 'educacion', 'Mapas conceptuales', 'mapaConceptual', 'slide', 'verdeCrema', 'moderna', 'Profesional', { title: 'Ecosistema', list: ['Productores', 'Consumidores', 'Descomponedores', 'Energía solar'] });
T('Clases educativas', 'educacion', 'Diseños de cursos y talleres', 'educativoClases', 'square', 'azulElectrico', 'impacto', 'Juvenil', { title: 'Inglés', kicker: 'CLASES DE', list: ['Grupos reducidos', 'Material incluido', 'Todos los niveles'], cta: 'Inscríbete' }, 't');
T('Portada escolar', 'educacion', 'Portadas escolares', 'portadaEscolar', 'a4v', 'pastelLila', 'redonda', 'Divertido', { title: 'Proyecto de ciencias naturales', kicker: 'TRABAJO ESCOLAR' });
T('Horario semanal', 'educacion', 'Horarios', 'horarioSemanal', 'a4h', 'limaJuvenil', 'grotesk', 'Juvenil', { title: 'Mi horario de clases' });
T('Certificado clásico', 'educacion', 'Certificados', 'certificado', 'a4h', 'marinoDorado', 'clasica', 'Elegante', { title: 'Nombre del participante', kicker: 'CERTIFICADO DE RECONOCIMIENTO', sub: 'Por su destacada participación y compromiso durante el curso.', date: 'Fecha' }, 'f');
T('Certificado moderno', 'educacion', 'Certificados', 'certificado', 'a4h', 'verdeCrema', 'garamond', 'Natural', { title: 'Nombre del alumno', kicker: 'DIPLOMA DE FINALIZACIÓN', sub: 'Ha completado satisfactoriamente el taller de formación.', date: 'Fecha' });
T('Presentación informativa', 'educacion', 'Presentaciones de información', 'presentacionInfo', 'slide', 'tech', 'grotesk', 'Tecnológico', { title: 'El uso de energía limpia crece cada año', pct: '85%', kicker: 'DATO CLAVE', list: ['Menor impacto ambiental', 'Ahorro a largo plazo', 'Tecnología accesible'] });
T('Ficha informativa', 'educacion', 'Fichas informativas', 'fichaInformativa', 'flyer', 'naranjaAmarillo', 'redonda', 'Divertido', { title: 'El Sol', items: [['Tipo', 'Estrella enana amarilla'], ['Edad', '4,600 millones de años'], ['Temperatura', '5,500 °C en superficie'], ['Distancia', '150 millones de km']] });
T('Cartel de prevención', 'educacion', 'Carteles de prevención', 'prevencionAlerta', 'poster', 'rojoNegro', 'fuerte', 'Comercial', { title: 'Precaución', sub: 'Mantén la distancia y sigue las indicaciones de seguridad.', cta: 'Cuídate, cuídanos' }, 't');
T('Curso o taller', 'educacion', 'Diseños de cursos y talleres', 'cursoTaller', 'flyer', 'coralTurquesa', 'moderna', 'Creativo', { title: 'Taller de fotografía para principiantes', badge: 'TALLER', date: 'Sábados', place: 'En línea', price: '$499', sub: 'Aprende a usar tu cámara o celular como un profesional.', cta: 'Reserva tu lugar' }, 'f');

/* H. Papelería y documentos */
T('Carta con membrete', 'papeleria', 'Cartas profesionales', 'cartaMembrete', 'a4v', 'azulCorp', 'moderna', 'Corporativo', { title: 'Estimado cliente:', date: 'Ciudad, 1 de enero de 2026', sub: 'Atentamente,' });
T('Currículum lateral', 'papeleria', 'Currículums', 'curriculum', 'a4v', 'corpGris', 'serifSuave', 'Profesional', { title: 'Nombre Apellido', sub: 'Puesto profesional', list: ['Comunicación', 'Liderazgo', 'Excel', 'Inglés'], contact: 'correo@ejemplo.com\n+52 000 000 0000\nTu ciudad' }, 'ft');
T('Currículum moderno', 'papeleria', 'Currículums', 'curriculum', 'a4v', 'marinoDorado', 'bodoni', 'Elegante', { title: 'Alex Rivera', sub: 'Diseñador gráfico', list: ['Branding', 'Ilustración', 'Figma', 'Fotografía'], contact: 'alex@correo.com\n+52 000 000 0000\nTu ciudad' });
T('Hoja informativa', 'papeleria', 'Hojas informativas', 'hojaInformativa', 'a4v', 'salud', 'moderna', 'Moderno', { title: 'Guía rápida de servicios', kicker: 'INFORMACIÓN', sub: 'Un dato destacado que quieres resaltar.' });
T('Portada de documento', 'papeleria', 'Portadas de documentos', 'portadaDocumento', 'a4v', 'grafitoVioleta', 'moderna', 'Geométrico', { title: 'Informe anual', kicker: 'DOCUMENTO', sub: 'Resumen de actividades y resultados.', date: '2026' }, 't');
T('Portada de documento clara', 'papeleria', 'Portadas de documentos', 'portadaDocumento', 'a4v', 'papel', 'editorial', 'Minimalista', { title: 'Manual de marca', kicker: 'GUÍA', sub: 'Identidad, color y tipografía.', date: '2026' });
T('Folleto', 'papeleria', 'Folletos', 'folleto', 'a4v', 'verdeCrema', 'serifSuave', 'Natural', { title: 'Conoce nuestro negocio', items: [['Quiénes somos', 'Una empresa familiar con pasión por lo que hace.'], ['Servicios', 'Soluciones a la medida para cada cliente.'], ['Contacto', 'Visítanos o escríbenos para más información.']] });
T('Tríptico', 'papeleria', 'Trípticos', 'triptico', 'a4h', 'azulCorp', 'moderna', 'Corporativo', { title: 'Bienvenidos', kicker: 'BIENVENIDOS', list: ['Asesoría personalizada', 'Atención rápida', 'Planes a tu medida'], cta: 'Visítanos' }, 'f');
T('Reporte visual', 'papeleria', 'Reportes visuales', 'reporteVisual', 'a4v', 'azulCorp', 'moderna', 'Profesional', { title: 'Reporte trimestral', date: 'T1 · 2026', items: [['+24%', 'Ventas'], ['1,280', 'Clientes'], ['98%', 'Satisfacción'], ['$85K', 'Ingresos']] });
T('Portada de presentación', 'papeleria', 'Portadas de presentación', 'portadaPresentacion', 'slide', 'grafitoVioleta', 'moderna', 'Moderno', { title: 'Plan estratégico 2026', kicker: 'PRESENTACIÓN', sub: 'Resultados, objetivos y próximos pasos.' }, 'f');
T('Portada de presentación elegante', 'papeleria', 'Portadas de presentación', 'portadaPresentacion', 'slide', 'negroDorado', 'clasica', 'Premium', { title: 'Propuesta para inversionistas', kicker: 'CONFIDENCIAL', sub: 'Una visión de crecimiento sostenible.' });
T('Hoja de trabajo', 'papeleria', 'Hojas de trabajo', 'hojaTrabajo', 'a4v', 'naranjaAmarillo', 'redonda', 'Divertido', { title: 'Hoja de trabajo', sub: 'Lee con atención y responde cada pregunta.' });
T('Cotización', 'papeleria', 'Documentos comerciales', 'cotizacion', 'a4v', 'corpGris', 'moderna', 'Profesional', { title: 'COTIZACIÓN', date: 'Folio 0001', items: [['Servicio uno', '1', '$000', '$000'], ['Servicio dos', '2', '$000', '$000'], ['Servicio tres', '1', '$000', '$000']], price: '$0,000', body: 'Vigencia de 15 días. Pago del 50% al aceptar.' });

/* H. Fechas y temporadas (México) */
T('Buen Fin', 'temporada', 'Buen Fin y Black Friday', 'ofertaDiagonal', 'poster', 'rojoNegro', 'impacto', 'Comercial', { title: 'Ofertas del año', kicker: 'EL BUEN FIN', pct: '-50%', sub: 'Descuentos en toda la tienda. Solo por tiempo limitado.', cta: 'Aprovecha ya' }, 'ft', ['buen fin', 'noviembre', 'ofertas']);
T('Buen Fin en historia', 'temporada', 'Buen Fin y Black Friday', 'storyEvento', 'story', 'naranjaAmarillo', 'fuerte', 'Comercial', { title: 'Llegó el Buen Fin', kicker: 'DEL 13 AL 16 DE NOVIEMBRE', date: 'Hasta -40%', place: 'En toda la tienda', cta: 'Ver ofertas' }, 't', ['buen fin', 'noviembre']);
T('Black Friday', 'temporada', 'Buen Fin y Black Friday', 'descuentoGigante', 'square', 'negroDorado', 'impacto', 'Premium', { title: 'En productos seleccionados', kicker: 'BLACK FRIDAY', pct: '60%', cta: 'Comprar ahora' }, 'f', ['black friday', 'viernes negro']);
T('Hot Sale', 'temporada', 'Buen Fin y Black Friday', 'tiempoLimitado', 'horizontal', 'azulElectrico', 'fuerte', 'Moderno', { title: 'Hot Sale: precios que queman', kicker: 'SOLO POR', pct: '3 DÍAS', cta: 'Compra hoy' }, '', ['hot sale', 'mayo']);
T('Día de Muertos', 'temporada', 'Día de Muertos', 'temporadaCirculos', 'flyer', 'naranjaAmarillo', 'fatface', 'Artístico', { title: 'Honramos a quienes nos dieron vida', kicker: 'DÍA DE MUERTOS', pct: '1 y 2 NOV', sub: 'Ofrenda, pan de muerto y chocolate caliente.' }, 'ft', ['muertos', 'ofrenda', 'noviembre']);
T('Altar y ofrenda', 'temporada', 'Día de Muertos', 'invitacionMinimal', 'a4v', 'noche', 'garamond', 'Artístico', { title: 'Concurso de altares', kicker: 'DÍA DE MUERTOS', date: 'Sábado 1 de noviembre · 6 p. m.', place: 'Plaza principal' }, '', ['muertos', 'altar']);
T('Pan de muerto', 'temporada', 'Día de Muertos', 'postreAnuncio', 'square', 'tierra', 'serifSuave', 'Vintage', { title: 'Pan de muerto de temporada', sub: 'Recién horneado, con receta de la casa', price: '$45 pieza' }, '', ['muertos', 'pan', 'panaderia']);
T('Noche de brujas', 'temporada', 'Halloween', 'fiestaNeon', 'story', 'noche', 'arcade', 'Retro', { title: 'Noche de brujas', kicker: 'FIESTA DE', date: '31 de octubre · 9 PM', place: 'Disfraz obligatorio', cta: 'Reserva' }, 't', ['halloween', 'octubre']);
T('Halloween promo', 'temporada', 'Halloween', 'ofertaDiagonal', 'square', 'naranjaAmarillo', 'staat', 'Divertido', { title: 'Truco o trato', kicker: 'HALLOWEEN', pct: '-31%', sub: 'Dulces ofertas solo hasta el 31 de octubre.', cta: 'Quiero mi trato' }, '', ['halloween']);
T('Feliz Navidad', 'temporada', 'Navidad y Año Nuevo', 'navidadEsferas', 'square', 'rojoNegro', 'fatface', 'Artístico', { title: 'Feliz Navidad', kicker: 'FELIZ', sub: 'Gracias por ser parte de nuestro año. Te deseamos paz y salud.' }, 'f', ['navidad', 'diciembre']);
T('Ofertas navideñas', 'temporada', 'Navidad y Año Nuevo', 'temporadaCirculos', 'square', 'vino', 'bodoni', 'Elegante', { title: 'Regalos para todos', kicker: 'NAVIDAD', pct: '25% OFF', sub: 'Encuentra el regalo perfecto con envío gratis.' }, 't', ['navidad', 'regalos']);
T('Posada', 'temporada', 'Navidad y Año Nuevo', 'cumpleGlobos', 'flyer', 'verdeCrema', 'divertida', 'Divertido', { title: '¡Gran posada!', kicker: 'TE INVITAMOS A NUESTRA', pct: '16', date: 'Sábado 16 de diciembre · 7:00 p. m.', place: 'Casa de la familia' }, '', ['posada', 'navidad']);
T('Año Nuevo', 'temporada', 'Navidad y Año Nuevo', 'fraseBold', 'story', 'negroDorado', 'impacto', 'Premium', { title: 'Feliz año nuevo, que sea el mejor', sub: '@tunegocio' }, 't', ['año nuevo', 'enero']);
T('Cena de fin de año', 'temporada', 'Navidad y Año Nuevo', 'bodaElegante', 'a4v', 'marinoDorado', 'clasica', 'Lujo', { title: 'Cena de fin de año', kicker: 'DESPIDE EL AÑO CON NOSOTROS', date: '31 de diciembre · 9:00 p. m.', place: 'Reserva tu mesa', sub: 'Menú de cinco tiempos y brindis de medianoche.' }, '', ['año nuevo', 'cena']);
T('Día de Reyes', 'temporada', 'Día de Reyes', 'postreAnuncio', 'flyer', 'rosaRojo', 'fatface', 'Comercial', { title: 'Rosca de Reyes', sub: 'Con relleno de crema, nata o cajeta. Pídela con tiempo', price: 'Desde $180' }, '', ['reyes', 'rosca', 'enero']);
T('San Valentín', 'temporada', 'Amor y Amistad', 'productoHero', 'flyer', 'rosaRojo', 'sacramento', 'Elegante', { title: 'Regala amor', sub: 'Detalles hechos para sorprender a esa persona especial.', price: '$299', old: '$399', badge: '14 DE FEBRERO', cta: 'Hacer mi pedido' }, 'f', ['san valentin', 'febrero', 'amor']);
T('Amor y Amistad', 'temporada', 'Amor y Amistad', 'igCita', 'square', 'pastelLila', 'serifSuave', 'Minimalista', { title: 'Feliz Día del Amor y la Amistad', sub: '@tunegocio' }, '', ['amistad', 'febrero']);
T('Cena romántica', 'temporada', 'Amor y Amistad', 'invitacionMinimal', 'a4v', 'vino', 'bodoni', 'Elegante', { title: 'Cena para dos', kicker: 'SAN VALENTÍN', date: 'Viernes 14 de febrero · 8 p. m.', place: 'Reserva con anticipación' }, '', ['san valentin', 'cena']);
T('Día de la Mujer', 'temporada', 'Día de la Mujer', 'fraseBold', 'square', 'pastelLila', 'fatface', 'Creativo', { title: 'Hoy y siempre, mujeres que inspiran', sub: '8 DE MARZO · @tunegocio' }, '', ['8m', 'marzo', 'mujer']);
T('Día del Niño', 'temporada', 'Día del Niño', 'cumpleGlobos', 'square', 'azulCielo', 'redonda', 'Divertido', { title: '¡Feliz día, peques!', kicker: 'FESTEJA CON NOSOTROS', pct: '30', date: '30 de abril · 4:00 p. m.', place: 'Juegos, pastel y sorpresas' }, 't', ['dia del niño', 'abril']);
T('Día de las Madres', 'temporada', 'Día de las Madres', 'productoHero', 'square', 'rosaPastel', 'serifSuave', 'Elegante', { title: 'Para la mejor mamá del mundo', sub: 'Un detalle con todo nuestro cariño.', price: '$349', old: '$449', badge: '10 DE MAYO', cta: 'Regálalo hoy' }, 'ft', ['dia de las madres', 'mayo', 'mama']);
T('Mamá en historia', 'temporada', 'Día de las Madres', 'storyEvento', 'story', 'rosaRojo', 'fatface', 'Comercial', { title: 'Consiente a mamá', kicker: 'DÍA DE LAS MADRES', date: '10 de mayo', place: 'Ofertas en regalos', cta: 'Ver regalos' }, '', ['dia de las madres', 'mayo']);
T('Día del Padre', 'temporada', 'Día del Padre', 'descuentoGigante', 'flyer', 'marinoDorado', 'moderna', 'Profesional', { title: 'En regalos para papá', kicker: 'DÍA DEL PADRE · HASTA', pct: '30%', cta: 'Elige su regalo' }, 't', ['dia del padre', 'junio', 'papa']);
T('Fiestas patrias', 'temporada', 'Fiestas Patrias', 'aperturaMarco', 'flyer', 'verdeCrema', 'fatface', 'Comercial', { title: '¡Viva México!', kicker: 'FIESTAS PATRIAS', date: '15 y 16 de septiembre', sub: 'Pozole, antojitos y mucha alegría para toda la familia.', place: 'Te esperamos con el mejor sabor' }, 'f', ['septiembre', '15 de septiembre', 'mexico']);
T('Noche mexicana', 'temporada', 'Fiestas Patrias', 'comidaRapida', 'flyer', 'rojoNegro', 'fuerte', 'Comercial', { title: 'Pozole para llevar', price: '$95', kicker: 'NOCHE MEXICANA', sub: 'Con tostadas y todos los complementos', cta: 'Pide el tuyo' }, '', ['septiembre', 'pozole']);
T('Regreso a clases', 'temporada', 'Regreso a clases', 'educativoClases', 'square', 'limaJuvenil', 'grotesk', 'Juvenil', { title: 'Útiles escolares', kicker: 'REGRESO A CLASES', list: ['Listas completas', 'Mochilas y uniformes', 'Descuentos por paquete'], cta: 'Arma tu lista' }, 't', ['regreso a clases', 'agosto', 'escuela']);
T('Verano', 'temporada', 'Vacaciones y verano', 'bebidaAnuncio', 'flyer', 'coralTurquesa', 'redonda', 'Divertido', { title: 'Hola, verano', kicker: 'TEMPORADA DE CALOR', sub: 'Bebidas heladas, helados y mucho sabor', price: '2×$99', cta: 'Refréscate' }, '', ['verano', 'vacaciones', 'calor']);
T('Rebajas de temporada', 'temporada', 'Vacaciones y verano', 'liquidacionBandas', 'flyer', 'naranjaAmarillo', 'staat', 'Comercial', { title: 'Fin de temporada', kicker: 'REBAJAS', pct: '50%', sub: 'Últimos días con precios especiales.', body: 'Hasta agotar existencias', cta: 'Ver todo' }, '', ['rebajas', 'fin de temporada']);

export const TEMPLATE_DEFS: TplDef[] = defs;

/* ------------------------------ Metadatos ligeros ------------------------------ */
export interface TplMeta extends TplDef {
  w: number; h: number; outW: number; outH: number;
  ratio: number;
  formatLabel: string;
  dims: string;
  orientation: 'Vertical' | 'Horizontal' | 'Cuadrado';
  colors: ColorFamily[];
  swatches: string[];
  catLabel: string;
  search: string;
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const normText = norm;

export const TEMPLATE_INDEX: TplMeta[] = defs.map((d) => {
  const f = FORMAT_BY_ID[d.format];
  const p = PALETTES[d.palette];
  const fams = Array.from(new Set([colorFamily(p.primary), colorFamily(p.bg), colorFamily(p.accent)]));
  const cat = CATEGORIES.find((c) => c.id === d.cat)!;
  return {
    ...d, w: f.w, h: f.h, outW: f.outW, outH: f.outH, ratio: +(f.outW / f.w).toFixed(4), formatLabel: f.label,
    dims: `${f.outW} × ${f.outH}`, orientation: orientationOf(f.w, f.h), colors: fams, swatches: [p.bg, p.primary, p.accent],
    catLabel: cat.short,
    search: norm([d.name, cat.label, d.sub, d.style, f.label, d.tags.join(' '), d.content.title, d.content.kicker || ''].join(' ')),
  };
});
export const META_BY_ID = new Map(TEMPLATE_INDEX.map((m) => [m.id, m]));

/* ------------------------------ Construcción bajo demanda ------------------------------ */
export interface FullTemplate extends BuiltTemplate { size: CanvasSize; meta: TplMeta }
const cache = new Map<string, FullTemplate>();

export function buildTemplate(id: string): FullTemplate | null {
  const hit = cache.get(id);
  if (hit) return hit;
  const meta = META_BY_ID.get(id);
  if (!meta) return null;
  const fn = LAYOUTS[meta.layout];
  if (!fn) return null;
  const fmt = FORMAT_BY_ID[meta.format];
  const b = new B(fmt.w, fmt.h, PALETTES[meta.palette], FONT_PAIRS[meta.fonts]);
  fn(b, meta.content);
  const built = b.done();
  const full: FullTemplate = { ...built, size: sizeOfFormat(fmt), meta };
  cache.set(id, full);
  if (cache.size > 40) cache.delete(cache.keys().next().value as string);
  return full;
}