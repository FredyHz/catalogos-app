'use client';

import { useEffect, useRef, useState } from 'react';
import { Upload, Trash2, X as XIcon } from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';

export interface GalleryImage {
  id: string;
  url: string;
  name?: string | null;
  width?: number | null;
  height?: number | null;
}

interface Props {
  onClose: () => void;
  onPick: (img: GalleryImage) => void;
}

// Galería de imágenes de la persona: subir, ver, borrar y usar en el diseño
export default function ImageGallery({ onClose, onPick }: Props) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [limit, setLimit] = useState(60);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .get('/images')
      .then((res) => {
        setImages(res.data.images || []);
        if (res.data.limit) setLimit(res.data.limit);
      })
      .catch(() => setError('No se pudo cargar tu galería. Revisa tu conexión.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setError('');
    setUploading({ done: 0, total: list.length });
    const failed: string[] = [];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      try {
        if (f.size > 8 * 1024 * 1024) throw new Error('La imagen pesa más de 8 MB');
        const fd = new FormData();
        fd.append('image', f);
        const res = await api.post('/images', fd);
        setImages((prev) => [res.data, ...prev]);
      } catch (e: any) {
        failed.push(e?.response?.data?.error || e?.message || 'No se pudo subir una imagen');
        if (e?.response?.status === 403) break; // galería llena: no seguir intentando
      }
      setUploading({ done: i + 1, total: list.length });
    }
    setUploading(null);
    if (failed.length) setError(failed[0] + (failed.length > 1 ? ` (y ${failed.length - 1} más con error)` : ''));
    if (fileRef.current) fileRef.current.value = '';
  };

  const remove = async (id: string) => {
    setConfirmId(null);
    try {
      await api.delete(`/images/${id}`);
      setImages((prev) => prev.filter((i) => i.id !== id));
    } catch {
      setError('No se pudo borrar la imagen.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="w-full sm:w-[720px] max-w-full flex flex-col rounded-t-2xl sm:rounded-2xl border overflow-hidden"
        style={{ backgroundColor: T.panel, borderColor: T.border, height: 'min(86dvh, 640px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 h-14 shrink-0 border-b" style={{ borderColor: T.border }}>
          <div className="min-w-0">
            <div className="text-sm font-semibold" style={{ color: T.text }}>Mi galería</div>
            <div className="text-[11px]" style={{ color: T.textMuted }}>{images.length} de {limit} imágenes</div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={!!uploading}
              className={`${ui.primaryBtn} flex items-center gap-2`}
              style={{ backgroundColor: T.violet }}
            >
              <Upload size={16} />
              {uploading ? `Subiendo ${uploading.done}/${uploading.total}…` : 'Subir'}
            </button>
            <button onClick={onClose} title="Cerrar" className={ui.iconBtn}><XIcon size={18} /></button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {error && (
          <div className="px-4 py-2 text-xs shrink-0" style={{ color: '#fca5a5', backgroundColor: 'rgba(248,113,113,0.1)' }}>
            {error}
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto p-3"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }}
        >
          {loading ? (
            <div className="h-full flex items-center justify-center text-sm" style={{ color: T.textMuted }}>Cargando…</div>
          ) : images.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 px-6">
              <div className="text-sm" style={{ color: T.text }}>Aún no tienes imágenes</div>
              <div className="text-xs max-w-xs" style={{ color: T.textMuted }}>
                Sube tus fotos una vez y úsalas en todos tus pósters y catálogos. También puedes arrastrarlas aquí.
              </div>
              <button onClick={() => fileRef.current?.click()} className={ui.primaryBtn} style={{ backgroundColor: T.violet }}>
                Subir mis primeras imágenes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative group aspect-square rounded-lg overflow-hidden border cursor-pointer"
                  style={{ borderColor: T.border, backgroundColor: T.bg }}
                  onClick={() => onPick(img)}
                  title={img.name || 'Usar imagen'}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.name || ''} loading="lazy" className="w-full h-full object-cover" />
                  {confirmId === img.id ? (
                    <div
                      className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/80 text-center p-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="text-[11px] text-white">¿Borrar?</div>
                      <div className="flex gap-1">
                        <button onClick={() => remove(img.id)} className="px-2 h-7 rounded text-[11px] font-semibold text-white bg-red-500">Sí</button>
                        <button onClick={() => setConfirmId(null)} className="px-2 h-7 rounded text-[11px] text-white border border-white/30">No</button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); setConfirmId(img.id); }}
                      title="Borrar"
                      className="absolute top-1 right-1 h-7 w-7 rounded-md flex items-center justify-center bg-black/65 text-white sm:opacity-0 sm:group-hover:opacity-100 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
