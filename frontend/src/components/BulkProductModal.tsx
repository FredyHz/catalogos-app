'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { X as XIcon, ImagePlus, ChevronUp, ChevronDown, Trash2, ArrowDownAZ, ArrowUpDown, CheckCircle2, BookOpen } from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';
import { Product } from './ProductModal';
import { nameFromFile, naturalCompare, moveItem } from '@/lib/productOrder';

const MAX_BATCH = 60;          // lo mismo que acepta el servidor por vez
const MAX_PRODUCTS = 300;      // tope de productos por catálogo
const MAX_BYTES = 8 * 1024 * 1024;
const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

interface Row { key: string; file: File; preview: string; name: string; price: string; failed?: string }

interface Props {
  catalogId: string;
  existingCount: number;
  onClose: () => void;
  /** Productos ya creados. Si `arm` es true, se abre el armado de páginas con todos los productos. */
  onDone: (created: Product[], arm: boolean) => void;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Sube varias fotos de una vez: cada foto es un producto, en el orden de sus nombres (1, 2, 3… o A→Z)
export default function BulkProductModal({ catalogId, existingCount, onClose, onDone }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [sharedPrice, setSharedPrice] = useState('');
  const [phase, setPhase] = useState<'pick' | 'work' | 'done'>('pick');
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [galleryRoom, setGalleryRoom] = useState<number | null>(null);
  const [created, setCreated] = useState<Product[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef(false);
  const rowsRef = useRef<Row[]>([]);
  rowsRef.current = rows;

  const room = Math.max(0, Math.min(MAX_BATCH, MAX_PRODUCTS - existingCount));

  useEffect(() => {
    api.get('/images').then((r: any) => {
      const used = Array.isArray(r.data?.images) ? r.data.images.length : 0;
      if (typeof r.data?.limit === 'number') setGalleryRoom(Math.max(0, r.data.limit - used));
    }).catch(() => {});
    return () => { rowsRef.current.forEach((x) => URL.revokeObjectURL(x.preview)); };
  }, []);

  const addFiles = (list: FileList | File[] | null) => {
    if (!list) return;
    setError(''); setNote('');
    const all = Array.from(list);
    const good = all.filter((f) => OK_TYPES.includes(f.type) && f.size <= MAX_BYTES);
    const skipped = all.length - good.length;
    const merged = [...rows.map((r) => r.file), ...good];
    // El orden de las fotos es el de sus nombres, como una persona lo esperaría: 1, 2, 3… 10
    const sorted = [...rows, ...good.map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file), name: '', price: '' } as Row))]
      .sort((a, b) => naturalCompare(a.file.name, b.file.name));
    const cut = sorted.slice(0, room);
    sorted.slice(room).forEach((r) => URL.revokeObjectURL(r.preview));
    const named = cut.map((r, i) => (r.name ? r : { ...r, name: nameFromFile(r.file.name, i + 1) }));
    setRows(named);
    const msgs: string[] = [];
    if (skipped) msgs.push(`${skipped} archivo${skipped === 1 ? '' : 's'} no se agregó (solo JPG, PNG, WebP o GIF de hasta 8 MB).`);
    if (merged.length > room) msgs.push(`Solo caben ${room} productos por vez en este catálogo; se agregaron los primeros.`);
    if (msgs.length) setNote(msgs.join(' '));
  };

  const patchRow = (key: string, p: Partial<Row>) => setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...p } : r)));
  const removeRow = (key: string) => setRows((prev) => { const r = prev.find((x) => x.key === key); if (r) URL.revokeObjectURL(r.preview); return prev.filter((x) => x.key !== key); });
  const sortByFile = () => setRows((prev) => [...prev].sort((a, b) => naturalCompare(a.file.name, b.file.name)));
  const reverse = () => setRows((prev) => [...prev].reverse());
  const applyShared = () => {
    const v = sharedPrice.trim();
    if (!v) return;
    setRows((prev) => prev.map((r) => (r.price.trim() === '' ? { ...r, price: v } : r)));
  };

  const parsePrice = (s: string): number | null | 'bad' => {
    if (s.trim() === '') return null;
    const n = Number(s.replace(',', '.'));
    return Number.isFinite(n) && n >= 0 ? n : 'bad';
  };

  const overGallery = galleryRoom != null && rows.length > galleryRoom;
  const badPrice = rows.some((r) => parsePrice(r.price) === 'bad');
  const emptyName = rows.some((r) => !r.name.trim());

  const uploadOne = async (file: File): Promise<string> => {
    for (let attempt = 0; attempt < 6; attempt++) {
      if (cancelRef.current) throw new Error('cancelado');
      try {
        const fd = new FormData();
        fd.append('image', file);
        const res = await api.post('/images', fd);
        return res.data.url as string;
      } catch (e: any) {
        // El servidor limita las subidas por minuto: se espera un poco y se reintenta
        if (e?.response?.status === 429 && attempt < 5) { await sleep(8000); continue; }
        throw new Error(e?.response?.data?.error || 'No se pudo subir');
      }
    }
    throw new Error('No se pudo subir');
  };

  const start = async () => {
    if (!rows.length || phase === 'work') return;
    setError(''); setNote('');
    cancelRef.current = false;
    const work = [...rows];
    setPhase('work');
    setProgress({ done: 0, total: work.length });
    const urls: (string | null)[] = work.map(() => null);
    const fails: Record<string, string> = {};
    let next = 0, finished = 0;
    const worker = async () => {
      while (!cancelRef.current) {
        const i = next++;
        if (i >= work.length) return;
        try { urls[i] = await uploadOne(work[i].file); }
        catch (e: any) { fails[work[i].key] = e?.message || 'No se pudo subir'; if (/galería está llena/i.test(e?.message || '')) cancelRef.current = true; }
        finished++;
        setProgress({ done: finished, total: work.length });
      }
    };
    await Promise.all([worker(), worker()]);

    // Solo se crean los productos cuyas fotos sí subieron, en el mismo orden de la lista
    const okIdx = work.map((_, i) => i).filter((i) => urls[i]);
    let made: Product[] = [];
    if (okIdx.length) {
      try {
        const items = okIdx.map((i) => {
          const pr = parsePrice(work[i].price);
          return { name: work[i].name.trim(), price: pr === 'bad' ? null : pr, imageUrl: urls[i] };
        });
        const res = await api.post('/products/bulk', { catalogId, items });
        made = Array.isArray(res.data) ? res.data : [];
      } catch (e: any) {
        setError(e?.response?.data?.error || 'Las fotos subieron, pero no se pudieron crear los productos.');
        setPhase('pick');
        return;
      }
    }
    const all = [...created, ...made];
    setCreated(all);
    if (made.length) onDone(made, false);

    const left = work.filter((w) => !urls[work.indexOf(w)]);
    left.forEach((w) => { w.failed = fails[w.key] || 'No se subió'; });
    work.forEach((w) => { if (urls[work.indexOf(w)]) URL.revokeObjectURL(w.preview); });
    if (left.length) {
      setRows(left.map((w) => ({ ...w })));
      setError(`${made.length} producto${made.length === 1 ? '' : 's'} creado${made.length === 1 ? '' : 's'}. ${left.length} foto${left.length === 1 ? '' : 's'} no se pudo subir: ${fails[left[0].key]}. Puedes intentar otra vez con las que quedaron en la lista.`);
      setPhase('pick');
    } else {
      setRows([]);
      setPhase('done');
    }
  };

  const field = 'rounded-lg px-2.5 py-1.5 text-sm text-white bg-[#11131D] border border-[#30364A] outline-none focus:border-[#7C3AED]';
  const working = phase === 'work';
  const pct = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
  const closeSafe = () => { if (!working) onClose(); };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60" onClick={closeSafe}>
      <div className="w-full sm:w-[640px] max-h-[94dvh] flex flex-col rounded-t-2xl sm:rounded-2xl border" style={{ backgroundColor: T.panel, borderColor: T.border }} onClick={(e) => e.stopPropagation()} data-testid="bulk-modal">
        <div className="flex items-center justify-between px-4 h-12 border-b shrink-0" style={{ borderColor: T.border }}>
          <span className="text-sm font-semibold" style={{ color: T.text }}>Subir varias fotos como productos</span>
          <button onClick={closeSafe} disabled={working} className={ui.iconBtn} title="Cerrar"><XIcon size={18} /></button>
        </div>

        {phase === 'done' ? (
          <div className="p-6 text-center space-y-4">
            <CheckCircle2 size={40} className="mx-auto" color={T.ok} />
            <div>
              <p className="text-base font-semibold" style={{ color: T.text }}>¡Listo! Se crearon {created.length} producto{created.length === 1 ? '' : 's'}</p>
              <p className="text-xs mt-1" style={{ color: T.textMuted }}>Quedaron en el orden de tus fotos. Ahora puedes acomodarlos en las páginas del catálogo, en esa misma secuencia.</p>
            </div>
            <button onClick={() => onDone([], true)} className="w-full h-11 rounded-lg text-sm font-semibold text-white flex items-center justify-center gap-2" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>
              <BookOpen size={16} />Armar páginas con mis productos
            </button>
            <button onClick={onClose} className="w-full h-10 rounded-lg text-sm border border-[#30364A] hover:bg-white/10" style={{ color: T.text }}>Cerrar</button>
          </div>
        ) : (
          <>
            <div className="p-4 overflow-y-auto space-y-3 flex-1 min-h-0">
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); if (!working) addFiles(e.dataTransfer.files); }}
                className="rounded-xl border-2 border-dashed p-4 text-center transition"
                style={{ borderColor: dragOver ? T.violet : T.border, backgroundColor: dragOver ? 'rgba(124,58,237,0.1)' : 'transparent' }}
              >
                <button onClick={() => inputRef.current?.click()} disabled={working || room === 0} className="px-4 h-10 rounded-lg text-sm font-semibold text-white inline-flex items-center gap-2 disabled:opacity-50" style={{ backgroundColor: T.violet }}>
                  <ImagePlus size={16} />Elegir fotos
                </button>
                <input ref={inputRef} data-testid="bulk-input" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
                <p className="text-xs mt-2" style={{ color: T.textMuted }}>
                  También puedes arrastrarlas aquí. Cada foto será un producto, ordenado por el nombre del archivo: <b>1.jpg, 2.jpg, 3.jpg…</b> (hasta {room} por vez).
                </p>
                {galleryRoom != null && <p className="text-[11px] mt-1" style={{ color: overGallery ? T.warn : T.textMuted }}>Tu galería tiene espacio para {galleryRoom} foto{galleryRoom === 1 ? '' : 's'} más.</p>}
              </div>

              {note && <div className="text-xs rounded-md px-3 py-2" style={{ color: T.warn, backgroundColor: 'rgba(251,146,60,0.1)' }}>{note}</div>}

              {rows.length > 0 && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <button onClick={sortByFile} disabled={working} className="h-8 px-2.5 rounded-md text-xs border border-[#30364A] hover:bg-white/10 flex items-center gap-1.5 disabled:opacity-50" style={{ color: T.text }} title="Ordenar por el nombre del archivo (1, 2, 3… 10)"><ArrowDownAZ size={14} />Ordenar por nombre de archivo</button>
                    <button onClick={reverse} disabled={working} className="h-8 px-2.5 rounded-md text-xs border border-[#30364A] hover:bg-white/10 flex items-center gap-1.5 disabled:opacity-50" style={{ color: T.text }}><ArrowUpDown size={14} />Invertir</button>
                    <span className="flex-1" />
                    <input value={sharedPrice} onChange={(e) => setSharedPrice(e.target.value)} inputMode="decimal" placeholder="Precio" className={`${field} w-24`} aria-label="Precio para todos" />
                    <button onClick={applyShared} disabled={working || !sharedPrice.trim()} className="h-8 px-2.5 rounded-md text-xs border border-[#30364A] hover:bg-white/10 disabled:opacity-40" style={{ color: T.text }}>Poner a los que no tienen</button>
                  </div>

                  <ol className="space-y-1.5" data-testid="bulk-rows">
                    {rows.map((r, i) => (
                      <li key={r.key} className="flex items-center gap-2 rounded-lg border p-1.5" style={{ borderColor: r.failed ? '#f87171' : T.border }}>
                        <span className="w-6 text-center text-xs font-semibold shrink-0" style={{ color: T.textMuted }}>{i + 1}</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={r.preview} alt="" className="w-11 h-11 rounded-md object-cover shrink-0" />
                        <div className="flex-1 min-w-0 space-y-1">
                          <input value={r.name} onChange={(e) => patchRow(r.key, { name: e.target.value })} maxLength={120} disabled={working} className={`${field} w-full !py-1`} aria-label={`Nombre del producto ${i + 1}`} />
                          <p className="text-[10px] truncate" style={{ color: r.failed ? '#fca5a5' : T.textMuted }}>{r.failed || r.file.name}</p>
                        </div>
                        <input value={r.price} onChange={(e) => patchRow(r.key, { price: e.target.value })} inputMode="decimal" placeholder="Precio" disabled={working} className={`${field} w-20`} aria-label={`Precio del producto ${i + 1}`} style={parsePrice(r.price) === 'bad' ? { borderColor: '#f87171' } : undefined} />
                        <div className="flex flex-col shrink-0">
                          <button onClick={() => setRows((p) => moveItem(p, i, -1))} disabled={working || i === 0} className={`${ui.iconBtn} !h-5 !w-6`} title="Subir"><ChevronUp size={14} /></button>
                          <button onClick={() => setRows((p) => moveItem(p, i, 1))} disabled={working || i === rows.length - 1} className={`${ui.iconBtn} !h-5 !w-6`} title="Bajar"><ChevronDown size={14} /></button>
                        </div>
                        <button onClick={() => removeRow(r.key)} disabled={working} className={`${ui.iconBtn} !h-8 !w-8 shrink-0`} title="Quitar de la lista"><Trash2 size={14} /></button>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {error && <div role="alert" className="text-xs rounded-md px-3 py-2" style={{ color: '#fca5a5', backgroundColor: 'rgba(248,113,113,0.1)' }}>{error}</div>}
            </div>

            <div className="p-4 border-t shrink-0 space-y-2" style={{ borderColor: T.border }}>
              {working && (
                <div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: T.bg }}><div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: T.violet }} /></div>
                  <p className="text-xs mt-1" style={{ color: T.textMuted }}>Subiendo {progress.done} de {progress.total}… No cierres esta ventana.</p>
                </div>
              )}
              {!working && (overGallery || badPrice || emptyName) && (
                <p className="text-xs" style={{ color: T.warn }}>
                  {overGallery ? `Tu galería solo tiene espacio para ${galleryRoom} foto${galleryRoom === 1 ? '' : 's'} más. Quita algunas de la lista o borra fotos de tu galería.` : badPrice ? 'Revisa los precios marcados en rojo.' : 'Todos los productos necesitan nombre.'}
                </p>
              )}
              <div className="flex gap-2">
                {working
                  ? <button onClick={() => { cancelRef.current = true; }} className="flex-1 h-10 rounded-lg text-sm border border-[#30364A] hover:bg-white/10" style={{ color: T.text }}>Detener</button>
                  : <button onClick={onClose} className="flex-1 h-10 rounded-lg text-sm border border-[#30364A] hover:bg-white/10" style={{ color: T.text }}>Cancelar</button>}
                <button onClick={start} disabled={working || rows.length === 0 || overGallery || badPrice || emptyName} className="flex-[2] h-10 rounded-lg text-sm font-semibold text-white disabled:opacity-50" style={{ backgroundColor: T.violet }}>
                  {working ? 'Creando…' : rows.length ? `Crear ${rows.length} producto${rows.length === 1 ? '' : 's'}` : 'Elige tus fotos'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
