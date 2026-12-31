'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowUp, ArrowDown, Download, ImagePlus, Images, Plus, Trash2, Upload, RotateCcw } from 'lucide-react';
import api from '@/lib/api';
import { T, ui } from '@/lib/editorTheme';
import { ensureFont } from '@/lib/fontLoader';
import ImageGallery, { GalleryImage } from '@/components/ImageGallery';
import {
  SILHOUETTES, TEXT_SILHOUETTE_ID, FORMATS, TONES, MAX_PHOTOS, MIN_PHOTOS, Tone, PhotoAdjust, CollageOptions,
  layoutsFor, renderCollage, cellPolys, pointInPoly, panRange, defaultAdjust, silhouetteById,
  CUSTOM_SILHOUETTE_ID, MaskMode, buildMask, hasTransparency,
} from '@/lib/collage';

interface Photo { id: number; name: string; src: HTMLCanvasElement }

const TEXT_FONTS = ['Montserrat', 'Playfair Display', 'Abril Fatface', 'Anton', 'Bebas Neue', 'Lobster'];
const MAX_SIDE = 1600;
let uid = 1;

function loadImage(url: string, cors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    if (cors) im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error('No se pudo abrir la imagen'));
    im.src = url;
  });
}
// Baja la foto a un tamaño razonable para que el collage se mueva fluido
function shrink(im: HTMLImageElement): HTMLCanvasElement {
  const k = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
  c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height);
  return c;
}

// Dibujo chiquito de una silueta o distribución (para los botones)
function Thumb({ draw, active, label, onClick }: { draw: (c: CanvasRenderingContext2D, s: number) => void; active: boolean; label: string; onClick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d')!; const s = cv.width;
    ctx.clearRect(0, 0, s, s); ctx.fillStyle = active ? '#ffffff' : '#A1A1B5'; ctx.strokeStyle = '#202538';
    draw(ctx, s);
  }, [draw, active]);
  return (
    <button onClick={onClick} aria-pressed={active} aria-label={label} title={label} className="rounded-lg border p-1.5 flex flex-col items-center gap-1 transition hover:bg-white/5" style={{ borderColor: active ? T.violet : T.border, backgroundColor: active ? 'rgba(124,58,237,0.18)' : 'transparent' }}>
      <canvas ref={ref} width={64} height={64} className="w-9 h-9" />
      <span className="text-[10px] leading-none truncate max-w-full" style={{ color: active ? '#fff' : T.textMuted }}>{label}</span>
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="py-4 border-b" style={{ borderColor: T.border }}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wider mb-2.5" style={{ color: T.textMuted }}>{title}</h3>
      {children}
    </section>
  );
}

function Swatches({ value, onChange, colors, allowTransparent }: { value: string; onChange: (v: string) => void; colors: string[]; allowTransparent?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {allowTransparent && (
        <button onClick={() => onChange('transparent')} aria-label="Transparente" title="Transparente" className="w-7 h-7 rounded-full border text-[9px] flex items-center justify-center" style={{ borderColor: value === 'transparent' ? T.violet : T.border, outline: value === 'transparent' ? `2px solid ${T.violet}` : 'none', backgroundImage: 'linear-gradient(45deg,#666 25%,transparent 25%,transparent 75%,#666 75%),linear-gradient(45deg,#666 25%,#999 25%,#999 75%,#666 75%)', backgroundSize: '8px 8px', backgroundPosition: '0 0,4px 4px' }} />
      )}
      {colors.map((c) => (
        <button key={c} onClick={() => onChange(c)} aria-label={`Color ${c}`} title={c} className="w-7 h-7 rounded-full border" style={{ backgroundColor: c, borderColor: T.border, outline: value.toLowerCase() === c.toLowerCase() ? `2px solid ${T.violet}` : 'none', outlineOffset: 1 }} />
      ))}
      <label className="w-7 h-7 rounded-full border overflow-hidden cursor-pointer relative flex items-center justify-center text-[11px]" style={{ borderColor: T.border, color: T.textMuted }} title="Otro color">
        +<input type="color" className="absolute inset-0 opacity-0 cursor-pointer" value={/^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'} onChange={(e) => onChange(e.target.value)} aria-label="Elegir otro color" />
      </label>
    </div>
  );
}

export default function PhotoCollage() {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [adjust, setAdjust] = useState<Record<number, PhotoAdjust>>({});
  const [sel, setSel] = useState(0);
  const [shapeId, setShapeId] = useState('circulo');
  const [text, setText] = useState('Hola');
  const [font, setFont] = useState('Montserrat');
  const [layoutId, setLayoutId] = useState('');
  const [gap, setGap] = useState(10);
  const [gapColor, setGapColor] = useState('#ffffff');
  const [borderWidth, setBorderWidth] = useState(0);
  const [borderColor, setBorderColor] = useState('#ffffff');
  const [tone, setTone] = useState<Tone>('natural');
  const [bg, setBg] = useState('transparent');
  const [padding, setPadding] = useState(60);
  const [shadow, setShadow] = useState(false);
  const [shapeSrc, setShapeSrc] = useState<HTMLCanvasElement | null>(null); // imagen original de la forma propia
  const [shapeName, setShapeName] = useState('');
  const [maskMode, setMaskMode] = useState<MaskMode>('alfa');
  const [shapeGallery, setShapeGallery] = useState(false);
  const shapeFileRef = useRef<HTMLInputElement>(null);
  const [format, setFormat] = useState<(typeof FORMATS)[number]['id']>('cuadrado');
  const [brand, setBrand] = useState<string[]>([]);
  const [gallery, setGallery] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [fontTick, setFontTick] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const viewRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ i: number; x: number; y: number; ox: number; oy: number; rx: number; ry: number } | null>(null);

  const flash = (t: string, ok = true) => { setMsg({ text: t, ok }); setTimeout(() => setMsg((m) => (m && m.text === t ? null : m)), 3500); };

  // Colores de la marca (si hay)
  useEffect(() => {
    let alive = true;
    api.get('/brand-kit').then((r: any) => {
      if (!alive) return;
      const k = r.data || {};
      const cols = [k.brandColor, k.brandSecondaryColor, k.brandAccentColor].filter((c: any) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c));
      setBrand(cols);
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const mask = useMemo(() => (shapeSrc ? buildMask(shapeSrc, maskMode) : null), [shapeSrc, maskMode]);
  const n = photos.length;
  const layouts = useMemo(() => (n >= MIN_PHOTOS ? layoutsFor(n) : []), [n]);
  const layout = layouts.find((l) => l.id === layoutId) || layouts[0];
  const fmt = FORMATS.find((f) => f.id === format) || FORMATS[0];
  const brandColor = brand[0] || '#7C3AED';
  const swatches = useMemo(() => ['#FFFFFF', '#000000', ...brand], [brand]);

  const opts: CollageOptions | null = useMemo(() => {
    if (n < MIN_PHOTOS || !layout) return null;
    return {
      w: fmt.w, h: fmt.h, images: photos.map((p) => p.src), adjust: photos.map((p) => adjust[p.id] || defaultAdjust()),
      shapeId: shapeId === CUSTOM_SILHOUETTE_ID && !mask ? 'circulo' : shapeId, mask, text, font, layoutId: layout.id, gap, gapColor, borderWidth, borderColor, tone, brandColor, bg, padding, shadow,
    };
    // fontTick: vuelve a dibujar cuando termina de cargar la letra
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photos, adjust, shapeId, mask, text, font, layout, gap, gapColor, borderWidth, borderColor, tone, brandColor, bg, padding, shadow, fmt, n, fontTick]);

  useEffect(() => {
    if (shapeId !== TEXT_SILHOUETTE_ID) return;
    let alive = true;
    ensureFont(font, { weights: [900, 700, 400], text }).then(() => { if (alive) setFontTick((t) => t + 1); });
    return () => { alive = false; };
  }, [shapeId, font, text]);

  // Dibuja en pantalla
  useEffect(() => {
    const cv = viewRef.current;
    if (!cv || !opts) return;
    const out = renderCollage(opts);
    cv.width = out.width; cv.height = out.height;
    cv.getContext('2d')!.drawImage(out, 0, 0);
  }, [opts]);

  const addCanvases = (cs: { name: string; src: HTMLCanvasElement }[]) => {
    setPhotos((cur) => {
      const room = MAX_PHOTOS - cur.length;
      if (cs.length > room) flash(`Solo caben ${MAX_PHOTOS} fotos. Se agregaron ${Math.max(room, 0)}.`, false);
      const add = cs.slice(0, Math.max(room, 0)).map((c) => ({ id: uid++, name: c.name, src: c.src }));
      return [...cur, ...add];
    });
  };

  const onFiles = async (files: FileList | File[] | null | undefined) => {
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
    if (!list.length) return;
    setBusy('Abriendo fotos…');
    const ok: { name: string; src: HTMLCanvasElement }[] = [];
    for (const f of list) {
      const url = URL.createObjectURL(f);
      try { ok.push({ name: f.name, src: shrink(await loadImage(url, false)) }); } catch { flash(`No se pudo abrir “${f.name}”.`, false); } finally { URL.revokeObjectURL(url); }
    }
    addCanvases(ok);
    setBusy('');
  };

  const pickFromGallery = async (g: GalleryImage) => {
    setGallery(false); setBusy('Abriendo foto…');
    try { addCanvases([{ name: g.name || 'foto', src: shrink(await loadImage(g.url, true)) }]); } catch { flash('No se pudo abrir esa imagen.', false); } finally { setBusy(''); }
  };

  const setShapeImage = (cv: HTMLCanvasElement, name: string) => {
    const mode: MaskMode = hasTransparency(cv) ? 'alfa' : 'oscuro';
    setShapeSrc(cv); setShapeName(name); setMaskMode(mode); setShapeId(CUSTOM_SILHOUETTE_ID);
    if (!buildMask(cv, mode)) { setMaskMode(mode === 'alfa' ? 'oscuro' : 'claro'); }
  };
  const onShapeFile = async (f: File | undefined | null) => {
    if (!f || !f.type.startsWith('image/')) return;
    setBusy('Abriendo la forma…');
    const url = URL.createObjectURL(f);
    try { setShapeImage(shrink(await loadImage(url, false)), f.name); } catch { flash('No se pudo abrir esa imagen.', false); } finally { URL.revokeObjectURL(url); setBusy(''); }
  };
  const onShapeGallery = async (g: GalleryImage) => {
    setShapeGallery(false); setBusy('Abriendo la forma…');
    try { setShapeImage(shrink(await loadImage(g.url, true)), g.name || 'forma'); } catch { flash('No se pudo abrir esa imagen.', false); } finally { setBusy(''); }
  };
  // Quita el fondo de la imagen de la forma con IA (en el navegador) para quedarse solo con la figura
  const cutShape = async () => {
    if (!shapeSrc) return;
    setBusy('Preparando…');
    try {
      const { removeBackground } = await import('@imgly/background-removal');
      const blob: Blob = await removeBackground(shapeSrc.toDataURL('image/png'), {
        output: { format: 'image/png' },
        progress: (key: string, cur: number, tot: number) => setBusy(key.startsWith('fetch') ? (tot ? `Descargando modelo… ${Math.round((cur / tot) * 100)}%` : 'Descargando modelo…') : 'Quitando fondo…'),
      });
      const url = URL.createObjectURL(blob);
      try { const cv = shrink(await loadImage(url, false)); setShapeSrc(cv); setMaskMode('alfa'); } finally { URL.revokeObjectURL(url); }
    } catch { flash('No se pudo quitar el fondo. Prueba con una imagen en PNG sin fondo.', false); } finally { setBusy(''); }
  };

  const move = (i: number, d: -1 | 1) => {
    const j = i + d; if (j < 0 || j >= n) return;
    setPhotos((cur) => { const c = [...cur]; [c[i], c[j]] = [c[j], c[i]]; return c; });
    setSel(j);
  };
  const remove = (i: number) => { setPhotos((cur) => cur.filter((_, k) => k !== i)); setSel((s) => Math.max(0, Math.min(s, n - 2))); };
  const setZoom = (z: number) => { const p = photos[sel]; if (p) setAdjust((a) => ({ ...a, [p.id]: { ...(a[p.id] || defaultAdjust()), zoom: z } })); };
  const resetFrame = () => { const p = photos[sel]; if (p) setAdjust((a) => ({ ...a, [p.id]: defaultAdjust() })); };

  /* ---- arrastrar una foto dentro de su espacio ---- */
  const toCanvasPt = (e: React.PointerEvent) => {
    const cv = viewRef.current!; const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * cv.width, y: ((e.clientY - r.top) / r.height) * cv.height };
  };
  const onDown = (e: React.PointerEvent) => {
    if (!opts) return;
    const p = toCanvasPt(e);
    const i = cellPolys(opts).findIndex((poly) => pointInPoly([p.x, p.y], poly));
    if (i < 0) return;
    setSel(i);
    const a = opts.adjust[i]; const [rx, ry] = panRange(opts, i);
    drag.current = { i, x: p.x, y: p.y, ox: a.ox, oy: a.oy, rx, ry };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const p = toCanvasPt(e); const ph = photos[d.i]; if (!ph) return;
    const ox = d.rx > 0 ? Math.max(-1, Math.min(1, d.ox + (p.x - d.x) / d.rx)) : 0;
    const oy = d.ry > 0 ? Math.max(-1, Math.min(1, d.oy + (p.y - d.y) / d.ry)) : 0;
    setAdjust((a) => ({ ...a, [ph.id]: { ...(a[ph.id] || defaultAdjust()), ox, oy } }));
  };
  const onUp = () => { drag.current = null; };

  /* ---- salida ---- */
  const makeBlob = useCallback(async (type: 'image/png' | 'image/jpeg') => {
    if (!opts) throw new Error('sin collage');
    const o = type === 'image/jpeg' && opts.bg === 'transparent' ? { ...opts, bg: '#FFFFFF' } : opts;
    const c = renderCollage(o);
    return new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), type, 0.92));
  }, [opts]);
  const fileName = (ext: string) => `collage-${silhouetteById(shapeId).id}.${ext}`;

  const download = async (type: 'image/png' | 'image/jpeg') => {
    setBusy('Preparando…');
    try {
      const blob = await makeBlob(type);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = fileName(type === 'image/png' ? 'png' : 'jpg'); a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      flash('Collage descargado');
    } catch { flash('No se pudo exportar el collage.', false); } finally { setBusy(''); }
  };
  const saveToGallery = async () => {
    setBusy('Guardando en tu galería…');
    try {
      const blob = await makeBlob('image/png');
      if (blob.size > 8 * 1024 * 1024) { flash('El collage pesa más de 8 MB. Prueba con el formato JPG.', false); return; }
      const fd = new FormData();
      fd.append('image', new File([blob], fileName('png'), { type: blob.type }));
      await api.post('/images', fd);
      flash('Guardado en tu galería. Ya lo puedes usar en tus diseños.');
    } catch (e: any) { flash(e?.response?.data?.error || 'No se pudo guardar en la galería.', false); } finally { setBusy(''); }
  };

  const selAdj = photos[sel] ? adjust[photos[sel].id] || defaultAdjust() : defaultAdjust();

  const Empty = (
    <div className="flex-1 flex items-center justify-center p-6" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}>
      <div className="max-w-md w-full text-center rounded-2xl border-2 border-dashed p-8" style={{ borderColor: T.border }}>
        <ImagePlus size={40} className="mx-auto mb-3" style={{ color: T.violetBright }} />
        <h2 className="text-lg font-bold">Junta tus fotos en una sola forma</h2>
        <p className="text-sm mt-1 mb-5" style={{ color: T.textMuted }}>Elige de {MIN_PHOTOS} a {MAX_PHOTOS} fotos y conviértelas en un collage con forma de círculo, corazón, arco o hasta tus letras.</p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <button className={`${ui.primaryBtn} !h-11`} style={{ backgroundColor: T.violet }} onClick={() => fileRef.current?.click()}><Upload size={15} className="inline mr-1.5 -mt-0.5" />Subir fotos</button>
          <button className={`${ui.ghostBtn} !h-11`} onClick={() => setGallery(true)}><Images size={15} className="inline mr-1.5 -mt-0.5" />Elegir de mi galería</button>
        </div>
        <p className="text-[11px] mt-4" style={{ color: T.textMuted }}>También puedes arrastrar las fotos aquí.</p>
      </div>
    </div>
  );

  return (
    <div className="h-screen flex flex-col" style={{ backgroundColor: T.bg, color: T.text }}>
      <header className="h-14 shrink-0 flex items-center gap-1 px-2 sm:px-4 border-b" style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
        <button className={ui.iconBtn} onClick={() => router.push('/dashboard')} aria-label="Volver al panel" title="Volver"><ArrowLeft size={18} /></button>
        <span className="font-semibold text-sm ml-1 mr-auto truncate">Collage de fotos</span>
        {msg && <span className="text-xs mr-2 hidden sm:inline truncate max-w-[300px]" style={{ color: msg.ok ? '#4ADE80' : '#FCA5A5' }} role="status">{msg.text}</span>}
        {opts && (
          <>
            <button className={`${ui.ghostBtn} hidden sm:block`} onClick={saveToGallery} disabled={!!busy}><Images size={15} className="inline mr-1.5 -mt-0.5" />Guardar en galería</button>
            <button className={`${ui.ghostBtn} !px-3`} onClick={() => download('image/jpeg')} disabled={!!busy}>JPG</button>
            <button className={`${ui.primaryBtn} whitespace-nowrap !px-3 sm:!px-4`} style={{ backgroundColor: T.violet }} onClick={() => download('image/png')} disabled={!!busy}><Download size={15} className="inline mr-1.5 -mt-0.5" />PNG</button>
          </>
        )}
      </header>
      {msg && <div className="sm:hidden px-3 py-1.5 text-xs" style={{ color: msg.ok ? '#4ADE80' : '#FCA5A5', backgroundColor: T.bgAlt }} role="status">{msg.text}</div>}

      <input ref={shapeFileRef} type="file" accept="image/*" className="hidden" data-testid="collage-shape-file" onChange={(e) => { onShapeFile(e.target.files?.[0]); e.target.value = ''; }} />
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" data-testid="collage-file" onChange={(e) => { onFiles(e.target.files); e.target.value = ''; }} />

      {n === 0 ? Empty : (
        <div className="flex-1 min-h-0 flex flex-col md:flex-row">
          <div className="md:flex-1 min-h-0 min-w-0 relative flex items-center justify-center p-3 md:p-6 shrink-0 md:shrink" style={{ minHeight: 280 }}>
            {opts ? (
              <canvas
                ref={viewRef} data-testid="collage-canvas"
                onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                className="select-none"
                style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto', aspectRatio: `${fmt.w}/${fmt.h}`, touchAction: 'none', cursor: 'grab', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', backgroundColor: '#fff',
                  backgroundImage: 'linear-gradient(45deg,#d9d9d9 25%,transparent 25%),linear-gradient(-45deg,#d9d9d9 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#d9d9d9 75%),linear-gradient(-45deg,transparent 75%,#d9d9d9 75%)',
                  backgroundSize: '16px 16px', backgroundPosition: '0 0,0 8px,8px -8px,-8px 0' }}
              />
            ) : (
              <p className="text-sm text-center max-w-xs" style={{ color: T.textMuted }}>Agrega al menos {MIN_PHOTOS} fotos para ver tu collage.</p>
            )}
            {busy && <div className="absolute inset-0 flex items-center justify-center text-sm" style={{ backgroundColor: 'rgba(17,19,29,0.75)' }} role="status">{busy}</div>}
          </div>

          <aside className="md:w-[340px] shrink-0 md:border-l border-t md:border-t-0 overflow-y-auto px-4" style={{ backgroundColor: T.panel, borderColor: T.border }} data-testid="collage-panel">
            <Section title={`Fotos (${n} de ${MAX_PHOTOS})`}>
              <ul className="space-y-1.5">
                {photos.map((p, i) => (
                  <li key={p.id} onClick={() => setSel(i)} className="flex items-center gap-2 rounded-lg border p-1.5 cursor-pointer" style={{ borderColor: sel === i ? T.violet : T.border, backgroundColor: sel === i ? 'rgba(124,58,237,0.12)' : 'transparent' }}>
                    <span className="w-5 text-center text-[11px] font-semibold" style={{ color: T.textMuted }}>{i + 1}</span>
                    <PhotoThumb src={p.src} />
                    <span className="flex-1 min-w-0 text-xs truncate">{p.name}</span>
                    <button onClick={(e) => { e.stopPropagation(); move(i, -1); }} disabled={i === 0} className={`${ui.iconBtn} !h-7 !w-7`} aria-label={`Subir foto ${i + 1}`} title="Subir"><ArrowUp size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); move(i, 1); }} disabled={i === n - 1} className={`${ui.iconBtn} !h-7 !w-7`} aria-label={`Bajar foto ${i + 1}`} title="Bajar"><ArrowDown size={14} /></button>
                    <button onClick={(e) => { e.stopPropagation(); remove(i); }} className={`${ui.iconBtn} !h-7 !w-7`} aria-label={`Quitar foto ${i + 1}`} title="Quitar"><Trash2 size={14} /></button>
                  </li>
                ))}
              </ul>
              {n < MAX_PHOTOS && (
                <div className="flex gap-2 mt-2">
                  <button className={`${ui.ghostBtn} flex-1 !px-2`} onClick={() => fileRef.current?.click()}><Plus size={14} className="inline mr-1 -mt-0.5" />Subir</button>
                  <button className={`${ui.ghostBtn} flex-1 !px-2`} onClick={() => setGallery(true)}><Images size={14} className="inline mr-1 -mt-0.5" />Mi galería</button>
                </div>
              )}
              {opts && (
                <div className="mt-3 rounded-lg border p-2.5" style={{ borderColor: T.border }}>
                  <div className="flex justify-between text-xs mb-1" style={{ color: T.textMuted }}><span>Acercar la foto {sel + 1}</span><span>{Math.round(selAdj.zoom * 100)}%</span></div>
                  <input type="range" min={100} max={300} value={Math.round(selAdj.zoom * 100)} onChange={(e) => setZoom(Number(e.target.value) / 100)} className="w-full" aria-label="Acercar la foto" />
                  <div className="flex items-center justify-between mt-1.5">
                    <p className="text-[11px]" style={{ color: T.textMuted }}>Arrastra la foto sobre el collage para encuadrarla.</p>
                    <button className={`${ui.iconBtn} !h-7 !w-7`} onClick={resetFrame} aria-label="Reiniciar encuadre" title="Reiniciar encuadre"><RotateCcw size={14} /></button>
                  </div>
                </div>
              )}
            </Section>

            <Section title="Silueta">
              <div className="grid grid-cols-4 gap-1.5">
                {SILHOUETTES.map((s) => (
                  <Thumb key={s.id} label={s.name} active={shapeId === s.id} onClick={() => setShapeId(s.id)}
                    draw={(c, size) => {
                      if (s.id === CUSTOM_SILHOUETTE_ID) {
                        if (mask) { const k = Math.min((size - 12) / mask.width, (size - 12) / mask.height); const w = mask.width * k, h = mask.height * k; const t = document.createElement('canvas'); t.width = size; t.height = size; const tc = t.getContext('2d')!; tc.drawImage(mask, (size - w) / 2, (size - h) / 2, w, h); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = c.fillStyle as string; tc.fillRect(0, 0, size, size); c.drawImage(t, 0, 0); }
                        else { c.font = '700 40px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('+', size / 2, size / 2 + 2); }
                        return;
                      }
                      if (s.id === TEXT_SILHOUETTE_ID) { c.font = '900 44px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Aa', size / 2, size / 2 + 2); return; }
                      const pad = 6; const maxS = size - pad * 2; const w = s.aspect >= 1 ? maxS : maxS * s.aspect; const h = s.aspect >= 1 ? maxS / s.aspect : maxS;
                      c.beginPath(); s.path(c, { x: (size - w) / 2, y: (size - h) / 2, w, h }); c.fill();
                    }} />
                ))}
              </div>
              {shapeId === CUSTOM_SILHOUETTE_ID && (
                <div className="mt-3 space-y-2">
                  <p className="text-[11px]" style={{ color: T.textMuted }}>Sube la imagen de cualquier figura (un perro, una casa, tu logo…). Las fotos del collage se acomodan dentro de ella. Lo ideal es un PNG sin fondo, o un dibujo oscuro sobre fondo blanco.</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button className={ui.ghostBtn} onClick={() => shapeFileRef.current?.click()}><Upload size={14} className="inline mr-1 -mt-0.5" />Subir forma</button>
                    <button className={ui.ghostBtn} onClick={() => setShapeGallery(true)}><Images size={14} className="inline mr-1 -mt-0.5" />Mi galería</button>
                  </div>
                  {shapeSrc && (
                    <div className="rounded-lg border p-2.5 space-y-2" style={{ borderColor: T.border }}>
                      <p className="text-xs truncate" style={{ color: T.textMuted }}>Forma: {shapeName}</p>
                      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Cómo leer la forma">
                        {([['alfa', 'Ya trae fondo transparente'], ['oscuro', 'La forma es lo oscuro'], ['claro', 'La forma es lo claro']] as [MaskMode, string][]).map(([m, label]) => (
                          <button key={m} onClick={() => setMaskMode(m)} aria-pressed={maskMode === m} className="px-2 h-7 rounded-full border text-[11px]" style={{ borderColor: maskMode === m ? T.violet : T.border, backgroundColor: maskMode === m ? 'rgba(124,58,237,0.18)' : 'transparent', color: maskMode === m ? '#fff' : T.textMuted }}>{label}</button>
                        ))}
                      </div>
                      <button className={`${ui.ghostBtn} w-full`} onClick={cutShape}>Quitar el fondo de esta imagen (IA)</button>
                      {!mask && <p className="text-[11px]" style={{ color: '#F87171' }}>No se encontró ninguna figura con esa opción. Prueba otra de arriba.</p>}
                    </div>
                  )}
                  {!shapeSrc && <p className="text-[11px]" style={{ color: T.textMuted }}>Mientras no subas una forma se ve un círculo.</p>}
                </div>
              )}
              {shapeId === TEXT_SILHOUETTE_ID && (
                <div className="mt-3 space-y-2">
                  <input className={`${ui.input} w-full`} value={text} maxLength={14} onChange={(e) => setText(e.target.value)} placeholder="Escribe una palabra" aria-label="Texto de la silueta" />
                  <select className={`${ui.input} w-full`} value={font} onChange={(e) => setFont(e.target.value)} aria-label="Letra">
                    {TEXT_FONTS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                  <p className="text-[11px]" style={{ color: T.textMuted }}>Mientras más corta la palabra, más grande se ve cada foto.</p>
                </div>
              )}
            </Section>

            {layouts.length > 0 && (
              <Section title="Distribución">
                <div className="grid grid-cols-4 gap-1.5">
                  {layouts.map((l) => (
                    <Thumb key={l.id} label={l.name} active={layout?.id === l.id} onClick={() => setLayoutId(l.id)}
                      draw={(c, s) => { const pad = 6, m = s - pad * 2; l.cells.forEach((poly) => { c.beginPath(); poly.forEach(([u, v], k) => (k ? c.lineTo(pad + u * m, pad + v * m) : c.moveTo(pad + u * m, pad + v * m))); c.closePath(); c.fill(); c.lineWidth = 3; c.stroke(); }); }} />
                  ))}
                </div>
              </Section>
            )}

            <Section title="Estilo">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1" style={{ color: T.textMuted }}><span>Espacio entre fotos</span><span>{gap}</span></div>
                  <input type="range" min={0} max={40} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full" aria-label="Espacio entre fotos" />
                  <div className="mt-1.5"><Swatches value={gapColor} onChange={setGapColor} colors={swatches} allowTransparent /></div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1" style={{ color: T.textMuted }}><span>Contorno de la forma</span><span>{borderWidth}</span></div>
                  <input type="range" min={0} max={30} value={borderWidth} onChange={(e) => setBorderWidth(Number(e.target.value))} className="w-full" aria-label="Grosor del contorno" />
                  {borderWidth > 0 && <div className="mt-1.5"><Swatches value={borderColor} onChange={setBorderColor} colors={swatches} /></div>}
                </div>
                <div>
                  <div className="text-xs mb-1.5" style={{ color: T.textMuted }}>Tono de las fotos (las une con el mismo estilo)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {TONES.map((t) => (
                      <button key={t.id} onClick={() => setTone(t.id)} aria-pressed={tone === t.id} className="px-2.5 h-7 rounded-full text-xs border transition" style={{ borderColor: tone === t.id ? T.violet : T.border, backgroundColor: tone === t.id ? 'rgba(124,58,237,0.25)' : 'transparent' }}>{t.name}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs mb-1.5" style={{ color: T.textMuted }}>Fondo</div>
                  <Swatches value={bg} onChange={setBg} colors={swatches} allowTransparent />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1" style={{ color: T.textMuted }}><span>Margen</span><span>{padding}</span></div>
                  <input type="range" min={0} max={200} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full" aria-label="Margen" />
                </div>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={shadow} onChange={(e) => setShadow(e.target.checked)} />Sombra suave</label>
              </div>
            </Section>

            <Section title="Tamaño">
              <div className="grid grid-cols-2 gap-1.5">
                {FORMATS.map((f) => (
                  <button key={f.id} onClick={() => setFormat(f.id)} aria-pressed={format === f.id} className="h-9 rounded-lg text-xs border transition" style={{ borderColor: format === f.id ? T.violet : T.border, backgroundColor: format === f.id ? 'rgba(124,58,237,0.25)' : 'transparent' }}>{f.name}</button>
                ))}
              </div>
            </Section>

            <div className="py-4 sm:hidden">
              <button className={`${ui.ghostBtn} w-full`} onClick={saveToGallery} disabled={!!busy || !opts}><Images size={15} className="inline mr-1.5 -mt-0.5" />Guardar en galería</button>
            </div>
          </aside>
        </div>
      )}

      {gallery && <ImageGallery onClose={() => setGallery(false)} onPick={pickFromGallery} />}
      {shapeGallery && <ImageGallery onClose={() => setShapeGallery(false)} onPick={onShapeGallery} />}
    </div>
  );
}

function PhotoThumb({ src }: { src: HTMLCanvasElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const k = Math.max(cv.width / src.width, cv.height / src.height);
    const ctx = cv.getContext('2d')!;
    ctx.drawImage(src, (cv.width - src.width * k) / 2, (cv.height - src.height * k) / 2, src.width * k, src.height * k);
  }, [src]);
  return <canvas ref={ref} width={80} height={80} className="w-9 h-9 rounded-md shrink-0" />;
}
