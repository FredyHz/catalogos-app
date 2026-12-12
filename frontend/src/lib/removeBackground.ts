// Quitar el fondo de una imagen directamente en el navegador (no se envía a ningún servidor).
// La librería se carga solo cuando alguien la usa, y la primera vez descarga un modelo de ~80 MB
// que el navegador guarda para las siguientes veces.
import api from '@/lib/api';

export type CutoutStatus = (text: string) => void;

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(new Error('No se pudo leer el resultado'));
    r.readAsDataURL(blob);
  });
}

// Devuelve la URL (o data URL) de la imagen ya sin fondo, en PNG transparente
export async function cutoutImage(src: string, onStatus?: CutoutStatus): Promise<string> {
  onStatus?.('Preparando…');
  const { removeBackground } = await import('@imgly/background-removal');
  const blob: Blob = await removeBackground(src, {
    output: { format: 'image/png' },
    progress: (key: string, current: number, total: number) => {
      if (!onStatus) return;
      if (key.startsWith('fetch')) {
        onStatus(total ? `Descargando modelo… ${Math.round((current / total) * 100)}%` : 'Descargando modelo…');
      } else {
        onStatus('Quitando fondo…');
      }
    },
  });

  onStatus?.('Guardando…');
  try {
    // Se guarda en la galería para que el diseño pese poco
    const fd = new FormData();
    fd.append('image', new File([blob], 'sin-fondo.png', { type: 'image/png' }));
    const res = await api.post('/images', fd);
    return res.data.url as string;
  } catch {
    // Sin internet o galería llena: se incrusta en el diseño como antes
    return blobToDataUrl(blob);
  }
}
