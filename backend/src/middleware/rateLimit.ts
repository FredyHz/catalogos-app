import rateLimit from 'express-rate-limit';

// Límite de intentos para login y registro (por IP)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' },
});

// Pedir el enlace para recuperar contraseña (por IP): pocos intentos, para que nadie pueda usarlo para mandar correos en masa
export const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Pediste muchos enlaces seguidos. Espera unos minutos e inténtalo de nuevo.' },
});

// Exportar PDF gasta mucha memoria en el servidor, así que se limita más
export const pdfLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 6,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Estás exportando muy rápido. Espera un momento e inténtalo de nuevo.' },
});

// Subir imágenes a la galería (por IP)
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Estás subiendo imágenes muy rápido. Espera un momento.' },
});

// Peticiones al asistente de IA (cuestan dinero, por eso hay tope por minuto)
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Estás usando la IA muy rápido. Espera un momento.' },
});

// Registro de pedidos de los clientes en catalogos publicos (por IP): evita inflar los numeros a proposito
export const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes. Intenta más tarde.' },
});

// Iniciar o confirmar pagos (por IP)
export const billingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' },
});
