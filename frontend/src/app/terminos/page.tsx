import type { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Términos de uso — StyleFreds',
  description: 'Las reglas para usar StyleFreds: tu cuenta, tu contenido, lo que está permitido y las responsabilidades de cada quien.',
};

const SECTIONS: LegalSection[] = [
  {
    title: 'Qué es StyleFreds y cómo se aceptan estos términos',
    paragraphs: [
      'StyleFreds es una herramienta en línea para crear catálogos, posters y anuncios, y compartirlos con un enlace. Al crear una cuenta o usar el servicio aceptas estos términos y nuestro Aviso de privacidad. Si no estás de acuerdo, no lo uses.',
    ],
  },
  {
    title: 'Tu cuenta',
    items: [
      'Debes dar datos verdaderos y mantenerlos al día.',
      'Cuida tu contraseña: eres responsable de lo que se haga desde tu cuenta.',
      'Si notas un uso que no reconoces, cambia tu contraseña y avísanos.',
    ],
  },
  {
    title: 'Tu contenido',
    paragraphs: [
      'Lo que subes o creas (textos, fotos, logos, productos, diseños) sigue siendo tuyo. Nos das permiso limitado para guardarlo, procesarlo y mostrarlo, incluidos los catálogos que tú publiques, solo para que el servicio funcione.',
      'Tú aseguras que tienes derecho a usar ese contenido: las fotos, logos, marcas y textos que subes deben ser tuyos o contar con permiso de su dueño.',
    ],
  },
  {
    title: 'Uso permitido',
    paragraphs: ['Usa StyleFreds de buena fe. No está permitido:'],
    items: [
      'Publicar contenido ilegal, engañoso o fraudulento, como ofertas o productos falsos.',
      'Usar material de otras personas sin permiso, o hacerte pasar por otra persona o negocio.',
      'Publicar contenido que promueva violencia, odio o que sea sexual explícito, o que involucre a menores de forma inapropiada.',
      'Subir virus o intentar entrar a cuentas o sistemas que no son tuyos.',
      'Sobrecargar el servicio, saltarte sus límites o extraer su contenido de forma masiva.',
    ],
    after: 'Podemos quitar contenido o suspender cuentas que incumplan estas reglas.',
  },
  {
    title: 'Ventas entre tú y tus clientes',
    paragraphs: [
      'StyleFreds solo te da la herramienta para mostrar tus productos y recibir pedidos por WhatsApp. No participamos en las ventas, pagos, entregas, garantías ni devoluciones. Eres responsable de que tus precios, productos y disponibilidad sean correctos, y de cumplir las leyes que apliquen a tu negocio.',
    ],
  },
  {
    title: 'Plantillas, tipografías y diseños',
    paragraphs: [
      'Puedes usar las plantillas y los diseños que creas aquí para tu negocio y tus clientes. No puedes copiarlas de forma masiva para ofrecer un servicio parecido, ni venderlas o repartirlas como si fueran tuyas. Las tipografías vienen de Google Fonts y se rigen por sus propias licencias abiertas.',
    ],
  },
  {
    title: 'Asistente de inteligencia artificial',
    paragraphs: [
      'El asistente puede equivocarse o proponer cambios que no te convienen. Revisa siempre el resultado antes de publicarlo o imprimirlo; puedes deshacer lo que haga. Tiene un límite de usos al mes según tu plan, y no debes usarlo para crear contenido prohibido.',
    ],
  },
  {
    title: 'Planes y límites',
    paragraphs: [
      'El servicio tiene límites, por ejemplo, de catálogos, posters, imágenes guardadas o usos del asistente, que varían según el plan (Gratis o PRO). Podemos ajustarlos.',
      'El plan PRO se paga una sola vez, por el periodo y el precio que verás en la página “Mi plan” antes de pagar. No se renueva solo ni se hace ningún cargo automático: al terminar el periodo vuelves al plan gratis y tus diseños se conservan. Si tenías más catálogos o posters que el límite gratis, los conservas, pero no podrás crear nuevos hasta bajar del límite o volver a PRO.',
      'Los pagos los procesa Mercado Pago. Nosotros no vemos ni guardamos los datos de tu tarjeta. Si tuviste un problema con un pago o crees que se cobró mal, escríbenos al correo de contacto de esta página y lo revisamos.',
    ],
  },
  {
    title: 'Disponibilidad del servicio',
    paragraphs: [
      'Hacemos lo posible por mantener StyleFreds funcionando, pero se ofrece “tal como está”: puede haber interrupciones, errores o cambios. Te recomendamos descargar en PDF o imagen lo que sea importante para ti.',
    ],
  },
  {
    title: 'Terminar tu cuenta',
    paragraphs: [
      'Puedes dejar de usar StyleFreds cuando quieras y borrar tu cuenta tú mismo desde “Mi cuenta” (mira el Aviso de privacidad). Podemos suspender o cerrar cuentas que incumplan estos términos o pongan en riesgo el servicio u otras personas.',
    ],
  },
  {
    title: 'Límite de responsabilidad',
    paragraphs: [
      'En la medida que la ley lo permita, no somos responsables por pérdidas indirectas, como ventas no realizadas, ni por contenido y decisiones de los usuarios. Nada de lo anterior limita derechos que la ley no permita limitar.',
    ],
  },
  {
    title: 'Cambios y ley aplicable',
    paragraphs: [
      'Podemos actualizar estos términos; la fecha de arriba indica la última versión, y si el cambio es importante lo avisaremos en el sitio. Seguir usando StyleFreds después significa que aceptas la nueva versión. Estos términos se rigen por las leyes aplicables de México.',
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Términos de uso"
      intro="Estas son las reglas básicas para usar StyleFreds. Las escribimos de forma clara para que sepas qué esperar de nosotros y qué esperamos de ti."
      sections={SECTIONS}
      other={{ href: '/privacidad', label: 'Aviso de privacidad' }}
    />
  );
}
