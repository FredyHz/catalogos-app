import type { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Aviso de privacidad — StyleFreds',
  description: 'Qué datos guardamos en StyleFreds, para qué los usamos, con quién los compartimos y cómo puedes pedir que los corrijamos o borremos.',
};

const SECTIONS: LegalSection[] = [
  {
    title: 'Quién es responsable de tus datos',
    paragraphs: [
      'StyleFreds (“nosotros”) es una plataforma para crear catálogos, posters y anuncios. Somos responsables de los datos personales que nos das al crear tu cuenta y usar el servicio, y de tratarlos como explica este aviso.',
    ],
  },
  {
    title: 'Qué datos guardamos',
    items: [
      'De tu cuenta: tu nombre, tu correo y tu contraseña. La contraseña se guarda cifrada: ni nosotros podemos verla.',
      'De tu negocio (si los das): nombre del negocio, logo, colores, tipografía y número de WhatsApp.',
      'Lo que creas: catálogos, productos (nombre, descripción, precio y foto), posters, anuncios e imágenes que subes a tu galería.',
      'De uso: cuántas veces se ha visto cada catálogo publicado, y registros técnicos del servidor (como la dirección IP, la fecha y los errores) que usamos para seguridad y para arreglar fallas.',
    ],
    after: 'Si compras el plan PRO, el pago lo procesa Mercado Pago: nosotros no vemos ni guardamos los datos de tu tarjeta. Solo guardamos que el pago se aprobó (su número, el monto y la fecha) para activar tu plan. Tampoco guardamos los datos de tus clientes: cuando alguien hace un pedido desde tu catálogo, el mensaje se arma en su teléfono y se envía directo a tu WhatsApp.',
  },
  {
    title: 'Para qué los usamos',
    items: [
      'Crear y mantener tu cuenta, y guardar y mostrar tus diseños.',
      'Mandarte el correo para recuperar tu contraseña cuando lo pides.',
      'Mantener el servicio seguro: por ejemplo, limitar intentos repetidos de inicio de sesión.',
      'Entender cómo se usa la plataforma para mejorarla.',
    ],
    after: 'No vendemos tus datos ni mostramos publicidad.',
  },
  {
    title: 'Lo que se hace público',
    paragraphs: [
      'Cuando publicas un catálogo, cualquier persona con el enlace puede ver su título, productos, fotos y precios, el nombre de tu negocio y tu número de WhatsApp (para poder hacerte pedidos). Si no quieres que algo se vea, no lo publiques o quítalo antes.',
      'Si despublicas un catálogo, deja de estar disponible. Las vistas previas que WhatsApp u otras apps ya hayan guardado pueden tardar unos minutos en desaparecer. Nunca publicamos tu correo ni tu contraseña.',
    ],
  },
  {
    title: 'Con quién compartimos datos',
    paragraphs: ['Para que el servicio funcione usamos proveedores que procesan datos en nuestro nombre. Algunos pueden estar fuera de México (por ejemplo, en Estados Unidos):'],
    items: [
      'Vercel: aloja el sitio que ves en tu navegador y mide las visitas de forma anónima (páginas vistas y de qué sitio llegaste), sin cookies de seguimiento ni datos personales.',
      'Render: aloja el servidor de la aplicación.',
      'Neon: guarda la base de datos (cuentas, catálogos y productos).',
      'Cloudinary: guarda las imágenes que subes.',
      'Brevo: envía el correo de recuperación de contraseña.',
      'Mercado Pago: procesa el pago del plan PRO, solo si decides comprarlo.',
      'Anthropic: procesa las peticiones del asistente de IA, solo si lo usas.',
      'Google Fonts: tu navegador descarga las tipografías desde Google, que puede ver tu dirección IP al hacerlo.',
    ],
    after: 'Solo les damos lo necesario para su función. También podemos entregar datos si una autoridad competente lo exige conforme a la ley.',
  },
  {
    title: 'Asistente de inteligencia artificial',
    paragraphs: [
      'Si usas el asistente, enviamos al proveedor de IA lo que escribes y un resumen de los textos de tu diseño (sin imágenes), o los nombres y descripciones de tus productos cuando le pides escribir descripciones. Lo usamos solo para darte la respuesta. Evita escribir datos personales o sensibles en las instrucciones.',
      'Las respuestas de la IA pueden tener errores: revísalas antes de publicar.',
    ],
  },
  {
    title: 'Almacenamiento en tu navegador',
    paragraphs: [
      'No usamos cookies de publicidad ni de seguimiento. Guardamos en tu navegador tu sesión (hasta 7 días) y preferencias simples, como si ya viste la guía de inicio o qué tipografías marcaste como favoritas. Si instalas StyleFreds como app, tu dispositivo también guarda archivos para que cargue más rápido. Puedes borrar todo esto desde la configuración de tu navegador, aunque tendrás que iniciar sesión otra vez.',
    ],
  },
  {
    title: 'Cuánto tiempo los conservamos',
    paragraphs: [
      'Guardamos tus datos mientras tengas cuenta. Los enlaces para recuperar contraseña vencen en 1 hora y dejan de servir una vez usados. Cuando borras tu cuenta (o atendemos tu solicitud), eliminamos tu cuenta con sus catálogos, productos y diseños, y las imágenes que subiste; algunas copias de seguridad de nuestros proveedores pueden tardar un tiempo en desaparecer.',
    ],
  },
  {
    title: 'Tus derechos',
    paragraphs: [
      'Puedes pedir en cualquier momento que te mostremos qué datos tuyos tenemos (acceso), que los corrijamos (rectificación), que los borremos (cancelación) o que dejemos de usarlos para algún fin (oposición). También puedes retirar tu consentimiento.',
      'Varias cosas las haces tú mismo desde la app: cambiar tu marca en “Mi Marca”, y borrar catálogos, diseños e imágenes. Para borrar tu cuenta completa entra a “Mi cuenta” (en el menú de tu perfil) y usa “Borrar mi cuenta”: se elimina al momento, con tus catálogos, diseños e imágenes. Para ejercer cualquier otro derecho, escríbenos al contacto que aparece al final de esta página y te respondemos lo antes posible.',
    ],
  },
  {
    title: 'Seguridad',
    paragraphs: [
      'Las conexiones van cifradas (https), las contraseñas se guardan cifradas y limitamos los intentos de acceso. Aun así, ningún sistema es 100% seguro. Usa una contraseña que no repitas en otros sitios.',
    ],
  },
  {
    title: 'Menores de edad',
    paragraphs: ['StyleFreds está pensado para personas mayores de 18 años y para negocios. No recopilamos a propósito datos de menores; si crees que un menor creó una cuenta, avísanos para borrarla.'],
  },
  {
    title: 'Cambios a este aviso',
    paragraphs: ['Si cambiamos algo importante, actualizaremos la fecha de arriba y lo avisaremos en el sitio. Te recomendamos revisarlo de vez en cuando.'],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Aviso de privacidad"
      intro="Aquí te explicamos, en palabras sencillas, qué datos guardamos cuando usas StyleFreds, para qué los usamos y qué puedes hacer con ellos."
      sections={SECTIONS}
      other={{ href: '/terminos', label: 'Términos de uso' }}
    />
  );
}
