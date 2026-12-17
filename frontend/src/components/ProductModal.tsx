'use client';

import { useRef, useState } from 'react';
import { X as XIcon, Upload, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';
import ImageGallery from './ImageGallery';

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  price?: number | null;
  imageUrl?: string | null;
}

interface Props {
  catalogId: string;
  product?: Product | null;
  onClose: () => void;
  onSaved: (p: Product) => void;
}

// Formulario para agregar o editar un producto del catálogo
export default function ProductModal({ catalogId, product, onClose, onSaved }: Props) {
  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price != null ? String(product.price) : '');
  const [imageUrl, setImageUrl] = useState(product?.imageUrl || '');
  const [showGallery, setShowGallery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadFile = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error('La imagen pesa más de 8 MB');
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/images', fd);
      setImageUrl(res.data.url);
    } catch (e: any) {
      setError(e?.response?.data?.error || e?.message || 'No se pudo subir la imagen');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const writeWithAi = async () => {
    const n = name.trim();
    if (!n) return setError('Primero escribe el nombre del producto');
    setError('');
    setAiBusy(true);
    try {
      const pr = price.trim() !== '' ? Number(price.replace(',', '.')) : null;
      const res = await api.post('/ai/describe', { products: [{ id: product?.id || 'nuevo', name: n, description: description.trim() || null, price: Number.isFinite(pr as number) ? pr : null }] });
      const d = res.data.items?.[0]?.description;
      if (d) setDescription(d);
    } catch (e: any) {
      setError(e?.response?.data?.error || 'No se pudo usar la IA ahora.');
    } finally {
      setAiBusy(false);
    }
  };

  const save = async () => {
    setError('');
    const n = name.trim();
    if (!n) return setError('Escribe el nombre del producto');
    let p: number | null = null;
    if (price.trim() !== '') {
      p = Number(price.replace(',', '.'));
      if (!Number.isFinite(p) || p < 0) return setError('El precio no es válido');
    }
    const body = { name: n, description: description.trim() || null, price: p, imageUrl: imageUrl || null };
    setBusy(true);
    try {
      const res = product
        ? await api.put(`/products/${product.id}`, body)
        : await api.post('/products', { catalogId, ...body });
      onSaved(res.data);
    } catch (e: any) {
      setError(e?.response?.data?.error || 'No se pudo guardar el producto');
    } finally {
      setBusy(false);
    }
  };

  const field = 'w-full rounded-lg px-3 py-2 text-sm text-white bg-[#11131D] border border-[#30364A] outline-none focus:border-[#7C3AED]';

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="w-full sm:w-[420px] max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border"
        style={{ backgroundColor: T.panel, borderColor: T.border }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 h-12 border-b" style={{ borderColor: T.border }}>
          <span className="text-sm font-semibold" style={{ color: T.text }}>{product ? 'Editar producto' : 'Agregar producto'}</span>
          <button onClick={onClose} className={ui.iconBtn} title="Cerrar"><XIcon size={18} /></button>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs block mb-1" style={{ color: T.textMuted }}>Foto</label>
            <div className="flex items-center gap-3">
              <div className="w-20 h-20 rounded-lg overflow-hidden border flex items-center justify-center text-[11px] text-center" style={{ borderColor: T.border, backgroundColor: T.bg, color: T.textMuted }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {imageUrl ? <img src={imageUrl} alt="" className="w-full h-full object-cover" /> : 'Sin foto'}
              </div>
              <div className="flex flex-col gap-1.5">
                <button onClick={() => setShowGallery(true)} className="px-3 h-8 rounded-md text-xs border border-[#30364A] hover:bg-white/10" style={{ color: T.text }}>Elegir de mi galería</button>
                <button onClick={() => fileRef.current?.click()} disabled={busy} className="px-3 h-8 rounded-md text-xs border border-[#30364A] hover:bg-white/10 flex items-center gap-1.5 disabled:opacity-50" style={{ color: T.text }}><Upload size={13} /> Subir foto</button>
                {imageUrl && <button onClick={() => setImageUrl('')} className="text-[11px] text-left" style={{ color: T.textMuted }}>Quitar foto</button>}
              </div>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => uploadFile(e.target.files?.[0])} />
            </div>
          </div>

          <div>
            <label className="text-xs block mb-1" style={{ color: T.textMuted }}>Nombre *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className={field} placeholder="Ej: Pastel de chocolate" autoFocus />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs" style={{ color: T.textMuted }}>Descripción</label>
              <button type="button" onClick={writeWithAi} disabled={aiBusy || busy} className="text-xs font-medium flex items-center gap-1 hover:text-white disabled:opacity-50" style={{ color: T.violetBright }}>
                <Sparkles size={12} /> {aiBusy ? 'Escribiendo…' : 'Escribir con IA'}
              </button>
            </div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} rows={3} className={field} placeholder="Opcional: tamaño, ingredientes, detalles…" />
          </div>
          <div>
            <label className="text-xs block mb-1" style={{ color: T.textMuted }}>Precio</label>
            <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" className={field} placeholder="Ej: 120 (vacío si no quieres mostrarlo)" />
          </div>

          {error && <div className="text-xs rounded-md px-3 py-2" style={{ color: '#fca5a5', backgroundColor: 'rgba(248,113,113,0.1)' }}>{error}</div>}

          <div className="flex gap-2 pt-1">
            <button onClick={onClose} className="flex-1 h-10 rounded-lg text-sm border border-[#30364A] hover:bg-white/10" style={{ color: T.text }}>Cancelar</button>
            <button onClick={save} disabled={busy} className="flex-1 h-10 rounded-lg text-sm font-semibold text-white disabled:opacity-60" style={{ backgroundColor: T.violet }}>{busy ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </div>
      </div>
      {showGallery && <ImageGallery onClose={() => setShowGallery(false)} onPick={(img) => { setImageUrl(img.url); setShowGallery(false); }} />}
    </div>
  );
}
