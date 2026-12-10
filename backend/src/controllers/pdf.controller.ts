import { Response } from 'express';
import puppeteer from 'puppeteer';
import { AuthRequest } from '../middleware/auth.middleware';

// Solo se aceptan imágenes incrustadas (data URL). Nada de enlaces ni HTML suelto.
const IMAGE_DATA_URL = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_IMAGE_CHARS = 25_000_000; // ~18 MB por imagen
const MAX_PAGES = 60;

function isSafeImage(value: unknown): value is string {
  return typeof value === 'string' && value.length < MAX_IMAGE_CHARS && IMAGE_DATA_URL.test(value);
}

// Deja un nombre de archivo simple: sin acentos, sin comillas ni saltos de línea
function safeFileName(title: unknown, fallback: string) {
  const base = typeof title === 'string' ? title : '';
  const clean = base
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\w\- ]+/g, '')
    .trim()
    .slice(0, 60);
  return clean || fallback;
}

async function renderPdf(html: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setJavaScriptEnabled(false);
    // El servidor no debe abrir ninguna dirección: solo imágenes incrustadas
    await page.setRequestInterception(true);
    page.on('request', (r) => {
      const url = r.url();
      if (url.startsWith('data:') || url === 'about:blank') r.continue();
      else r.abort();
    });
    await page.setContent(html, { waitUntil: 'load', timeout: 60_000 });
    const pdf = await page.pdf({ format: 'A4', printBackground: true });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

function sendPdf(res: Response, pdf: Buffer, name: string) {
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${name}.pdf"`,
  });
  res.send(pdf);
}

export async function exportPosterToPDF(req: AuthRequest, res: Response) {
  const { title, image } = req.body || {};

  if (!isSafeImage(image)) {
    return res.status(400).json({ error: 'Falta la imagen del diseño o el formato no es válido' });
  }

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; }
          img { max-width: 100%; height: auto; }
        </style>
      </head>
      <body>
        <img src="${image}" />
      </body>
    </html>
  `;

  try {
    const pdf = await renderPdf(html);
    return sendPdf(res, pdf, safeFileName(title, 'poster'));
  } catch (err) {
    console.error('Error al generar el PDF del poster:', err);
    return res.status(500).json({ error: 'No se pudo generar el PDF' });
  }
}

export async function exportCatalogToPDF(req: AuthRequest, res: Response) {
  const { title, images } = req.body || {};

  if (!Array.isArray(images) || images.length === 0) {
    return res.status(400).json({ error: 'Faltan las imágenes del catálogo' });
  }
  if (images.length > MAX_PAGES) {
    return res.status(400).json({ error: `El catálogo tiene demasiadas páginas (máximo ${MAX_PAGES})` });
  }
  if (!images.every(isSafeImage)) {
    return res.status(400).json({ error: 'Alguna página tiene un formato de imagen no válido' });
  }

  const pagesHtml = (images as string[])
    .map(
      (img) => `
        <div class="page">
          <img src="${img}" />
        </div>
      `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          * { margin: 0; padding: 0; }
          .page {
            width: 100%;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            page-break-after: always;
          }
          .page img { max-width: 100%; max-height: 100%; }
        </style>
      </head>
      <body>
        ${pagesHtml}
      </body>
    </html>
  `;

  try {
    const pdf = await renderPdf(html);
    return sendPdf(res, pdf, safeFileName(title, 'catalogo'));
  } catch (err) {
    console.error('Error al generar el PDF del catálogo:', err);
    return res.status(500).json({ error: 'No se pudo generar el PDF' });
  }
}