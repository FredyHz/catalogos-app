// Curso "Aprende StyleFreds": lecciones cortas, paso a paso, con un botón para practicar en la herramienta real.
// Para agregar una lección, añade un objeto a LESSONS (el orden del arreglo es el orden del curso).
export interface LessonStep { title: string; text: string }
export interface Lesson {
  id: string;
  module: string;
  title: string;
  minutes: number;
  summary: string;
  steps: LessonStep[];
  tip?: string;
  practice: { label: string; href: string }[];
}

export const MODULES = [
  { id: 'empieza', title: 'Empieza aquí', blurb: 'Conoce el panel y deja listo tu negocio.' },
  { id: 'catalogos', title: 'Catálogos', blurb: 'Arma tu catálogo, llénalo de productos y compártelo.' },
  { id: 'posters', title: 'Posters y anuncios', blurb: 'Diseña publicidad para tus redes y para imprimir.' },
  { id: 'extra', title: 'Más herramientas', blurb: 'Fotos, asistente de IA, estadísticas y trucos.' },
] as const;

const MODE_NOTE = 'Si ves muchas herramientas sueltas, estás en modo Pro: pulsa “Simple” arriba para verlo todo ordenado, como en esta lección.';

export const LESSONS: Lesson[] = [
  {
    id: 'conoce-el-panel', module: 'empieza', title: 'Conoce tu panel', minutes: 2,
    summary: 'Dónde está cada cosa para que nunca te pierdas.',
    steps: [
      { title: 'Crear', text: 'En la pantalla de inicio verás cuatro tarjetas: Posters, Anuncios, Catálogos y Edición (un lienzo en blanco). Ahí empiezas cualquier diseño.' },
      { title: 'El menú de arriba', text: 'Plantillas te lleva a diseños ya hechos. Herramientas tiene el editor en blanco, Editar fotos y Mi Marca. Recursos junta tus publicaciones, estadísticas y todos tus diseños.' },
      { title: 'Tu perfil', text: 'Toca tu foto, arriba a la derecha, para ir a Mi Marca, Publicaciones, Mi cuenta o cerrar sesión.' },
      { title: 'Tus diseños recientes', text: 'Más abajo aparecen los últimos diseños que tocaste. Un clic y sigues donde te quedaste.' },
    ],
    tip: 'Tu trabajo se guarda solo mientras editas. No tienes que acordarte de guardar a cada rato.',
    practice: [{ label: 'Ir a mi panel', href: '/dashboard' }],
  },
  {
    id: 'mi-marca', module: 'empieza', title: 'Configura Mi Marca', minutes: 3,
    summary: 'Pon tu logo, colores y WhatsApp una sola vez y úsalos en todo.',
    steps: [
      { title: 'Abre Mi Marca', text: 'Entra desde el botón “Kit de Marca” de arriba o desde el menú Herramientas.' },
      { title: 'Sube tu logo', text: 'Usa una imagen cuadrada o con fondo transparente (PNG) para que se vea limpia sobre cualquier color.' },
      { title: 'Elige tus colores', text: 'Escoge tu color principal y los de apoyo. Con ellos, las plantillas se pintan solas con los colores de tu negocio.' },
      { title: 'Escribe tu WhatsApp', text: 'Con el código de país y sin signos ni espacios. Ejemplo para México: 5215512345678. Con este número, tus clientes te mandan el pedido por WhatsApp.' },
      { title: 'Guarda', text: 'Pulsa guardar. Desde ahora, el botón “Aplicar mi marca” de los editores usa estos datos.' },
    ],
    tip: 'Sin el número de WhatsApp tus clientes no podrán hacerte pedidos desde el catálogo.',
    practice: [{ label: 'Abrir Mi Marca', href: '/dashboard/marca' }],
  },
  {
    id: 'primer-catalogo', module: 'catalogos', title: 'Crea tu primer catálogo', minutes: 5,
    summary: 'De cero a un catálogo con páginas bonitas.',
    steps: [
      { title: 'Crea el catálogo', text: 'Entra a Catálogos y pulsa “+ Nuevo catálogo”. Ponle un nombre, por ejemplo el de tu tienda.' },
      { title: 'Elige tus páginas', text: 'En el editor, abre “Páginas”. Elige un estilo de portada, de productos o de contacto. También hay paquetes completos que arman varias hojas de una vez.' },
      { title: 'Cambia los textos', text: 'Toca un texto de la hoja para seleccionarlo y escribe encima. Aparece un cuadro de edición rápida con tamaño, color, negritas y alineación.' },
      { title: 'Cambia las fotos', text: 'Toca una foto y pulsa “Cambiar foto”. Si quieres ver todas las opciones, pulsa “Todas las opciones”.' },
      { title: 'Agrega más hojas', text: 'Usa “Duplicar esta hoja” para repetir una página y cambiarle el contenido.' },
    ],
    tip: MODE_NOTE + ' Y si te equivocas, “Deshacer” (o Ctrl+Z) lo arregla.',
    practice: [{ label: 'Crear un catálogo', href: '/dashboard/catalogos' }],
  },
  {
    id: 'productos', module: 'catalogos', title: 'Agrega tus productos', minutes: 4,
    summary: 'Nombre, foto y precio, con ayuda de la IA para describirlos.',
    steps: [
      { title: 'Abre Productos', text: 'Dentro del editor de tu catálogo, entra a la sección “Productos”.' },
      { title: 'Agregar producto', text: 'Pulsa “Agregar producto”. Escribe el nombre, el precio y sube una foto (o elige una de tu galería).' },
      { title: 'Descripción con IA', text: 'En la ventana del producto, “Escribir con IA” redacta una descripción por ti. Léela y cámbiala si quieres.' },
      { title: 'Quita el fondo de la foto', text: 'Para fotos más profesionales, selecciona la imagen en la hoja y pulsa “Quitar fondo”. La primera vez tarda un poco porque descarga el modelo.' },
      { title: 'Arma las páginas', text: 'Cuando tengas tus productos, usa “Armar páginas con mis productos” y se crean las hojas con ellos.' },
    ],
    tip: 'Las fotos con buena luz y fondo liso venden más. Tómalas de día, cerca de una ventana.',
    practice: [{ label: 'Ir a mis catálogos', href: '/dashboard/catalogos' }],
  },
  {
    id: 'subida-masiva', module: 'catalogos', title: 'Subir muchos productos de golpe', minutes: 4,
    summary: 'Sube todas tus fotos a la vez y ordénalas.',
    steps: [
      { title: 'Nombra tus fotos', text: 'Antes de subirlas, ponles nombres con números: 1, 2, 3… Así se ordenan solas en el catálogo. Los nombres de las fotos se usan como nombre del producto.' },
      { title: 'Subir varias fotos a la vez', text: 'En Productos, pulsa “Subir varias fotos a la vez” y elige todas tus fotos juntas.' },
      { title: 'Revisa la lista', text: 'Verás cada producto con su número. Puedes corregir el nombre y el precio, o poner el mismo precio a todos.' },
      { title: 'Cambia el orden', text: 'Arrastra un producto desde el agarrador (⋮⋮) para moverlo, o usa las flechas ↑ ↓. También puedes ordenar por nombre o por precio.' },
      { title: 'Armar páginas', text: 'Al terminar, “Armar páginas con mis productos” crea las hojas en ese mismo orden.' },
    ],
    tip: 'El número de cada producto es su lugar en el catálogo. Cámbialo antes de armar las páginas; las hojas ya armadas no se actualizan solas.',
    practice: [{ label: 'Ir a mis catálogos', href: '/dashboard/catalogos' }],
  },
  {
    id: 'publicar-catalogo', module: 'catalogos', title: 'Publica y comparte tu catálogo', minutes: 3,
    summary: 'Un enlace para mandar por WhatsApp y recibir pedidos.',
    steps: [
      { title: 'Abre Compartir', text: 'En el editor del catálogo, entra a “Compartir”. Arriba hay una lista que te dice si ya tienes productos, tu WhatsApp y si está publicado.' },
      { title: 'Publicar ahora', text: 'Pulsa “Publicar ahora”. Desde ese momento el catálogo tiene un enlace público.' },
      { title: 'Enviar por WhatsApp', text: 'Usa “Enviar por WhatsApp” o “Copiar enlace” y mándalo a tus clientes o ponlo en tu perfil de redes.' },
      { title: 'Míralo como tu cliente', text: '“Ver como lo ve tu cliente” abre el catálogo público. Ahí tus clientes agregan productos y te mandan el pedido por WhatsApp.' },
      { title: 'Código QR y PDF', text: '“Poner código QR en esta hoja” sirve para tus carteles y tarjetas. “Descargar en PDF” es para imprimir o mandar el archivo.' },
    ],
    tip: 'Si cambias algo en tu catálogo, el enlace ya publicado se actualiza solo.',
    practice: [{ label: 'Ir a mis catálogos', href: '/dashboard/catalogos' }, { label: 'Ver mis estadísticas', href: '/dashboard/estadisticas' }],
  },
  {
    id: 'primer-poster', module: 'posters', title: 'Tu primer poster con plantilla', minutes: 4,
    summary: 'Elige una plantilla y personalízala en minutos.',
    steps: [
      { title: 'Abre un poster nuevo', text: 'Entra a Posters (o Anuncios) y crea uno nuevo. Se abre el editor.' },
      { title: 'Elige una plantilla', text: 'En “Plantillas” hay diseños para ofertas, menús, eventos y más. Hay una categoría “Temporadas” con Buen Fin, Navidad, Día de las Madres y otras fechas.' },
      { title: 'Cambia los textos', text: 'Toca cada texto y escribe lo tuyo: nombre del negocio, oferta, fecha, teléfono.' },
      { title: 'Cambia colores y letras', text: 'En “Diseño” puedes probar estilos de color y combinaciones de letra de un clic, o cambiar un color en todo el diseño.' },
      { title: 'Aplica tu marca', text: 'En “Diseño”, el botón “Aplicar mi marca” pone tu logo y colores.' },
    ],
    tip: 'No hace falta llenar todo: borra lo que no uses. Un diseño con menos texto se lee mejor.',
    practice: [{ label: 'Crear un poster', href: '/dashboard/posters' }, { label: 'Ver plantillas', href: '/dashboard/editor?plantillas=1' }],
  },
  {
    id: 'textos-fotos-formas', module: 'posters', title: 'Textos, fotos y formas', minutes: 5,
    summary: 'Agrega y acomoda los elementos de tu diseño.',
    steps: [
      { title: 'Textos', text: 'En “Textos” agrega un título, un subtítulo o un texto normal. Al seleccionarlo, cambia letra, tamaño, color y alineación.' },
      { title: 'Fotos', text: 'En “Fotos” sube una imagen o elige una de “Mi galería”. Para que llene toda la hoja, usa “Llenar la hoja”.' },
      { title: 'Quitar el fondo', text: 'Selecciona una foto y pulsa “Quitar fondo” para dejar solo el producto.' },
      { title: 'Formas', text: 'En “Formas” hay figuras, flechas y símbolos para decorar o resaltar precios.' },
      { title: 'Organizar', text: 'En “Organizar” ves las capas: traer al frente, mandar atrás, bloquear o esconder un elemento.' },
    ],
    tip: 'Mantén 2 o 3 colores y 2 letras como máximo. Se ve más profesional.',
    practice: [{ label: 'Abrir el editor en blanco', href: '/dashboard/editor' }],
  },
  {
    id: 'descargar-poster', module: 'posters', title: 'Descarga y comparte tu poster', minutes: 2,
    summary: 'Imagen para redes, PDF para imprimir, o directo a WhatsApp.',
    steps: [
      { title: 'Abre Compartir', text: 'En el editor del poster, entra a “Compartir”.' },
      { title: 'Elige el formato', text: 'PNG es la mejor calidad. JPG pesa menos y es ideal para mandarlo. PDF sirve para imprimir.' },
      { title: 'Enviar por WhatsApp', text: 'Este botón te deja compartir tu diseño de inmediato.' },
      { title: 'Código QR', text: 'Si quieres que tu poster lleve un QR, agrégalo con “Poner un código QR en el diseño”.' },
    ],
    practice: [{ label: 'Ver mis posters', href: '/dashboard/posters' }],
  },
  {
    id: 'editar-fotos', module: 'extra', title: 'Editar fotos como profesional', minutes: 3,
    summary: 'Filtros, recorte y quitar fondo antes de usar tus fotos.',
    steps: [
      { title: 'Abre Editar fotos', text: 'Está en el menú Herramientas. Sube la foto que quieras mejorar.' },
      { title: 'Ajusta la luz y el color', text: 'Mueve los controles de luz, color y detalle hasta que se vea bien. Hay filtros listos si no quieres complicarte.' },
      { title: 'Recorta y endereza', text: 'Recorta con proporciones para redes o para tu catálogo, y endereza la foto si quedó chueca.' },
      { title: 'Quita el fondo o pon marca de agua', text: 'Puedes dejar solo el producto, cambiar el color de fondo o poner tu nombre como marca de agua.' },
      { title: 'Guarda', text: 'Descárgala en PNG, JPG o WebP, o guárdala en tu galería para usarla en tus catálogos y posters.' },
    ],
    practice: [{ label: 'Abrir Editar fotos', href: '/dashboard/fotos' }],
  },
  {
    id: 'collage-fotos', module: 'extra', title: 'Collage de fotos en una sola forma', minutes: 3,
    summary: 'Junta de 2 a 6 fotos dentro de un círculo, corazón, arco o letras.',
    steps: [
      { title: 'Abre Collage de fotos', text: 'Está en el menú Herramientas. Sube de 2 a 6 fotos o elígelas de tu galería.' },
      { title: 'Elige la silueta', text: 'Círculo, arco, corazón, estrella o letras. Con “Letras” escribes el nombre de tu marca y las fotos llenan las letras.' },
      { title: 'O usa tu propia forma', text: 'Con “Mi forma” subes la imagen de cualquier figura (un perro, una casa, tu logo) en PNG sin fondo o en dibujo oscuro sobre fondo blanco. Tus fotos se acomodan dentro de ella.' },
      { title: 'Escoge la distribución', text: 'Decide cómo se reparten las fotos: lado a lado, diagonal, cuadrícula o mosaico.' },
      { title: 'Encuadra cada foto', text: 'Toca una foto de la lista, acércala con el control y arrástrala sobre el collage hasta que se vea bien.' },
      { title: 'Dale estilo y descarga', text: 'Cambia el color de la separación, el tono, el fondo y el tamaño (cuadrado, vertical, historia). Descárgalo en PNG o JPG, o guárdalo en tu galería.' },
    ],
    tip: 'Con fondo transparente (PNG) puedes poner el collage encima de un poster o catálogo.',
    practice: [{ label: 'Abrir Collage de fotos', href: '/dashboard/collage' }],
  },
  {
    id: 'asistente-ia', module: 'extra', title: 'El Asistente de IA', minutes: 3,
    summary: 'Pídele que escriba y arregle textos por ti.',
    steps: [
      { title: 'Ábrelo', text: 'En cualquier editor, entra a “Asistente”.' },
      { title: 'Pide con tus palabras', text: 'Por ejemplo: “escribe una descripción corta para mis pasteles” o “haz más corto este texto”.' },
      { title: 'Revisa antes de usar', text: 'La IA puede equivocarse con precios o datos. Léelo siempre y corrige lo que haga falta.' },
      { title: 'Ten en cuenta el límite', text: 'Cada cuenta tiene un número de usos al mes. El asistente te muestra cuántos te quedan.' },
    ],
    tip: 'Mientras más datos le des (qué vendes, para quién, tono), mejor escribe.',
    practice: [{ label: 'Ir a mis catálogos', href: '/dashboard/catalogos' }],
  },
  {
    id: 'simple-y-pro', module: 'extra', title: 'Modo Simple y modo Pro, y atajos', minutes: 2,
    summary: 'Elige cómo quieres ver el editor y trabaja más rápido.',
    steps: [
      { title: 'Simple o Pro', text: 'Arriba, en el editor, está el botón Simple | Pro. Simple ordena todo por tareas con nombres claros. Pro muestra todas las herramientas sueltas. No pierdes nada al cambiar.' },
      { title: 'Deshacer y rehacer', text: 'Ctrl+Z deshace y Ctrl+Y rehace. También están los botones de flechas arriba.' },
      { title: 'Guía rápida', text: 'El botón “?” del editor repite el recorrido por las partes principales.' },
      { title: 'En el celular', text: 'El editor funciona en el teléfono con una barra de herramientas abajo. Puedes instalar StyleFreds como app desde “Descargar la app” en la página de inicio.' },
    ],
    practice: [{ label: 'Abrir el editor', href: '/dashboard/editor' }],
  },
  {
    id: 'estadisticas', module: 'extra', title: 'Lee tus estadísticas', minutes: 2,
    summary: 'Cuánta gente ve tu catálogo y cuántos te piden.',
    steps: [
      { title: 'Abre Estadísticas', text: 'Está en el menú Recursos.' },
      { title: 'Visitas y pedidos', text: 'Verás cuántas personas abrieron tus catálogos publicados y cuántas te mandaron un pedido por WhatsApp.' },
      { title: 'Los últimos 14 días', text: 'La gráfica muestra las visitas de cada día. Si un día sube, mira qué compartiste ese día.' },
      { title: 'Qué hacer con esto', text: 'Pocas visitas: comparte más tu enlace. Muchas visitas y pocos pedidos: revisa precios, fotos y que tu WhatsApp esté bien.' },
    ],
    tip: 'Un “pedido” cuenta cuando tu cliente toca “Enviar pedido por WhatsApp”. No confirma la venta, pero es muy buena señal.',
    practice: [{ label: 'Abrir Estadísticas', href: '/dashboard/estadisticas' }],
  },
];

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id) || null;
