// Orden y nombres de productos (funciones puras, sin pantalla).

/** Compara textos "como una persona": 2 va antes que 10, sin importar mayúsculas ni acentos. */
export function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, 'es', { numeric: true, sensitivity: 'base' });
}

/** Saca un nombre de producto legible del nombre del archivo. */
export function nameFromFile(filename: string, fallbackNumber: number): string {
  let base = (filename || '').replace(/\.[a-zA-Z0-9]{2,5}$/, '');
  // Fotos de cámara o WhatsApp ("IMG_2034", "WhatsApp Image 2026-12-01 at 10.22"): el nombre del archivo no dice nada del producto
  const CAMERA = /^(img|dsc|dscn|dscf|pxl|mvimg|screenshot|captura|photo|foto|image|imagen|whatsapp)/i;
  if (CAMERA.test(base)) {
    const rest = base.replace(CAMERA, '').replace(/\b(image|imagen|video|at|a|las|pm|am)\b/gi, '').replace(/[\d\s_\-.():]+/g, '');
    if (!rest) return `Producto ${fallbackNumber}`;
  }
  base = base.replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (/^\d+$/.test(base)) return `Producto ${parseInt(base, 10)}`;
  // El número del principio ("01 pastel") sirve para ordenar, no para el nombre
  const stripped = base.replace(/^\d+[\s)\].:]*/, '').trim();
  const out = stripped || base;
  if (!out) return `Producto ${fallbackNumber}`;
  return (out.charAt(0).toUpperCase() + out.slice(1)).slice(0, 120);
}

export type SortMode = 'nombre' | 'precioMenor' | 'precioMayor' | 'invertir';

interface Sortable { id: string; name: string; price?: number | null }

/** Devuelve una lista nueva con el orden pedido. Los productos sin precio quedan al final en los ordenes por precio. */
export function sortProducts<T extends Sortable>(list: T[], mode: SortMode): T[] {
  const copy = [...list];
  if (mode === 'invertir') return copy.reverse();
  if (mode === 'nombre') return copy.sort((a, b) => naturalCompare(a.name, b.name));
  const dir = mode === 'precioMenor' ? 1 : -1;
  return copy.sort((a, b) => {
    const pa = a.price, pb = b.price;
    if (pa == null && pb == null) return 0;
    if (pa == null) return 1;
    if (pb == null) return -1;
    return (pa - pb) * dir;
  });
}

/** Mueve un elemento una posición hacia arriba (-1) o abajo (1). */
/** Mueve el elemento de la posición `from` a la posición `to` (para arrastrar y soltar). */
export function moveTo<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const copy = [...list];
  const [it] = copy.splice(from, 1);
  copy.splice(to, 0, it);
  return copy;
}

export function moveItem<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const j = index + dir;
  if (index < 0 || index >= list.length || j < 0 || j >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[j]] = [copy[j], copy[index]];
  return copy;
}
