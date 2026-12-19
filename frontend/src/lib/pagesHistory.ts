// Historial de deshacer/rehacer para el editor de catálogos.
// Guarda "fotos" de las páginas cada vez que cambian. Varios cambios seguidos (arrastrar, escribir)
// se juntan en un solo paso para que Ctrl+Z no vaya letra por letra.
import { useCallback, useEffect, useRef, useState } from 'react';

const LIMIT = 60;
const MERGE_MS = 600;

export function usePagesHistory<T>(pages: T, setPages: (next: T) => void) {
  const h = useRef({
    past: [] as T[],
    future: [] as T[],
    last: pages,
    pending: null as T | null,
    timer: null as ReturnType<typeof setTimeout> | null,
  });
  const [, force] = useState(0);
  const bump = () => force((n) => n + 1);

  const flush = useCallback(() => {
    const s = h.current;
    if (s.timer) { clearTimeout(s.timer); s.timer = null; }
    if (s.pending !== null) {
      s.past.push(s.pending);
      if (s.past.length > LIMIT) s.past.shift();
      s.pending = null;
    }
  }, []);

  // Cada vez que las páginas cambian por una acción de la persona, se anota el estado anterior
  useEffect(() => {
    const s = h.current;
    if (pages === s.last) return; // cambio hecho por deshacer/rehacer/carga: no se anota
    if (s.pending === null) { s.pending = s.last; s.future = []; }
    s.last = pages;
    if (s.timer) clearTimeout(s.timer);
    s.timer = setTimeout(() => { flush(); bump(); }, MERGE_MS);
    bump();
  }, [pages, flush]);

  useEffect(() => () => { if (h.current.timer) clearTimeout(h.current.timer); }, []);

  /** Carga inicial (desde el servidor): no cuenta como un cambio que se pueda deshacer. */
  const markLoaded = useCallback((next: T) => {
    const s = h.current;
    if (s.timer) { clearTimeout(s.timer); s.timer = null; }
    s.past = []; s.future = []; s.pending = null; s.last = next;
    setPages(next);
    bump();
  }, [setPages]);

  const undo = useCallback((): T | null => {
    const s = h.current;
    flush();
    const prev = s.past.pop();
    if (prev === undefined) return null;
    s.future.push(s.last);
    s.last = prev;
    setPages(prev);
    bump();
    return prev;
  }, [flush, setPages]);

  const redo = useCallback((): T | null => {
    const s = h.current;
    flush();
    const next = s.future.pop();
    if (next === undefined) return null;
    s.past.push(s.last);
    s.last = next;
    setPages(next);
    bump();
    return next;
  }, [flush, setPages]);

  const s = h.current;
  return { undo, redo, markLoaded, canUndo: s.pending !== null || s.past.length > 0, canRedo: s.future.length > 0 };
}
