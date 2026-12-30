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
