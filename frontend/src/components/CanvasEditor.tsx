'use client';

import { useRef, useState, useEffect, useMemo } from 'react';
import { Stage, Layer, Rect, Ellipse, Text, Image as KonvaImage, Transformer, Line, Arrow, Star, Group, RegularPolygon, Ring, Arc, Wedge, Path } from 'react-konva';
import Konva from 'konva';
import useImage from 'use-image';
import api from '@/lib/api';
import Logo from './Logo';
import { TEMPLATES } from '@/lib/templates';
import TemplateLibrary, { TemplateResult } from '@/components/TemplateLibrary';
import ImageGallery, { GalleryImage } from '@/components/ImageGallery';
import { cutoutImage } from '@/lib/removeBackground';
import QRCode from 'qrcode';
import { notifyMascot } from '@/lib/mascotBus';
import { SHAPES, SHAPE_CATEGORIES, ShapeDef } from '@/lib/shapes';
import { T, ui } from '@/lib/editorTheme';
import FontPicker, { FontVariants } from '@/components/FontPicker';
import AiAssistantPanel from '@/components/AiAssistantPanel';
import { FONT_LIBRARY } from '@/lib/fontData';
import { ensureFont, ensureFontsForElements, preloadFavoritesAndRecents, subscribeFonts, cssFamily, konvaFontStyle, applyWordSpacing, weightOf, isItalic, usedFonts, getFontDef } from '@/lib/fontLoader';
import { HelpCircle, Bot, LayoutTemplate, Shapes, Type, ImagePlus, Pencil, Palette, PaintBucket, QrCode, Search, Undo2, Redo2, Save, Download, Upload, Sparkles, Minus, Plus, Layers, Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown, Trash2, RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2, Maximize2, ImageUp, Square, Circle, Triangle, ArrowRight, Star as StarIcon, Brush, Eraser, Highlighter, Feather, Wind, Droplet, Crown, Gem, Moon, Sun, Zap, Waves, Clock, Copy, MousePointer2, Hexagon, PenTool, Pen, Grid3x3, Contrast, X as XIcon, PanelLeftClose, AlignCenterHorizontal, AlignCenterVertical, ChevronsUp, ChevronsDown, Bold, Underline, Strikethrough, CaseUpper, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import EditorTour, { startTour, TourStep } from './EditorTour';
import { Share2, Paintbrush } from 'lucide-react';
import { QuickEdit, DesignPanel, PosterSharePanel, BrandKitLite } from '@/components/editor/SimpleTools';
import { PALETTES, FONT_PAIRS, applyPalette, applyFontPair, replaceColor, setAllBackgrounds, ThemePage } from '@/lib/catalogTheme';
import { usePlan, planLimitMessage, PRO_SHAPE_CATS } from '@/lib/plan';


// Compatibilidad: otras pantallas importan esta lista. La fuente de verdad es FONT_LIBRARY.
export const AVAILABLE_FONTS = FONT_LIBRARY.map((f) => f.name);

const TEXT_STYLES = {
  titulo: { fontSize: 48, fontFamily: 'Poppins', fontWeight: 'bold' as const },
  subtitulo: { fontSize: 28, fontFamily: 'Poppins', fontWeight: '600' as const },
  normal: { fontSize: 18, fontFamily: 'Poppins', fontWeight: 'normal' as const },
};

type ElementType = 'rect' | 'circle' | 'triangle' | 'line' | 'arrow' | 'star' | 'text' | 'image' | 'pen' | 'icon';
type BrushStyle = 'normal' | 'brush' | 'marker' | 'pixel' | 'calligraphy' | 'sprite' | 'airbrush' | 'charcoal' | 'watercolor' | 'chalk' | 'ink' | 'straight';

interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation?: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontStyle?: string;
  fontWeight?: number;
  italic?: boolean;
  wordSpacing?: number;
  textDecoration?: string;
  uppercase?: boolean;
  lineHeight?: number;
  letterSpacing?: number;
  align?: string;
  fill?: string;
  src?: string;
  originalSrc?: string;
  srcBeforeCutout?: string;
  opacity?: number;
  cornerRadius?: number;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  locked?: boolean;
  hidden?: boolean;
  flipX?: boolean;
  flipY?: boolean;
  filterType?: 'none' | 'grayscale' | 'sepia' | 'invert';
  fit?: 'stretch' | 'fill';
  zoom?: number;
  offsetX?: number;
  offsetY?: number;
  saturation?: number;
  hue?: number;
  blur?: number;
  pixelate?: number;
  brightness?: number;
  contrast?: number;
  points?: number[];
  brushStyle?: BrushStyle;
  isEraser?: boolean;
  tension?: number;
  shapeId?: string;
    fillType?: 'solid' | 'linear' | 'radial';
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
}


function roundRectClip(ctx: any, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(width - r, 0);
  ctx.arcTo(width, 0, width, r, r);
  ctx.lineTo(width, height - r);
  ctx.arcTo(width, height, width - r, height, r);
  ctx.lineTo(r, height);
  ctx.arcTo(0, height, 0, height - r, r);
  ctx.lineTo(0, r);
  ctx.arcTo(0, 0, r, 0, r);
  ctx.closePath();
}
function getFillProps(el: CanvasElement, w: number, h: number) {
  if (el.fillType === 'linear') {
    const angle = ((el.gradientAngle ?? 0) * Math.PI) / 180;
    const cx = w / 2;
    const cy = h / 2;
    const len = Math.sqrt(w * w + h * h) / 2;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;
    return {
      fillLinearGradientStartPoint: { x: cx - dx, y: cy - dy },
      fillLinearGradientEndPoint: { x: cx + dx, y: cy + dy },
      fillLinearGradientColorStops: [0, el.gradientStart || '#7C3AED', 1, el.gradientEnd || '#EC4899'],
    };
  }
  if (el.fillType === 'radial') {
    const r = Math.max(w, h) / 2;
    return {
      fillRadialGradientStartPoint: { x: w / 2, y: h / 2 },
      fillRadialGradientEndPoint: { x: w / 2, y: h / 2 },
      fillRadialGradientStartRadius: 0,
      fillRadialGradientEndRadius: r,
      fillRadialGradientColorStops: [0, el.gradientStart || '#7C3AED', 1, el.gradientEnd || '#EC4899'],
    };
  }
  return { fill: el.fill };
}

function ImageNode({ el, shapeRef, onSelect, onChange }: any) {
  const [img] = useImage(el.src, 'anonymous');
  const nodeRef = useRef<any>(null);

  const w = el.width || 200;
  const h = el.height || 200;

  // Modo "llenar": la imagen cubre el marco y se recorta; zoom y mover cambian la parte visible
  let cropProps: any = {};
  if (el.fit === 'fill' && img) {
    const nw = img.width || 1;
    const nh = img.height || 1;
    const zoom = Math.max(1, el.zoom ?? 1);
    const scale = Math.max(w / nw, h / nh) * zoom;
    const cw = w / scale;
    const ch = h / scale;
    const cx = Math.max(0, nw - cw) * (0.5 + (el.offsetX ?? 0) / 200);
    const cy = Math.max(0, nh - ch) * (0.5 + (el.offsetY ?? 0) / 200);
    cropProps = { cropX: cx, cropY: cy, cropWidth: cw, cropHeight: ch };
  }

  useEffect(() => {
    const node = nodeRef.current;
    if (!node || !img) return;
    const filters: any[] = [];
    if (el.filterType === 'grayscale') filters.push(Konva.Filters.Grayscale);
    if (el.filterType === 'sepia') filters.push(Konva.Filters.Sepia);
    if (el.filterType === 'invert') filters.push(Konva.Filters.Invert);
    if (el.brightness) filters.push(Konva.Filters.Brighten);
    if (el.contrast) filters.push(Konva.Filters.Contrast);
    if (el.saturation || el.hue) filters.push(Konva.Filters.HSL);
    if (el.blur) filters.push(Konva.Filters.Blur);
    if (el.pixelate) filters.push(Konva.Filters.Pixelate);

    if (filters.length === 0) {
      node.filters([]);
      node.clearCache();
      node.getLayer()?.batchDraw();
      return;
    }
    node.cache();
    node.filters(filters);
    node.brightness((el.brightness || 0) / 100);
    node.contrast(el.contrast || 0);
    node.saturation((el.saturation || 0) / 100);
    node.hue(el.hue || 0);
    node.blurRadius(el.blur || 0);
    node.pixelSize(Math.max(1, el.pixelate || 1));
    node.getLayer()?.batchDraw();
  }, [img, el.filterType, el.brightness, el.contrast, el.saturation, el.hue, el.blur, el.pixelate, w, h, el.fit, el.zoom, el.offsetX, el.offsetY]);

  return (
    <KonvaImage
      ref={(node) => {
        nodeRef.current = node;
        shapeRef(node);
      }}
      image={img}
      {...cropProps}
      x={el.flipX ? el.x + w : el.x}
      y={el.flipY ? el.y + h : el.y}
      width={w}
      height={h}
      scaleX={el.flipX ? -1 : 1}
      scaleY={el.flipY ? -1 : 1}
      rotation={el.rotation || 0}
      opacity={el.opacity ?? 1}
      stroke={el.strokeColor}
      strokeWidth={el.strokeWidth || 0}
      shadowColor={el.shadowColor}
      shadowBlur={el.shadowBlur || 0}
      shadowOffsetX={el.shadowOffsetX || 0}
      shadowOffsetY={el.shadowOffsetY || 0}
      cornerRadius={el.cornerRadius || 0}
      draggable={!el.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e: any) => {
        const node = e.target;
        const nx = el.flipX ? node.x() - w : node.x();
        const ny = el.flipY ? node.y() - h : node.y();
        onChange({ ...el, x: nx, y: ny });
      }}
      onTransformEnd={(e: any) => {
        const node = e.target;
        const scaleX = Math.abs(node.scaleX());
        const scaleY = Math.abs(node.scaleY());
        node.scaleX(el.flipX ? -1 : 1);
        node.scaleY(el.flipY ? -1 : 1);
        onChange({
          ...el,
          width: Math.max(20, w * scaleX),
          height: Math.max(20, h * scaleY),
          rotation: node.rotation(),
        });
      }}
    />
  );
}
function ShapeThumbnail({ def }: { def: ShapeDef }) {
  if (def.kind === 'path') {
    return (
      <svg viewBox="0 0 100 100" width="28" height="28">
        <path d={def.path} fill="#C4B5FD" />
      </svg>
    );
  }
  const commonSvgProps = { fill: '#C4B5FD' };
  if (def.kind === 'polygon') {
    const sides = def.sides || 3;
    const pts = Array.from({ length: sides }, (_, i) => {
      const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
      return `${50 + 45 * Math.cos(angle)},${50 + 45 * Math.sin(angle)}`;
    }).join(' ');
    return <svg viewBox="0 0 100 100" width="28" height="28"><polygon points={pts} {...commonSvgProps} /></svg>;
  }
  if (def.kind === 'star') {
    const points = def.points || 5;
    const inner = 45 * (def.innerRatio ?? 0.5);
    const pts = Array.from({ length: points * 2 }, (_, i) => {
      const r = i % 2 === 0 ? 45 : inner;
      const angle = (Math.PI * i) / points - Math.PI / 2;
      return `${50 + r * Math.cos(angle)},${50 + r * Math.sin(angle)}`;
    }).join(' ');
    return <svg viewBox="0 0 100 100" width="28" height="28"><polygon points={pts} {...commonSvgProps} /></svg>;
  }
  if (def.kind === 'ring') {
    return (
      <svg viewBox="0 0 100 100" width="28" height="28">
        <circle cx="50" cy="50" r={45 * (1 - (def.innerRatio ?? 0.5)) / 1 + 45 * (def.innerRatio ?? 0.5) * 0} fill="none" stroke="#C4B5FD" strokeWidth={45 * (1 - (def.innerRatio ?? 0.5))} />
      </svg>
    );
  }
  if (def.kind === 'arc' || def.kind === 'wedge') {
    return (
      <svg viewBox="0 0 100 100" width="28" height="28">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#C4B5FD" strokeWidth="8" strokeDasharray={`${((def.angle || 90) / 360) * 251} 251`} />
      </svg>
    );
  }
  if (def.kind === 'arrow-dir') {
    return (
      <svg viewBox="0 0 100 100" width="28" height="28" style={{ transform: `rotate(${def.rotation || 0}deg)` }}>
        <line x1="10" y1="50" x2="80" y2="50" stroke="#C4B5FD" strokeWidth="8" />
        <polygon points="70,35 95,50 70,65" fill="#C4B5FD" />
      </svg>
    );
  }
  return null;
}
function ShapeIconNode({ el, shapeRef, onSelect, onChange }: any) {
  const def: ShapeDef | undefined = SHAPES.find((s) => s.id === el.shapeId);
  if (!def) return null;

  const w = el.width || 100;
  const h = el.height || 100;
  const cx = el.x + w / 2;
  const cy = el.y + h / 2;

    const commonProps = {
    ...getFillProps(el, w, h),
    opacity: el.opacity ?? 1,
    stroke: el.strokeColor,
    strokeWidth: el.strokeWidth || 0,
    shadowColor: el.shadowColor,
    shadowBlur: el.shadowBlur || 0,
    draggable: !el.locked,
    onClick: onSelect,
    onTap: onSelect,
  };

  const handleDragEndCentered = (e: any) => {
    const node = e.target;
    onChange({ ...el, x: node.x() - w / 2, y: node.y() - h / 2 });
  };

  const handleTransformEndCentered = (e: any) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    const newW = Math.max(20, w * scaleX);
    const newH = Math.max(20, h * scaleY);
    onChange({
      ...el,
      x: node.x() - newW / 2,
      y: node.y() - newH / 2,
      width: newW,
      height: newH,
      rotation: node.rotation(),
    });
  };

  if (def.kind === 'polygon') {
    return (
      <RegularPolygon
        ref={shapeRef}
        x={cx} y={cy}
        sides={def.sides || 3}
        radius={Math.min(w, h) / 2}
        rotation={el.rotation || 0}
        {...commonProps}
        onDragEnd={handleDragEndCentered}
        onTransformEnd={handleTransformEndCentered}
      />
    );
  }

  if (def.kind === 'star') {
    const r = Math.min(w, h) / 2;
    return (
      <Star
        ref={shapeRef}
        x={cx} y={cy}
        numPoints={def.points || 5}
        innerRadius={r * (def.innerRatio ?? 0.5)}
        outerRadius={r}
        rotation={el.rotation || 0}
        {...commonProps}
        onDragEnd={handleDragEndCentered}
        onTransformEnd={handleTransformEndCentered}
      />
    );
  }

  if (def.kind === 'ring') {
    const r = Math.min(w, h) / 2;
    return (
      <Ring
        ref={shapeRef}
        x={cx} y={cy}
        innerRadius={r * (def.innerRatio ?? 0.5)}
        outerRadius={r}
        rotation={el.rotation || 0}
        {...commonProps}
        onDragEnd={handleDragEndCentered}
        onTransformEnd={handleTransformEndCentered}
      />
    );
  }

  if (def.kind === 'arc') {
    const r = Math.min(w, h) / 2;
    return (
      <Arc
        ref={shapeRef}
        x={cx} y={cy}
        innerRadius={r * 0.55}
        outerRadius={r}
        angle={def.angle || 180}
        rotation={el.rotation || 0}
        {...commonProps}
        onDragEnd={handleDragEndCentered}
        onTransformEnd={handleTransformEndCentered}
      />
    );
  }

  if (def.kind === 'wedge') {
    const r = Math.min(w, h) / 2;
    return (
      <Wedge
        ref={shapeRef}
        x={cx} y={cy}
        radius={r}
        angle={def.angle || 90}
        rotation={el.rotation || 0}
        {...commonProps}
        onDragEnd={handleDragEndCentered}
        onTransformEnd={handleTransformEndCentered}
      />
    );
  }

  if (def.kind === 'arrow-dir') {
    const points = def.double ? [w * 0.1, 0, w * 0.9, 0] : [0, 0, w, 0];
    return (
      <Arrow
        ref={shapeRef}
        x={el.x} y={cy}
        points={points}
        pointerLength={Math.min(w, h) * 0.25}
        pointerWidth={Math.min(w, h) * 0.35}
        pointerAtBeginning={!!def.double}
        stroke={el.fill}
        strokeWidth={Math.max(4, Math.min(w, h) * 0.12)}
        rotation={(el.rotation || 0) + (def.rotation || 0)}
        opacity={el.opacity ?? 1}
        shadowColor={el.shadowColor}
        shadowBlur={el.shadowBlur || 0}
        draggable={!el.locked}
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e: any) => {
          const node = e.target;
          onChange({ ...el, x: node.x(), y: node.y() - h / 2 });
        }}
        onTransformEnd={handleTransformEndCentered}
      />
    );
  }

  return (
    <Path
      ref={shapeRef}
      x={el.x} y={el.y}
      data={def.path}
      scaleX={w / 100}
      scaleY={h / 100}
      rotation={el.rotation || 0}
      {...commonProps}
      onDragEnd={(e: any) => {
        const node = e.target;
        onChange({ ...el, x: node.x(), y: node.y() });
      }}
      onTransformEnd={(e: any) => {
        const node = e.target;
        const newW = Math.max(20, 100 * node.scaleX());
        const newH = Math.max(20, 100 * node.scaleY());
        node.scaleX(newW / 100);
        node.scaleY(newH / 100);
        onChange({ ...el, width: newW, height: newH, rotation: node.rotation() });
      }}
    />
  );
}

// ===== Menús de herramientas =====
type ToolDef = {
  id: string;
  label: string;
  icon?: any;
  render?: () => React.ReactNode;
  run: () => void;
  enabled?: boolean;
  active?: boolean;
  hint?: string;
};
type GroupDef = { id: string; title: string; layout?: 'list' | 'grid'; tools: ToolDef[] };

const normText = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function ToolGroup({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border" style={{ borderColor: T.border, backgroundColor: 'rgba(255,255,255,0.02)' }}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#A1A1B5] hover:text-white transition"
      >
        <span>{title}</span>
        <ChevronDown size={14} style={{ transform: open ? 'rotate(0deg)' : 'rotate(-90deg)', transition: 'transform 200ms ease' }} />
      </button>
      <div style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows 200ms ease' }}>
        <div style={{ overflow: 'hidden' }}>
          <div className="px-2 pb-2">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Collapsible({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <ToolGroup title={title} open={open} onToggle={() => setOpen((v) => !v)}>
      {children}
    </ToolGroup>
  );
}

// Ajustes extra de pincel (sombra, línea punteada...) según el estilo
function brushExtras(el: any): any {
  if (el.isEraser) return {};
  const sw = el.strokeWidth || 6;
  switch (el.brushStyle) {
    case 'airbrush':
      return { shadowColor: el.fill, shadowBlur: sw * 1.6, shadowOpacity: 0.9 };
    case 'charcoal':
      return { shadowColor: el.fill, shadowBlur: 3, shadowOpacity: 0.8, dash: [sw * 0.15 + 1, sw * 0.12 + 1] };
    case 'watercolor':
      return { shadowColor: el.fill, shadowBlur: sw * 0.9, shadowOpacity: 0.6 };
    case 'chalk':
      return { dash: [sw * 0.2 + 1, sw * 0.5 + 1] };
    default:
      return {};
  }
}
const BRUSH_OPACITY: Record<string, number> = { marker: 0.4, airbrush: 0.55, watercolor: 0.3, charcoal: 0.75, chalk: 0.85 };

export default function CanvasEditor({ posterId, defaultType, templateId, openLibrary }: { posterId?: string | null; defaultType?: string; templateId?: string | null; openLibrary?: boolean }) {
  const [elements, setElements] = useState<CanvasElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<{ id: string; value: string } | null>(null);
  const [title, setTitle] = useState('Mi poster');
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [currentPosterId, setCurrentPosterId] = useState<string | null>(posterId || null);
  const lastSavedRef = useRef<string | null>(posterId ? null : '__new__');
  const autoBusyRef = useRef(false);
  const limitWarnedRef = useRef(false);
  const { isPro } = usePlan();
  const [autoState, setAutoState] = useState<'' | 'saving' | 'saved' | 'error'>('');
  const [posterType, setPosterType] = useState(defaultType || 'POSTER');
  const [isPublished, setIsPublished] = useState(false);
  const [history, setHistory] = useState<{ stack: CanvasElement[][]; step: number }>({ stack: [[]], step: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showGallery, setShowGallery] = useState(false);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const shapeRefs = useRef<Record<string, any>>({});

  // Cambios de fondo hechos por las herramientas de "Diseño": se guardan junto al paso del historial
  // para que Deshacer/Rehacer también los restauren.
  const bgHist = useRef<Record<number, { before: any; after: any }>>({});
  const pendingBg = useRef<{ before: any; after: any } | null>(null);

  const setElementsWithHistory = (updater: (prev: CanvasElement[]) => CanvasElement[]) => {
    const pb = pendingBg.current;
    pendingBg.current = null;
    setElements((prev) => {
      const next = updater(prev);
      setHistory((h) => {
        const stack = h.stack.slice(0, h.step + 1);
        stack.push(next);
        const step = stack.length - 1;
        Object.keys(bgHist.current).forEach((k) => { if (Number(k) >= step) delete bgHist.current[Number(k)]; });
        if (pb) bgHist.current[step] = pb;
        return { stack, step };
      });
      return next;
    });
  };

  const undo = () => {
    setHistory((h) => {
      if (h.step <= 0) return h;
      const newStep = h.step - 1;
      setElements(h.stack[newStep]);
      const bgE = bgHist.current[h.step];
      if (bgE) setCanvasBg(bgE.before);
      return { ...h, step: newStep };
    });
  };

  const redo = () => {
    setHistory((h) => {
      if (h.step >= h.stack.length - 1) return h;
      const newStep = h.step + 1;
      setElements(h.stack[newStep]);
      const bgE = bgHist.current[newStep];
      if (bgE) setCanvasBg(bgE.after);
      return { ...h, step: newStep };
    });
  };

  useEffect(() => {
    if (selectedId && shapeRefs.current[selectedId] && trRef.current) {
      trRef.current.nodes([shapeRefs.current[selectedId]]);
      trRef.current.getLayer().batchDraw();
    } else if (trRef.current) {
      trRef.current.nodes([]);
    }
  }, [selectedId, elements]);

  useEffect(() => {
    if (!posterId) return;
    api
      .get(`/posters/${posterId}`)
      .then((res) => {
        setTitle(res.data.title);
                const loadedDesign = res.data.design;
        const loaded = Array.isArray(loadedDesign) ? loadedDesign : (loadedDesign?.elements || []);
        setElements(loaded);
        setHistory({ stack: [loaded], step: 0 });
        if (loadedDesign?.canvasBg) setCanvasBg(loadedDesign.canvasBg);
        if (loadedDesign?.size && loadedDesign.size.w > 0 && loadedDesign.size.h > 0) setCanvasSize({ w: loadedDesign.size.w, h: loadedDesign.size.h, ratio: loadedDesign.size.ratio || 2 });
        setCurrentPosterId(res.data.id);
        setPosterType(res.data.type || 'POSTER');
        setIsPublished(res.data.isPublished || false);
        lastSavedRef.current = JSON.stringify({ t: res.data.title, e: loaded, b: loadedDesign?.canvasBg, s: loadedDesign?.size });
      })
      .catch((err) => console.error('Error cargando poster:', err));
  }, [posterId]);


  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea';
      const ctrlOrCmd = e.ctrlKey || e.metaKey;

      if (ctrlOrCmd && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (ctrlOrCmd && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      } else if (ctrlOrCmd && e.key.toLowerCase() === 'd' && !isTyping) {
        e.preventDefault();
        duplicateSelected();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && !isTyping && selectedId) {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });
  const addRect = () => {
    const id = `rect-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'rect', x: 60, y: 60, width: 150, height: 100, fill: '#7C3AED', rotation: 0, opacity: 1, cornerRadius: 0,
    }]);
    setSelectedId(id);
  };

  const addCircle = () => {
    const id = `circle-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'circle', x: 60, y: 60, width: 120, height: 120, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };

  const addTriangle = () => {
    const id = `triangle-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'triangle', x: 60, y: 60, width: 120, height: 120, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };

  const addLine = () => {
    const id = `line-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'line', x: 60, y: 60, width: 150, height: 0, fill: '#7C3AED', rotation: 0, opacity: 1, strokeWidth: 4,
    }]);
    setSelectedId(id);
  };

  const addArrow = () => {
    const id = `arrow-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'arrow', x: 60, y: 60, width: 150, height: 0, fill: '#7C3AED', rotation: 0, opacity: 1, strokeWidth: 4,
    }]);
    setSelectedId(id);
  };

  const addStar = () => {
    const id = `star-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'star', x: 60, y: 60, width: 120, height: 120, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };
  const addShapeIcon = (shapeId: string) => {
    const cat = SHAPES.find((x) => x.id === shapeId)?.category;
    if (!isPro && cat && PRO_SHAPE_CATS.includes(cat)) { flash('Error: Esta forma es del plan PRO. Ve a tu panel > Pasarme a PRO.'); return; }
    const id = `icon-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'icon', shapeId, x: 60, y: 60, width: 100, height: 100, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
    setShowShapesModal(false);
  };

  const addText = (style: 'titulo' | 'subtitulo' | 'normal' = 'normal') => {
    const id = `text-${Date.now()}`;
    const preset = TEXT_STYLES[style];
    const labelMap = { titulo: 'Añadir título', subtitulo: 'Añadir subtítulo', normal: 'Añadir texto' };
    setElementsWithHistory((prev) => [...prev, {
      id,
      type: 'text',
      x: 100,
      y: 100,
      width: 250,
      text: labelMap[style],
      fontSize: preset.fontSize,
      fontFamily: preset.fontFamily,
      fontStyle: preset.fontWeight === 'bold' ? 'bold' : 'normal',
      textDecoration: '',
      uppercase: false,
      lineHeight: 1.2,
      letterSpacing: 0,
      align: 'left',
      fill: '#111827',
      rotation: 0,
      opacity: 1,
    }]);
    setSelectedId(id);
  };

  // Sube la foto a la galería (Cloudinary) y usa su URL; si falla (sin internet, galería llena) la incrusta como antes
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const addWithSrc = (src: string) => {
      const id = `image-${Date.now()}`;
      setElementsWithHistory((prev) => [...prev, {
        id, type: 'image', x: 80, y: 80, width: 200, height: 200, src, originalSrc: src, rotation: 0, opacity: 1, cornerRadius: 0,
      }]);
      setSelectedId(id);
    };
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error('grande');
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/images', fd);
      addWithSrc(res.data.url);
    } catch {
      const reader = new FileReader();
      reader.onload = () => addWithSrc(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Usa una imagen de la galería respetando su proporción
  // Quitar fondo (en el navegador). Si algo falla, el diseño queda igual
  const [cutting, setCutting] = useState('');
  const removeBgSelected = async () => {
    const el = selectedElement;
    if (!el || el.type !== 'image' || !el.src || cutting) return;
    const id = el.id;
    const before = el.src;
    try {
      const newSrc = await cutoutImage(before, setCutting);
      setElementsWithHistory((prev: any[]) => prev.map((e) => (e.id === id ? { ...e, src: newSrc, originalSrc: newSrc, srcBeforeCutout: before } : e)));
      flash('¡Fondo quitado!');
    } catch (err) {
      console.error(err);
      flash('Error: no se pudo quitar el fondo. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setCutting('');
    }
  };
  const restoreCutout = () => {
    const el = selectedElement;
    if (!el || !el.srcBeforeCutout) return;
    const id = el.id;
    const back = el.srcBeforeCutout;
    setElementsWithHistory((prev: any[]) => prev.map((e) => (e.id === id ? { ...e, src: back, originalSrc: back, srcBeforeCutout: undefined } : e)));
  };

  const addGalleryImage = (img: GalleryImage) => {
    const w = Math.min(320, Math.round(canvasSize.w * 0.6));
    const h = img.width && img.height ? Math.round((w * img.height) / img.width) : w;
    const id = `image-${Date.now()}`;
    setElementsWithHistory((prev) => [...prev, {
      id, type: 'image', x: 80, y: 80, width: w, height: h, src: img.url, originalSrc: img.url, rotation: 0, opacity: 1, cornerRadius: 0,
    }]);
    setSelectedId(id);
    setShowGallery(false);
    setPanelOpen(false);
  };

  const updateElement = (updated: CanvasElement) => {
    setElementsWithHistory((prev) => prev.map((el) => (el.id === updated.id ? updated : el)));
  };

  const patchSelected = (patch: Partial<CanvasElement>) => {
    if (!selectedId) return;
    setElementsWithHistory((prev) => prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    setElementsWithHistory((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  const duplicateSelected = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    const id = `${el.type}-${Date.now()}`;
    const copy = { ...el, id, x: el.x + 20, y: el.y + 20 };
    setElementsWithHistory((prev) => [...prev, copy]);
    setSelectedId(id);
  };

  const bringToFront = () => {
    if (!selectedId) return;
    setElementsWithHistory((prev) => {
      const el = prev.find((e) => e.id === selectedId);
      if (!el) return prev;
      return [...prev.filter((e) => e.id !== selectedId), el];
    });
  };

  const sendToBack = () => {
    if (!selectedId) return;
    setElementsWithHistory((prev) => {
      const el = prev.find((e) => e.id === selectedId);
      if (!el) return prev;
      return [el, ...prev.filter((e) => e.id !== selectedId)];
    });
  };

  const toggleLock = () => {
    if (!selectedId) return;
    patchSelected({ locked: !elements.find((e) => e.id === selectedId)?.locked });
  };

  const centerHorizontal = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    const w = el.width || 0;
    patchSelected({ x: (canvasSize.w - w) / 2 });
  };

  const centerVertical = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    const h = el.height || 0;
    patchSelected({ y: (canvasSize.h - h) / 2 });
  };

  const changeColor = (color: string) => patchSelected({ fill: color });
  const changeFontFamily = (fontFamily: string) => patchSelected({ fontFamily });
  const changeOpacity = (opacity: number) => patchSelected({ opacity });
  const changeCornerRadius = (cornerRadius: number) => patchSelected({ cornerRadius });
  const changeStrokeColor = (strokeColor: string) => patchSelected({ strokeColor });
  const changeStrokeWidth = (strokeWidth: number) => patchSelected({ strokeWidth });
  const changeShadowColor = (shadowColor: string) => patchSelected({ shadowColor });
  const changeShadowBlur = (shadowBlur: number) => patchSelected({ shadowBlur });
  const changeShadowOffsetX = (shadowOffsetX: number) => patchSelected({ shadowOffsetX });
  const changeShadowOffsetY = (shadowOffsetY: number) => patchSelected({ shadowOffsetY });

  const changeFontSize = (delta: number) => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    patchSelected({ fontSize: Math.max(8, (el.fontSize || 18) + delta) });
  };

  const toggleBold = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    const def = getFontDef(el.fontFamily || 'Poppins');
    const on = weightOf(el) >= 600;
    const ws = def?.weights || [400, 700];
    const target = on
      ? (ws.includes(400) ? 400 : ws[0])
      : (ws.includes(700) ? 700 : ws[ws.length - 1]);
    void ensureFont(el.fontFamily || 'Poppins', { weights: [target], italic: isItalic(el) });
    patchSelected({ fontWeight: target, fontStyle: target >= 600 ? 'bold' : 'normal' });
  };

  const toggleUnderline = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    patchSelected({ textDecoration: el.textDecoration === 'underline' ? '' : 'underline' });
  };

  const toggleStrikethrough = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    patchSelected({ textDecoration: el.textDecoration === 'line-through' ? '' : 'line-through' });
  };

  const toggleUppercase = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    patchSelected({ uppercase: !el.uppercase });
  };

  const changeLineHeight = (lineHeight: number) => patchSelected({ lineHeight });
  const changeLetterSpacing = (letterSpacing: number) => patchSelected({ letterSpacing });
  const changeAlign = (align: string) => patchSelected({ align });

  const toggleFlipX = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    patchSelected({ flipX: !el.flipX });
  };

  const toggleFlipY = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    patchSelected({ flipY: !el.flipY });
  };

  const applyImageFilter = (filterType: 'none' | 'grayscale' | 'sepia') => {
    patchSelected({ filterType });
  };

  const changeBrightness = (brightness: number) => patchSelected({ brightness });
  const changeContrast = (contrast: number) => patchSelected({ contrast });

  const smartSquareCrop = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el || el.type !== 'image') return;
    const size = Math.min(el.width || 200, el.height || 200);
    patchSelected({ width: size, height: size });
  };

  const handleTextDblClick = (el: CanvasElement) => {
    if (el.locked) return;
    setEditingText({ id: el.id, value: el.text || '' });
  };
  const getPointerPos = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    return stage.getPointerPosition();
  };

  const snapToPixel = (val: number, size = 10) => Math.round(val / size) * size;

  const commitToHistory = () => {
    setElements((prev) => {
      setHistory((h) => {
        const stack = h.stack.slice(0, h.step + 1);
        stack.push(prev);
        return { stack, step: stack.length - 1 };
      });
      return prev;
    });
  };

  const handlePenMouseDown = () => {
    if (!drawMode) return;
    const pos = getPointerPos();
    if (!pos) return;
    let { x, y } = pos;
    if (brushStyle === 'pixel') {
      x = snapToPixel(x);
      y = snapToPixel(y);
    }
    const id = `pen-${Date.now()}`;
    const newStroke: CanvasElement = {
      id,
      type: 'pen',
      x: 0,
      y: 0,
      points: [x, y],
      fill: brushColor,
      strokeWidth: brushSize,
      brushStyle,
      isEraser: isErasing,
      opacity: Math.round((BRUSH_OPACITY[brushStyle] ?? 1) * brushOpacity * 100) / 100,
      tension: brushStyle === 'pixel' || brushStyle === 'straight' ? 0 : (brushSmooth / 100) * 0.8,
      rotation: 0,
    };
    setElements((prev) => [...prev, newStroke]);
    setCurrentStrokeId(id);
    setIsDrawing(true);
  };

  const handlePenMouseMove = () => {
    if (!drawMode || !isDrawing || !currentStrokeId) return;
    const pos = getPointerPos();
    if (!pos) return;
    let { x, y } = pos;
    if (brushStyle === 'pixel') {
      x = snapToPixel(x);
      y = snapToPixel(y);
    }
    setElements((prev) =>
      prev.map((el) =>
        el.id === currentStrokeId
          ? { ...el, points: brushStyle === 'straight' ? [(el.points || [])[0], (el.points || [])[1], x, y] : [...(el.points || []), x, y] }
          : el
      )
    );
  };

  const handlePenMouseUp = () => {
    if (!drawMode || !isDrawing) return;
    setIsDrawing(false);
    setCurrentStrokeId(null);
    commitToHistory();
  };

  const commitTextEdit = () => {
    if (!editingText) return;
    setElementsWithHistory((prev) =>
      prev.map((el) => (el.id === editingText.id ? { ...el, text: editingText.value } : el))
    );
    setEditingText(null);
  };

  const editingElement = editingText ? elements.find((e) => e.id === editingText.id) : null;
  const selectedElement = elements.find((el) => el.id === selectedId);

  // --- Tipografías: carga bajo demanda de lo que el diseño usa ---
  const fontSig = useMemo(() => {
    return [...usedFonts(elements).entries()]
      .map(([n, u]) => `${n}:${[...u.weights].sort().join('/')}:${u.italic ? 'i' : 'n'}`)
      .sort()
      .join('|');
  }, [elements]);
  useEffect(() => {
    // Al abrir un proyecto, cambiar de plantilla o de fuente: se cargan solo las fuentes usadas.
    ensureFontsForElements(elements);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSig]);
  useEffect(() => {
    ensureFont('Poppins', { weights: [400, 600, 700] });
    const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 800));
    idle(() => preloadFavoritesAndRecents());
  }, []);
  useEffect(() => {
    // Cuando una fuente termina de cargar, Konva debe volver a medir el texto.
    return subscribeFonts(() => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.find('Text').forEach((n: any) => {
        const f = n.fontFamily();
        n.fontFamily('sans-serif');
        n.fontFamily(f);
      });
      stage.batchDraw();
    });
  }, []);

    const flash = (msg: string) => {
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(''), 3000);
    const isError = /error/i.test(msg);
    notifyMascot(msg, isError ? 'error' : 'success');
  };

  // Espera a que las fuentes estén listas antes de exportar; avisa si alguna no cargó.
  const prepareForExport = async () => {
    const missing = await ensureFontsForElements(elements.filter((e) => !e.hidden));
    stageRef.current?.find('Text').forEach((n: any) => {
      const f = n.fontFamily();
      n.fontFamily('sans-serif');
      n.fontFamily(f);
    });
    stageRef.current?.batchDraw();
    if (missing.length) flash(`Aviso: no se pudo cargar ${missing.join(', ')}. Se usó una fuente alternativa en la exportación.`);
  };

  const saveDesign = async () => {
    setSaving(true);
    try {
        if (currentPosterId) {
        await api.put(`/posters/${currentPosterId}`, { title, design: { elements, canvasBg, size: canvasSize } });
      } else {
        const res = await api.post('/posters', { title, design: { elements, canvasBg, size: canvasSize }, type: posterType });
        setCurrentPosterId(res.data.id);
      }
      lastSavedRef.current = JSON.stringify({ t: title, e: elements, b: canvasBg, s: canvasSize });
      setAutoState('saved');
      flash('¡Guardado correctamente!');
    } catch (err) {
      console.error(err);
      const lim = planLimitMessage(err);
      flash(lim ? `Error: ${lim} Ve a tu panel > Pasarme a PRO.` : 'Error al guardar. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  const exportToPDF = async () => {
    if (!stageRef.current) return;
    setSaving(true);
    try {
      await prepareForExport();
      const dataUrl = stageRef.current.toDataURL({ pixelRatio: canvasSize.ratio });
      const response = await api.post(
        '/posters/export-pdf',
        { title, image: dataUrl },
        { responseType: 'blob' }
      );
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title || 'poster'}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      flash('Error al exportar el PDF.');
    } finally {
      setSaving(false);
    }
  };

  const exportAsImage = async (format: 'png' | 'jpeg') => {
    if (!stageRef.current) return;
    await prepareForExport();
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const dataUrl = stageRef.current.toDataURL({ pixelRatio: canvasSize.ratio, mimeType, quality: 0.95 });
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${title || 'poster'}.${format === 'png' ? 'png' : 'jpg'}`;
    link.click();
  };

  const shareToWhatsApp = async () => {
    if (!stageRef.current) return;
    setSaving(true);
    try {
      await prepareForExport();
      const dataUrl = stageRef.current.toDataURL({ pixelRatio: canvasSize.ratio });
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      if (isMobile && (navigator as any).canShare) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], `${title || 'poster'}.png`, { type: blob.type });
        if ((navigator as any).canShare({ files: [file] })) {
          await (navigator as any).share({
            files: [file],
            title: title || 'Mi poster',
            text: `Mira mi diseño: ${title || 'poster'}`,
          });
          setSaving(false);
          return;
        }
      }

      const response = await api.post('/posters/share-image', { image: dataUrl });
      const publicUrl = response.data.url;
      const message = encodeURIComponent(`Mira mi diseño "${title || 'poster'}": ${publicUrl}`);
      window.open(`https://wa.me/?text=${message}`, '_blank');
    } catch (err) {
      console.error(err);
      flash('Error al compartir.');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async () => {
    if (!currentPosterId) {
      flash('Primero guarda el diseño antes de publicar.');
      return;
    }
    setSaving(true);
    try {
      const newValue = !isPublished;
      await api.put(`/posters/${currentPosterId}`, { isPublished: newValue });
      setIsPublished(newValue);
      flash(newValue ? '¡Diseño publicado!' : 'Diseño despublicado.');
    } catch (err) {
      console.error(err);
      flash('Error al actualizar la publicación.');
    } finally {
      setSaving(false);
    }
  };

  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatingImage, setGeneratingImage] = useState(false);
  const [showShapesModal, setShowShapesModal] = useState(false);
  const [shapeCategory, setShapeCategory] = useState(SHAPE_CATEGORIES[0]);
  const [drawMode, setDrawMode] = useState(false);
    const [canvasBg, setCanvasBg] = useState<{ fill?: string; fillType?: 'solid' | 'linear' | 'radial'; gradientStart?: string; gradientEnd?: string; gradientAngle?: number }>({ fill: '#ffffff' });
  const [showBgPanel, setShowBgPanel] = useState(false);
  const patchBg = (patch: Partial<typeof canvasBg>) => setCanvasBg((prev) => ({ ...prev, ...patch }));
  // Tamaño del lienzo: 800 × 600 por defecto; las plantillas pueden traer su propio formato.
  const [canvasSize, setCanvasSize] = useState<{ w: number; h: number; ratio: number }>({ w: 800, h: 600, ratio: 2 });

  // Autoguardado: guarda solo unos segundos despues del ultimo cambio
  useEffect(() => {
    if (lastSavedRef.current === null) return;
    const snap = JSON.stringify({ t: title, e: elements, b: canvasBg, s: canvasSize });
    if (snap === lastSavedRef.current) return;
    if (!currentPosterId && elements.length === 0) return; // poster nuevo vacio: no crear nada
    const timer = setTimeout(async () => {
      if (autoBusyRef.current) return;
      autoBusyRef.current = true;
      setAutoState('saving');
      try {
        const design = { elements, canvasBg, size: canvasSize };
        if (currentPosterId) {
          await api.put(`/posters/${currentPosterId}`, { title, design });
        } else {
          const res = await api.post('/posters', { title, design, type: posterType });
          setCurrentPosterId(res.data.id);
        }
        lastSavedRef.current = snap;
        setAutoState('saved');
      } catch (err) {
        console.error('Autoguardado fallo:', err);
        setAutoState('error');
        const lim = planLimitMessage(err);
        if (lim && !limitWarnedRef.current) { limitWarnedRef.current = true; flash(`Error: ${lim} Ve a tu panel > Pasarme a PRO.`); }
      } finally {
        autoBusyRef.current = false;
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [elements, title, canvasBg, canvasSize, currentPosterId, posterType]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [brushStyle, setBrushStyle] = useState<BrushStyle>('normal');
  const [brushColor, setBrushColor] = useState('#111827');
  const [brushSize, setBrushSize] = useState(6);
  const [isErasing, setIsErasing] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStrokeId, setCurrentStrokeId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('plantillas');

  // Modo del editor: "simple" (organizado por tareas) o "pro" (todas las herramientas sueltas).
  // La preferencia es la misma que en el editor de catálogos. Quien ya usó los editores se queda en Pro.
  const [simple, setSimple] = useState(false);
  const [showAllProps, setShowAllProps] = useState(false);
  const [brandKit, setBrandKit] = useState<BrandKitLite | null>(null);
  useEffect(() => {
    let mode: 'simple' | 'pro' = 'pro';
    try {
      const saved = localStorage.getItem('sf-editor-mode');
      if (saved === 'simple' || saved === 'pro') mode = saved;
      else {
        mode = localStorage.getItem('sf-tour-poster') || localStorage.getItem('sf-tour-catalog') ? 'pro' : 'simple';
        localStorage.setItem('sf-editor-mode', mode);
      }
    } catch { /* sin almacenamiento: Pro, como siempre */ }
    if (mode === 'simple') setSimple(true);
  }, []);
  useEffect(() => {
    let alive = true;
    api.get('/brand-kit').then((r: any) => { if (alive) setBrandKit(r.data); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const [panelOpen, setPanelOpen] = useState(true);
  const [toolQuery, setToolQuery] = useState('');
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const storageReady = useRef(false);
  const panelScrollRef = useRef<HTMLDivElement>(null);
  const scrollMap = useRef<Record<string, number>>({});
  const [brushOpacity, setBrushOpacity] = useState(1);
  const [brushSmooth, setBrushSmooth] = useState(50);

  useEffect(() => {
    try {
      const g = localStorage.getItem('sf-open-groups');
      const f = localStorage.getItem('sf-favorites');
      const r = localStorage.getItem('sf-recents');
      if (g) setOpenGroups(JSON.parse(g));
      if (f) setFavorites(JSON.parse(f));
      if (r) setRecents(JSON.parse(r));
    } catch {}
    storageReady.current = true;
  }, []);

  useEffect(() => {
    if (!storageReady.current) return;
    try {
      localStorage.setItem('sf-open-groups', JSON.stringify(openGroups));
      localStorage.setItem('sf-favorites', JSON.stringify(favorites));
      localStorage.setItem('sf-recents', JSON.stringify(recents));
    } catch {}
  }, [openGroups, favorites, recents]);

  useEffect(() => {
    const el = panelScrollRef.current;
    if (el) el.scrollTop = scrollMap.current[activeTab] || 0;
  }, [activeTab, panelOpen]);
  const [zoom, setZoom] = useState(1);

  // --- Modo celular: se activa en pantallas chicas (vertical u horizontal) ---
  const [isMobile, setIsMobile] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [mobileProps, setMobileProps] = useState(false);
  const [mobileMore, setMobileMore] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(1);
  zoomRef.current = zoom;

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 819px), (max-height: 520px)');
    const update = () => { setIsMobile(mq.matches); setIsLandscape(window.innerWidth > window.innerHeight); };
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update);
    return () => { mq.removeEventListener('change', update); window.removeEventListener('resize', update); };
  }, []);

  // Paneles del celular: hoja desde abajo en vertical, cajón a la derecha en horizontal
  const sheetBox = (h: string): { cls: string; style: any } => isLandscape
    ? { cls: 'fixed right-0 z-30 rounded-l-2xl border-l shadow-2xl', style: { top: 48, bottom: 64, width: 'min(48vw, 360px)' } }
    : { cls: 'fixed inset-x-0 z-30 rounded-t-2xl border-t shadow-2xl', style: { bottom: 64, height: h } };

  const fitToScreen = () => {
    const el = canvasWrapRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const availW = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (availW <= 0 || availH <= 0) return;
    const z = Math.min(availW / canvasSize.w, availH / canvasSize.h);
    setZoom(Math.max(0.15, Math.min(2, Math.floor(z * 100) / 100)));
  };

  // En celular: panel cerrado al inicio y lienzo ajustado a la pantalla
  useEffect(() => {
    if (!isMobile) return;
    setPanelOpen(false);
  }, [isMobile]);
  useEffect(() => {
    if (!isMobile) return;
    const t = window.setTimeout(fitToScreen, 80);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, canvasSize.w, canvasSize.h]);

  // Al tocar un elemento se cierra el panel de herramientas; al abrir "Fondo de página" se muestran sus ajustes
  useEffect(() => {
    if (isMobile && selectedId) setPanelOpen(false);
  }, [isMobile, selectedId]);
  useEffect(() => {
    if (!selectedId && !showBgPanel) setMobileProps(false);
  }, [selectedId, showBgPanel]);
  useEffect(() => {
    if (isMobile && showBgPanel) { setPanelOpen(false); setMobileProps(true); }
  }, [isMobile, showBgPanel]);

  // Pellizcar con dos dedos = zoom y mover el lienzo
  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el || !isMobile) return;
    let st: { d: number; z: number; cx: number; cy: number; sl: number; stp: number } | null = null;
    const info = (t: TouchList) => ({
      d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY),
      cx: (t[0].clientX + t[1].clientX) / 2,
      cy: (t[0].clientY + t[1].clientY) / 2,
    });
    const onStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const i = info(e.touches);
        st = { d: i.d, z: zoomRef.current, cx: i.cx, cy: i.cy, sl: el.scrollLeft, stp: el.scrollTop };
      }
    };
    const onMove = (e: TouchEvent) => {
      if (!st || e.touches.length !== 2) return;
      e.preventDefault();
      const i = info(e.touches);
      const nz = Math.max(0.15, Math.min(3, st.z * (i.d / st.d)));
      setZoom(Math.round(nz * 100) / 100);
      el.scrollLeft = st.sl - (i.cx - st.cx);
      el.scrollTop = st.stp - (i.cy - st.cy);
    };
    const onEnd = (e: TouchEvent) => { if (e.touches.length < 2) st = null; };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: false });
    el.addEventListener('touchend', onEnd, { passive: true });
    el.addEventListener('touchcancel', onEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchmove', onMove);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onEnd);
    };
  }, [isMobile]);

  const applyTemplate = (templateId: string) => {
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    if (elements.length > 0) {
      const confirmSwap = window.confirm('Esto reemplazará tu diseño actual. ¿Continuar?');
      if (!confirmSwap) return;
    }
    setCanvasSize({ w: 800, h: 600, ratio: 2 });
    setElementsWithHistory(() => tpl.elements.map((el) => ({ ...el, id: `${el.id}-${Date.now()}` })) as any);
    setShowTemplates(false);
  };
  const useLibraryTemplate = (r: TemplateResult) => {
    setCanvasSize({ w: r.size.w, h: r.size.h, ratio: r.size.ratio || 2 });
    setCanvasBg({ ...(r.bg as any) });
    setSelectedId(null);
    setElementsWithHistory(() => r.elements as any);
    // Ajusta el zoom para que la plantilla se vea completa.
    const fit = Math.min(1, 640 / r.size.h, 900 / r.size.w);
    setZoom(Math.max(0.3, Math.round(fit * 10) / 10));
    setShowLibrary(false);
    setPanelOpen(false);
    flash(r.notes.length ? `Plantilla aplicada. ${r.notes[0]}` : '¡Plantilla aplicada!');
  };
  // Llegar desde el panel con ?plantilla=ID (aplica esa plantilla) o ?plantillas=1 (abre la biblioteca)
  useEffect(() => {
    if (posterId) return;
    if (templateId) {
      import('@/lib/templateLibrary/catalog').then((m) => {
        const t = m.buildTemplate(templateId);
        if (t) useLibraryTemplate({ elements: t.elements, bg: t.bg, size: t.size, meta: t.meta, notes: [] } as any);
        else setShowLibrary(true);
      }).catch(() => setShowLibrary(true));
    } else if (openLibrary) {
      setShowLibrary(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const generateAIImage = async () => {
    if (!aiPrompt.trim()) return;
    setGeneratingImage(true);
    try {
      const res = await api.post('/ai/generate-image', { prompt: aiPrompt });
      const dataUrl = res.data.image;
      const id = `image-${Date.now()}`;
      setElementsWithHistory((prev) => [...prev, {
        id, type: 'image', x: 80, y: 80, width: 250, height: 250, src: dataUrl, rotation: 0, opacity: 1, cornerRadius: 0,
      }] as any);
      setSelectedId(id);
      setShowAIModal(false);
      setAiPrompt('');
    } catch (err) {
      console.error(err);
      flash('Error al generar la imagen. Intenta con otra descripción.');
    } finally {
      setGeneratingImage(false);
    }
  };

  const applyMyBrand = async () => {
    try {
      const res = await api.get('/brand-kit');
      const kit = res.data;
      const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace('/api', '');

      setElementsWithHistory((prev) => {
        let updated = prev.map((el) => {
          if (['rect', 'circle', 'triangle', 'star', 'line', 'arrow'].includes(el.type)) {
            return { ...el, fill: kit.brandColor || el.fill };
          }
          if (el.type === 'text') {
            return { ...el, fontFamily: kit.brandFont || el.fontFamily };
          }
          return el;
        });

        const hasLogo = updated.some((el) => el.id.startsWith('brand-logo'));
        if (kit.logoUrl && !hasLogo) {
          const logoSrc = kit.logoUrl.startsWith('http') ? kit.logoUrl : `${API_BASE}${kit.logoUrl}`;
          updated = [...updated, {
            id: `brand-logo-${Date.now()}`,
            type: 'image' as ElementType,
            x: 20, y: 20, width: 100, height: 100,
            src: logoSrc, originalSrc: logoSrc, rotation: 0, opacity: 1, cornerRadius: 0,
          }];
        }

        return updated;
      });

      flash('¡Tu marca fue aplicada!');
    } catch (err) {
      console.error(err);
      flash('No se pudo aplicar tu marca. Configúrala primero en "Mi Marca".');
    }
  };

  const insertQRCode = async () => {
    if (!stageRef.current) return;
    setSaving(true);
    try {
      await prepareForExport();
      const dataUrl = stageRef.current.toDataURL({ pixelRatio: canvasSize.ratio });
      const response = await api.post('/posters/share-image', { image: dataUrl });
      const publicUrl = response.data.url;

      const qrDataUrl = await QRCode.toDataURL(publicUrl, { width: 300, margin: 1 });

      const id = `qr-${Date.now()}`;
      setElementsWithHistory((prev) => [...prev, {
        id, type: 'image', x: 650, y: 20, width: 100, height: 100,
        src: qrDataUrl, originalSrc: qrDataUrl, rotation: 0, opacity: 1, cornerRadius: 0,
      }]);
      setSelectedId(id);
      flash('¡Código QR insertado!');
    } catch (err) {
      console.error(err);
      flash('Error al generar el código QR.');
    } finally {
      setSaving(false);
    }
  };

  const layerLabel = (el: CanvasElement) => {
    if (el.type === 'text') return (el.text || 'Texto').slice(0, 22);
    if (el.type === 'icon') return SHAPES.find((sh) => sh.id === el.shapeId)?.name || 'Forma';
    const names: Record<string, string> = {
      rect: 'Rectángulo', circle: 'Círculo', triangle: 'Triángulo', line: 'Línea',
      arrow: 'Flecha', star: 'Estrella', image: 'Imagen', pen: 'Trazo',
    };
    return names[el.type] || 'Elemento';
  };

  const toggleHiddenById = (id: string) => {
    setElementsWithHistory((prev) => prev.map((el) => (el.id === id ? { ...el, hidden: !el.hidden } : el)));
    if (id === selectedId) setSelectedId(null);
  };

  const toggleLockById = (id: string) => {
    setElementsWithHistory((prev) => prev.map((el) => (el.id === id ? { ...el, locked: !el.locked } : el)));
  };

  const deleteById = (id: string) => {
    setElementsWithHistory((prev) => prev.filter((el) => el.id !== id));
    if (id === selectedId) setSelectedId(null);
  };

  // dir = 1 sube la capa (hacia el frente), dir = -1 la baja
  const moveLayer = (id: string, dir: 1 | -1) => {
    setElementsWithHistory((prev) => {
      const i = prev.findIndex((el) => el.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const replaceImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      patchSelected({ src, originalSrc: src });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Ajusta la altura del marco a la proporción real de la foto
  const restoreAspect = () => {
    const el = elements.find((x) => x.id === selectedId);
    if (!el || el.type !== 'image' || !el.src) return;
    const im = new window.Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => patchSelected({ height: Math.round((el.width || 200) * im.height / im.width) });
    im.src = el.src;
  };

  const setAspect = (ratio: number) => {
    const el = elements.find((x) => x.id === selectedId);
    if (!el) return;
    patchSelected({ height: Math.round((el.width || 200) * ratio), fit: 'fill' });
  };

  const fillCanvas = () => patchSelected({ x: 0, y: 0, width: canvasSize.w, height: canvasSize.h, fit: 'fill', rotation: 0 });

  const resetImage = () =>
    patchSelected({
      filterType: 'none', brightness: 0, contrast: 0, saturation: 0, hue: 0, blur: 0, pixelate: 0,
      zoom: 1, offsetX: 0, offsetY: 0, flipX: false, flipY: false, rotation: 0,
      cornerRadius: 0, strokeWidth: 0, opacity: 1, fit: 'stretch',
    });

  const rotateBy = (deg: number) => {
    const el = elements.find((x) => x.id === selectedId);
    if (!el) return;
    let r = ((el.rotation || 0) + deg) % 360;
    if (r > 180) r -= 360;
    if (r < -180) r += 360;
    patchSelected({ rotation: r });
  };

  const chip = (active: boolean) =>
    `flex-1 h-8 border border-[#30364A] rounded-md text-xs transition ${active ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`;

  const imgSlider = (label: string, value: number, min: number, max: number, step: number, onChange: (v: number) => void, unit = '') => (
    <div>
      <label className="text-xs text-[#A1A1B5] flex justify-between mb-1"><span>{label}</span><span>{Math.round(value * 100) / 100}{unit}</span></label>
      <input
        type="range" min={min} max={max} step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[#7C3AED]"
      />
    </div>
  );

  const proTabs: { id: string; label: string; icon: any }[] = [
    { id: 'asistente', label: 'Asistente', icon: Bot },
    { id: 'plantillas', label: 'Plantillas', icon: LayoutTemplate },
    { id: 'elementos', label: 'Elementos', icon: Shapes },
    { id: 'texto', label: 'Texto', icon: Type },
    { id: 'imagenes', label: 'Imágenes', icon: ImagePlus },
    { id: 'dibujo', label: 'Dibujo', icon: Pencil },
    { id: 'seleccion', label: 'Selección', icon: MousePointer2 },
    { id: 'formas', label: 'Formas', icon: Hexagon },
    { id: 'vectorial', label: 'Vectorial', icon: PenTool },
    { id: 'efectos', label: 'Efectos', icon: Sparkles },
    { id: 'capas', label: 'Capas', icon: Layers },
    { id: 'marca', label: 'Marca', icon: Palette },
    { id: 'diseno', label: 'Diseño', icon: Paintbrush },
    { id: 'compartir', label: 'Compartir', icon: Share2 },
  ];
  const simpleTabs: { id: string; label: string; icon: any }[] = [
    { id: 'plantillas', label: 'Plantillas', icon: LayoutTemplate },
    { id: 'texto', label: 'Textos', icon: Type },
    { id: 'imagenes', label: 'Fotos', icon: ImagePlus },
    { id: 'formas_s', label: 'Formas', icon: Shapes },
    { id: 'dibujo', label: 'Dibujo', icon: Pencil },
    { id: 'efectos', label: 'Efectos', icon: Sparkles },
    { id: 'diseno', label: 'Diseño', icon: Palette },
    { id: 'organizar', label: 'Organizar', icon: Layers },
    { id: 'asistente', label: 'Asistente', icon: Bot },
    { id: 'compartir', label: 'Compartir', icon: Share2 },
  ];
  const railTabs = simple ? simpleTabs : proTabs;
  // En modo Simple, cada sección junta varias herramientas de Pro (no se quita ninguna).
  const SIMPLE_GROUPS: Record<string, string[]> = {
    formas_s: ['elementos', 'formas', 'vectorial'],
    diseno: ['diseno', 'marca'],
    organizar: ['seleccion', 'capas'],
  };
  const tabIds = simple && SIMPLE_GROUPS[activeTab] ? SIMPLE_GROUPS[activeTab] : [activeTab];
  const show = (id: string) => tabIds.includes(id);
  const switchMode = (next: 'simple' | 'pro') => {
    try { localStorage.setItem('sf-editor-mode', next); } catch { /* nada */ }
    setSimple(next === 'simple');
    setShowAllProps(false);
    setActiveTab((cur) => {
      if (next === 'simple') {
        if (simpleTabs.some((t) => t.id === cur)) return cur;
        for (const [g, members] of Object.entries(SIMPLE_GROUPS)) if (members.includes(cur)) return g;
        return 'plantillas';
      }
      const back: Record<string, string> = { formas_s: 'elementos', organizar: 'seleccion' };
      return back[cur] || cur;
    });
  };
  const currentTab = railTabs.find((t) => t.id === activeTab) || railTabs[0];

  // ----- Estado de la selección (habilita o apaga herramientas) -----
  const sel = selectedElement;
  const hasSel = !!sel;
  const isFillable = !!sel && ['rect', 'circle', 'triangle', 'star', 'icon', 'text'].includes(sel.type);
  const isEffectable = !!sel && ['rect', 'circle', 'triangle', 'star', 'icon', 'text', 'image'].includes(sel.type);
  const isImg = sel?.type === 'image';
  const isTxt = sel?.type === 'text';
  const glowColor = (sel ? (sel.fillType && sel.fillType !== 'solid' ? sel.gradientStart : sel.fill) : '') || '#7C3AED';
  const minSide = Math.round(Math.min(sel?.width || 200, sel?.height || 200) / 2);

  const selectBrush = (style: BrushStyle) => { setDrawMode(true); setSelectedId(null); setBrushStyle(style); setIsErasing(false); };
  const selectEraser = () => { setDrawMode(true); setSelectedId(null); setIsErasing(true); };

  const brush = (id: BrushStyle, label: string, icon: any): ToolDef => ({
    id: `dibujo.${id}`, label, icon, run: () => selectBrush(id), active: drawMode && !isErasing && brushStyle === id,
  });
  const fx = (id: string, label: string, icon: any, ok: boolean, patch: Partial<CanvasElement>): ToolDef => ({
    id: `efectos.${id}`, label, icon, enabled: ok, run: () => patchSelected(patch),
  });
  const act = (id: string, label: string, icon: any, ok: boolean, run: () => void, active = false): ToolDef => ({
    id, label, icon, enabled: ok, run, active,
  });

  const tRect = act('elementos.rect', 'Rectángulo', Square, true, addRect);
  const tCircle = act('elementos.circle', 'Círculo', Circle, true, addCircle);
  const tTriangle = act('elementos.triangle', 'Triángulo', Triangle, true, addTriangle);
  const tLine = act('elementos.line', 'Línea', Minus, true, addLine);
  const tArrow = act('elementos.arrow', 'Flecha', ArrowRight, true, addArrow);
  const tStar = act('elementos.star', 'Estrella', StarIcon, true, addStar);
  const tStraight = { ...brush('straight', 'Línea recta (dibujar)', Minus), hint: 'Arrastra en el lienzo para trazar una línea recta' };

  const CATS: Record<string, GroupDef[]> = {
    elementos: [
      { id: 'basicas', title: 'Formas básicas', tools: [tRect, tCircle, tTriangle, tLine, tArrow, tStar] },
    ],
    texto: [
      { id: 'anadir', title: 'Añadir texto', tools: [
        act('texto.titulo', 'Título', Type, true, () => addText('titulo')),
        act('texto.subtitulo', 'Subtítulo', Type, true, () => addText('subtitulo')),
        act('texto.normal', 'Texto normal', Type, true, () => addText('normal')),
      ] },
      { id: 'formato', title: 'Formato (texto seleccionado)', tools: [
        act('texto.negrita', 'Negrita', Bold, isTxt, toggleBold, sel?.fontStyle === 'bold'),
        act('texto.subrayado', 'Subrayado', Underline, isTxt, toggleUnderline, sel?.textDecoration === 'underline'),
        act('texto.tachado', 'Tachado', Strikethrough, isTxt, toggleStrikethrough, sel?.textDecoration === 'line-through'),
        act('texto.mayusculas', 'Mayúsculas', CaseUpper, isTxt, toggleUppercase, !!sel?.uppercase),
      ] },
      { id: 'alineacion', title: 'Alineación', tools: [
        act('texto.izq', 'Alinear a la izquierda', AlignLeft, isTxt, () => changeAlign('left'), sel?.align === 'left'),
        act('texto.centro', 'Centrar texto', AlignCenter, isTxt, () => changeAlign('center'), sel?.align === 'center'),
        act('texto.der', 'Alinear a la derecha', AlignRight, isTxt, () => changeAlign('right'), sel?.align === 'right'),
      ] },
    ],
    imagenes: [
      { id: 'anadir', title: 'Añadir', tools: [
        act('imagenes.galeria', 'Mi galería', ImageUp, true, () => setShowGallery(true)),
        act('imagenes.subir', 'Subir imagen', Upload, true, () => fileInputRef.current?.click()),
        act('imagenes.collage', 'Hacer un collage', Grid3x3, true, () => window.open('/dashboard/collage', '_blank')),
        act('imagenes.ia', 'Generar con IA', Sparkles, true, () => setShowAIModal(true)),
      ] },
      { id: 'marco', title: 'Marco y forma', tools: [
        act('imagenes.sinfondo', cutting ? cutting : 'Quitar fondo', Sparkles, isImg && !cutting, removeBgSelected),
        act('imagenes.recto', 'Marco recto', Square, isImg, () => patchSelected({ cornerRadius: 0 })),
        act('imagenes.suave', 'Esquinas suaves', Square, isImg, () => patchSelected({ cornerRadius: 24 })),
        act('imagenes.circulo', 'Marco circular', Circle, isImg, () => patchSelected({ cornerRadius: minSide })),
        act('imagenes.cuadrado', 'Marco cuadrado', Square, isImg, () => patchSelected({ height: sel?.width || 200, fit: 'fill' })),
        act('imagenes.proporcion', 'Proporción original', Maximize2, isImg, restoreAspect),
        act('imagenes.lienzo', 'Llenar el lienzo', Maximize2, isImg, fillCanvas),
      ] },
      { id: 'girar', title: 'Girar y voltear', tools: [
        act('imagenes.girarizq', 'Girar 90° a la izquierda', RotateCcw, isImg, () => rotateBy(-90)),
        act('imagenes.girarder', 'Girar 90° a la derecha', RotateCw, isImg, () => rotateBy(90)),
        act('imagenes.volth', 'Voltear horizontal', FlipHorizontal2, isImg, toggleFlipX, !!sel?.flipX),
        act('imagenes.voltv', 'Voltear vertical', FlipVertical2, isImg, toggleFlipY, !!sel?.flipY),
      ] },
    ],
    dibujo: [
      { id: 'basicas', title: 'Herramientas básicas', tools: [
        brush('normal', 'Lápiz', Pencil),
        brush('brush', 'Pincel', Brush),
        brush('marker', 'Marcador', Highlighter),
        brush('calligraphy', 'Plumín', Feather),
        brush('airbrush', 'Aerógrafo', Wind),
        brush('charcoal', 'Carboncillo', Pen),
        brush('watercolor', 'Acuarela', Droplet),
        brush('chalk', 'Tiza', Square),
        brush('ink', 'Tinta', PenTool),
        { id: 'dibujo.borrador', label: 'Borrador', icon: Eraser, run: selectEraser, active: drawMode && isErasing },
      ] },
      { id: 'especiales', title: 'Pinceles especiales', tools: [
        brush('pixel', 'Pincel de píxeles', Grid3x3),
        brush('sprite', 'Pincel de estrellas', StarIcon),
      ] },
      { id: 'trazo', title: 'Herramientas de trazo', tools: [tStraight] },
    ],
    seleccion: [
      { id: 'acciones', title: 'Acciones', tools: [
        act('seleccion.duplicar', 'Duplicar', Copy, hasSel, duplicateSelected),
        act('seleccion.eliminar', 'Eliminar', Trash2, hasSel, deleteSelected),
        act('seleccion.bloquear', sel?.locked ? 'Desbloquear' : 'Bloquear', sel?.locked ? Unlock : Lock, hasSel, toggleLock, !!sel?.locked),
        act('seleccion.quitar', 'Quitar selección', MousePointer2, true, () => setSelectedId(null)),
      ] },
      { id: 'orden', title: 'Orden y alineación', tools: [
        act('seleccion.frente', 'Traer al frente', ChevronsUp, hasSel, bringToFront),
        act('seleccion.fondo', 'Enviar al fondo', ChevronsDown, hasSel, sendToBack),
        act('seleccion.centroh', 'Centrar horizontal', AlignCenterHorizontal, hasSel, centerHorizontal),
        act('seleccion.centrov', 'Centrar vertical', AlignCenterVertical, hasSel, centerVertical),
      ] },
    ],
    formas: SHAPE_CATEGORIES.map((cat) => ({
      id: `cat-${cat}`,
      title: cat,
      layout: 'grid' as const,
      tools: SHAPES.filter((sh) => sh.category === cat).map((sh) => ({
        id: `formas.${sh.id}`,
        label: sh.name,
        render: () => <ShapeThumbnail def={sh} />,
        run: () => addShapeIcon(sh.id),
      })),
    })),
    vectorial: [
      { id: 'lineas', title: 'Líneas y trazos', tools: [tLine, tArrow, tStraight] },
    ],
    efectos: [
      { id: 'sombras', title: 'Sombras', tools: [
        fx('sombra', 'Sombra exterior', Droplet, isEffectable, { shadowColor: '#000000', shadowBlur: 18, shadowOffsetX: 0, shadowOffsetY: 8 }),
        fx('paralela', 'Sombra paralela', Copy, isEffectable, { shadowColor: '#000000', shadowBlur: 0, shadowOffsetX: 10, shadowOffsetY: 10 }),
        fx('sinsombra', 'Quitar sombra', XIcon, isEffectable, { shadowBlur: 0, shadowOffsetX: 0, shadowOffsetY: 0 }),
      ] },
      { id: 'luz', title: 'Iluminación', tools: [
        fx('resplandor', 'Resplandor exterior', Sun, isEffectable, { shadowColor: glowColor, shadowBlur: 30, shadowOffsetX: 0, shadowOffsetY: 0 }),
        fx('neon', 'Neón', Zap, isEffectable, { strokeColor: '#FFFFFF', strokeWidth: 2, shadowColor: glowColor, shadowBlur: 35, shadowOffsetX: 0, shadowOffsetY: 0 }),
      ] },
      { id: 'estilos', title: 'Estilos', tools: [
        fx('dorado', 'Dorado', Crown, isFillable, { fillType: 'linear', gradientStart: '#FDE68A', gradientEnd: '#B45309', gradientAngle: 90 }),
        fx('plateado', 'Plateado', Moon, isFillable, { fillType: 'linear', gradientStart: '#F3F4F6', gradientEnd: '#6B7280', gradientAngle: 90 }),
        fx('metalico', 'Metálico', Gem, isFillable, { fillType: 'linear', gradientStart: '#E5E7EB', gradientEnd: '#374151', gradientAngle: 45 }),
        fx('cristal', 'Cristal', Sparkles, isFillable, { fillType: 'linear', gradientStart: '#FFFFFF', gradientEnd: '#67E8F9', gradientAngle: 45, opacity: 0.6, strokeColor: '#FFFFFF', strokeWidth: 2 }),
      ] },
      { id: 'filtros', title: 'Filtros (imagen)', tools: [
        fx('desenfoque', 'Desenfoque', Waves, isImg, { blur: 6 }),
        fx('vivido', 'Vívido', Sun, isImg, { filterType: 'none', saturation: 40, contrast: 15 }),
        fx('vintage', 'Vintage', Clock, isImg, { filterType: 'sepia', contrast: 10 }),
        fx('noir', 'Noir', Moon, isImg, { filterType: 'grayscale', contrast: 30 }),
        fx('invertir', 'Invertir colores', Contrast, isImg, { filterType: 'invert' }),
        fx('pixelado', 'Pixelado', Grid3x3, isImg, { pixelate: 8 }),
        fx('sinfiltro', 'Quitar filtros', XIcon, isImg, { filterType: 'none', brightness: 0, contrast: 0, saturation: 0, hue: 0, blur: 0, pixelate: 0 }),
      ] },
    ],
    marca: [
      { id: 'identidad', title: 'Identidad', tools: [act('marca.aplicar', 'Aplicar mi marca', Palette, true, applyMyBrand)] },
      { id: 'pagina', title: 'Página', tools: [act('marca.fondo', 'Fondo de página', PaintBucket, true, () => { setSelectedId(null); setShowBgPanel(true); })] },
      { id: 'codigos', title: 'Códigos', tools: [act('marca.qr', 'Insertar código QR', QrCode, true, insertQRCode)] },
    ],
  };

  // Índice de todas las herramientas (para buscar, favoritos y recientes)
  const toolIndex: Record<string, { tool: ToolDef; cat: string }> = {};
  proTabs.forEach((rt) => (CATS[rt.id] || []).forEach((g) => g.tools.forEach((t) => { if (!toolIndex[t.id]) toolIndex[t.id] = { tool: t, cat: rt.label }; })));

  const tq = normText(toolQuery.trim());
  const searchResults = tq ? Object.values(toolIndex).filter((x) => normText(x.tool.label).includes(tq)) : [];
  const filteredTemplates = TEMPLATES.filter((t) => !tq || normText(t.name).includes(tq));

  const isGroupOpen = (key: string, def: boolean) => openGroups[key] ?? def;
  const toggleGroup = (key: string, def: boolean) => setOpenGroups((p) => ({ ...p, [key]: !(p[key] ?? def) }));
  const toggleFav = (id: string) => setFavorites((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const runTool = (t: ToolDef) => {
    if (t.enabled === false) return;
    if (!t.id.startsWith('dibujo.') && drawMode) setDrawMode(false);
    t.run();
    setRecents((p) => [t.id, ...p.filter((x) => x !== t.id)].slice(0, 6));
  };

  const renderTool = (t: ToolDef, grid = false) => {
    const disabled = t.enabled === false;
    const Icon = t.icon;
    if (grid) {
      return (
        <button
          key={t.id}
          title={t.label}
          onClick={() => runTool(t)}
          className="aspect-square rounded-lg border flex items-center justify-center transition hover:bg-white/5"
          style={{ borderColor: t.active ? T.violet : T.border, backgroundColor: t.active ? 'rgba(124,58,237,0.25)' : 'transparent' }}
        >
          {t.render ? t.render() : Icon ? <Icon size={16} /> : null}
        </button>
      );
    }
    const isFav = favorites.includes(t.id);
    return (
      <div
        key={t.id}
        role="button"
        title={disabled ? `${t.label} (selecciona un elemento compatible)` : t.hint || t.label}
        onClick={() => runTool(t)}
        className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 cursor-pointer transition hover:bg-white/5"
        style={{
          opacity: disabled ? 0.4 : 1,
          backgroundColor: t.active ? 'rgba(124,58,237,0.25)' : undefined,
          boxShadow: t.active ? `inset 0 0 0 1px ${T.violet}` : 'none',
        }}
      >
        <span className="w-5 flex justify-center text-[#C4B5FD]">{t.render ? t.render() : Icon ? <Icon size={16} /> : null}</span>
        <span className="flex-1 text-[13px] text-[#F8FAFC] truncate">{t.label}</span>
        <button
          title={isFav ? 'Quitar de accesos rápidos' : 'Fijar en accesos rápidos'}
          onClick={(e) => { e.stopPropagation(); toggleFav(t.id); }}
          className={`transition ${isFav ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
        >
          <StarIcon size={14} fill={isFav ? '#FBBF24' : 'none'} color={isFav ? '#FBBF24' : '#A1A1B5'} />
        </button>
      </div>
    );
  };

  const renderGroup = (g: GroupDef, ci: number, tabId: string) => {
    const key = `${tabId}.${g.id}`;
    return (
      <ToolGroup key={key} title={g.title} open={isGroupOpen(key, ci === 0)} onToggle={() => toggleGroup(key, ci === 0)}>
        {g.layout === 'grid' ? (
          <div className="grid grid-cols-5 gap-1.5">{g.tools.map((t) => renderTool(t, true))}</div>
        ) : (
          <div className="space-y-0.5">{g.tools.map((t) => renderTool(t))}</div>
        )}
      </ToolGroup>
    );
  };

  const favTools = favorites.map((id) => toolIndex[id]?.tool).filter(Boolean) as ToolDef[];
  const recentTools = recents.map((id) => toolIndex[id]?.tool).filter(Boolean) as ToolDef[];

  // --- Diseño de todo el lienzo (estilos de color, colores, letras, fondo) ---
  const applyDesign = (fn: (pages: ThemePage[]) => ThemePage[], msg?: string) => {
    const before = canvasBg;
    const out = fn([{ elements: elements as any, bg: canvasBg as any }])[0];
    const after = ((out.bg as any) || canvasBg) as typeof canvasBg;
    const bgChanged = JSON.stringify(after) !== JSON.stringify(before);
    const elsChanged = out.elements !== (elements as any);
    if (!elsChanged && !bgChanged) return;
    if (bgChanged) { pendingBg.current = { before, after }; setCanvasBg(after); }
    setElementsWithHistory(() => out.elements as any);
    if (msg) flash(msg);
  };
  const designReplaceColor = (from: string, to: string) => applyDesign((pg) => replaceColor(pg, from, to));
  const designPalette = (id: string) => {
    const pal = PALETTES.find((x) => x.id === id);
    if (pal) applyDesign((pg) => applyPalette(pg, pal), `Estilo "${pal.name}" aplicado`);
  };
  const designFontPair = (id: string) => {
    const fp = FONT_PAIRS.find((x) => x.id === id);
    if (!fp) return;
    applyDesign((pg) => applyFontPair(pg, fp), `Letra "${fp.name}" aplicada`);
    void ensureFontsForElements(applyFontPair([{ elements: elements as any }], fp)[0].elements as any);
  };
  const designBackground = (color: string) => applyDesign((pg) => setAllBackgrounds(pg, color));

  const sectionTitle = 'text-[11px] font-semibold uppercase tracking-wider text-[#A1A1B5] mb-2';
  const zoomIn = () => setZoom((z) => Math.min(2, Math.round((z + 0.1) * 10) / 10));
  const zoomOut = () => setZoom((z) => Math.max(0.3, Math.round((z - 0.1) * 10) / 10));

  return (
    <div className={`flex flex-col ${isMobile ? '' : 'h-screen'} text-[#F8FAFC]`} style={{ backgroundColor: T.bg, ...(isMobile ? { height: '100dvh' } : {}) }}>
      {/* Barra superior (celular) */}
      {isMobile && (
        <div className="h-12 shrink-0 flex items-center gap-1.5 px-2 border-b relative z-40" style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del diseño"
            className={`${ui.input} flex-1 min-w-0 !h-9`}
          />
          <span data-tour="undo" className="flex">
            <button onClick={undo} disabled={history.step <= 0} title="Deshacer" className={`${ui.iconBtn} !h-10 !w-10`}><Undo2 size={20} /></button>
            <button onClick={redo} disabled={history.step >= history.stack.length - 1} title="Rehacer" className={`${ui.iconBtn} !h-10 !w-10`}><Redo2 size={20} /></button>
          </span>
          <button data-tour="save" onClick={saveDesign} disabled={saving} title="Guardar" className={`${ui.iconBtn} !h-10 !w-10`} style={{ color: T.text }}><Save size={20} /></button>
          <button onClick={() => setMobileMore((v) => !v)} title="Más opciones" className={`${ui.iconBtn} !h-10 !w-10 text-2xl leading-none`} style={{ color: T.text }}>⋯</button>
          {savedMessage && (
            <span className="absolute left-2 right-2 top-full mt-1 text-center text-xs rounded-md py-1" style={{ backgroundColor: T.panel, color: T.ok }}>{savedMessage}</span>
          )}
          {mobileMore && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMobileMore(false)} />
              <div className="absolute right-2 top-12 z-50 w-56 rounded-xl shadow-2xl border overflow-hidden" style={{ backgroundColor: T.panel, borderColor: T.border }}>
                <button onClick={() => { switchMode(simple ? 'pro' : 'simple'); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">{simple ? 'Cambiar a modo Pro (más herramientas)' : 'Cambiar a modo Simple'}</button>
                <button onClick={() => { startTour('poster'); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Ver guía rápida</button>
                <button onClick={() => { exportAsImage('png'); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Exportar PNG</button>
                <button onClick={() => { exportAsImage('jpeg'); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Exportar JPG</button>
                <button onClick={() => { exportToPDF(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Exportar PDF</button>
                <button onClick={() => { shareToWhatsApp(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10" style={{ color: '#4ADE80' }}>Compartir por WhatsApp</button>
                <button onClick={() => { togglePublish(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">{isPublished ? 'Despublicar' : 'Publicar'}</button>
                <button onClick={() => { fitToScreen(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Ajustar lienzo a la pantalla</button>
                <button onClick={() => { window.location.assign('/dashboard'); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10 border-t" style={{ borderColor: T.border, color: T.textMuted }}>← Volver al panel</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Barra superior */}
      <div className={`h-14 shrink-0 ${isMobile ? 'hidden' : 'flex'} items-center justify-between px-4 gap-4 border-b`} style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
        <div className="flex items-center gap-3">
          <div className="px-2 py-1 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.92)' }}><Logo size="sm" /></div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del diseño"
            className={`${ui.input} w-56`}
          />
          <div className="flex items-center gap-1">
            <span data-tour="undo" className="flex items-center gap-1">
              <button onClick={undo} disabled={history.step <= 0} title="Deshacer (Ctrl+Z)" aria-label="Deshacer" className={ui.iconBtn}>
                <Undo2 size={18} />
              </button>
              <button onClick={redo} disabled={history.step >= history.stack.length - 1} title="Rehacer (Ctrl+Y)" aria-label="Rehacer" className={ui.iconBtn}>
                <Redo2 size={18} />
              </button>
            </span>
            <button onClick={() => startTour('poster')} title="Ver guía rápida" aria-label="Ver guía rápida" className={ui.iconBtn}><HelpCircle size={18} /></button>
            <div data-tour="mode" role="group" aria-label="Modo del editor" className="flex rounded-lg border overflow-hidden text-xs font-semibold ml-1" style={{ borderColor: T.border }} title="Simple: todo organizado por tareas. Pro: todas las herramientas a la vista.">
              <button onClick={() => switchMode('simple')} aria-pressed={simple} className="px-3 h-8 transition" style={simple ? { backgroundColor: T.violet, color: '#fff' } : { color: T.textMuted }}>Simple</button>
              <button onClick={() => switchMode('pro')} aria-pressed={!simple} className="px-3 h-8 transition" style={!simple ? { backgroundColor: T.violet, color: '#fff' } : { color: T.textMuted }}>Pro</button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 relative">
          {savedMessage && <span className="text-sm mr-2" style={{ color: T.ok }}>{savedMessage}</span>}

          {autoState && (
            <span className="text-xs" style={{ color: autoState === 'error' ? '#f87171' : T.textMuted }}>
              {autoState === 'saving' ? 'Guardando…' : autoState === 'saved' ? 'Guardado automático' : 'No se pudo autoguardar'}
            </span>
          )}
          <button data-tour="save" onClick={saveDesign} disabled={saving} className={`${ui.ghostBtn} flex items-center gap-2`}>
            <Save size={16} />
            {saving ? 'Guardando...' : 'Guardar'}
          </button>

          <div className="relative">
            <button onClick={() => setShowExportMenu((v) => !v)} className={`${ui.ghostBtn} flex items-center gap-2`}>
              <Download size={16} />
              Exportar
            </button>
            {showExportMenu && (
              <div className="absolute right-0 top-11 rounded-lg shadow-2xl w-44 z-20 overflow-hidden border" style={{ backgroundColor: T.panel, borderColor: T.border }}>
                <button onClick={() => { exportAsImage('png'); setShowExportMenu(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-white/10">Exportar PNG</button>
                <button onClick={() => { exportAsImage('jpeg'); setShowExportMenu(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-white/10">Exportar JPG</button>
                <button onClick={() => { exportToPDF(); setShowExportMenu(false); }} className="w-full text-left px-4 py-2.5 text-sm hover:bg-white/10">Exportar PDF</button>
              </div>
            )}
          </div>

          <button onClick={shareToWhatsApp} disabled={saving} className={`${ui.primaryBtn} flex items-center gap-2`} style={{ backgroundColor: '#16A34A' }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M17.6 6.3A8.86 8.86 0 0 0 12.03 3.5 8.9 8.9 0 0 0 3.6 15.9L3 21l5.25-1.38a8.86 8.86 0 0 0 3.78.84h.01a8.9 8.9 0 0 0 8.86-8.88 8.83 8.83 0 0 0-3.3-6.28ZM12.04 19.1h-.01a7.4 7.4 0 0 1-3.77-1.03l-.27-.16-2.8.74.75-2.73-.18-.28a7.4 7.4 0 0 1 11.53-9.16 7.35 7.35 0 0 1 2.17 5.22 7.4 7.4 0 0 1-7.42 7.4Zm4.06-5.54c-.22-.11-1.3-.64-1.5-.72-.2-.07-.35-.11-.5.11-.14.22-.57.72-.7.87-.13.15-.26.16-.48.05a6.1 6.1 0 0 1-1.8-1.11 6.7 6.7 0 0 1-1.24-1.54c-.13-.22 0-.34.1-.45.1-.1.22-.26.33-.39.11-.13.15-.22.22-.37.07-.15.04-.28-.02-.4-.06-.11-.5-1.2-.68-1.65-.18-.43-.36-.37-.5-.38h-.43a.82.82 0 0 0-.6.28 2.5 2.5 0 0 0-.78 1.86c0 1.1.8 2.16.91 2.31.11.15 1.57 2.4 3.8 3.36.53.23.94.37 1.27.47.53.17 1.02.15 1.4.09.43-.06 1.3-.53 1.48-1.04.18-.51.18-.95.13-1.04-.05-.09-.2-.15-.42-.26Z" />
            </svg>
            Compartir
          </button>

          <button
            onClick={togglePublish}
            disabled={saving}
            className={ui.primaryBtn}
            style={{ background: isPublished ? '#475569' : `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}
          >
            {isPublished ? 'Despublicar' : 'Publicar'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Barra de categorías */}
        <div
          data-tour="rail"
          className={isMobile
            ? 'fixed bottom-0 inset-x-0 z-40 h-16 overflow-x-auto overflow-y-hidden flex flex-row items-center px-2 gap-1 border-t'
            : 'w-[68px] shrink-0 overflow-y-auto flex flex-col items-center py-2 gap-0.5 border-r'}
          style={{ backgroundColor: T.bgAlt, borderColor: T.border }}
        >
          {railTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id && panelOpen;
            return (
              <button
                key={t.id}
                title={t.label}
                onClick={() => {
                  if (t.id !== 'dibujo' && drawMode) setDrawMode(false);
                  if (activeTab === t.id && panelOpen) {
                    setPanelOpen(false);
                  } else {
                    setActiveTab(t.id);
                    setPanelOpen(true);
                  }
                }}
                className={`${isMobile ? 'w-16 shrink-0 py-1.5' : 'w-14 py-2'} rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-medium transition`}
                style={{
                  backgroundColor: active ? 'rgba(124,58,237,0.2)' : 'transparent',
                  color: active ? '#FFFFFF' : T.textMuted,
                  boxShadow: active ? `inset 0 0 0 1px ${T.violet}` : 'none',
                }}
              >
                <Icon size={18} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Panel de herramientas */}
        {panelOpen && (
          <div
            className={isMobile ? `${sheetBox('min(52dvh, 420px)').cls} flex flex-col` : 'w-72 shrink-0 flex flex-col border-r'}
            style={{ backgroundColor: T.panel, borderColor: T.border, ...(isMobile ? sheetBox('min(52dvh, 420px)').style : {}) }}
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <h2 className="text-sm font-semibold text-[#F8FAFC]">{currentTab.label}</h2>
              <button onClick={() => setPanelOpen(false)} title="Contraer panel" className={`${ui.iconBtn} !h-7 !w-7`}>
                <PanelLeftClose size={16} />
              </button>
            </div>

            <div className="px-4 pb-3 relative">
              <Search size={15} className="absolute left-7 top-1/2 -translate-y-1/2 text-[#A1A1B5] pointer-events-none" style={{ marginTop: -6 }} />
              <input
                value={toolQuery}
                onChange={(e) => setToolQuery(e.target.value)}
                placeholder={activeTab === 'plantillas' ? 'Buscar plantillas' : 'Buscar herramienta...'}
                className={`${ui.input} w-full pl-9`}
              />
            </div>

            <div
              ref={panelScrollRef}
              onScroll={(e) => { scrollMap.current[activeTab] = e.currentTarget.scrollTop; }}
              className="flex-1 overflow-y-auto px-4 pb-4 space-y-3"
            >
              {tq && activeTab !== 'plantillas' ? (
                <div>
                  <h3 className={sectionTitle}>Resultados ({searchResults.length})</h3>
                  <div className="space-y-0.5">
                    {searchResults.map((x) => (
                      <div key={x.tool.id}>
                        {renderTool(x.tool)}
                        <p className="text-[10px] text-[#A1A1B5] pl-9 -mt-1 mb-1">{x.cat}</p>
                      </div>
                    ))}
                  </div>
                  {searchResults.length === 0 && <p className="text-sm text-[#A1A1B5] text-center mt-4">No se encontró ninguna herramienta</p>}
                </div>
              ) : (
                <>
                  {activeTab !== 'plantillas' && activeTab !== 'capas' && favTools.length > 0 && (
                    <ToolGroup title="★ Accesos rápidos" open={isGroupOpen('fav', true)} onToggle={() => toggleGroup('fav', true)}>
                      <div className="space-y-0.5">{favTools.map((t) => renderTool(t))}</div>
                    </ToolGroup>
                  )}
                  {activeTab !== 'plantillas' && activeTab !== 'capas' && recentTools.length > 0 && (
                    <ToolGroup title="Recientes" open={isGroupOpen('recents', false)} onToggle={() => toggleGroup('recents', false)}>
                      <div className="space-y-0.5">{recentTools.map((t) => renderTool(t))}</div>
                    </ToolGroup>
                  )}

                  {show('plantillas') && (
                    <div className="space-y-4">
                      <div>
                        <h3 className={sectionTitle}>Plantillas</h3>
                        <button
                          onClick={() => setShowLibrary(true)}
                          className="w-full h-11 rounded-lg font-semibold text-sm text-white flex items-center justify-center gap-2 hover:brightness-110"
                          style={{ background: 'linear-gradient(135deg,#7C3AED,#9333EA)' }}
                        >
                          <LayoutTemplate size={16} /> Abrir biblioteca
                        </button>
                        <p className="text-[11px] text-[#A1A1B5] mt-2">Más de 100 diseños editables: ofertas, menús, redes, invitaciones, documentos y más. Con tu Kit de Marca en un clic.</p>
                      </div>
                      <ToolGroup title="Plantillas clásicas" open={isGroupOpen('plantillas.clasicas', false)} onToggle={() => toggleGroup('plantillas.clasicas', false)}>
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          {filteredTemplates.map((tpl) => (
                            <button
                              key={tpl.id}
                              onClick={() => applyTemplate(tpl.id)}
                              className="rounded-lg overflow-hidden border border-[#30364A] hover:border-[#7C3AED] transition text-left"
                            >
                              <div className="h-20 w-full" style={{ backgroundColor: tpl.previewColor }} />
                              <div className="p-2 text-xs font-medium text-[#F8FAFC]">{tpl.name}</div>
                            </button>
                          ))}
                        </div>
                        {filteredTemplates.length === 0 && <p className="text-sm text-[#A1A1B5] text-center mt-4">Sin resultados</p>}
                      </ToolGroup>
                    </div>
                  )}

                  {show('dibujo') && (
                    <>
                      {drawMode && (
                        <div className="flex items-center justify-between rounded-lg px-3 py-2" style={{ backgroundColor: 'rgba(124,58,237,0.18)', border: `1px solid ${T.violet}` }}>
                          <span className="text-xs text-[#F8FAFC]">✏️ Dibujo activo</span>
                          <button onClick={() => setDrawMode(false)} className="text-xs text-[#C4B5FD] hover:text-white">Salir</button>
                        </div>
                      )}
                      <ToolGroup title="Configuración del pincel" open={isGroupOpen('dibujo.config', true)} onToggle={() => toggleGroup('dibujo.config', true)}>
                        <div className="space-y-3 px-1 pt-1">
                          {!isErasing && (
                            <div>
                              <label className="text-xs text-[#A1A1B5] block mb-1.5">Color</label>
                              <input
                                type="color"
                                value={brushColor}
                                onChange={(e) => setBrushColor(e.target.value)}
                                className="w-full h-9 rounded-md cursor-pointer bg-transparent border border-[#30364A]"
                              />
                            </div>
                          )}
                          <div>
                            <label className="text-xs text-[#A1A1B5] flex justify-between mb-1"><span>Tamaño</span><span>{brushSize}px</span></label>
                            <input type="range" min="2" max="40" value={brushSize} onChange={(e) => setBrushSize(parseFloat(e.target.value))} className="w-full accent-[#7C3AED]" />
                          </div>
                          <div>
                            <label className="text-xs text-[#A1A1B5] flex justify-between mb-1"><span>Opacidad</span><span>{Math.round(brushOpacity * 100)}%</span></label>
                            <input type="range" min="0.05" max="1" step="0.05" value={brushOpacity} onChange={(e) => setBrushOpacity(parseFloat(e.target.value))} className="w-full accent-[#7C3AED]" />
                          </div>
                          <div>
                            <label className="text-xs text-[#A1A1B5] flex justify-between mb-1"><span>Suavizado</span><span>{brushSmooth}%</span></label>
                            <input type="range" min="0" max="100" step="5" value={brushSmooth} onChange={(e) => setBrushSmooth(parseFloat(e.target.value))} className="w-full accent-[#7C3AED]" />
                          </div>
                        </div>
                      </ToolGroup>
                    </>
                  )}

                  {show('asistente') && (
                    <AiAssistantPanel
                      elements={elements}
                      canvas={{ w: canvasSize.w, h: canvasSize.h }}
                      background={canvasBg.fill}
                      selectedId={selectedId}
                      fonts={AVAILABLE_FONTS}
                      onApply={(els, bg) => {
                        setElementsWithHistory(() => els as any);
                        if (bg) setCanvasBg((b) => ({ ...b, fill: bg, fillType: 'solid' }));
                      }}
                    />
                  )}

                  {show('capas') && (
                    <div>
                      <h3 className={sectionTitle}>Capas ({elements.length})</h3>
                      {elements.length === 0 && <p className="text-sm text-[#A1A1B5] text-center mt-4">Aún no hay elementos</p>}
                      <div className="space-y-1.5">
                        {[...elements].reverse().map((el, idx, arr) => {
                          const selected = el.id === selectedId;
                          return (
                            <div
                              key={el.id}
                              onClick={() => { if (!el.hidden) { setDrawMode(false); setSelectedId(el.id); } }}
                              className="flex items-center gap-1 rounded-lg px-2 py-1.5 cursor-pointer border transition"
                              style={{
                                borderColor: selected ? T.violet : T.border,
                                backgroundColor: selected ? 'rgba(124,58,237,0.15)' : 'transparent',
                                opacity: el.hidden ? 0.5 : 1,
                              }}
                            >
                              <span className="flex-1 text-xs truncate text-[#F8FAFC]">{layerLabel(el)}</span>
                              <button title="Subir" disabled={idx === 0} onClick={(e) => { e.stopPropagation(); moveLayer(el.id, 1); }} className={`${ui.iconBtn} !h-6 !w-6`}><ChevronUp size={14} /></button>
                              <button title="Bajar" disabled={idx === arr.length - 1} onClick={(e) => { e.stopPropagation(); moveLayer(el.id, -1); }} className={`${ui.iconBtn} !h-6 !w-6`}><ChevronDown size={14} /></button>
                              <button title={el.hidden ? 'Mostrar' : 'Ocultar'} onClick={(e) => { e.stopPropagation(); toggleHiddenById(el.id); }} className={`${ui.iconBtn} !h-6 !w-6`}>{el.hidden ? <EyeOff size={14} /> : <Eye size={14} />}</button>
                              <button title={el.locked ? 'Desbloquear' : 'Bloquear'} onClick={(e) => { e.stopPropagation(); toggleLockById(el.id); }} className={`${ui.iconBtn} !h-6 !w-6`}>{el.locked ? <Lock size={14} /> : <Unlock size={14} />}</button>
                              <button title="Eliminar" onClick={(e) => { e.stopPropagation(); deleteById(el.id); }} className={`${ui.iconBtn} !h-6 !w-6 hover:!text-red-400`}><Trash2 size={14} /></button>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-[11px] text-[#A1A1B5] mt-3">La capa de arriba es la que queda al frente.</p>
                    </div>
                  )}

                  {show('diseno') && (
                    <DesignPanel
                      single
                      pages={[{ elements: elements as any, bg: canvasBg as any }]}
                      kit={brandKit}
                      onReplaceColor={designReplaceColor}
                      onPalette={designPalette}
                      onFontPair={designFontPair}
                      onBackground={designBackground}
                      onBrandAll={applyMyBrand}
                    />
                  )}

                  {show('compartir') && (
                    <PosterSharePanel
                      busy={saving}
                      onWhatsApp={shareToWhatsApp}
                      onPng={() => exportAsImage('png')}
                      onJpg={() => exportAsImage('jpeg')}
                      onPdf={exportToPDF}
                      onQr={insertQRCode}
                    />
                  )}

                  {tabIds.flatMap((id) => (CATS[id] || []).map((g, ci) => renderGroup(g, ci, id)))}
                </>
              )}
            </div>
          </div>
        )}

        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />

        {/* Canvas central */}
        <div
          ref={canvasWrapRef}
          data-tour="canvas"
          className={`flex-1 min-h-0 overflow-auto flex ${isMobile ? 'p-3 pb-[88px]' : 'p-8'}`}
          style={{
            touchAction: isMobile ? (drawMode ? 'none' : 'pan-x pan-y') : undefined,
            backgroundColor: T.bg,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        >
          <div className="m-auto" style={{ width: canvasSize.w * zoom, height: canvasSize.h * zoom }}>
            <div
              className="bg-white shadow-2xl"
              style={{ position: 'relative', width: canvasSize.w, height: canvasSize.h, transform: `scale(${zoom})`, transformOrigin: 'top left' }}
            >
            <Stage
              ref={stageRef}
              width={canvasSize.w}
              height={canvasSize.h}
              onMouseDown={(e) => {
                if (drawMode) {
                  handlePenMouseDown();
                  return;
                }
                if (e.target === e.target.getStage()) setSelectedId(null);
              }}
              onTouchStart={(e) => {
                if (drawMode) {
                  handlePenMouseDown();
                  return;
                }
                if (e.target === e.target.getStage()) setSelectedId(null);
              }}
              onMouseMove={handlePenMouseMove}
              onTouchMove={handlePenMouseMove}
              onMouseUp={handlePenMouseUp}
              onTouchEnd={handlePenMouseUp}
              onMouseLeave={handlePenMouseUp}
            >
                            <Layer>
                <Rect x={0} y={0} width={canvasSize.w} height={canvasSize.h} {...getFillProps(canvasBg as any, canvasSize.w, canvasSize.h)} listening={false} />
                {elements.filter((el) => !el.hidden).map((el) => {
                  const commonShapeProps = {
                    opacity: el.opacity ?? 1,
                    stroke: el.strokeColor,
                    strokeWidth: el.strokeWidth || 0,
                    shadowColor: el.shadowColor,
                    shadowBlur: el.shadowBlur || 0,
                    shadowOffsetX: el.shadowOffsetX || 0,
                    shadowOffsetY: el.shadowOffsetY || 0,
                    draggable: !el.locked,
                    onClick: () => setSelectedId(el.id),
                    onTap: () => setSelectedId(el.id),
                  };

                  if (el.type === 'rect') {
                    return (
                      <Rect
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x}
                        y={el.y}
                        width={el.width}
                        height={el.height}
                                                rotation={el.rotation || 0}
                        {...getFillProps(el, el.width || 150, el.height || 100)}
                        cornerRadius={el.cornerRadius || 0}
                        {...commonShapeProps}
                        onDragEnd={(e) => updateElement({ ...el, x: e.target.x(), y: e.target.y() })}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scaleX(1);
                          node.scaleY(1);
                          updateElement({
                            ...el,
                            x: node.x(),
                            y: node.y(),
                            width: Math.max(20, node.width() * scaleX),
                            height: Math.max(20, node.height() * scaleY),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }
                  if (el.type === 'circle') {
                    const w = el.width || 120;
                    const h = el.height || 120;
                    return (
                      <Ellipse
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x + w / 2}
                        y={el.y + h / 2}
                        radiusX={w / 2}
                                                radiusY={h / 2}
                        rotation={el.rotation || 0}
                        {...getFillProps(el, w, h)}
                        {...commonShapeProps}
                        onDragEnd={(e) => {
                          const node = e.target;
                          updateElement({ ...el, x: node.x() - w / 2, y: node.y() - h / 2 });
                        }}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scaleX(1);
                          node.scaleY(1);
                          const newW = Math.max(20, w * scaleX);
                          const newH = Math.max(20, h * scaleY);
                          updateElement({
                            ...el,
                            x: node.x() - newW / 2,
                            y: node.y() - newH / 2,
                            width: newW,
                            height: newH,
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }
                  if (el.type === 'triangle') {
                    const w = el.width || 120;
                    const h = el.height || 120;
                    return (
                      <Line
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x}
                        y={el.y}
                        points={[w / 2, 0, w, h, 0, h]}
                                               closed
                        {...getFillProps(el, w, h)}
                        rotation={el.rotation || 0}
                        {...commonShapeProps}
                        onDragEnd={(e) => updateElement({ ...el, x: e.target.x(), y: e.target.y() })}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scaleX(1);
                          node.scaleY(1);
                          updateElement({
                            ...el,
                            x: node.x(),
                            y: node.y(),
                            width: Math.max(20, w * scaleX),
                            height: Math.max(20, h * scaleY),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }
                  if (el.type === 'line') {
                    const w = el.width || 150;
                    return (
                      <Line
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x}
                        y={el.y}
                        points={[0, 0, w, 0]}
                        stroke={el.fill}
                        strokeWidth={el.strokeWidth || 4}
                        rotation={el.rotation || 0}
                        opacity={el.opacity ?? 1}
                        draggable={!el.locked}
                        onClick={() => setSelectedId(el.id)}
                        onTap={() => setSelectedId(el.id)}
                        onDragEnd={(e) => updateElement({ ...el, x: e.target.x(), y: e.target.y() })}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          node.scaleX(1);
                          updateElement({ ...el, x: node.x(), y: node.y(), width: Math.max(20, w * scaleX), rotation: node.rotation() });
                        }}
                      />
                    );
                  }
                  if (el.type === 'arrow') {
                    const w = el.width || 150;
                    return (
                      <Arrow
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x}
                        y={el.y}
                        points={[0, 0, w, 0]}
                        stroke={el.fill}
                        fill={el.fill}
                        strokeWidth={el.strokeWidth || 4}
                        rotation={el.rotation || 0}
                        opacity={el.opacity ?? 1}
                        draggable={!el.locked}
                        onClick={() => setSelectedId(el.id)}
                        onTap={() => setSelectedId(el.id)}
                        onDragEnd={(e) => updateElement({ ...el, x: e.target.x(), y: e.target.y() })}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          node.scaleX(1);
                          updateElement({ ...el, x: node.x(), y: node.y(), width: Math.max(20, w * scaleX), rotation: node.rotation() });
                        }}
                      />
                    );
                  }
                  if (el.type === 'star') {
                    const w = el.width || 120;
                    const h = el.height || 120;
                    return (
                      <Star
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x + w / 2}
                        y={el.y + h / 2}
                        numPoints={5}
                        innerRadius={Math.min(w, h) / 4}
                                                outerRadius={Math.min(w, h) / 2}
                        {...getFillProps(el, w, h)}
                        rotation={el.rotation || 0}
                        {...commonShapeProps}
                        onDragEnd={(e) => {
                          const node = e.target;
                          updateElement({ ...el, x: node.x() - w / 2, y: node.y() - h / 2 });
                        }}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scaleX(1);
                          node.scaleY(1);
                          const newW = Math.max(20, w * scaleX);
                          const newH = Math.max(20, h * scaleY);
                          updateElement({
                            ...el,
                            x: node.x() - newW / 2,
                            y: node.y() - newH / 2,
                            width: newW,
                            height: newH,
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }
                  if (el.type === 'text') {
                    const displayText = el.uppercase ? (el.text || '').toUpperCase() : el.text;
                    return (
                      <Text
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x}
                        y={el.y}
                        width={el.width || 200}
                        text={applyWordSpacing(displayText || '', el.wordSpacing, el.fontSize || 24)}
                        fontSize={el.fontSize}
                        fontFamily={cssFamily(el.fontFamily)}
                        fontStyle={konvaFontStyle(el)}
                        textDecoration={el.textDecoration || ''}
                        lineHeight={el.lineHeight || 1.2}
                                                letterSpacing={el.letterSpacing || 0}
                        align={el.align || 'left'}
                        {...getFillProps(el, el.width || 200, (el.fontSize || 24) * 1.4)}
                        rotation={el.rotation || 0}
                        opacity={el.opacity ?? 1}
                        wrap="word"
                        stroke={el.strokeColor}
                        strokeWidth={el.strokeWidth || 0}
                        shadowColor={el.shadowColor}
                        shadowBlur={el.shadowBlur || 0}
                        shadowOffsetX={el.shadowOffsetX || 0}
                        shadowOffsetY={el.shadowOffsetY || 0}
                        draggable={!el.locked}
                        onClick={() => setSelectedId(el.id)}
                        onTap={() => setSelectedId(el.id)}
                        onDblClick={() => handleTextDblClick(el)}
                        onDblTap={() => handleTextDblClick(el)}
                        onDragEnd={(e) => updateElement({ ...el, x: e.target.x(), y: e.target.y() })}
                        onTransformEnd={(e) => {
                          const node = e.target;
                          const scaleX = node.scaleX();
                          const scaleY = node.scaleY();
                          node.scaleX(1);
                          node.scaleY(1);
                          updateElement({
                            ...el,
                            x: node.x(),
                            y: node.y(),
                            width: Math.max(50, node.width() * scaleX),
                            fontSize: Math.max(8, (el.fontSize || 24) * scaleY),
                            rotation: node.rotation(),
                          });
                        }}
                      />
                    );
                  }
                  if (el.type === 'image') {
                    return (
                      <ImageNode
                        key={el.id}
                        el={el}
                        shapeRef={(node: any) => { shapeRefs.current[el.id] = node; }}
                        onSelect={() => setSelectedId(el.id)}
                        onChange={updateElement}
                      />
                    );
                  }
                  if (el.type === 'icon') {
                    return (
                      <ShapeIconNode
                        key={el.id}
                        el={el}
                        shapeRef={(node: any) => { shapeRefs.current[el.id] = node; }}
                        onSelect={() => setSelectedId(el.id)}
                        onChange={updateElement}
                      />
                    );
                  }
                  if (el.type === 'pen') {
                    const pts = el.points || [];
                    if (el.brushStyle === 'sprite') {
                      const dots = [];
                      for (let i = 0; i < pts.length; i += 8) {
                        dots.push(
                          <Star
                            key={`${el.id}-dot-${i}`}
                            x={pts[i]}
                            y={pts[i + 1]}
                            numPoints={5}
                            innerRadius={(el.strokeWidth || 6) / 2}
                            outerRadius={el.strokeWidth || 6}
                            fill={el.fill}
                            opacity={el.opacity ?? 1}
                          />
                        );
                      }
                      return (
                        <Group key={el.id} onClick={() => setSelectedId(el.id)} onTap={() => setSelectedId(el.id)}>
                          {dots}
                        </Group>
                      );
                    }
                    return (
                      <Line
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        points={pts}
                        stroke={el.fill}
                        strokeWidth={el.strokeWidth || 6}
                        opacity={el.opacity ?? 1}
                        lineCap={el.brushStyle === 'calligraphy' || el.brushStyle === 'chalk' ? 'square' : 'round'}
                        lineJoin={el.brushStyle === 'calligraphy' ? 'miter' : 'round'}
                        tension={el.brushStyle === 'pixel' || el.brushStyle === 'straight' ? 0 : (el.tension ?? 0.4)}
                        {...brushExtras(el)}
                        globalCompositeOperation={el.isEraser ? 'destination-out' : 'source-over'}
                        draggable={!el.locked && !drawMode}
                        onClick={() => setSelectedId(el.id)}
                        onTap={() => setSelectedId(el.id)}
                        onDragEnd={(e) => {
                          const node = e.target;
                          const dx = node.x();
                          const dy = node.y();
                          node.x(0);
                          node.y(0);
                          const newPts = pts.map((p, idx) => (idx % 2 === 0 ? p + dx : p + dy));
                          updateElement({ ...el, points: newPts });
                        }}
                      />
                    );
                  }
                  return null;
                })}
                <Transformer
                  ref={trRef}
                  rotateEnabled
                  anchorSize={isMobile ? Math.min(60, 20 / zoom) : 10}
                  anchorCornerRadius={isMobile ? 30 : 0}
                  rotateAnchorOffset={isMobile ? Math.min(120, 40 / zoom) : 50}
                  borderStrokeWidth={isMobile ? Math.min(6, 2 / zoom) : 1}
                />
              </Layer>
            </Stage>

            {editingElement && editingText && (
              <textarea
                autoFocus
                value={editingText.value}
                onChange={(e) => setEditingText({ ...editingText, value: e.target.value })}
                onBlur={commitTextEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    commitTextEdit();
                  }
                }}
                style={{
                  position: 'absolute',
                  top: editingElement.y,
                  left: editingElement.x,
                  width: editingElement.width || 200,
                  fontSize: editingElement.fontSize,
                  fontFamily: cssFamily(editingElement.fontFamily),
                  fontWeight: weightOf(editingElement),
                  fontStyle: isItalic(editingElement) ? 'italic' : 'normal',
                  textAlign: (editingElement.align as any) || 'left',
                  border: '1px solid #7C3AED',
                  padding: '2px 4px',
                  background: 'white',
                  resize: 'none',
                  overflow: 'hidden',
                  lineHeight: 1.2,
                }}
              />
            )}
            </div>
          </div>
        </div>

        {/* Panel derecho de propiedades */}
        <div
          className={isMobile
            ? `${sheetBox('min(50dvh, 420px)').cls} overflow-y-auto p-4 pt-2 ${mobileProps && !panelOpen && (selectedElement || showBgPanel) ? '' : 'hidden'}`
            : 'w-72 shrink-0 overflow-y-auto p-4 border-l'}
          style={{ backgroundColor: T.panel, borderColor: T.border, ...(isMobile ? sheetBox('min(50dvh, 420px)').style : {}) }}
        >
          {isMobile && (
            <div className="sticky -top-2 -mx-4 px-4 py-2 mb-2 flex items-center justify-between z-10" style={{ backgroundColor: T.panel }}>
              <span className="text-sm font-semibold">Propiedades</span>
              <button onClick={() => { setMobileProps(false); setShowBgPanel(false); }} className="px-3 h-8 rounded-lg text-xs font-semibold text-white" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>Listo</button>
            </div>
          )}
          {!selectedElement && !showBgPanel && (
            <div className="mt-10 text-center px-4">
              <div className="mx-auto mb-3 w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'rgba(124,58,237,0.15)' }}>
                <Shapes size={22} color={T.violet} />
              </div>
              <p className="text-sm font-medium text-[#F8FAFC]">Propiedades</p>
              <p className="text-xs text-[#A1A1B5] mt-1">Selecciona un elemento del lienzo para editarlo</p>
            </div>
          )}
          {!selectedElement && showBgPanel && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#F8FAFC]">Fondo de página</h3>
                <button onClick={() => setShowBgPanel(false)} className="text-[#A1A1B5] hover:text-white">✕</button>
              </div>

              <div className="flex gap-2 mb-2">
                <button
                  onClick={() => patchBg({ fillType: 'solid' })}
                  className={`flex-1 h-8 border border-[#30364A] rounded-md text-xs ${(!canvasBg.fillType || canvasBg.fillType === 'solid') ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                >
                  Sólido
                </button>
                <button
                  onClick={() => patchBg({ fillType: 'linear', gradientStart: canvasBg.gradientStart || canvasBg.fill || '#7C3AED', gradientEnd: canvasBg.gradientEnd || '#ffffff' })}
                  className={`flex-1 h-8 border border-[#30364A] rounded-md text-xs ${canvasBg.fillType === 'linear' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                >
                  Lineal
                </button>
                <button
                  onClick={() => patchBg({ fillType: 'radial', gradientStart: canvasBg.gradientStart || canvasBg.fill || '#7C3AED', gradientEnd: canvasBg.gradientEnd || '#ffffff' })}
                  className={`flex-1 h-8 border border-[#30364A] rounded-md text-xs ${canvasBg.fillType === 'radial' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                >
                  Radial
                </button>
              </div>

              {(!canvasBg.fillType || canvasBg.fillType === 'solid') && (
                <input
                  type="color"
                  value={canvasBg.fill || '#ffffff'}
                  onChange={(e) => patchBg({ fill: e.target.value })}
                  className="w-full h-9 border border-[#30364A] rounded-md cursor-pointer"
                />
              )}

              {(canvasBg.fillType === 'linear' || canvasBg.fillType === 'radial') && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={canvasBg.gradientStart || '#7C3AED'}
                      onChange={(e) => patchBg({ gradientStart: e.target.value })}
                      className="flex-1 h-9 border border-[#30364A] rounded-md cursor-pointer"
                    />
                    <input
                      type="color"
                      value={canvasBg.gradientEnd || '#ffffff'}
                      onChange={(e) => patchBg({ gradientEnd: e.target.value })}
                      className="flex-1 h-9 border border-[#30364A] rounded-md cursor-pointer"
                    />
                  </div>
                  {canvasBg.fillType === 'linear' && (
                    <div>
                      <label className="text-xs text-[#A1A1B5] block mb-1">Ángulo: {canvasBg.gradientAngle ?? 0}°</label>
                      <input
                        type="range" min="0" max="360"
                        value={canvasBg.gradientAngle ?? 0}
                        onChange={(e) => patchBg({ gradientAngle: parseFloat(e.target.value) })}
                        className="w-full accent-[#7C3AED]"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {selectedElement && simple && (
            <QuickEdit
              el={selectedElement}
              kit={brandKit}
              cutting={cutting}
              showAll={showAllProps}
              onToggleAll={() => setShowAllProps((v) => !v)}
              fontPicker={selectedElement.type === 'text' ? <FontPicker value={selectedElement.fontFamily || 'Poppins'} onChange={(n) => { void ensureFont(n, { weights: [weightOf(selectedElement)], italic: isItalic(selectedElement), text: selectedElement.text }); changeFontFamily(n); }} /> : null}
              onPatch={(pt) => patchSelected(pt)}
              onSize={changeFontSize}
              onBold={toggleBold}
              onFlip={toggleFlipX}
              onReplaceImage={() => replaceInputRef.current?.click()}
              onRemoveBg={removeBgSelected}
              onFillPage={fillCanvas}
              onDuplicate={duplicateSelected}
              onDelete={deleteSelected}
              onFront={bringToFront}
              onBack={sendToBack}
              onLock={toggleLock}
            />
          )}

          <div className={simple && !showAllProps ? 'hidden' : ''}>
          {selectedElement && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#F8FAFC]">
                  {selectedElement.type === 'text' ? 'Texto' : selectedElement.type === 'image' ? 'Imagen' : 'Forma'}
                </h3>
                <button onClick={() => setSelectedId(null)} className="text-[#A1A1B5] hover:text-white">✕</button>
              </div>

              {selectedElement.type === 'text' && (
                <>
                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Fuente</label>
                    <FontPicker value={selectedElement.fontFamily || 'Poppins'} onChange={(n) => { void ensureFont(n, { weights: [weightOf(selectedElement)], italic: isItalic(selectedElement), text: selectedElement.text }); changeFontFamily(n); }} />
                    <div className="mt-2">
                      <FontVariants el={selectedElement} onPatch={(p) => patchSelected(p)} />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Tamaño</label>
                    <div className="flex items-center gap-2">
                      <button onClick={() => changeFontSize(-2)} className="w-8 h-8 border border-[#30364A] rounded-md text-[#A1A1B5] hover:bg-white/10">−</button>
                      <span className="text-sm w-8 text-center">{selectedElement.fontSize}</span>
                      <button onClick={() => changeFontSize(2)} className="w-8 h-8 border border-[#30364A] rounded-md text-[#A1A1B5] hover:bg-white/10">+</button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Color de texto</label>
                    <input
                      type="color"
                      value={selectedElement.fill || '#111827'}
                      onChange={(e) => changeColor(e.target.value)}
                      className="w-full h-9 border border-[#30364A] rounded-md cursor-pointer"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Alineación</label>
                    <div className="flex gap-2">
                      <button onClick={() => changeAlign('left')} className={`flex-1 h-9 border border-[#30364A] rounded-md ${selectedElement.align === 'left' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>⯇</button>
                      <button onClick={() => changeAlign('center')} className={`flex-1 h-9 border border-[#30364A] rounded-md ${selectedElement.align === 'center' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>☰</button>
                      <button onClick={() => changeAlign('right')} className={`flex-1 h-9 border border-[#30364A] rounded-md ${selectedElement.align === 'right' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>⯈</button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Estilo</label>
                    <div className="flex gap-2">
                      <button onClick={toggleBold} className={`flex-1 h-9 border border-[#30364A] rounded-md font-bold ${selectedElement.fontStyle === 'bold' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>B</button>
                      <button onClick={toggleUnderline} className={`flex-1 h-9 border border-[#30364A] rounded-md underline ${selectedElement.textDecoration === 'underline' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>U</button>
                      <button onClick={toggleStrikethrough} className={`flex-1 h-9 border border-[#30364A] rounded-md line-through ${selectedElement.textDecoration === 'line-through' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>S</button>
                      <button onClick={toggleUppercase} className={`flex-1 h-9 border border-[#30364A] rounded-md text-xs ${selectedElement.uppercase ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>AA</button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Interlineado</label>
                    <input
                      type="range" min="0.8" max="2.5" step="0.1"
                      value={selectedElement.lineHeight || 1.2}
                      onChange={(e) => changeLineHeight(parseFloat(e.target.value))}
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Interletra</label>
                    <input
                      type="range" min="-2" max="20" step="0.5"
                      value={selectedElement.letterSpacing || 0}
                      onChange={(e) => changeLetterSpacing(parseFloat(e.target.value))}
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Espacio entre palabras</label>
                    <input
                      type="range" min="0" max="40" step="1"
                      value={selectedElement.wordSpacing || 0}
                      onChange={(e) => patchSelected({ wordSpacing: parseInt(e.target.value, 10) })}
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>
                </>
              )}

                            {(selectedElement.type === 'rect' || selectedElement.type === 'circle' || selectedElement.type === 'triangle' || selectedElement.type === 'star' || selectedElement.type === 'line' || selectedElement.type === 'arrow' || selectedElement.type === 'icon' || selectedElement.type === 'text') && (
                <div>
                  <label className="text-xs text-[#A1A1B5] block mb-1">Relleno</label>
                  <div className="flex gap-2 mb-2">
                    <button
                      onClick={() => patchSelected({ fillType: 'solid' })}
                      className={`flex-1 h-8 border border-[#30364A] rounded-md text-xs ${(!selectedElement.fillType || selectedElement.fillType === 'solid') ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                    >
                      Sólido
                    </button>
                    <button
                      onClick={() => patchSelected({ fillType: 'linear', gradientStart: selectedElement.gradientStart || selectedElement.fill || '#7C3AED', gradientEnd: selectedElement.gradientEnd || '#EC4899' })}
                      className={`flex-1 h-8 border border-[#30364A] rounded-md text-xs ${selectedElement.fillType === 'linear' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                    >
                      Lineal
                    </button>
                    <button
                      onClick={() => patchSelected({ fillType: 'radial', gradientStart: selectedElement.gradientStart || selectedElement.fill || '#7C3AED', gradientEnd: selectedElement.gradientEnd || '#EC4899' })}
                      className={`flex-1 h-8 border border-[#30364A] rounded-md text-xs ${selectedElement.fillType === 'radial' ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                    >
                      Radial
                    </button>
                  </div>

                  {(!selectedElement.fillType || selectedElement.fillType === 'solid') && (
                    <input
                      type="color"
                      value={selectedElement.fill || '#7C3AED'}
                      onChange={(e) => changeColor(e.target.value)}
                      className="w-full h-9 border border-[#30364A] rounded-md cursor-pointer"
                    />
                  )}

                  {(selectedElement.fillType === 'linear' || selectedElement.fillType === 'radial') && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={selectedElement.gradientStart || '#7C3AED'}
                          onChange={(e) => patchSelected({ gradientStart: e.target.value })}
                          className="flex-1 h-9 border border-[#30364A] rounded-md cursor-pointer"
                        />
                        <input
                          type="color"
                          value={selectedElement.gradientEnd || '#EC4899'}
                          onChange={(e) => patchSelected({ gradientEnd: e.target.value })}
                          className="flex-1 h-9 border border-[#30364A] rounded-md cursor-pointer"
                        />
                      </div>
                      {selectedElement.fillType === 'linear' && (
                        <div>
                          <label className="text-xs text-[#A1A1B5] block mb-1">Ángulo: {selectedElement.gradientAngle ?? 0}°</label>
                          <input
                            type="range" min="0" max="360"
                            value={selectedElement.gradientAngle ?? 0}
                            onChange={(e) => patchSelected({ gradientAngle: parseFloat(e.target.value) })}
                            className="w-full accent-[#7C3AED]"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
              {selectedElement.type === 'image' && (
                <>
                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Ajuste en el marco</label>
                    <div className="flex gap-2 mb-2">
                      <button onClick={() => patchSelected({ fit: 'stretch' })} className={chip(selectedElement.fit !== 'fill')}>Estirar</button>
                      <button onClick={() => patchSelected({ fit: 'fill' })} className={chip(selectedElement.fit === 'fill')}>Llenar y recortar</button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button onClick={restoreAspect} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Proporción original</button>
                      <button onClick={() => patchSelected({ height: selectedElement.width || 200 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Cuadrado</button>
                      <button onClick={fillCanvas} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10 flex items-center justify-center gap-1"><Maximize2 size={12} /> Lienzo</button>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      <button onClick={() => setAspect(1)} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">1:1</button>
                      <button onClick={() => setAspect(3 / 4)} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">4:3</button>
                      <button onClick={() => setAspect(9 / 16)} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">16:9</button>
                      <button onClick={() => setAspect(16 / 9)} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">9:16</button>
                    </div>
                  </div>

                  {selectedElement.fit === 'fill' && (
                    <div className="space-y-3">
                      {imgSlider('Zoom', selectedElement.zoom ?? 1, 1, 4, 0.05, (v) => patchSelected({ zoom: v }), 'x')}
                      {imgSlider('Mover horizontal', selectedElement.offsetX ?? 0, -100, 100, 1, (v) => patchSelected({ offsetX: v }))}
                      {imgSlider('Mover vertical', selectedElement.offsetY ?? 0, -100, 100, 1, (v) => patchSelected({ offsetY: v }))}
                      <p className="text-[11px] text-[#A1A1B5]">Tip: en este modo, al arrastrar las esquinas del marco también recortas la foto.</p>
                    </div>
                  )}

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Forma del marco</label>
                    <div className="grid grid-cols-4 gap-2">
                      <button onClick={() => patchSelected({ cornerRadius: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Recto</button>
                      <button onClick={() => patchSelected({ cornerRadius: 24 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Suave</button>
                      <button onClick={() => patchSelected({ cornerRadius: Math.round(Math.min(selectedElement.width || 200, selectedElement.height || 200) / 2) })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Círculo</button>
                      <button onClick={() => patchSelected({ cornerRadius: Math.round(Math.min(selectedElement.width || 200, selectedElement.height || 200) / 3) })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Píldora</button>
                    </div>
                    <p className="text-[11px] text-[#A1A1B5] mt-1">Para un círculo perfecto usa "Cuadrado" y luego "Círculo".</p>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Girar y voltear</label>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                      <button onClick={() => rotateBy(-90)} title="Girar 90° a la izquierda" className="h-9 border border-[#30364A] rounded-md hover:bg-white/10 flex items-center justify-center"><RotateCcw size={16} /></button>
                      <button onClick={() => rotateBy(90)} title="Girar 90° a la derecha" className="h-9 border border-[#30364A] rounded-md hover:bg-white/10 flex items-center justify-center"><RotateCw size={16} /></button>
                      <button onClick={toggleFlipX} title="Voltear horizontal" className={`h-9 border border-[#30364A] rounded-md flex items-center justify-center ${selectedElement.flipX ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}><FlipHorizontal2 size={16} /></button>
                      <button onClick={toggleFlipY} title="Voltear vertical" className={`h-9 border border-[#30364A] rounded-md flex items-center justify-center ${selectedElement.flipY ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}><FlipVertical2 size={16} /></button>
                    </div>
                    {imgSlider('Ángulo', Math.round(selectedElement.rotation || 0), -180, 180, 1, (v) => patchSelected({ rotation: v }), '°')}
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Ajustes rápidos</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button onClick={() => patchSelected({ filterType: 'none', saturation: 40, contrast: 15, brightness: 0, hue: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Vívido</button>
                      <button onClick={() => patchSelected({ filterType: 'none', contrast: 40, brightness: -10, saturation: -20, hue: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Dramático</button>
                      <button onClick={() => patchSelected({ filterType: 'none', brightness: 10, contrast: -10, saturation: 10, hue: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Suave</button>
                      <button onClick={() => patchSelected({ filterType: 'sepia', contrast: 10, brightness: 0, saturation: 0, hue: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Vintage</button>
                      <button onClick={() => patchSelected({ filterType: 'grayscale', contrast: 30, brightness: 0, saturation: 0, hue: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Noir</button>
                      <button onClick={() => patchSelected({ filterType: 'none', brightness: 0, contrast: 0, saturation: 0, hue: 0, blur: 0, pixelate: 0 })} className="h-8 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Ninguno</button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Filtro</label>
                    <div className="grid grid-cols-4 gap-2">
                      <button onClick={() => patchSelected({ filterType: 'none' })} className={chip(!selectedElement.filterType || selectedElement.filterType === 'none')}>Normal</button>
                      <button onClick={() => patchSelected({ filterType: 'grayscale' })} className={chip(selectedElement.filterType === 'grayscale')}>B/N</button>
                      <button onClick={() => patchSelected({ filterType: 'sepia' })} className={chip(selectedElement.filterType === 'sepia')}>Sepia</button>
                      <button onClick={() => patchSelected({ filterType: 'invert' })} className={chip(selectedElement.filterType === 'invert')}>Invertir</button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {imgSlider('Brillo', selectedElement.brightness || 0, -100, 100, 1, (v) => patchSelected({ brightness: v }))}
                    {imgSlider('Contraste', selectedElement.contrast || 0, -100, 100, 1, (v) => patchSelected({ contrast: v }))}
                    {imgSlider('Saturación', selectedElement.saturation || 0, -100, 100, 1, (v) => patchSelected({ saturation: v }))}
                    {imgSlider('Tono', selectedElement.hue || 0, 0, 359, 1, (v) => patchSelected({ hue: v }), '°')}
                    {imgSlider('Desenfoque', selectedElement.blur || 0, 0, 40, 1, (v) => patchSelected({ blur: v }))}
                    {imgSlider('Pixelado', selectedElement.pixelate || 0, 0, 30, 1, (v) => patchSelected({ pixelate: v }))}
                  </div>

                  <button
                    onClick={removeBgSelected}
                    disabled={!!cutting}
                    className="w-full h-10 rounded-md text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60"
                    style={{ backgroundColor: T.violet }}
                  >
                    <Sparkles size={15} /> {cutting ? cutting : 'Quitar fondo'}
                  </button>
                  {selectedElement.srcBeforeCutout && !cutting && (
                    <button onClick={restoreCutout} className="w-full h-9 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Recuperar fondo original</button>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => replaceInputRef.current?.click()} className="h-9 border border-[#30364A] rounded-md text-xs hover:bg-white/10 flex items-center justify-center gap-1.5"><ImageUp size={14} /> Reemplazar</button>
                    <button onClick={resetImage} className="h-9 border border-[#30364A] rounded-md text-xs hover:bg-white/10">Restablecer</button>
                  </div>
                  <input type="file" accept="image/*" ref={replaceInputRef} onChange={replaceImage} className="hidden" />
                </>
              )}
              

              {selectedElement.type !== 'line' && selectedElement.type !== 'arrow' && (
                <div>
                  <label className="text-xs text-[#A1A1B5] block mb-1">Bordes redondeados</label>
                  <input
                    type="range" min="0" max={Math.max(50, Math.round(Math.min(selectedElement.width || 100, selectedElement.height || 100) / 2))}
                    value={selectedElement.cornerRadius || 0}
                    onChange={(e) => changeCornerRadius(parseFloat(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
              )}

              <div>
                <label className="text-xs text-[#A1A1B5] block mb-1">Opacidad</label>
                <input
                  type="range" min="0" max="1" step="0.05"
                  value={selectedElement.opacity ?? 1}
                  onChange={(e) => changeOpacity(parseFloat(e.target.value))}
                  className="w-full accent-[#7C3AED]"
                />
              </div>

              <Collapsible title="Borde y sombra">
              <div className="space-y-4 pt-1">
              <div>
                <label className="text-xs text-[#A1A1B5] block mb-1">Borde / Trazo</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={selectedElement.strokeColor || '#000000'}
                    onChange={(e) => changeStrokeColor(e.target.value)}
                    className="w-10 h-9 border border-[#30364A] rounded-md cursor-pointer"
                  />
                  <input
                    type="range" min="0" max="20"
                    value={selectedElement.strokeWidth || 0}
                    onChange={(e) => changeStrokeWidth(parseFloat(e.target.value))}
                    className="flex-1 accent-[#7C3AED]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#A1A1B5] block mb-1">Sombra</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <input
                    type="color"
                    value={selectedElement.shadowColor || '#000000'}
                    onChange={(e) => changeShadowColor(e.target.value)}
                    className="w-full h-9 border border-[#30364A] rounded-md cursor-pointer"
                  />
                  <div className="flex items-center text-xs text-[#A1A1B5]">Blur: {selectedElement.shadowBlur || 0}</div>
                </div>
                <input
                  type="range" min="0" max="30"
                  value={selectedElement.shadowBlur || 0}
                  onChange={(e) => changeShadowBlur(parseFloat(e.target.value))}
                  className="w-full mb-1 accent-[#7C3AED]"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="range" min="-20" max="20"
                    value={selectedElement.shadowOffsetX || 0}
                    onChange={(e) => changeShadowOffsetX(parseFloat(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                  <input
                    type="range" min="-20" max="20"
                    value={selectedElement.shadowOffsetY || 0}
                    onChange={(e) => changeShadowOffsetY(parseFloat(e.target.value))}
                    className="w-full accent-[#7C3AED]"
                  />
                </div>
              </div>

              </div>
              </Collapsible>
              <Collapsible title="Posición y orden" defaultOpen>
              <div className="space-y-4 pt-1">
              <div>
                <label className="text-xs text-[#A1A1B5] block mb-1">Alinear en canvas</label>
                <div className="flex gap-2">
                  <button onClick={centerHorizontal} className="flex-1 border border-[#30364A] rounded-md py-2 text-xs hover:bg-white/10">Centrar horizontal</button>
                  <button onClick={centerVertical} className="flex-1 border border-[#30364A] rounded-md py-2 text-xs hover:bg-white/10">Centrar vertical</button>
                </div>
              </div>

              <div>
                <label className="text-xs text-[#A1A1B5] block mb-1">Orden</label>
                <div className="flex gap-2">
                  <button onClick={bringToFront} className="flex-1 border border-[#30364A] rounded-md py-2 text-xs hover:bg-white/10">Traer al frente</button>
                  <button onClick={sendToBack} className="flex-1 border border-[#30364A] rounded-md py-2 text-xs hover:bg-white/10">Enviar al fondo</button>
                </div>
              </div>

              </div>
              </Collapsible>

              <div className="flex gap-2 pt-2 border-t border-[#30364A]">
                <button onClick={toggleLock} className={`flex-1 border border-[#30364A] rounded-md py-2 text-sm ${selectedElement.locked ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>
                  {selectedElement.locked ? '🔒 Bloqueado' : '🔓 Bloquear'}
                </button>
                <button onClick={duplicateSelected} className="flex-1 border border-[#30364A] rounded-md py-2 text-sm hover:bg-white/10">Duplicar</button>
                <button onClick={deleteSelected} className="flex-1 bg-red-600 text-white rounded-md py-2 text-sm hover:bg-red-700">Eliminar</button>
              </div>
            </div>
          )}
          </div>

        </div>
      </div>

      {/* Barra inferior */}
      {isMobile && (
        <div className={`fixed ${isLandscape ? 'left-2' : 'right-2'} z-20 flex items-center gap-1 rounded-full px-1 py-1 shadow-lg border`} style={{ top: isLandscape ? 54 : 58, backgroundColor: T.panel, borderColor: T.border }}>
          <button onClick={() => setZoom((z) => Math.max(0.15, Math.round((z - 0.1) * 100) / 100))} className="h-9 w-9 flex items-center justify-center rounded-full active:bg-white/10" title="Alejar"><Minus size={16} /></button>
          <button onClick={fitToScreen} className="h-9 px-2 min-w-[48px] rounded-full text-xs font-semibold active:bg-white/10" title="Ajustar a la pantalla">{Math.round(zoom * 100)}%</button>
          <button onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.1) * 100) / 100))} className="h-9 w-9 flex items-center justify-center rounded-full active:bg-white/10" title="Acercar"><Plus size={16} /></button>
        </div>
      )}

      {isMobile && selectedElement && !panelOpen && !mobileProps && (
        <div className="fixed left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-2xl border" style={{ bottom: 72, backgroundColor: T.panel, borderColor: T.border }}>
          <button onClick={() => setMobileProps(true)} className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-sm font-semibold text-white" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}><Palette size={16} />Editar</button>
          <button onClick={duplicateSelected} className="h-10 w-10 rounded-xl flex items-center justify-center active:bg-white/10" title="Duplicar"><Copy size={18} /></button>
          <button onClick={bringToFront} className="h-10 w-10 rounded-xl flex items-center justify-center active:bg-white/10" title="Traer al frente"><ChevronsUp size={18} /></button>
          <button onClick={deleteSelected} className="h-10 w-10 rounded-xl flex items-center justify-center text-red-400 active:bg-white/10" title="Eliminar"><Trash2 size={18} /></button>
        </div>
      )}

      <div className={`h-10 shrink-0 ${isMobile ? 'hidden' : 'flex'} items-center justify-between px-4 border-t text-xs`} style={{ backgroundColor: T.bgAlt, borderColor: T.border, color: T.textMuted }}>
        <span>Lienzo {canvasSize.w} × {canvasSize.h} px{canvasSize.ratio !== 1 ? ` (exporta a ${Math.round(canvasSize.w * canvasSize.ratio)} × ${Math.round(canvasSize.h * canvasSize.ratio)})` : ''} · {elements.length} elementos</span>
        <div className="flex items-center gap-1">
          <button onClick={zoomOut} className={`${ui.iconBtn} !h-7 !w-7`} title="Alejar"><Minus size={14} /></button>
          <button onClick={() => setZoom(1)} className="px-2 h-7 rounded-md hover:bg-white/10 text-[#F8FAFC] min-w-[52px]" title="Restablecer zoom">{Math.round(zoom * 100)}%</button>
          <button onClick={zoomIn} className={`${ui.iconBtn} !h-7 !w-7`} title="Acercar"><Plus size={14} /></button>
        </div>
      </div>

      {showLibrary && (
        <TemplateLibrary open={showLibrary} onClose={() => setShowLibrary(false)} onUse={useLibraryTemplate} hasContent={elements.length > 0} />
      )}

      {showGallery && <ImageGallery onClose={() => setShowGallery(false)} onPick={addGalleryImage} />}

      {showAIModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => !generatingImage && setShowAIModal(false)}>
          <div className="rounded-xl p-6 max-w-lg w-full mx-4 border" style={{ backgroundColor: T.panel, borderColor: T.border }} onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-[#F8FAFC]">✨ Generar imagen con IA</h2>
              <button onClick={() => setShowAIModal(false)} className="text-[#A1A1B5] hover:text-white">✕</button>
            </div>
            <p className="text-sm text-[#A1A1B5] mb-3">Describe la imagen que quieres crear:</p>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Ej: un tenis deportivo rojo sobre fondo blanco, estilo publicitario"
              rows={3}
              className="w-full rounded-md px-3 py-2 text-sm mb-4 resize-none text-[#F8FAFC] placeholder-[#A1A1B5] bg-[#11131D] border border-[#30364A] outline-none focus:border-[#7C3AED]"
            />
            <button
              onClick={generateAIImage}
              disabled={generatingImage || !aiPrompt.trim()}
              className={`${ui.primaryBtn} w-full !h-10`}
              style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}
            >
              {generatingImage ? 'Generando...' : 'Generar imagen'}
            </button>
          </div>
        </div>
      )}

      <EditorTour id="poster" steps={POSTER_TOUR} />
    </div>
  );
}

const POSTER_TOUR: TourStep[] = [
  { title: 'Bienvenido al editor', text: 'Te muestro lo básico en menos de un minuto. Puedes saltar la guía cuando quieras y volver a verla con el botón de ayuda.' },
  { target: 'rail', title: 'Tus herramientas', text: 'Aquí eliges qué agregar: plantillas ya hechas, texto, imágenes, formas y el Asistente de IA que hace cambios por ti.' },
  { target: 'canvas', title: 'Toca para editar', text: 'Toca cualquier texto, foto o forma para moverla o cambiarle el color. Si le das doble toque a un texto, puedes cambiar lo que dice.' },
  { target: 'undo', title: '¿Te equivocaste?', text: 'Con Deshacer y Rehacer vuelves atrás sin miedo (en el teclado: Ctrl+Z y Ctrl+Y).' },
  { target: 'mode', title: 'Modo Simple o Pro', text: 'Simple junta todo por tareas y con nombres claros. Pro muestra todas las herramientas sueltas. No pierdes nada al cambiar: puedes alternar cuando quieras.' },
  { target: 'save', title: 'Se guarda solo', text: 'Tu trabajo se guarda automáticamente. Cuando termines, en el menú de exportar puedes descargarlo o compartirlo por WhatsApp.' },
];