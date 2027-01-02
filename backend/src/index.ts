import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';

import authRoutes from './routes/auth.routes';
import catalogRoutes from './routes/catalog.routes';
import productRoutes from './routes/product.routes';
import posterRoutes from './routes/poster.routes';
import aiRoutes from './routes/ai.routes';
import imageRoutes from './routes/image.routes';
import billingRoutes from './routes/billing.routes';
import prisma from './config/prisma';

dotenv.config();
fs.mkdirSync('uploads', { recursive: true });

const app = express();
// Render pone un proxy delante: así se ve la IP real de cada persona (para el límite de intentos)
app.set('trust proxy', 1);
const PORT = process.env.PORT || 4000;
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Sin origin = herramientas como Postman o el health check
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origen no permitido por CORS'));
    },
  })
);
app.use(express.json({ limit: '25mb' })); // limite alto: las exportaciones a PDF mandan las paginas como imagenes en base64

app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/catalogs', catalogRoutes);
app.use('/api/products', productRoutes);
app.use('/api/posters', posterRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/billing', billingRoutes);
import brandKitRoutes from './routes/brandKit.routes';
// ...
app.use('/api/brand-kit', brandKitRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Servidor funcionando correctamente' });
});

// Sirve para "despertar" la base de datos (Neon se duerme sola) mientras la persona escribe su correo en el login.
// Se guarda el resultado 30 segundos para que nadie pueda usarla para saturar la base.
let lastWarm = 0;
app.get('/api/health/warm', async (_req, res) => {
  if (Date.now() - lastWarm > 30_000) {
    lastWarm = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      lastWarm = 0;
    }
  }
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});