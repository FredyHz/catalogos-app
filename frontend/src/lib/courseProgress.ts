'use client';

import { useCallback, useEffect, useState } from 'react';
import { LESSONS } from './courseData';

// El avance del curso se guarda en este navegador (localStorage). No pide cuenta ni base de datos.
const KEY = 'sf-course-done';
const EVT = 'sf-course-change';

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch { return []; }
}

// Marca lecciones como hechas cuando los datos reales de la cuenta lo demuestran (marca lista, catálogo creado...).
// Cada lección se marca sola una única vez: si la persona la desmarca, no se vuelve a marcar.
const AUTO_KEY = 'sf-course-auto';
export function autoCompleteLessons(ids: string[]) {
  try {
    const done = read();
    const rawAuto = localStorage.getItem(AUTO_KEY);
    const auto: string[] = rawAuto ? JSON.parse(rawAuto) : [];
    const fresh = ids.filter((id) => !auto.includes(id));
    if (!fresh.length) return;
    const nextAuto = [...auto, ...fresh];
    const nextDone = [...done, ...fresh.filter((id) => !done.includes(id))];
    localStorage.setItem(AUTO_KEY, JSON.stringify(nextAuto));
    localStorage.setItem(KEY, JSON.stringify(nextDone));
    window.dispatchEvent(new Event(EVT));
  } catch { /* sin almacenamiento: no pasa nada */ }
}

export function useCourseProgress() {
  const [done, setDone] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setDone(read());
    sync(); setReady(true);
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync); };
  }, []);

  const toggle = useCallback((id: string) => {
    const cur = read();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin almacenamiento: solo dura esta visita */ }
    setDone(next);
    window.dispatchEvent(new Event(EVT));
  }, []);

  const valid = done.filter((id) => LESSONS.some((l) => l.id === id));
  return { done: valid, count: valid.length, total: LESSONS.length, ready, toggle, isDone: (id: string) => valid.includes(id) };
}
