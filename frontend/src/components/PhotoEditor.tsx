'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, Undo2, Redo2, Upload, Images, Download, RotateCcw, RotateCw, FlipHorizontal, FlipVertical,
  Eye, Wand2, Loader2, X as XIcon, Sparkles, SlidersHorizontal, Crop as CropIcon, Layers, ScanLine,
} from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';
import ImageGallery, { GalleryImage } from '@/components/ImageGallery';
import { cutoutImage } from '@/lib/removeBackground';
import {
  EditState, Adjust, ZERO_ADJUST, FULL_CROP, defaultState, renderEdit, toCanvas, newCanvas, hasTransparency,
  rotatedSize, cropForAspect, dragCrop, Crop, PRESETS, ASPECTS, BASIC_SLIDERS, COLOR_SLIDERS, DETAIL_SLIDERS, SliderDef, Watermark,
} from '@/lib/photoEdit';

const MAX_FULL = 4096; // lado largo máximo al exportar
const MAX_PREVIEW = 1400;

interface Source { full: HTMLCanvasElement; prev: HTMLCanvasElement; name: string; alpha: boolean; id: number }
interface Snap { st: EditState; src: Source }
type Tab = 'filtros' | 'ajustes' | 'detalle' | 'recortar' | 'extras';
type HandleId = 'tl' | 'tr' | 'bl' | 'br' | 'l' | 'r' | 't' | 'b' | 'center';

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: 'filtros', label: 'Filtros', icon: Sparkles },
  { id: 'ajustes', label: 'Ajustes', icon: SlidersHorizontal },
  { id: 'detalle', label: 'Detalle', icon: ScanLine },
  { id: 'recortar', label: 'Recortar', icon: CropIcon },
  { id: 'extras', label: 'Más', icon: Layers },
];

function loadImage(url: string, cors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    if (cors) im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error('No se pudo abrir la imagen'));
    im.src = url;
  });
}

function Slider({ def, value, onChange }: { def: SliderDef; value: number; onChange: (v: number) => void }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1" style={{ color: T.textMuted }}>
        <span>{def.label}</span>
        <button className="tabular-nums hover:text-white" title="Doble clic para reiniciar" onDoubleClick={() => onChange(0)} onClick={() => value && onChange(0)}>
          {value > 0 && def.min < 0 ? '+' : ''}{value}
        </button>
      </div>
      <input type="range" min={def.min} max={def.max} value={value} onChange={(e) => onChange(Number(e.target.value))} onDoubleClick={() => onChange(0)}
        className="w-full accent-[#7C3AED]" aria-label={def.label} />
    </div>
  );
}

export default function PhotoEditor() {
  const router = useRouter();
  const [src, setSrc] = useState<Source | null>(null);
  const [st, setSt] = useState<EditState>(defaultState());
  const [tab, setTab] = useState<Tab>('filtros');
  const [aspect, setAspect] = useState('free');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [showOrig, setShowOrig] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [box, setBox] = useState({ w: 600, h: 400 });

  const history = useRef<{ stack: Snap[]; idx: number }>({ stack: [], idx: -1 });
  const skipPush = useRef(false);
  const [, force] = useState(0);
  const srcId = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && !localStorage.getItem('token')) router.push('/login');
  }, [router]);

  const flash = useCallback((text: string, ok = true) => {
    setMsg({ text, ok });
    window.setTimeout(() => setMsg((m) => (m && m.text === text ? null : m)), 3500);
  }, []);

  /* ---------- abrir imágenes ---------- */
  const setSource = useCallback((full: HTMLCanvasElement, name: string, keepEdits: boolean) => {
    const s: Source = { full, prev: toCanvas(full, MAX_PREVIEW), name, alpha: hasTransparency(full), id: ++srcId.current };
    setSrc(s);
    if (!keepEdits) {
      const fresh = defaultState();
      setSt(fresh);
      setAspect('free');
      history.current = { stack: [{ st: fresh, src: s }], idx: 0 };
    }
    force((n) => n + 1);
    return s;
  }, []);

  const openFromUrl = useCallback(async (url: string, name: string, cors: boolean) => {
    setBusy('Abriendo foto…');
    try {
      const im = await loadImage(url, cors);
      setSource(toCanvas(im, MAX_FULL), name, false);
    } catch {
      flash('No se pudo abrir esa imagen.', false);
    } finally {
      setBusy('');
    }
  }, [setSource, flash]);

  const openFile = useCallback(async (file: File | undefined | null) => {
    if (!file) return;
    if (!/^image\//.test(file.type)) { flash('Ese archivo no es una imagen.', false); return; }
    const url = URL.createObjectURL(file);
    await openFromUrl(url, file.name.replace(/\.[^.]+$/, ''), false);
    URL.revokeObjectURL(url);
  }, [openFromUrl, flash]);

  /* ---------- historial (deshacer / rehacer) ---------- */
  useEffect(() => {
    if (!src || skipPush.current) { skipPush.current = false; return; }
    const h = history.current;
    const cur = h.stack[h.idx];
    if (cur && cur.src.id === src.id && JSON.stringify(cur.st) === JSON.stringify(st)) return;
    const t = window.setTimeout(() => {
      const hh = history.current;
      const c = hh.stack[hh.idx];
      if (c && c.src.id === src.id && JSON.stringify(c.st) === JSON.stringify(st)) return;
      hh.stack = [...hh.stack.slice(0, hh.idx + 1), { st: JSON.parse(JSON.stringify(st)), src }].slice(-60);
      hh.idx = hh.stack.length - 1;
      force((n) => n + 1);
    }, 350);
    return () => window.clearTimeout(t);
  }, [st, src]);

  const undo = useCallback(() => {
    const h = history.current;
    if (h.idx <= 0) return;
    h.idx -= 1;
    const s = h.stack[h.idx];
    skipPush.current = true;
    setSrc(s.src); setSt(JSON.parse(JSON.stringify(s.st)));
    force((n) => n + 1);
  }, []);
  const redo = useCallback(() => {
    const h = history.current;
    if (h.idx >= h.stack.length - 1) return;
    h.idx += 1;
    const s = h.stack[h.idx];
    skipPush.current = true;
    setSrc(s.src); setSt(JSON.parse(JSON.stringify(s.st)));
    force((n) => n + 1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === 'INPUT' && (el as HTMLInputElement).type === 'text')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);

  /* ---------- tamaño disponible y dibujo ---------- */
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, [src]);

  const cropping = tab === 'recortar' && !showOrig;
  const shown = useRef<HTMLCanvasElement | null>(null);
  const [dims, setDims] = useState({ w: 1, h: 1 });
  useEffect(() => {
    if (!src || !canvasRef.current) return;
    const raf = requestAnimationFrame(() => {
      const state = showOrig ? defaultState() : st;
      const out = renderEdit(src.prev, state, { cropped: !cropping });
      const cv = canvasRef.current!;
      cv.width = out.width; cv.height = out.height;
      cv.getContext('2d')!.drawImage(out, 0, 0);
      shown.current = out;
      setDims((d) => (d.w === out.width && d.h === out.height ? d : { w: out.width, h: out.height }));
    });
    return () => cancelAnimationFrame(raf);
  }, [src, st, cropping, showOrig]);

  const disp = useMemo(() => {
    const pad = 16;
    const maxW = Math.max(50, box.w - pad * 2), maxH = Math.max(50, box.h - pad * 2);
    const s = Math.min(maxW / dims.w, maxH / dims.h);
    return { w: Math.round(dims.w * s), h: Math.round(dims.h * s) };
  }, [box, dims]);

  /* ---------- miniaturas de filtros ---------- */
  const thumbs = useMemo(() => {
    if (!src) return [] as string[];
    const small = toCanvas(src.prev, 120);
    return PRESETS.map((p) => {
      const s = defaultState();
      s.adjust = { ...ZERO_ADJUST, ...p.adjust };
      const o = renderEdit(small, s, { cropped: false });
      const bg = newCanvas(o.width, o.height);
      const x = bg.getContext('2d')!;
      x.fillStyle = '#ccc'; x.fillRect(0, 0, bg.width, bg.height); x.drawImage(o, 0, 0);
      return bg.toDataURL('image/jpeg', 0.7);
    });
  }, [src]);

  /* ---------- cambios ---------- */
  const setAdjust = (k: keyof Adjust, v: number) => setSt((s) => ({ ...s, adjust: { ...s.adjust, [k]: v } }));
  const geo = src ? rotatedSize(src.prev.width, src.prev.height, st.rotate) : { w: 1, h: 1 };
  const ratioOf = (id: string) => ASPECTS.find((a) => a.id === id)?.ratio ?? null;

  const chooseAspect = (id: string) => {
    setAspect(id);
    setSt((s) => ({ ...s, crop: cropForAspect(geo.w, geo.h, ratioOf(id), id === 'free' ? s.crop : FULL_CROP) }));
  };
  const rotate = (dir: 1 | -1) => {
    setSt((s) => {
      const r = ((s.rotate + dir * 90 + 360) % 360) as EditState['rotate'];
      const g = rotatedSize(src!.prev.width, src!.prev.height, r);
      const ratio = ratioOf(aspect);
      return { ...s, rotate: r, crop: ratio ? cropForAspect(g.w, g.h, ratio) : { ...FULL_CROP } };
    });
  };
  const flip = (axis: 'h' | 'v') => setSt((s) => ({ ...s, flipH: axis === 'h' ? !s.flipH : s.flipH, flipV: axis === 'v' ? !s.flipV : s.flipV }));
  const resetAll = () => { setSt(defaultState()); setAspect('free'); };

  /* ---------- recorte con el dedo / mouse ---------- */
  const drag = useRef<{ h: HandleId; sx: number; sy: number; start: Crop } | null>(null);
  const onDown = (h: HandleId) => (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { h, sx: e.clientX, sy: e.clientY, start: st.crop };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.sx) / disp.w, dy = (e.clientY - d.sy) / disp.h;
    setSt((s) => ({ ...s, crop: dragCrop(d.start, d.h, dx, dy, geo.w, geo.h, ratioOf(aspect)) }));
  };
  const onUp = () => { drag.current = null; };

  /* ---------- quitar fondo ---------- */
  const removeBg = async () => {
    if (!src) return;
    setBusy('Preparando…');
    try {
      const blob: Blob = await new Promise((res, rej) => src.full.toBlob((b) => (b ? res(b) : rej()), 'image/png'));
      const url = URL.createObjectURL(blob);
      const result = await cutoutImage(url, (t) => setBusy(t));
      URL.revokeObjectURL(url);
      const im = await loadImage(result, !result.startsWith('data:'));
      setSource(toCanvas(im, MAX_FULL), src.name, true);
      flash('Fondo quitado. Puedes poner un color de fondo en "Más".');
    } catch {
      flash('No se pudo quitar el fondo. Revisa tu conexión e inténtalo otra vez.', false);
    } finally {
      setBusy('');
    }
  };

  /* ---------- exportar ---------- */
  const [fmt, setFmt] = useState<'png' | 'jpeg' | 'webp'>('jpeg');
  const [quality, setQuality] = useState(90);
  const [longEdge, setLongEdge] = useState(0); // 0 = tamaño original
  const exportSize = useMemo(() => {
    if (!src) return { w: 0, h: 0 };
    const g = rotatedSize(src.full.width, src.full.height, st.rotate);
    let w = Math.round(st.crop.w * g.w), h = Math.round(st.crop.h * g.h);
    if (longEdge && Math.max(w, h) > longEdge) { const s = longEdge / Math.max(w, h); w = Math.round(w * s); h = Math.round(h * s); }
    return { w, h };
  }, [src, st.crop, st.rotate, longEdge]);

  const makeBlob = async (): Promise<Blob> => {
    let out = renderEdit(src!.full, st);
    if (exportSize.w !== out.width) {
      const r = newCanvas(exportSize.w, exportSize.h);
      const x = r.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(out, 0, 0, r.width, r.height);
      out = r;
    }
    if (fmt === 'jpeg') {
      const f = newCanvas(out.width, out.height);
      const x = f.getContext('2d')!;
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, f.width, f.height); x.drawImage(out, 0, 0);
      out = f;
    }
    return new Promise((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), `image/${fmt}`, quality / 100));
  };
  const fileName = () => `${(src?.name || 'foto').slice(0, 40)}-editada.${fmt === 'jpeg' ? 'jpg' : fmt}`;

  const download = async () => {
    setBusy('Preparando descarga…');
    try {
      const blob = await makeBlob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setExportOpen(false);
      flash('Foto descargada');
    } catch { flash('No se pudo exportar la foto.', false); } finally { setBusy(''); }
  };
  const saveToGallery = async () => {
    setBusy('Guardando en tu galería…');
    try {
      const blob = await makeBlob();
      if (blob.size > 8 * 1024 * 1024) { flash('La foto pesa más de 8 MB. Baja la calidad o el tamaño.', false); return; }
      const fd = new FormData();
      fd.append('image', new File([blob], fileName(), { type: blob.type }));
      await api.post('/images', fd);
      setExportOpen(false);
      flash('Guardada en tu galería. Ya la puedes usar en tus diseños.');
    } catch (e: any) {
      flash(e?.response?.data?.error || 'No se pudo guardar en la galería.', false);
    } finally { setBusy(''); }
  };

  /* ---------- marca de agua ---------- */
  const wm: Watermark = st.watermark || { text: '', pos: 'br', size: 5, opacity: 80, color: '#ffffff' };
  const setWm = (p: Partial<Watermark>) => setSt((s) => ({ ...s, watermark: { ...wm, ...p } }));

  const h = history.current;
  const canUndo = h.idx > 0, canRedo = h.idx < h.stack.length - 1;
  const ratio = ratioOf(aspect);
  const cr = st.crop;

  /* ------------------------------ pantalla vacía ------------------------------ */
  const Empty = (
    <div className="flex-1 flex items-center justify-center p-6"
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); openFile(e.dataTransfer.files?.[0]); }}>
      <div className="w-full max-w-lg rounded-2xl border-2 border-dashed p-8 text-center transition" style={{ borderColor: dragOver ? T.violet : T.border, backgroundColor: T.panel }}>
        <div className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(124,58,237,0.18)' }}>
          <Wand2 size={26} color={T.violet} />
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: T.text }}>Edita tus fotos como un profesional</h2>
        <p className="text-sm mb-6" style={{ color: T.textMuted }}>Filtros, ajustes de luz y color, recorte, quitar fondo y más. Todo se hace en tu equipo, sin subir nada hasta que tú lo guardes.</p>
        <div className="flex flex-wrap gap-3 justify-center">
          <button className={ui.primaryBtn} style={{ backgroundColor: T.violet }} onClick={() => fileRef.current?.click()}><Upload size={15} className="inline mr-1.5 -mt-0.5" />Subir una foto</button>
          <button className={ui.ghostBtn} onClick={() => setGallery(true)}><Images size={15} className="inline mr-1.5 -mt-0.5" />Elegir de mi galería</button>
        </div>
        <p className="text-xs mt-4" style={{ color: T.textMuted }}>También puedes arrastrar una foto aquí.</p>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] flex flex-col" style={{ backgroundColor: T.bg, color: T.text }}>
      {/* barra superior */}
      <header className="h-14 shrink-0 flex items-center gap-1 px-2 sm:px-4 border-b" style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
        <button className={ui.iconBtn} onClick={() => router.push('/dashboard')} aria-label="Volver al panel" title="Volver"><ArrowLeft size={18} /></button>
        <span className="font-semibold text-sm ml-1 mr-auto truncate">Editar fotos</span>
        {src && (
          <>
            <button className={ui.iconBtn} onClick={undo} disabled={!canUndo} aria-label="Deshacer" title="Deshacer (Ctrl+Z)"><Undo2 size={17} /></button>
            <button className={ui.iconBtn} onClick={redo} disabled={!canRedo} aria-label="Rehacer" title="Rehacer (Ctrl+Y)"><Redo2 size={17} /></button>
            <button className={`${ui.ghostBtn} hidden sm:block select-none`} onPointerDown={() => setShowOrig(true)} onPointerUp={() => setShowOrig(false)} onPointerLeave={() => setShowOrig(false)} title="Mantén presionado para ver la original">
              <Eye size={15} className="inline mr-1.5 -mt-0.5" />Original
            </button>
            <button className={`${ui.iconBtn} sm:hidden select-none`} onPointerDown={() => setShowOrig(true)} onPointerUp={() => setShowOrig(false)} onPointerLeave={() => setShowOrig(false)} aria-label="Ver original"><Eye size={17} /></button>
            <button className={`${ui.ghostBtn} hidden sm:block`} onClick={() => fileRef.current?.click()}><Upload size={15} className="inline mr-1.5 -mt-0.5" />Otra foto</button>
            <button className={`${ui.iconBtn} sm:hidden`} onClick={() => fileRef.current?.click()} aria-label="Abrir otra foto"><Upload size={17} /></button>
            <button className={`${ui.primaryBtn} whitespace-nowrap !px-3 sm:!px-4`} style={{ backgroundColor: T.violet }} onClick={() => setExportOpen(true)}><Download size={15} className="inline mr-1.5 -mt-0.5" />Exportar</button>
          </>
        )}
      </header>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { openFile(e.target.files?.[0]); e.target.value = ''; }} />

      {!src ? Empty : (
        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          {/* lienzo */}
          <div ref={areaRef} className="flex-1 min-h-0 min-w-0 relative flex items-center justify-center overflow-hidden"
            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); openFile(e.dataTransfer.files?.[0]); }}>
            <div className="relative select-none" style={{
              width: disp.w, height: disp.h,
              backgroundColor: '#fff',
              backgroundImage: 'linear-gradient(45deg,#d9d9d9 25%,transparent 25%),linear-gradient(-45deg,#d9d9d9 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#d9d9d9 75%),linear-gradient(-45deg,transparent 75%,#d9d9d9 75%)',
              backgroundSize: '16px 16px', backgroundPosition: '0 0,0 8px,8px -8px,-8px 0', boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
            }}>
              <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }} />
              {cropping && (
                <div className="absolute inset-0 overflow-hidden" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
                  <div className="absolute cursor-move" style={{ left: `${cr.x * 100}%`, top: `${cr.y * 100}%`, width: `${cr.w * 100}%`, height: `${cr.h * 100}%`, boxShadow: '0 0 0 9999px rgba(0,0,0,0.6)', border: '1.5px solid #fff', touchAction: 'none' }}
                    onPointerDown={onDown('center')}>
                    {[33.3, 66.6].map((p) => (
                      <span key={`v${p}`}><i className="absolute top-0 bottom-0 w-px bg-white/35 pointer-events-none" style={{ left: `${p}%` }} /><i className="absolute left-0 right-0 h-px bg-white/35 pointer-events-none" style={{ top: `${p}%` }} /></span>
                    ))}
                    {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
                      <span key={c} onPointerDown={onDown(c)} className="absolute w-8 h-8 flex items-center justify-center" style={{ touchAction: 'none', cursor: c === 'tl' || c === 'br' ? 'nwse-resize' : 'nesw-resize', left: c[1] === 'l' ? -16 : undefined, right: c[1] === 'r' ? -16 : undefined, top: c[0] === 't' ? -16 : undefined, bottom: c[0] === 'b' ? -16 : undefined }}>
                        <i className="w-3.5 h-3.5 bg-white rounded-sm border border-black/40" />
                      </span>
                    ))}
                    {!ratio && (['l', 'r', 't', 'b'] as const).map((e2) => (
                      <span key={e2} onPointerDown={onDown(e2)} className="absolute flex items-center justify-center" style={{ touchAction: 'none', cursor: e2 === 'l' || e2 === 'r' ? 'ew-resize' : 'ns-resize', ...(e2 === 'l' || e2 === 'r' ? { top: '50%', marginTop: -16, width: 24, height: 32, [e2 === 'l' ? 'left' : 'right']: -12 } : { left: '50%', marginLeft: -16, height: 24, width: 32, [e2 === 't' ? 'top' : 'bottom']: -12 }) }}>
                        <i className="bg-white rounded-sm border border-black/40" style={{ width: e2 === 'l' || e2 === 'r' ? 5 : 20, height: e2 === 'l' || e2 === 'r' ? 20 : 5 }} />
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            {cropping && <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>{Math.round(cr.w * geo.w * (src.full.width / src.prev.width))} × {Math.round(cr.h * geo.h * (src.full.height / src.prev.height))} px</div>}
            {busy && (
              <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: 'rgba(17,19,29,0.75)' }}>
                <div className="flex items-center gap-2 text-sm px-4 py-2 rounded-lg" style={{ backgroundColor: T.panel }}><Loader2 size={16} className="animate-spin" />{busy}</div>
              </div>
            )}
          </div>

          {/* panel de herramientas */}
          <aside className="shrink-0 md:w-[340px] max-h-[46vh] md:max-h-none flex flex-col border-t md:border-t-0 md:border-l" style={{ backgroundColor: T.panel, borderColor: T.border }}>
            <nav className="flex shrink-0 border-b overflow-x-auto" style={{ borderColor: T.border }}>
              {TABS.map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)} className="flex-1 min-w-[64px] py-2.5 flex flex-col items-center gap-0.5 text-[11px] font-medium transition"
                  style={{ color: tab === t.id ? '#fff' : T.textMuted, borderBottom: `2px solid ${tab === t.id ? T.violet : 'transparent'}` }}>
                  <t.icon size={16} />{t.label}
                </button>
              ))}
            </nav>

            <div className="flex-1 overflow-y-auto p-4">
              {tab === 'filtros' && (
                <div className="grid grid-cols-3 gap-2.5">
                  {PRESETS.map((p, i) => {
                    const active = JSON.stringify({ ...ZERO_ADJUST, ...p.adjust }) === JSON.stringify(st.adjust);
                    return (
                      <button key={p.id} onClick={() => setSt((s) => ({ ...s, adjust: { ...ZERO_ADJUST, ...p.adjust } }))} className="text-center group">
                        <div className="aspect-square rounded-md overflow-hidden border-2 transition" style={{ borderColor: active ? T.violet : 'transparent', backgroundColor: T.bg }}>
                          {thumbs[i] && <img src={thumbs[i]} alt={p.label} className="w-full h-full object-cover" />}
                        </div>
                        <div className="text-[11px] mt-1" style={{ color: active ? '#fff' : T.textMuted }}>{p.label}</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {tab === 'ajustes' && (
                <>
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: T.textMuted }}>Luz</p>
                  {BASIC_SLIDERS.map((d) => <Slider key={d.key} def={d} value={st.adjust[d.key]} onChange={(v) => setAdjust(d.key, v)} />)}
                  <p className="text-[11px] font-semibold uppercase tracking-wider mt-4 mb-2" style={{ color: T.textMuted }}>Color</p>
                  {COLOR_SLIDERS.map((d) => <Slider key={d.key} def={d} value={st.adjust[d.key]} onChange={(v) => setAdjust(d.key, v)} />)}
                </>
              )}

              {tab === 'detalle' && DETAIL_SLIDERS.map((d) => <Slider key={d.key} def={d} value={st.adjust[d.key]} onChange={(v) => setAdjust(d.key, v)} />)}

              {tab === 'recortar' && (
                <>
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: T.textMuted }}>Proporción</p>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {ASPECTS.map((a) => (
                      <button key={a.id} onClick={() => chooseAspect(a.id)} className="px-2.5 h-8 rounded-lg text-xs border transition"
                        style={{ borderColor: aspect === a.id ? T.violet : T.border, backgroundColor: aspect === a.id ? 'rgba(124,58,237,0.25)' : 'transparent' }}>{a.label}</button>
                    ))}
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: T.textMuted }}>Girar y voltear</p>
                  <div className="flex gap-2 mb-4">
                    <button className={ui.iconBtn + ' border border-[#30364A]'} onClick={() => rotate(-1)} aria-label="Girar a la izquierda" title="Girar a la izquierda"><RotateCcw size={16} /></button>
                    <button className={ui.iconBtn + ' border border-[#30364A]'} onClick={() => rotate(1)} aria-label="Girar a la derecha" title="Girar a la derecha"><RotateCw size={16} /></button>
                    <button className={ui.iconBtn + ' border border-[#30364A]'} onClick={() => flip('h')} aria-label="Voltear horizontal" title="Voltear horizontal"><FlipHorizontal size={16} /></button>
                    <button className={ui.iconBtn + ' border border-[#30364A]'} onClick={() => flip('v')} aria-label="Voltear vertical" title="Voltear vertical"><FlipVertical size={16} /></button>
                  </div>
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1" style={{ color: T.textMuted }}><span>Enderezar</span><button onClick={() => setSt((s) => ({ ...s, straighten: 0 }))}>{st.straighten}°</button></div>
                    <input type="range" min={-30} max={30} step={0.5} value={st.straighten} onChange={(e) => setSt((s) => ({ ...s, straighten: Number(e.target.value) }))} className="w-full accent-[#7C3AED]" aria-label="Enderezar" />
                  </div>
                  <button className={ui.ghostBtn} onClick={() => { setAspect('free'); setSt((s) => ({ ...s, crop: { ...FULL_CROP }, rotate: 0, straighten: 0, flipH: false, flipV: false })); }}>Restablecer recorte</button>
                  <p className="text-xs mt-3" style={{ color: T.textMuted }}>Arrastra las esquinas de la foto para recortar. El recorte se aplica al salir de esta pestaña.</p>
                </>
              )}

              {tab === 'extras' && (
                <>
                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: T.textMuted }}>Fondo</p>
                  <button className={`${ui.primaryBtn} w-full mb-3`} style={{ backgroundColor: T.violet }} onClick={removeBg} disabled={!!busy}>
                    <Wand2 size={15} className="inline mr-1.5 -mt-0.5" />Quitar fondo
                  </button>
                  <p className="text-xs mb-2" style={{ color: T.textMuted }}>Color de fondo{src.alpha ? '' : ' (se nota cuando la foto tiene partes transparentes)'}</p>
                  <div className="flex flex-wrap items-center gap-2 mb-5">
                    <button onClick={() => setSt((s) => ({ ...s, bgColor: null }))} className="w-8 h-8 rounded-full border-2 text-[10px]" style={{ borderColor: st.bgColor === null ? T.violet : T.border, background: 'repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0/10px 10px' }} aria-label="Transparente" title="Transparente" />
                    {['#ffffff', '#000000', '#F5F0E8', '#FFE4EC', '#DDEBFF', '#E8C97A'].map((c) => (
                      <button key={c} onClick={() => setSt((s) => ({ ...s, bgColor: c }))} className="w-8 h-8 rounded-full border-2" style={{ backgroundColor: c, borderColor: st.bgColor === c ? T.violet : T.border }} aria-label={`Fondo ${c}`} />
                    ))}
                    <input type="color" value={st.bgColor || '#ffffff'} onChange={(e) => setSt((s) => ({ ...s, bgColor: e.target.value }))} className="w-8 h-8 rounded cursor-pointer bg-transparent" aria-label="Otro color de fondo" />
                  </div>

                  <p className="text-[11px] font-semibold uppercase tracking-wider mb-2" style={{ color: T.textMuted }}>Marca de agua</p>
                  <input type="text" className={`${ui.input} w-full mb-3`} placeholder="Ej. @minegocio" value={wm.text} maxLength={40} onChange={(e) => setWm({ text: e.target.value })} aria-label="Texto de la marca de agua" />
                  {wm.text && (
                    <>
                      <div className="flex gap-1.5 mb-3">
                        {([['tl', '↖'], ['tr', '↗'], ['center', '●'], ['bl', '↙'], ['br', '↘']] as const).map(([p, l]) => (
                          <button key={p} onClick={() => setWm({ pos: p })} className="w-9 h-8 rounded-lg text-sm border" style={{ borderColor: wm.pos === p ? T.violet : T.border, backgroundColor: wm.pos === p ? 'rgba(124,58,237,0.25)' : 'transparent' }} aria-label={`Posición ${p}`}>{l}</button>
                        ))}
                        <input type="color" value={wm.color} onChange={(e) => setWm({ color: e.target.value })} className="w-9 h-8 rounded cursor-pointer bg-transparent ml-auto" aria-label="Color del texto" />
                      </div>
                      <Slider def={{ key: 'sharpen', label: 'Tamaño', min: 2, max: 20 }} value={wm.size} onChange={(v) => setWm({ size: v })} />
                      <Slider def={{ key: 'sharpen', label: 'Opacidad', min: 10, max: 100 }} value={wm.opacity} onChange={(v) => setWm({ opacity: v })} />
                    </>
                  )}
                </>
              )}
            </div>

            <div className="shrink-0 px-4 py-2 border-t flex items-center justify-between" style={{ borderColor: T.border }}>
              <button className="text-xs hover:text-white transition" style={{ color: T.textMuted }} onClick={resetAll}>Quitar todos los cambios</button>
              <span className="text-[11px]" style={{ color: T.textMuted }}>{src.full.width}×{src.full.height}</span>
            </div>
          </aside>
        </div>
      )}

      {/* exportar */}
      {exportOpen && src && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60" onClick={() => setExportOpen(false)}>
          <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5" style={{ backgroundColor: T.panel, border: `1px solid ${T.border}` }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center mb-4"><h3 className="font-bold flex-1">Exportar foto</h3><button className={ui.iconBtn} onClick={() => setExportOpen(false)} aria-label="Cerrar"><XIcon size={18} /></button></div>
            <p className="text-xs mb-1.5" style={{ color: T.textMuted }}>Formato</p>
            <div className="flex gap-2 mb-4">
              {([['jpeg', 'JPG (ligero)'], ['png', 'PNG (transparente)'], ['webp', 'WebP']] as const).map(([f, l]) => (
                <button key={f} onClick={() => setFmt(f)} className="flex-1 h-9 rounded-lg text-xs border" style={{ borderColor: fmt === f ? T.violet : T.border, backgroundColor: fmt === f ? 'rgba(124,58,237,0.25)' : 'transparent' }}>{l}</button>
              ))}
            </div>
            {fmt !== 'png' && <Slider def={{ key: 'sharpen', label: 'Calidad', min: 40, max: 100 }} value={quality} onChange={setQuality} />}
            {fmt === 'jpeg' && src.alpha && !st.bgColor && <p className="text-xs mb-3" style={{ color: T.warn }}>El JPG no guarda transparencia: las partes transparentes saldrán blancas. Usa PNG para conservarlas.</p>}
            <p className="text-xs mb-1.5" style={{ color: T.textMuted }}>Tamaño</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {[[0, 'Original'], [2048, 'Grande 2048'], [1080, 'Redes 1080'], [720, 'Chico 720']].map(([v, l]) => (
                <button key={String(v)} onClick={() => setLongEdge(v as number)} className="px-2.5 h-8 rounded-lg text-xs border" style={{ borderColor: longEdge === v ? T.violet : T.border, backgroundColor: longEdge === v ? 'rgba(124,58,237,0.25)' : 'transparent' }}>{l}</button>
              ))}
            </div>
            <p className="text-xs mb-5" style={{ color: T.textMuted }}>Resultado: {exportSize.w} × {exportSize.h} px</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <button className={`${ui.primaryBtn} flex-1`} style={{ backgroundColor: T.violet }} onClick={download} disabled={!!busy}><Download size={15} className="inline mr-1.5 -mt-0.5" />Descargar</button>
              <button className={`${ui.ghostBtn} flex-1`} onClick={saveToGallery} disabled={!!busy}><Images size={15} className="inline mr-1.5 -mt-0.5" />Guardar en mi galería</button>
            </div>
          </div>
        </div>
      )}

      {gallery && <ImageGallery onClose={() => setGallery(false)} onPick={(img: GalleryImage) => { setGallery(false); openFromUrl(img.url, img.name || 'foto', true); }} />}

      {msg && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-lg text-sm shadow-lg max-w-[90vw]" style={{ backgroundColor: msg.ok ? '#065F46' : '#7F1D1D', color: '#fff' }}>{msg.text}</div>
      )}
    </div>
  );
}
