'use client';

import { useRef, useState, useEffect, useMemo } from 'react';
import { Stage, Layer, Rect, Ellipse, Text, Image as KonvaImage, Transformer, Line, Arrow, Star, Group, RegularPolygon, Ring, Arc, Wedge, Path } from 'react-konva';
import useImage from 'use-image';
import Konva from 'konva';
import api from '@/lib/api';
import Logo from './Logo';
import Link from 'next/link';
import FontPicker, { FontVariants } from '@/components/FontPicker';
import { ensureFont, ensureFontsForElements, preloadFavoritesAndRecents, subscribeFonts, cssFamily, konvaFontStyle, applyWordSpacing, weightOf, isItalic, usedFonts } from '@/lib/fontLoader';
import QRCode from 'qrcode';
import { notifyMascot } from '@/lib/mascotBus';
import { T, ui } from '@/lib/editorTheme';
import { SHAPES, SHAPE_CATEGORIES, ShapeDef } from '@/lib/shapes';
import { GripVertical, Undo2, Redo2, HelpCircle, Bot, Package, BookOpen, ChevronLeft, ChevronRight, List, ListOrdered, Table as TableIcon, Sparkles, Shapes, Type, ImagePlus, Pencil, Palette, QrCode, Save, FileDown, Upload, Minus, Plus, Search, PaintBucket, Layers, Eye, EyeOff, Lock, Unlock, ChevronUp, ChevronDown, Trash2, RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2, Maximize2, ImageUp, Copy, LayoutTemplate, Share2, Paintbrush } from 'lucide-react';
import { usePagesHistory } from '@/lib/pagesHistory';
import EditorTour, { startTour, TourStep } from './EditorTour';
import TemplateLibrary, { TemplateResult } from '@/components/TemplateLibrary';
import ImageGallery, { GalleryImage } from '@/components/ImageGallery';
import { cutoutImage } from '@/lib/removeBackground';
import CatalogPagePicker from '@/components/CatalogPagePicker';
import ProductModal, { Product } from '@/components/ProductModal';
import BulkProductModal from '@/components/BulkProductModal';
import { sortProducts, moveItem, moveTo, SortMode } from '@/lib/productOrder';
import AiAssistantPanel from '@/components/AiAssistantPanel';
import { FONT_LIBRARY } from '@/lib/fontData';
import { listDisplay, LIST_OPTIONS, ListStyle } from '@/lib/catalogText';
import type { BuiltPage } from '@/lib/templateLibrary/catalogPages';
import { QuickEdit, DesignPanel, SharePanel, BrandKitLite } from '@/components/editor/SimpleTools';
import { PALETTES, FONT_PAIRS, applyPalette, applyFontPair, replaceColor, setAllBackgrounds } from '@/lib/catalogTheme';
import { usePlan, PRO_SHAPE_CATS } from '@/lib/plan';

const TEXT_STYLES = {
  titulo: { fontSize: 48, fontFamily: 'Poppins', fontWeight: 'bold' as const },
  subtitulo: { fontSize: 28, fontFamily: 'Poppins', fontWeight: '600' as const },
  normal: { fontSize: 18, fontFamily: 'Poppins', fontWeight: 'normal' as const },
};

type ElementType = 'table' | 'rect' | 'circle' | 'triangle' | 'line' | 'arrow' | 'star' | 'text' | 'image' | 'pen' | 'icon';
type BrushStyle = 'normal' | 'marker' | 'pixel' | 'calligraphy' | 'sprite';

interface CatalogElement {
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
  uppercase?: boolean;
  lineHeight?: number;
  letterSpacing?: number;
  wordSpacing?: number;
  align?: string;
  fill?: string;
  src?: string;
  opacity?: number;
  cornerRadius?: number;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowBlur?: number;
  locked?: boolean;
  hidden?: boolean;
  points?: number[];
  brushStyle?: BrushStyle;
  isEraser?: boolean;
  shapeId?: string;
  flipX?: boolean;
  flipY?: boolean;
  filterType?: 'none' | 'grayscale' | 'sepia' | 'invert';
  brightness?: number;
  contrast?: number;
  originalSrc?: string;
  srcBeforeCutout?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  fit?: 'stretch' | 'fill';
  zoom?: number;
  offsetX?: number;
  offsetY?: number;
  saturation?: number;
  hue?: number;
  blur?: number;
  pixelate?: number;
  fillType?: 'solid' | 'linear' | 'radial';
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
  listStyle?: ListStyle;
  // tabla
  rows?: number;
  cols?: number;
  cells?: string[][];
  headerRow?: boolean;
  headerFill?: string;
  headerColor?: string;
  cellFill?: string;
  altFill?: string;
  textColor?: string;
  lineColor?: string;
  lineWidth?: number;
  colAlign?: string[];
}

interface PageBg {
  fill?: string;
  fillType?: 'solid' | 'linear' | 'radial';
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
}

interface CatalogPage {
  id: string;
  elements: CatalogElement[];
  bg?: PageBg;
  /** Tamaño propio de la página (si falta, 800 × 600). ratio = píxeles exportados / píxeles del lienzo. */
  size?: { w: number; h: number; ratio?: number };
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

function getFillProps(el: any, w: number, h: number) {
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
function TableNode({ el, shapeRef, onSelect, onChange }: any) {
  const w = el.width || 300;
  const h = el.height || 120;
  const rows = el.rows || 1;
  const cols = el.cols || 1;
  const rh = h / rows;
  const cw = w / cols;
  const head = !!el.headerRow;
  const fs = el.fontSize || 16;
  const parts: any[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isHead = head && r === 0;
      const zebra = el.altFill && (r - (head ? 1 : 0)) % 2 === 1;
      parts.push(
        <Rect
          key={`b${r}-${c}`}
          x={c * cw} y={r * rh} width={cw} height={rh}
          fill={isHead ? el.headerFill : zebra ? el.altFill : el.cellFill}
          stroke={el.lineWidth ? el.lineColor : undefined}
          strokeWidth={el.lineWidth || 0}
        />
      );
      parts.push(
        <Text
          key={`t${r}-${c}`}
          x={c * cw} y={r * rh} width={cw} height={rh}
          padding={Math.max(4, fs * 0.45)}
          text={el.cells?.[r]?.[c] ?? ''}
          fontSize={fs}
          fontFamily={cssFamily(el.fontFamily)}
          fontStyle={isHead ? 'bold' : 'normal'}
          fill={isHead ? el.headerColor : el.textColor}
          align={el.colAlign?.[c] || 'left'}
          verticalAlign="middle"
          ellipsis
          listening={false}
        />
      );
    }
  }
  return (
    <Group
      ref={shapeRef}
      x={el.x} y={el.y}
      rotation={el.rotation || 0}
      opacity={el.opacity ?? 1}
      draggable={!el.locked}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e: any) => onChange({ ...el, x: e.target.x(), y: e.target.y() })}
      onTransformEnd={(e: any) => {
        const node = e.target;
        const sx = node.scaleX();
        const sy = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);
        onChange({ ...el, x: node.x(), y: node.y(), width: Math.max(cols * 30, w * sx), height: Math.max(rows * 16, h * sy), rotation: node.rotation() });
      }}
    >
      {parts}
    </Group>
  );
}

function TablePanel({ el, patch, fontPicker }: { el: CatalogElement; patch: (p: Partial<CatalogElement>) => void; fontPicker: React.ReactNode }) {
  const rows = el.rows || 1;
  const cols = el.cols || 1;
  const cells = el.cells || [];
  const align = el.colAlign || [];
  const rowH = (el.height || 120) / rows;
  const setCell = (r: number, c: number, v: string) =>
    patch({ cells: cells.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? v : x)) : row)) });
  const addRow = () => patch({ rows: rows + 1, cells: [...cells, Array.from({ length: cols }, () => '')], height: (el.height || 120) + rowH });
  const delRow = () => rows > 1 && patch({ rows: rows - 1, cells: cells.slice(0, -1), height: Math.max(20, (el.height || 120) - rowH) });
  const addCol = () => patch({ cols: cols + 1, cells: cells.map((row) => [...row, '']), colAlign: [...align, 'left'] });
  const delCol = () => cols > 1 && patch({ cols: cols - 1, cells: cells.map((row) => row.slice(0, -1)), colAlign: align.slice(0, -1) });
  const nextAlign = (c: number) => {
    const order = ['left', 'center', 'right'];
    const cur = align[c] || 'left';
    const next = order[(order.indexOf(cur) + 1) % 3];
    patch({ colAlign: Array.from({ length: cols }, (_, i) => (i === c ? next : align[i] || 'left')) });
  };
  const alignIcon = (a?: string) => (a === 'right' ? '⯈' : a === 'center' ? '☰' : '⯇');
  const colorRow = (label: string, key: keyof CatalogElement, fallback: string) => (
    <label className="flex items-center justify-between gap-2 text-xs text-[#A1A1B5]">
      {label}
      <input type="color" value={(el[key] as string) || fallback} onChange={(e) => patch({ [key]: e.target.value } as any)} className="w-9 h-7 border border-[#30364A] rounded cursor-pointer bg-transparent" />
    </label>
  );
  const btn = 'h-8 px-2 border border-[#30364A] rounded-md text-xs hover:bg-white/10 disabled:opacity-40';
  return (
    <>
      <div>
        <label className="text-xs text-[#A1A1B5] block mb-1">Filas y columnas</label>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-1"><button className={btn} onClick={delRow} disabled={rows <= 1}>−</button><span className="flex-1 text-center text-xs">{rows} filas</span><button className={btn} onClick={addRow}>+</button></div>
          <div className="flex items-center gap-1"><button className={btn} onClick={delCol} disabled={cols <= 1}>−</button><span className="flex-1 text-center text-xs">{cols} col.</span><button className={btn} onClick={addCol}>+</button></div>
        </div>
      </div>

      <div>
        <label className="text-xs text-[#A1A1B5] block mb-1">Contenido <span className="opacity-70">(toca ⯇ para alinear la columna)</span></label>
        <div className="max-h-56 overflow-auto rounded-md border border-[#30364A] p-1.5">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(84px, 1fr))` }}>
            {Array.from({ length: cols }).map((_, c) => (
              <button key={`a${c}`} onClick={() => nextAlign(c)} className="h-6 text-[11px] text-[#A1A1B5] border border-[#30364A] rounded hover:bg-white/10" title="Cambiar alineación de la columna">{alignIcon(align[c])}</button>
            ))}
            {cells.map((row, r) =>
              Array.from({ length: cols }).map((_, c) => (
                <input
                  key={`${r}-${c}`}
                  value={row[c] ?? ''}
                  onChange={(e) => setCell(r, c, e.target.value)}
                  className={`h-8 px-2 text-xs rounded border bg-[#11131D] text-white outline-none focus:border-[#7C3AED] ${el.headerRow && r === 0 ? 'border-[#7C3AED]/60 font-semibold' : 'border-[#30364A]'}`}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button className={`${btn} ${el.headerRow ? '!bg-[#7C3AED] text-white' : ''}`} onClick={() => patch({ headerRow: !el.headerRow })}>Fila de encabezado</button>
        <button className={`${btn} ${el.altFill ? '!bg-[#7C3AED] text-white' : ''}`} onClick={() => patch({ altFill: el.altFill ? '' : '#F3F4F6' })}>Filas alternas</button>
      </div>

      <div className="space-y-2">
        {colorRow('Fondo del encabezado', 'headerFill', '#7C3AED')}
        {colorRow('Texto del encabezado', 'headerColor', '#FFFFFF')}
        {colorRow('Fondo de celdas', 'cellFill', '#FFFFFF')}
        {el.altFill ? colorRow('Fondo de filas alternas', 'altFill', '#F3F4F6') : null}
        {colorRow('Color del texto', 'textColor', '#111827')}
        {colorRow('Color de líneas', 'lineColor', '#D1D5DB')}
      </div>

      <div>
        <label className="text-xs text-[#A1A1B5] block mb-1">Tamaño del texto: {Math.round(el.fontSize || 16)}</label>
        <input type="range" min="8" max="48" value={el.fontSize || 16} onChange={(e) => patch({ fontSize: parseFloat(e.target.value) })} className="w-full accent-[#7C3AED]" />
      </div>
      <div>
        <label className="text-xs text-[#A1A1B5] block mb-1">Grosor de líneas: {el.lineWidth || 0}</label>
        <input type="range" min="0" max="4" step="0.5" value={el.lineWidth || 0} onChange={(e) => patch({ lineWidth: parseFloat(e.target.value) })} className="w-full accent-[#7C3AED]" />
      </div>
      <div>
        <label className="text-xs text-[#A1A1B5] block mb-1">Fuente</label>
        {fontPicker}
      </div>
    </>
  );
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

export default function CatalogEditor({ catalogId }: { catalogId: string }) {
  const { isPro } = usePlan();
  const [title, setTitle] = useState('Mi catálogo');
  const [pages, setPages] = useState<CatalogPage[]>([{ id: `page-${Date.now()}`, elements: [] }]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<{ id: string; value: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const shapeRefs = useRef<Record<string, any>>({});
  const [drawMode, setDrawMode] = useState(false);
  const [brushStyle, setBrushStyle] = useState<BrushStyle>('normal');
  const [brushColor, setBrushColor] = useState('#111827');
  const [brushSize, setBrushSize] = useState(6);
  const [isErasing, setIsErasing] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStrokeId, setCurrentStrokeId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('elementos');
  const [zoom, setZoom] = useState(1);

  // Modo del editor: "simple" (organizado por tareas) o "pro" (todas las herramientas sueltas).
  // Si la persona ya había usado el editor, se queda en Pro; las cuentas nuevas empiezan en Simple.
  const [simple, setSimple] = useState(false);
  const [showAllProps, setShowAllProps] = useState(false);
  const [brandKit, setBrandKit] = useState<BrandKitLite | null>(null);
  const [kitLoaded, setKitLoaded] = useState(false);
  useEffect(() => {
    let mode: 'simple' | 'pro' = 'pro';
    try {
      const saved = localStorage.getItem('sf-editor-mode');
      if (saved === 'simple' || saved === 'pro') mode = saved;
      else {
        mode = localStorage.getItem('sf-tour-catalog') ? 'pro' : 'simple';
        localStorage.setItem('sf-editor-mode', mode);
      }
    } catch { /* sin almacenamiento: Pro, como siempre */ }
    if (mode === 'simple') { setSimple(true); setActiveTab('paginas'); }
  }, []);
  useEffect(() => {
    let alive = true;
    api.get('/brand-kit').then((r: any) => { if (alive) setBrandKit(r.data); }).catch(() => {}).finally(() => { if (alive) setKitLoaded(true); });
    return () => { alive = false; };
  }, []);

  const currentPage = pages[currentPageIndex];
  const elements = currentPage?.elements || [];
  const canvasBg: PageBg = currentPage?.bg || { fill: '#ffffff' };
  // Cada página puede tener su propio tamaño (las plantillas de la biblioteca traen el suyo)
  const PW = currentPage?.size?.w || 800;
  const PH = currentPage?.size?.h || 600;
  const patchBg = (patch: Partial<PageBg>) =>
    setPages((prev) => prev.map((p, i) => (i === currentPageIndex ? { ...p, bg: { ...(p.bg || { fill: '#ffffff' }), ...patch } } : p)));
  const [showBgPanel, setShowBgPanel] = useState(false);

  // Deshacer / rehacer de todo lo que se haga en las páginas
  const pagesHist = usePagesHistory<CatalogPage[]>(pages, setPages);
  const restorePages = (restored: CatalogPage[] | null) => {
    if (!restored) return;
    setCurrentPageIndex((i) => Math.min(i, restored.length - 1));
    setSelectedId(null);
  };
  const undoPages = () => restorePages(pagesHist.undo());
  const redoPages = () => restorePages(pagesHist.redo());
  const histKeys = useRef({ undoPages, redoPages });
  histKeys.current = { undoPages, redoPages };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const t = e.target as HTMLElement | null;
      // Dentro de un cuadro de texto, Ctrl+Z se queda para deshacer lo que se está escribiendo
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); histKeys.current.undoPages(); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); histKeys.current.redoPages(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // --- Modo celular: se activa en pantallas chicas (vertical u horizontal) ---
  const [isMobile, setIsMobile] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [mobileProps, setMobileProps] = useState(false);
  const [mobileMore, setMobileMore] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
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
    const z = Math.min(availW / PW, availH / PH);
    setZoom(Math.max(0.15, Math.min(isMobile ? 2 : 1, Math.floor(z * 100) / 100)));
  };

  useEffect(() => {
    if (!isMobile) return;
    setPanelOpen(false);
    const t = window.setTimeout(fitToScreen, 80);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMobile, isLandscape]);
  useEffect(() => {
    if (isMobile && selectedId) setPanelOpen(false);
  }, [isMobile, selectedId]);
  useEffect(() => {
    if (!selectedId && !showBgPanel) setMobileProps(false);
  }, [selectedId, showBgPanel]);
  useEffect(() => {
    if (isMobile && showBgPanel) { setPanelOpen(false); setMobileProps(true); }
  }, [isMobile, showBgPanel]);

  // Si cambia el tamaño de la página (otra plantilla o cambiar de página), se ajusta el zoom
  const sizeKey = `${PW}x${PH}`;
  const prevSizeKey = useRef(sizeKey);
  useEffect(() => {
    if (prevSizeKey.current === sizeKey) return;
    prevSizeKey.current = sizeKey;
    const t = window.setTimeout(fitToScreen, 80);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sizeKey]);

  // Usar una plantilla: entra como página nueva (o reemplaza la página actual si está vacía)
  const applyLibraryTemplate = (r: TemplateResult) => {
    const tplPage: CatalogPage = {
      id: `page-${Date.now()}`,
      elements: r.elements as unknown as CatalogElement[],
      bg: { ...(r.bg as any) },
      size: { w: r.size.w, h: r.size.h, ratio: r.size.ratio || 2 },
    };
    const cur = pages[currentPageIndex];
    if (cur && cur.elements.length === 0) {
      setPages((prev) => prev.map((p, i) => (i === currentPageIndex ? { ...tplPage, id: p.id } : p)));
    } else {
      setPages((prev) => [...prev.slice(0, currentPageIndex + 1), tplPage, ...prev.slice(currentPageIndex + 1)]);
      setCurrentPageIndex(currentPageIndex + 1);
    }
    setSelectedId(null);
    setShowLibrary(false);
    setPanelOpen(false);
    flash(r.notes.length ? `Plantilla agregada. ${r.notes[0]}` : '¡Plantilla agregada como página nueva!');
  };

  // Pellizcar con dos dedos = zoom y mover la página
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

  // --- Tipografías: carga bajo demanda de lo que usan TODAS las páginas ---
  const fontSig = useMemo(() => {
    const all = pages.flatMap((p) => p.elements);
    return [...usedFonts(all).entries()]
      .map(([n, u]) => `${n}:${[...u.weights].sort().join('/')}:${u.italic ? 'i' : 'n'}`)
      .sort().join('|');
  }, [pages]);
  useEffect(() => {
    ensureFontsForElements(pages.flatMap((p) => p.elements));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontSig]);
  useEffect(() => {
    ensureFont('Poppins', { weights: [400, 600, 700] });
    const idle = (window as any).requestIdleCallback || ((f: () => void) => setTimeout(f, 800));
    idle(() => preloadFavoritesAndRecents());
  }, []);
  useEffect(() => {
    return subscribeFonts(() => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.find('Text').forEach((n: any) => { const f = n.fontFamily(); n.fontFamily('sans-serif'); n.fontFamily(f); });
      stage.batchDraw();
    });
  }, []);
  const [shapeCategory, setShapeCategory] = useState(SHAPE_CATEGORIES[0]);
  const [searchQ, setSearchQ] = useState('');

  // Autoguardado: guarda solo, unos segundos despues del ultimo cambio
  const lastSavedRef = useRef<string | null>(null);
  const [autoState, setAutoState] = useState<'' | 'saving' | 'saved' | 'error'>('');
  useEffect(() => {
    if (lastSavedRef.current === null) return;
    const snap = JSON.stringify({ t: title, p: pages });
    if (lastSavedRef.current === '__empty__') {
      // catalogo nuevo sin paginas guardadas: la primera edicion real si se guarda
      if (!pages.some((pg) => pg.elements && pg.elements.length > 0)) return;
    } else if (snap === lastSavedRef.current) return;
    const timer = setTimeout(async () => {
      setAutoState('saving');
      try {
        await api.put(`/catalogs/${catalogId}`, { title, design: { pages } });
        lastSavedRef.current = snap;
        setAutoState('saved');
      } catch (err) {
        console.error('Autoguardado fallo:', err);
        setAutoState('error');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [pages, title, catalogId]);

  useEffect(() => {
    api
      .get(`/catalogs/${catalogId}`)
      .then((res) => {
        setTitle(res.data.title);
        setProducts(Array.isArray(res.data.products) ? res.data.products : []);
        setIsPublished(!!res.data.isPublished);
        setSlug(res.data.slug || '');
        const design = res.data.design;
        if (design && design.pages && design.pages.length > 0) {
          pagesHist.markLoaded(design.pages);
          lastSavedRef.current = JSON.stringify({ t: res.data.title, p: design.pages });
        } else {
          lastSavedRef.current = '__empty__';
        }
      })
      .catch((err) => console.error('Error cargando catálogo:', err));
  }, [catalogId]);

  useEffect(() => {
    if (selectedId && shapeRefs.current[selectedId] && trRef.current) {
      trRef.current.nodes([shapeRefs.current[selectedId]]);
      trRef.current.getLayer().batchDraw();
    } else if (trRef.current) {
      trRef.current.nodes([]);
    }
  }, [selectedId, elements]);

  const updatePageElements = (updater: (prev: CatalogElement[]) => CatalogElement[]) => {
    setPages((prev) => prev.map((p, i) => (i === currentPageIndex ? { ...p, elements: updater(p.elements) } : p)));
  };

  const addPage = () => {
    const newPage: CatalogPage = { id: `page-${Date.now()}`, elements: [] };
    setPages((prev) => [...prev, newPage]);
    setCurrentPageIndex(pages.length);
    setSelectedId(null);
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) return;
    const confirmDelete = window.confirm('¿Eliminar esta página?');
    if (!confirmDelete) return;
    setPages((prev) => prev.filter((_, i) => i !== index));
    setCurrentPageIndex((prev) => Math.max(0, prev >= index ? prev - 1 : prev));
    setSelectedId(null);
  };

  /* ---------- Productos y publicación ---------- */
  const [products, setProducts] = useState<Product[]>([]);
  const [productModal, setProductModal] = useState<'new' | Product | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [slug, setSlug] = useState('');
  const publicLink = () => (slug ? `${window.location.origin}/c/${slug}` : '');
  const togglePublish = async () => {
    const next = !isPublished;
    try {
      await api.put(`/catalogs/${catalogId}`, { isPublished: next });
      setIsPublished(next);
      flash(next ? '¡Catálogo publicado! Ya puedes compartir el enlace.' : 'Catálogo despublicado.');
    } catch (err) {
      console.error(err);
      flash('Error: no se pudo cambiar la publicación.');
    }
  };
  const copyLink = async () => {
    const link = publicLink();
    if (!link) return flash('Error: este catálogo aún no tiene enlace.');
    try {
      await navigator.clipboard.writeText(link);
      flash('Enlace copiado');
    } catch {
      window.prompt('Copia este enlace:', link);
    }
  };
  const removeProduct = async (p: Product) => {
    if (!window.confirm(`¿Eliminar "${p.name}"?`)) return;
    try {
      await api.delete(`/products/${p.id}`);
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
    } catch (err) {
      console.error(err);
      flash('Error: no se pudo eliminar el producto.');
    }
  };
  const [aiBusy, setAiBusy] = useState(false);
  const describeWithAi = async () => {
    const missing = products.filter((p) => !p.description?.trim()).slice(0, 20);
    if (!missing.length || aiBusy) return;
    setAiBusy(true);
    try {
      const res = await api.post('/ai/describe', { products: missing.map((p) => ({ id: p.id, name: p.name, price: p.price ?? null })) });
      const items: { id: string; description: string }[] = res.data.items || [];
      let done = 0;
      for (const it of items) {
        try {
          await api.put(`/products/${it.id}`, { description: it.description });
          setProducts((prev) => prev.map((x) => (x.id === it.id ? { ...x, description: it.description } : x)));
          done++;
        } catch { /* se sigue con el siguiente */ }
      }
      flash(done ? `Listo: escribí ${done} descripcion${done === 1 ? '' : 'es'}. Revísalas y edítalas si quieres.` : 'No se pudo guardar las descripciones.');
    } catch (err: any) {
      flash(err?.response?.data?.error || 'No se pudo usar la IA ahora.');
    } finally {
      setAiBusy(false);
    }
  };
  // --- Orden de los productos (es el mismo orden en que se arman las páginas y se ve en el catálogo público) ---
  const [showBulk, setShowBulk] = useState(false);
  const orderTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reorderProducts = (list: Product[]) => {
    setProducts(list);
    if (orderTimer.current) clearTimeout(orderTimer.current);
    // Se espera un momento por si se mueven varios seguidos; así se guarda una sola vez, con el orden final
    orderTimer.current = setTimeout(async () => {
      try {
        await api.put('/products/reorder', { catalogId, ids: list.map((x) => x.id) });
      } catch (err) {
        console.error(err);
        flash('Error: no se pudo guardar el orden de los productos.');
      }
    }, 600);
  };
  const moveProduct = (i: number, dir: -1 | 1) => reorderProducts(moveItem(products, i, dir));
  // Arrastrar y soltar (en celular se usan las flechas)
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const endDrag = () => { setDragFrom(null); setDragOver(null); };
  const dropOn = (to: number) => {
    if (dragFrom !== null && dragFrom !== to) reorderProducts(moveTo(products, dragFrom, to));
    endDrag();
  };
  const sortProductList = (mode: SortMode) => {
    reorderProducts(sortProducts(products, mode));
    flash(mode === 'nombre' ? 'Productos ordenados por nombre (1, 2, 3…)' : mode === 'invertir' ? 'Orden invertido' : 'Productos ordenados por precio');
  };
  const onBulkDone = (created: Product[], arm: boolean) => {
    if (created.length) setProducts((prev) => [...prev, ...created]);
    if (arm) { setShowBulk(false); setShowCatalogPicker(true); }
  };
  const onProductSaved = (p: Product) => {
    setProducts((prev) => (prev.some((x) => x.id === p.id) ? prev.map((x) => (x.id === p.id ? p : x)) : [...prev, p]));
    setProductModal(null);
  };

  /* ---------- Hojas ---------- */
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const newId = (p: string) => `${p}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const SIZE_CHOICES = [
    { id: 'same', label: 'Mismo tamaño que esta hoja', w: 0, h: 0 },
    { id: 'a4v', label: 'A4 vertical', w: 595, h: 842 },
    { id: 'a4h', label: 'A4 horizontal', w: 842, h: 595 },
    { id: 'sq', label: 'Cuadrada', w: 800, h: 800 },
    { id: 'slide', label: 'Presentación 16:9', w: 960, h: 540 },
    { id: 'classic', label: 'Clásica 4:3', w: 800, h: 600 },
  ];
  const addBlankPage = (w?: number, h?: number) => {
    const np: CatalogPage = { id: newId('page'), elements: [], size: { w: w || PW, h: h || PH, ratio: currentPage?.size?.ratio ?? 2 } };
    setPages((prev) => [...prev.slice(0, currentPageIndex + 1), np, ...prev.slice(currentPageIndex + 1)]);
    setCurrentPageIndex(currentPageIndex + 1);
    setSelectedId(null);
    setShowAddMenu(false);
  };
  const duplicatePage = (index: number) => {
    const srcPage = pages[index];
    if (!srcPage) return;
    const copy: CatalogPage = JSON.parse(JSON.stringify(srcPage));
    copy.id = newId('page');
    copy.elements = copy.elements.map((e, i) => ({ ...e, id: `${e.id}-c${Date.now()}${i}` }));
    setPages((prev) => [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]);
    setCurrentPageIndex(index + 1);
    setSelectedId(null);
    setShowAddMenu(false);
    flash('Página duplicada');
  };
  const movePage = (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
    setCurrentPageIndex(j);
  };
  // Inserta páginas de catálogo después de la actual (o reemplaza la actual si está vacía)
  const insertCatalogPages = (built: BuiltPage[], what: string) => {
    if (!built.length) return;
    const mk = (b: BuiltPage): CatalogPage => ({
      id: newId('page'),
      elements: b.elements as unknown as CatalogElement[],
      bg: { ...(b.bg as any) },
      size: { w: b.size.w, h: b.size.h, ratio: b.size.ratio || 2 },
    });
    const newPages = built.map(mk);
    const cur = pages[currentPageIndex];
    const replaceCurrent = !!cur && cur.elements.length === 0;
    setPages((prev) => {
      const at = replaceCurrent ? currentPageIndex : currentPageIndex + 1;
      return [...prev.slice(0, at), ...newPages, ...prev.slice(replaceCurrent ? currentPageIndex + 1 : at)];
    });
    setCurrentPageIndex(replaceCurrent ? currentPageIndex : currentPageIndex + 1);
    setSelectedId(null);
    setShowCatalogPicker(false);
    setShowAddMenu(false);
    setPanelOpen(false);
    flash(newPages.length > 1 ? `¡${what} agregado (${newPages.length} páginas)!` : `¡Página agregada: ${what}!`);
  };

  /* ---------- Listas y tablas ---------- */
  const addList = (style: ListStyle) => {
    const id = newId('text');
    updatePageElements((prev) => [...prev, {
      id, type: 'text', x: Math.round(PW * 0.08), y: Math.round(PH * 0.1), width: Math.round(Math.min(380, PW * 0.6)),
      text: 'Primer punto\nSegundo punto\nTercer punto', fontSize: 22, fontFamily: 'Poppins', fontStyle: 'normal',
      align: 'left', fill: '#111827', lineHeight: 1.5, rotation: 0, opacity: 1, listStyle: style,
    }]);
    setSelectedId(id);
  };
  const addTable = (kind: 'grid' | 'precios' | 'dos') => {
    const id = newId('table');
    let cells: string[][];
    let colAlign: string[];
    if (kind === 'precios') {
      cells = [['Producto', 'Descripción', 'Precio'], ...Array.from({ length: 5 }, (_, i) => [`Producto ${i + 1}`, 'Descripción corta', '$000'])];
      colAlign = ['left', 'left', 'right'];
    } else if (kind === 'dos') {
      cells = [['Concepto', 'Detalle'], ...Array.from({ length: 4 }, () => ['Dato', 'Dato'])];
      colAlign = ['left', 'left'];
    } else {
      cells = [['Columna 1', 'Columna 2', 'Columna 3'], ...Array.from({ length: 3 }, () => ['Dato', 'Dato', 'Dato'])];
      colAlign = ['left', 'left', 'left'];
    }
    const rows = cells.length;
    const cols = cells[0].length;
    const width = Math.round(Math.min(PW * 0.84, 520));
    const rowH = Math.round(Math.max(26, Math.min(40, PH / 16)));
    updatePageElements((prev) => [...prev, {
      id, type: 'table', x: Math.round((PW - width) / 2), y: Math.round(PH * 0.34), width, height: rowH * rows, rotation: 0, opacity: 1,
      rows, cols, cells, headerRow: true, headerFill: '#7C3AED', headerColor: '#FFFFFF', cellFill: '#FFFFFF', altFill: '#F3F4F6',
      textColor: '#111827', lineColor: '#D1D5DB', lineWidth: 1, fontSize: Math.round(rowH * 0.42), fontFamily: 'Poppins', colAlign,
    }]);
    setSelectedId(id);
  };

  const addRect = () => {
    const id = `rect-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'rect', x: 60, y: 60, width: 150, height: 100, fill: '#7C3AED', rotation: 0, opacity: 1, cornerRadius: 0,
    }]);
    setSelectedId(id);
  };

  const addCircle = () => {
    const id = `circle-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'circle', x: 60, y: 60, width: 120, height: 120, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };

  const addTriangle = () => {
    const id = `triangle-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'triangle', x: 60, y: 60, width: 120, height: 120, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };

  const addLine = () => {
    const id = `line-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'line', x: 60, y: 60, width: 150, height: 0, fill: '#7C3AED', rotation: 0, opacity: 1, strokeWidth: 4,
    }]);
    setSelectedId(id);
  };

  const addArrow = () => {
    const id = `arrow-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'arrow', x: 60, y: 60, width: 150, height: 0, fill: '#7C3AED', rotation: 0, opacity: 1, strokeWidth: 4,
    }]);
    setSelectedId(id);
  };

  const addStar = () => {
    const id = `star-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'star', x: 60, y: 60, width: 120, height: 120, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };

  const addShapeIcon = (shapeId: string) => {
    const cat = SHAPES.find((x) => x.id === shapeId)?.category;
    if (!isPro && cat && PRO_SHAPE_CATS.includes(cat)) { flash('Error: Esta forma es del plan PRO. Ve a tu panel > Pasarme a PRO.'); return; }
    const id = `icon-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'icon', shapeId, x: 60, y: 60, width: 100, height: 100, fill: '#7C3AED', rotation: 0, opacity: 1,
    }]);
    setSelectedId(id);
  };

  const addText = (style: 'titulo' | 'subtitulo' | 'normal' = 'normal') => {
    const id = `text-${Date.now()}`;
    const preset = TEXT_STYLES[style];
    const labelMap = { titulo: 'Añadir título', subtitulo: 'Añadir subtítulo', normal: 'Añadir texto' };
    updatePageElements((prev) => [...prev, {
      id,
      type: 'text',
      x: 100,
      y: 100,
      width: 250,
      text: labelMap[style],
      fontSize: preset.fontSize,
      fontFamily: preset.fontFamily,
      fontStyle: preset.fontWeight === 'bold' ? 'bold' : 'normal',
      align: 'left',
      fill: '#111827',
      rotation: 0,
      opacity: 1,
    }]);
    setSelectedId(id);
  };

  // Sube la foto a la galería (Cloudinary) y usa su URL; si falla la incrusta como antes
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const addWithSrc = (src: string) => {
      const id = `image-${Date.now()}`;
      updatePageElements((prev) => [...prev, {
        id, type: 'image', x: 80, y: 80, width: 200, height: 200, src, rotation: 0, opacity: 1, cornerRadius: 0,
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

  // Quitar fondo (en el navegador). Si algo falla, el diseño queda igual
  const [cutting, setCutting] = useState('');
  const removeBgSelected = async () => {
    const el = selectedElement;
    if (!el || el.type !== 'image' || !el.src || cutting) return;
    const id = el.id;
    const before = el.src;
    try {
      const newSrc = await cutoutImage(before, setCutting);
      updatePageElements((prev: any[]) => prev.map((e) => (e.id === id ? { ...e, src: newSrc, originalSrc: newSrc, srcBeforeCutout: before } : e)));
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
    updatePageElements((prev: any[]) => prev.map((e) => (e.id === id ? { ...e, src: back, originalSrc: back, srcBeforeCutout: undefined } : e)));
  };

  const addGalleryImage = (img: GalleryImage) => {
    const w = Math.min(320, Math.round(PW * 0.6));
    const h = img.width && img.height ? Math.round((w * img.height) / img.width) : w;
    const id = `image-${Date.now()}`;
    updatePageElements((prev) => [...prev, {
      id, type: 'image', x: 80, y: 80, width: w, height: h, src: img.url, rotation: 0, opacity: 1, cornerRadius: 0,
    }]);
    setSelectedId(id);
    setShowGallery(false);
    setPanelOpen(false);
  };

  const getPointerPos = () => {
    const stage = stageRef.current;
    if (!stage) return null;
    return stage.getPointerPosition();
  };

  const snapToPixel = (val: number, size = 10) => Math.round(val / size) * size;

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
    const newStroke: CatalogElement = {
      id,
      type: 'pen',
      x: 0,
      y: 0,
      points: [x, y],
      fill: brushColor,
      strokeWidth: brushSize,
      brushStyle,
      isEraser: isErasing,
      opacity: brushStyle === 'marker' ? 0.4 : 1,
      rotation: 0,
    };
    updatePageElements((prev) => [...prev, newStroke]);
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
    updatePageElements((prev) =>
      prev.map((el) =>
        el.id === currentStrokeId ? { ...el, points: [...(el.points || []), x, y] } : el
      )
    );
  };

  const handlePenMouseUp = () => {
    if (!drawMode || !isDrawing) return;
    setIsDrawing(false);
    setCurrentStrokeId(null);
  };

  const updateElement = (updated: CatalogElement) => {
    updatePageElements((prev) => prev.map((el) => (el.id === updated.id ? updated : el)));
  };

  const patchSelected = (patch: Partial<CatalogElement>) => {
    if (!selectedId) return;
    updatePageElements((prev) => prev.map((el) => (el.id === selectedId ? { ...el, ...patch } : el)));
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    updatePageElements((prev) => prev.filter((el) => el.id !== selectedId));
    setSelectedId(null);
  };

  const duplicateSelected = () => {
    if (!selectedId) return;
    const el = elements.find((e) => e.id === selectedId);
    if (!el) return;
    const id = `${el.type}-${Date.now()}`;
    const copy = { ...el, id, x: el.x + 20, y: el.y + 20 };
    updatePageElements((prev) => [...prev, copy]);
    setSelectedId(id);
  };

  const bringToFront = () => {
    if (!selectedId) return;
    updatePageElements((prev) => {
      const el = prev.find((e) => e.id === selectedId);
      if (!el) return prev;
      return [...prev.filter((e) => e.id !== selectedId), el];
    });
  };

  const sendToBack = () => {
    if (!selectedId) return;
    updatePageElements((prev) => {
      const el = prev.find((e) => e.id === selectedId);
      if (!el) return prev;
      return [el, ...prev.filter((e) => e.id !== selectedId)];
    });
  };

  const toggleLock = () => {
    if (!selectedId) return;
    patchSelected({ locked: !elements.find((e) => e.id === selectedId)?.locked });
  };

  const changeColor = (color: string) => patchSelected({ fill: color });
  const changeFontFamily = (fontFamily: string) => patchSelected({ fontFamily });
  const changeOpacity = (opacity: number) => patchSelected({ opacity });
  const changeCornerRadius = (cornerRadius: number) => patchSelected({ cornerRadius });
  const changeStrokeColor = (strokeColor: string) => patchSelected({ strokeColor });
  const changeStrokeWidth = (strokeWidth: number) => patchSelected({ strokeWidth });
  const changeShadowColor = (shadowColor: string) => patchSelected({ shadowColor });
  const changeShadowBlur = (shadowBlur: number) => patchSelected({ shadowBlur });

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
    const target = weightOf(el) >= 600 ? 400 : 700;
    void ensureFont(el.fontFamily || 'Poppins', { weights: [target], italic: isItalic(el) });
    patchSelected({ fontWeight: target, fontStyle: target >= 600 ? 'bold' : 'normal' });
  };

  const changeAlign = (align: string) => patchSelected({ align });

  const handleTextDblClick = (el: CatalogElement) => {
    if (el.locked) return;
    setEditingText({ id: el.id, value: el.text || '' });
  };

  const commitTextEdit = () => {
    if (!editingText) return;
    updatePageElements((prev) =>
      prev.map((el) => (el.id === editingText.id ? { ...el, text: editingText.value } : el))
    );
    setEditingText(null);
  };

  const editingElement = editingText ? elements.find((e) => e.id === editingText.id) : null;
  const selectedElement = elements.find((el) => el.id === selectedId);

   const flash = (msg: string) => {
    setSavedMessage(msg);
    setTimeout(() => setSavedMessage(''), 3000);
    const isError = /error/i.test(msg);
    notifyMascot(msg, isError ? 'error' : 'success');
  };
  const saveCatalog = async () => {
    setSaving(true);
    try {
      await api.put(`/catalogs/${catalogId}`, {
        title,
        design: { pages },
      });
      lastSavedRef.current = JSON.stringify({ t: title, p: pages });
      setAutoState('saved');
      flash('¡Guardado correctamente!');
    } catch (err) {
      console.error(err);
      flash('Error al guardar.');
    } finally {
      setSaving(false);
    }
  };
  const exportToPDF = async () => {
    if (!stageRef.current) return;
    setSaving(true);
    try {
      const missing = await ensureFontsForElements(pages.flatMap((p) => p.elements.filter((e) => !e.hidden)));
      if (missing.length) flash(`Aviso: no se pudo cargar ${missing.join(', ')}. Se usó una fuente alternativa en la exportación.`);
      const originalPageIndex = currentPageIndex;
      const images: string[] = [];

      for (let i = 0; i < pages.length; i++) {
        setCurrentPageIndex(i);
        setSelectedId(null);
        await new Promise((resolve) => setTimeout(resolve, 150));
        stageRef.current.find('Text').forEach((n: any) => { const f = n.fontFamily(); n.fontFamily('sans-serif'); n.fontFamily(f); });
        stageRef.current.batchDraw();
        const dataUrl = stageRef.current.toDataURL({ pixelRatio: pages[i].size?.ratio ?? 2 });
        images.push(dataUrl);
      }

      setCurrentPageIndex(originalPageIndex);

      const response = await api.post(
        '/catalogs/export-pdf',
        { title, images },
        { responseType: 'blob' }
      );
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title || 'catalogo'}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      flash('Error al exportar el PDF.');
    } finally {
      setSaving(false);
    }
  };
  const applyMyBrand = async () => {
    try {
      const res = await api.get('/brand-kit');
      const kit = res.data;
      const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace('/api', '');

      updatePageElements((prev) => {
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
            src: logoSrc, rotation: 0, opacity: 1, cornerRadius: 0,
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
    try {
      // Necesitamos el slug del catálogo actual; lo pedimos al backend por si no lo tenemos aún
      const res = await api.get(`/catalogs/${catalogId}`);
      const slug = res.data.slug;

      if (!slug) {
        flash('No se pudo generar el QR: falta el slug del catálogo.');
        return;
      }

      const publicUrl = `${window.location.origin}/c/${slug}`;
      const qrDataUrl = await QRCode.toDataURL(publicUrl, { width: 300, margin: 1 });

      const id = `qr-${Date.now()}`;
      updatePageElements((prev) => [...prev, {
        id,
        type: 'image' as ElementType,
        x: PW - 150, y: 20, width: 100, height: 100,
        src: qrDataUrl, rotation: 0, opacity: 1, cornerRadius: 0,
      }]);
      setSelectedId(id);
      flash('¡Código QR insertado!');
    } catch (err) {
      console.error(err);
      flash('Error al generar el código QR. Asegúrate de haber guardado el catálogo primero.');
    }
  };


  const layerLabel = (el: CatalogElement) => {
    if (el.type === 'table') return 'Tabla';
    if (el.type === 'text') return (el.text || 'Texto').slice(0, 22);
    if (el.type === 'icon') return SHAPES.find((sh) => sh.id === el.shapeId)?.name || 'Forma';
    const names: Record<string, string> = {
      rect: 'Rectángulo', circle: 'Círculo', triangle: 'Triángulo', line: 'Línea',
      arrow: 'Flecha', star: 'Estrella', image: 'Imagen', pen: 'Trazo',
    };
    return names[el.type] || 'Elemento';
  };

  const toggleHiddenById = (id: string) => {
    updatePageElements((prev) => prev.map((el) => (el.id === id ? { ...el, hidden: !el.hidden } : el)));
    if (id === selectedId) setSelectedId(null);
  };

  const toggleLockById = (id: string) => {
    updatePageElements((prev) => prev.map((el) => (el.id === id ? { ...el, locked: !el.locked } : el)));
  };

  const deleteById = (id: string) => {
    updatePageElements((prev) => prev.filter((el) => el.id !== id));
    if (id === selectedId) setSelectedId(null);
  };

  // dir = 1 sube la capa (hacia el frente), dir = -1 la baja
  const moveLayer = (id: string, dir: 1 | -1) => {
    updatePageElements((prev) => {
      const i = prev.findIndex((el) => el.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  const toggleFlipX = () => {
    const el = elements.find((x) => x.id === selectedId);
    if (el) patchSelected({ flipX: !el.flipX });
  };

  const toggleFlipY = () => {
    const el = elements.find((x) => x.id === selectedId);
    if (el) patchSelected({ flipY: !el.flipY });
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

  const fillCanvas = () => patchSelected({ x: 0, y: 0, width: PW, height: PH, fit: 'fill', rotation: 0 });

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

  // --- Diseño de todo el catálogo (modo Simple y Pro) ---
  const designReplaceColor = (from: string, to: string) => setPages(replaceColor(pages, from, to));
  const designPalette = (id: string) => {
    const pal = PALETTES.find((x) => x.id === id);
    if (!pal) return;
    setPages(applyPalette(pages, pal));
    flash(`Estilo "${pal.name}" aplicado a todo el catálogo`);
  };
  const designFontPair = (id: string) => {
    const fp = FONT_PAIRS.find((x) => x.id === id);
    if (!fp) return;
    const next = applyFontPair(pages, fp);
    setPages(next);
    void ensureFontsForElements(next.flatMap((pg) => pg.elements) as any);
    flash(`Letra "${fp.name}" aplicada a todo el catálogo`);
  };
  const designBackground = (color: string) => setPages(setAllBackgrounds(pages, color));
  const applyBrandAll = async () => {
    let kit: any = brandKit;
    try {
      kit = (await api.get('/brand-kit')).data;
      setBrandKit(kit);
    } catch {
      if (!kit) return flash('No se pudo aplicar tu marca. Configúrala primero en "Mi Marca".');
    }
    const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api').replace('/api', '');
    const hasLogo = pages.some((pg) => pg.elements.some((el) => el.id.startsWith('brand-logo')));
    const next = pages.map((pg, pi) => {
      let els = pg.elements.map((el) => {
        if (['rect', 'circle', 'triangle', 'star', 'line', 'arrow'].includes(el.type)) return { ...el, fill: kit.brandColor || el.fill };
        if (el.type === 'text') return { ...el, fontFamily: kit.brandFont || el.fontFamily };
        return el;
      });
      if (pi === 0 && kit.logoUrl && !hasLogo) {
        const logoSrc = kit.logoUrl.startsWith('http') ? kit.logoUrl : `${API_BASE}${kit.logoUrl}`;
        els = [...els, { id: `brand-logo-${Date.now()}`, type: 'image' as ElementType, x: 20, y: 20, width: 100, height: 100, src: logoSrc, rotation: 0, opacity: 1, cornerRadius: 0 }];
      }
      return { ...pg, elements: els };
    });
    setPages(next);
    if (kit.brandFont) void ensureFont(kit.brandFont, { weights: [400, 700] });
    flash('¡Tu marca fue aplicada a todas las hojas!');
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
    { id: 'productos', label: 'Productos', icon: Package },
    { id: 'catalogo', label: 'Catálogo', icon: BookOpen },
    { id: 'plantillas', label: 'Plantillas', icon: LayoutTemplate },
    { id: 'elementos', label: 'Elementos', icon: Shapes },
    { id: 'texto', label: 'Texto', icon: Type },
    { id: 'imagenes', label: 'Imágenes', icon: ImagePlus },
    { id: 'dibujo', label: 'Dibujo', icon: Pencil },
    { id: 'capas', label: 'Capas', icon: Layers },
    { id: 'marca', label: 'Marca', icon: Palette },
    { id: 'diseno', label: 'Diseño', icon: Paintbrush },
    { id: 'compartir', label: 'Compartir', icon: Share2 },
  ];
  const simpleTabs: { id: string; label: string; icon: any }[] = [
    { id: 'paginas', label: 'Páginas', icon: BookOpen },
    { id: 'productos', label: 'Productos', icon: Package },
    { id: 'texto', label: 'Textos', icon: Type },
    { id: 'imagenes', label: 'Fotos', icon: ImagePlus },
    { id: 'formas', label: 'Formas', icon: Shapes },
    { id: 'diseno', label: 'Diseño', icon: Palette },
    { id: 'asistente', label: 'Asistente', icon: Bot },
    { id: 'compartir', label: 'Compartir', icon: Share2 },
  ];
  const railTabs = simple ? simpleTabs : proTabs;
  // En modo Simple, cada sección junta varias herramientas de Pro (no se quita ninguna).
  const SIMPLE_GROUPS: Record<string, string[]> = {
    paginas: ['catalogo', 'plantillas'],
    formas: ['elementos', 'dibujo', 'capas'],
    diseno: ['diseno', 'marca'],
  };
  const show = (id: string) => activeTab === id || (simple && (SIMPLE_GROUPS[activeTab] || []).includes(id));
  const switchMode = (next: 'simple' | 'pro') => {
    try { localStorage.setItem('sf-editor-mode', next); } catch { /* nada */ }
    setSimple(next === 'simple');
    setShowAllProps(false);
    setActiveTab((cur) => {
      if (next === 'simple') {
        for (const [g, members] of Object.entries(SIMPLE_GROUPS)) if (cur !== g && members.includes(cur) && cur !== 'diseno') return g;
        return simpleTabs.some((t) => t.id === cur) ? cur : 'paginas';
      }
      const back: Record<string, string> = { paginas: 'catalogo', formas: 'elementos' };
      return back[cur] || cur;
    });
  };

  const panelBtn =
    'w-full text-left px-3 py-2.5 rounded-lg border border-[#30364A] text-sm font-medium text-[#F8FAFC] transition hover:border-[#7C3AED] hover:bg-white/5';
  const quickShape =
    'border border-[#30364A] hover:border-[#7C3AED] hover:bg-white/5 rounded-lg p-3 flex items-center justify-center transition';
  const sectionTitle = 'text-[11px] font-semibold uppercase tracking-wider text-[#A1A1B5] mb-2';
  const zoomIn = () => setZoom((z) => Math.min(2, Math.round((z + 0.1) * 10) / 10));
  const zoomOut = () => setZoom((z) => Math.max(0.3, Math.round((z - 0.1) * 10) / 10));

  return (
    <div className={`flex flex-col ${isMobile ? '' : 'h-screen'} text-[#F8FAFC]`} style={{ backgroundColor: T.bg, ...(isMobile ? { height: '100dvh' } : {}) }}>
      {/* Barra superior (celular) */}
      {isMobile && (
        <div className="h-12 shrink-0 flex items-center gap-1.5 px-2 border-b relative z-40" style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
          <Link href="/dashboard/catalogos" title="Volver" className={`${ui.iconBtn} !h-10 !w-10 text-xl leading-none`} style={{ color: T.text }}>←</Link>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del catálogo"
            className={`${ui.input} flex-1 min-w-0 !h-9`}
          />
          <span data-tour="undo" className="flex">
            <button onClick={undoPages} disabled={!pagesHist.canUndo} title="Deshacer" aria-label="Deshacer" className={`${ui.iconBtn} !h-10 !w-9`}><Undo2 size={19} /></button>
            <button onClick={redoPages} disabled={!pagesHist.canRedo} title="Rehacer" aria-label="Rehacer" className={`${ui.iconBtn} !h-10 !w-9`}><Redo2 size={19} /></button>
          </span>
          <button onClick={saveCatalog} disabled={saving} title="Guardar" className={`${ui.iconBtn} !h-10 !w-10`} style={{ color: T.text }}><Save size={20} /></button>
          <button data-tour="publish" onClick={() => setMobileMore((v) => !v)} title="Más opciones" className={`${ui.iconBtn} !h-10 !w-10 text-2xl leading-none`} style={{ color: T.text }}>⋯</button>
          {savedMessage && (
            <span className="absolute left-2 right-2 top-full mt-1 text-center text-xs rounded-md py-1" style={{ backgroundColor: T.panel, color: T.ok }}>{savedMessage}</span>
          )}
          {mobileMore && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMobileMore(false)} />
              <div className="absolute right-2 top-12 z-50 w-56 rounded-xl shadow-2xl border overflow-hidden" style={{ backgroundColor: T.panel, borderColor: T.border }}>
                <button onClick={() => { switchMode(simple ? 'pro' : 'simple'); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">{simple ? 'Cambiar a modo Pro (más herramientas)' : 'Cambiar a modo Simple'}</button>
                <button onClick={() => { startTour('catalog'); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Ver guía rápida</button>
                <button onClick={() => { exportToPDF(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Exportar PDF</button>
                <button onClick={() => { togglePublish(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">{isPublished ? 'Despublicar catálogo' : 'Publicar catálogo'}</button>
                {isPublished && <button onClick={() => { copyLink(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Copiar enlace público</button>}
                <button onClick={() => { fitToScreen(); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Ajustar página a la pantalla</button>
                <button onClick={() => { setShowAddMenu(true); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Agregar hoja…</button>
                <button onClick={() => { duplicatePage(currentPageIndex); setMobileMore(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10">Duplicar esta hoja</button>
                <button onClick={() => { movePage(currentPageIndex, -1); setMobileMore(false); }} disabled={currentPageIndex === 0} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-40">Mover hoja a la izquierda</button>
                <button onClick={() => { movePage(currentPageIndex, 1); setMobileMore(false); }} disabled={currentPageIndex >= pages.length - 1} className="w-full text-left px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-40">Mover hoja a la derecha</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Barra superior */}
      <div className={`h-14 shrink-0 ${isMobile ? 'hidden' : 'flex'} items-center justify-between px-4 gap-4 border-b`} style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/catalogos"><div className="px-2 py-1 rounded-lg" style={{ backgroundColor: 'rgba(255,255,255,0.92)' }}><Logo size="sm" /></div></Link>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título del catálogo"
            className={`${ui.input} w-56`}
          />
          <div data-tour="undo" className="flex items-center gap-1">
            <button onClick={undoPages} disabled={!pagesHist.canUndo} title="Deshacer (Ctrl+Z)" aria-label="Deshacer" className={ui.iconBtn}><Undo2 size={18} /></button>
            <button onClick={redoPages} disabled={!pagesHist.canRedo} title="Rehacer (Ctrl+Y)" aria-label="Rehacer" className={ui.iconBtn}><Redo2 size={18} /></button>
          </div>
          <button onClick={() => startTour('catalog')} title="Ver guía rápida" aria-label="Ver guía rápida" className={ui.iconBtn}><HelpCircle size={18} /></button>
          <div data-tour="mode" role="group" aria-label="Modo del editor" className="flex rounded-lg border overflow-hidden text-xs font-semibold" style={{ borderColor: T.border }} title="Simple: todo organizado por tareas. Pro: todas las herramientas a la vista.">
            <button onClick={() => switchMode('simple')} aria-pressed={simple} className="px-3 h-8 transition" style={simple ? { backgroundColor: T.violet, color: '#fff' } : { color: T.textMuted }}>Simple</button>
            <button onClick={() => switchMode('pro')} aria-pressed={!simple} className="px-3 h-8 transition" style={!simple ? { backgroundColor: T.violet, color: '#fff' } : { color: T.textMuted }}>Pro</button>
          </div>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          {savedMessage && <span className="hidden xl:inline text-sm mr-2 truncate max-w-[260px]" style={{ color: T.ok }}>{savedMessage}</span>}
          {autoState && (
            <span className="text-xs" style={{ color: autoState === 'error' ? '#f87171' : T.textMuted }}>
              {autoState === 'saving' ? 'Guardando…' : autoState === 'saved' ? 'Guardado automático' : 'No se pudo autoguardar'}
            </span>
          )}
          <button onClick={saveCatalog} disabled={saving} className={`${ui.ghostBtn} flex items-center gap-2`}>
            <Save size={16} />
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
          {isPublished && (
            <button onClick={copyLink} className={ui.ghostBtn} title="Copiar el enlace público del catálogo">Copiar enlace</button>
          )}
          <button
            data-tour="publish"
            onClick={togglePublish}
            className={ui.ghostBtn}
            style={isPublished ? { borderColor: T.ok, color: T.ok } : undefined}
            title={isPublished ? 'Quitar el catálogo público' : 'Hacer público el catálogo para compartir el enlace'}
          >
            {isPublished ? 'Publicado ✓' : 'Publicar'}
          </button>
          <button
            onClick={exportToPDF}
            disabled={saving}
            className={`${ui.primaryBtn} flex items-center gap-2`}
            style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}
          >
            <FileDown size={16} />
            Exportar PDF
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Barra de categorías */}
        <div
          data-tour="rail"
          className={isMobile
            ? 'fixed bottom-0 inset-x-0 z-40 h-16 overflow-x-auto overflow-y-hidden flex flex-row items-center px-2 gap-1 border-t'
            : 'w-[76px] shrink-0 flex flex-col items-center py-3 gap-1 border-r overflow-y-auto'}
          style={{ backgroundColor: T.bgAlt, borderColor: T.border }}
        >
          {railTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  if (isMobile && activeTab === t.id && panelOpen) { setPanelOpen(false); return; }
                  setActiveTab(t.id);
                  setPanelOpen(true);
                  if (isMobile) { setSelectedId(null); setMobileProps(false); }
                }}
                className={`${isMobile ? 'w-16 shrink-0 py-1.5' : 'w-16 py-2.5'} rounded-xl flex flex-col items-center gap-1 text-[11px] font-medium transition`}
                style={{
                  backgroundColor: active && (!isMobile || panelOpen) ? 'rgba(124,58,237,0.2)' : 'transparent',
                  color: active && (!isMobile || panelOpen) ? '#FFFFFF' : T.textMuted,
                  boxShadow: active && (!isMobile || panelOpen) ? `inset 0 0 0 1px ${T.violet}` : 'none',
                }}
              >
                <Icon size={20} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Panel secundario */}
        <div
          className={isMobile
            ? `${sheetBox('min(52dvh, 420px)').cls} overflow-y-auto p-4 pt-2 space-y-4 ${panelOpen ? '' : 'hidden'}`
            : 'w-72 shrink-0 overflow-y-auto p-4 space-y-4 border-r'}
          style={{ backgroundColor: T.panel, borderColor: T.border, ...(isMobile ? sheetBox('min(52dvh, 420px)').style : {}) }}
        >
          {isMobile && (
            <div className="sticky -top-2 -mx-4 px-4 py-2 flex items-center justify-between z-10" style={{ backgroundColor: T.panel }}>
              <span className="text-sm font-semibold capitalize">{railTabs.find((t) => t.id === activeTab)?.label}</span>
              <button onClick={() => setPanelOpen(false)} className="h-8 w-8 rounded-lg flex items-center justify-center text-[#A1A1B5] active:bg-white/10" title="Cerrar">✕</button>
            </div>
          )}
          {show('plantillas') && (
            <div className="space-y-3">
              <h3 className={sectionTitle}>Plantillas</h3>
              <button
                onClick={() => setShowLibrary(true)}
                className="w-full h-11 rounded-lg font-semibold text-sm text-white flex items-center justify-center gap-2 hover:brightness-110"
                style={{ background: 'linear-gradient(135deg,#7C3AED,#9333EA)' }}
              >
                <LayoutTemplate size={16} /> Abrir biblioteca
              </button>
              <p className="text-[11px] text-[#A1A1B5]">Más de 100 diseños editables. La plantilla que elijas se agrega como una página nueva, con su propio tamaño, y no borra lo que ya hiciste.</p>
            </div>
          )}

          {show('elementos') && (
            <div>
              <div className="relative mb-3">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A1A1B5]" />
                <input
                  value={searchQ}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Buscar formas"
                  className={`${ui.input} w-full pl-9`}
                />
              </div>
              <h3 className={sectionTitle}>Básicos</h3>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={addRect} title="Rectángulo" className={quickShape}>
                  <div className="w-7 h-5 bg-[#C4B5FD] rounded-sm" />
                </button>
                <button onClick={addCircle} title="Círculo" className={quickShape}>
                  <div className="w-6 h-6 bg-[#C4B5FD] rounded-full" />
                </button>
                <button onClick={addTriangle} title="Triángulo" className={quickShape}>
                  <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[16px] border-b-[#C4B5FD]" />
                </button>
                <button onClick={addLine} title="Línea" className={quickShape}>
                  <div className="w-7 h-0.5 bg-[#C4B5FD]" />
                </button>
                <button onClick={addArrow} title="Flecha" className={quickShape}>
                  <span className="text-[#C4B5FD] text-lg">→</span>
                </button>
                <button onClick={addStar} title="Estrella" className={quickShape}>
                  <span className="text-[#C4B5FD] text-lg">★</span>
                </button>
              </div>

              <div className="flex gap-1.5 flex-wrap mt-4 mb-3">
                {SHAPE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setShapeCategory(cat); setSearchQ(''); }}
                    className="px-2.5 py-1 rounded-full text-xs font-medium transition"
                    style={{
                      backgroundColor: shapeCategory === cat && !searchQ ? T.violet : 'rgba(255,255,255,0.06)',
                      color: shapeCategory === cat && !searchQ ? '#fff' : T.textMuted,
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {SHAPES.filter((sh) => (searchQ.trim() ? sh.name.toLowerCase().includes(searchQ.trim().toLowerCase()) : sh.category === shapeCategory)).map((sh) => (
                  <button key={sh.id} onClick={() => addShapeIcon(sh.id)} title={sh.name} className={`${quickShape} aspect-square !p-2`}>
                    <ShapeThumbnail def={sh} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {show('productos') && (
            <div className="space-y-2">
              <h3 className={sectionTitle}>Mis productos ({products.length})</h3>
              <button onClick={() => setProductModal('new')} className="w-full px-3 py-3 rounded-lg text-sm font-semibold text-white flex items-center gap-2" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>
                <Plus size={16} /> Agregar producto
              </button>
              <button onClick={() => setShowBulk(true)} className={`${panelBtn} flex items-center gap-2`}>
                <ImagePlus size={16} /> Subir varias fotos a la vez
              </button>
              <button onClick={() => setShowCatalogPicker(true)} disabled={products.length === 0} className={`${panelBtn} flex items-center gap-2 disabled:opacity-40`}>
                <BookOpen size={16} /> Armar páginas con mis productos
              </button>
              {products.some((p) => !p.description?.trim()) && (
                <button onClick={describeWithAi} disabled={aiBusy} className={`${panelBtn} flex items-center gap-2 disabled:opacity-50`}>
                  <Bot size={16} /> {aiBusy ? 'Escribiendo…' : 'Escribir descripciones con IA'}
                </button>
              )}
              {products.length === 0 ? (
                <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>
                  Agrega tus productos con nombre, precio y foto. Aparecen en tu catálogo público (el que compartes por enlace) y puedes armar las páginas del PDF con un clic.
                </p>
              ) : (
                <div className="space-y-1.5 pt-1">
                  {products.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1 pb-1" data-testid="product-sort">
                      <span className="text-[11px] mr-1" style={{ color: T.textMuted }}>Ordenar:</span>
                      <button onClick={() => sortProductList('nombre')} className="px-2 h-6 rounded-md text-[11px] border border-[#30364A] hover:bg-white/10" title="Por nombre, con números en orden: 1, 2, 10">Nombre</button>
                      <button onClick={() => sortProductList('precioMenor')} className="px-2 h-6 rounded-md text-[11px] border border-[#30364A] hover:bg-white/10">Precio ↑</button>
                      <button onClick={() => sortProductList('precioMayor')} className="px-2 h-6 rounded-md text-[11px] border border-[#30364A] hover:bg-white/10">Precio ↓</button>
                      <button onClick={() => sortProductList('invertir')} className="px-2 h-6 rounded-md text-[11px] border border-[#30364A] hover:bg-white/10">Invertir</button>
                    </div>
                  )}
                  {products.map((p, pi) => (
                    <div
                      key={p.id}
                      draggable
                      data-testid={`product-row-${pi}`}
                      onDragStart={(e) => { setDragFrom(pi); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', p.id); } catch { /* nada */ } }}
                      onDragOver={(e) => { if (dragFrom === null) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (dragOver !== pi) setDragOver(pi); }}
                      onDrop={(e) => { e.preventDefault(); dropOn(pi); }}
                      onDragEnd={endDrag}
                      className="flex items-center gap-1.5 rounded-lg border p-1.5"
                      style={{
                        borderColor: dragOver === pi && dragFrom !== null && dragFrom !== pi ? T.violet : T.border,
                        boxShadow: dragOver === pi && dragFrom !== null && dragFrom !== pi ? (dragFrom < pi ? `0 3px 0 0 ${T.violet}` : `0 -3px 0 0 ${T.violet}`) : undefined,
                        opacity: dragFrom === pi ? 0.45 : 1,
                      }}
                    >
                      <span className="cursor-grab active:cursor-grabbing shrink-0 -mr-0.5" style={{ color: T.textMuted }} title="Arrastra para cambiar de lugar" aria-hidden><GripVertical size={14} /></span>
                      <span className="w-5 text-center text-[11px] font-semibold shrink-0" style={{ color: T.textMuted }}>{pi + 1}</span>
                      <div className="w-10 h-10 rounded-md overflow-hidden shrink-0 flex items-center justify-center text-[9px]" style={{ backgroundColor: T.bg, color: T.textMuted }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.imageUrl ? <img src={p.imageUrl} alt="" draggable={false} className="w-full h-full object-cover" /> : 'Sin foto'}
                      </div>
                      <button onClick={() => setProductModal(p)} className="flex-1 min-w-0 text-left" title="Editar">
                        <div className="text-xs font-medium truncate" style={{ color: T.text }}>{p.name}</div>
                        <div className="text-[11px]" style={{ color: T.textMuted }}>{p.price != null ? `$${p.price}` : 'Sin precio'}</div>
                      </button>
                      <div className="flex flex-col shrink-0">
                        <button onClick={() => moveProduct(pi, -1)} disabled={pi === 0} className={`${ui.iconBtn} !h-4 !w-6`} title="Subir en el orden" aria-label={`Subir ${p.name}`}><ChevronUp size={13} /></button>
                        <button onClick={() => moveProduct(pi, 1)} disabled={pi === products.length - 1} className={`${ui.iconBtn} !h-4 !w-6`} title="Bajar en el orden" aria-label={`Bajar ${p.name}`}><ChevronDown size={13} /></button>
                      </div>
                      <button onClick={() => removeProduct(p)} className={`${ui.iconBtn} !h-7 !w-7`} title="Eliminar"><Trash2 size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-[11px] leading-snug pt-1" style={{ color: T.textMuted }}>
                El número de cada producto es su lugar en el catálogo: las páginas se arman en ese orden. Las páginas ya armadas no se actualizan solas si cambias algo después: vuelve a armarlas o edita el texto.
              </p>
            </div>
          )}

          {show('catalogo') && (
            <div className="space-y-2">
              <h3 className={sectionTitle}>Plantillas de catálogo</h3>
              <button onClick={() => setShowCatalogPicker(true)} className="w-full px-3 py-3 rounded-lg text-sm font-semibold text-white flex items-center gap-2" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>
                <BookOpen size={16} /> Elegir plantilla de catálogo
              </button>
              <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>
                Portadas, índice, productos, lista de precios, contacto… con tus colores de Mi Marca. Puedes agregar una página o el catálogo completo.
              </p>

              <h3 className={`${sectionTitle} !mt-5`}>Hojas</h3>
              <button onClick={() => setShowAddMenu(true)} className={`${panelBtn} flex items-center gap-2`}><Plus size={16} /> Agregar hoja…</button>
              <button onClick={() => duplicatePage(currentPageIndex)} className={`${panelBtn} flex items-center gap-2`}><Copy size={16} /> Duplicar esta hoja</button>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => movePage(currentPageIndex, -1)} disabled={currentPageIndex === 0} className={`${panelBtn} flex items-center justify-center gap-1 disabled:opacity-40`}><ChevronLeft size={16} /> Mover</button>
                <button onClick={() => movePage(currentPageIndex, 1)} disabled={currentPageIndex >= pages.length - 1} className={`${panelBtn} flex items-center justify-center gap-1 disabled:opacity-40`}>Mover <ChevronRight size={16} /></button>
              </div>
              <button onClick={() => deletePage(currentPageIndex)} disabled={pages.length <= 1} className={`${panelBtn} flex items-center gap-2 !text-red-400 disabled:opacity-40`}><Trash2 size={16} /> Eliminar esta hoja</button>
              <p className="text-[11px]" style={{ color: T.textMuted }}>Hoja {currentPageIndex + 1} de {pages.length} · {PW} × {PH}</p>
            </div>
          )}

          {show('texto') && (
            <div>
              <h3 className={sectionTitle}>Texto</h3>
              <div className="space-y-2">
                <button onClick={() => addText('titulo')} className={panelBtn}>
                  <span className="text-lg font-bold block">Añadir título</span>
                </button>
                <button onClick={() => addText('subtitulo')} className={panelBtn}>
                  <span className="text-base font-semibold block">Añadir subtítulo</span>
                </button>
                <button onClick={() => addText('normal')} className={panelBtn}>
                  <span className="text-sm block">Añadir texto</span>
                </button>
              </div>

              <h3 className={`${sectionTitle} mt-5`}>Listas</h3>
              <div className="space-y-2">
                <button onClick={() => addList('bullet')} className={`${panelBtn} flex items-center gap-2`}><List size={16} /> Lista con viñetas</button>
                <button onClick={() => addList('number')} className={`${panelBtn} flex items-center gap-2`}><ListOrdered size={16} /> Lista numerada</button>
                <button onClick={() => addList('check')} className={`${panelBtn} flex items-center gap-2`}><span className="w-4 text-center">✓</span> Lista de verificación</button>
              </div>

              <h3 className={`${sectionTitle} mt-5`}>Tablas</h3>
              <div className="space-y-2">
                <button onClick={() => addTable('precios')} className={`${panelBtn} flex items-center gap-2`}><TableIcon size={16} /> Lista de precios</button>
                <button onClick={() => addTable('grid')} className={`${panelBtn} flex items-center gap-2`}><TableIcon size={16} /> Tabla de 3 columnas</button>
                <button onClick={() => addTable('dos')} className={`${panelBtn} flex items-center gap-2`}><TableIcon size={16} /> Tabla de 2 columnas</button>
                <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>Selecciona la tabla para editar sus celdas, filas, columnas y colores.</p>
              </div>
            </div>
          )}

          {show('imagenes') && (
            <div className="space-y-2">
              <h3 className={sectionTitle}>Imágenes</h3>
              <button onClick={() => setShowGallery(true)} className={`${panelBtn} flex items-center gap-2`}>
                <ImagePlus size={16} /> Mi galería
              </button>
              <button onClick={() => fileInputRef.current?.click()} className={`${panelBtn} flex items-center gap-2`}>
                <Upload size={16} /> Subir imagen
              </button>
              <button onClick={() => window.open('/dashboard/collage', '_blank')} className={`${panelBtn} flex items-center gap-2`}>
                <ImagePlus size={16} /> Hacer un collage
              </button>
              <button
                onClick={removeBgSelected}
                disabled={!selectedElement || selectedElement.type !== 'image' || !!cutting}
                className={`${panelBtn} flex items-center gap-2 disabled:opacity-40`}
              >
                <Sparkles size={16} /> {cutting ? cutting : 'Quitar fondo'}
              </button>
              <p className="text-[11px] leading-snug" style={{ color: T.textMuted }}>
                Selecciona una imagen del lienzo y pulsa “Quitar fondo”. La primera vez descarga un modelo (~80 MB) y tarda un poco. “Hacer un collage” se abre en otra pestaña; guarda ahí tu collage en la galería y vuelve aquí a usarlo.
              </p>
            </div>
          )}

          {show('dibujo') && (
            <div className="space-y-4">
              <h3 className={sectionTitle}>Pluma</h3>
              <button
                onClick={() => { setDrawMode((v) => !v); setSelectedId(null); }}
                className="w-full px-3 py-2.5 rounded-lg text-sm font-semibold transition"
                style={{
                  backgroundColor: drawMode ? T.violet : 'transparent',
                  color: '#fff',
                  border: `1px solid ${drawMode ? T.violet : T.border}`,
                }}
              >
                {drawMode ? '✏️ Pluma activa' : '✏️ Activar pluma'}
              </button>

              {drawMode && (
                <>
                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1.5">Estilo</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'normal', label: 'Normal' },
                        { id: 'marker', label: 'Marcador' },
                        { id: 'pixel', label: 'Píxel' },
                        { id: 'calligraphy', label: 'Plumín' },
                        { id: 'sprite', label: 'Sprites' },
                      ].map((b) => (
                        <button
                          key={b.id}
                          onClick={() => { setBrushStyle(b.id as BrushStyle); setIsErasing(false); }}
                          className="px-2 py-1.5 rounded-md text-xs border transition"
                          style={{
                            backgroundColor: brushStyle === b.id && !isErasing ? T.violet : 'transparent',
                            borderColor: brushStyle === b.id && !isErasing ? T.violet : T.border,
                            color: brushStyle === b.id && !isErasing ? '#fff' : T.textMuted,
                          }}
                        >
                          {b.label}
                        </button>
                      ))}
                      <button
                        onClick={() => setIsErasing((v) => !v)}
                        className="px-2 py-1.5 rounded-md text-xs border transition"
                        style={{
                          backgroundColor: isErasing ? '#DC2626' : 'transparent',
                          borderColor: isErasing ? '#DC2626' : T.border,
                          color: isErasing ? '#fff' : T.textMuted,
                        }}
                      >
                        🧹 Borrador
                      </button>
                    </div>
                  </div>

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
                    <label className="text-xs text-[#A1A1B5] block mb-1.5">Grosor: {brushSize}px</label>
                    <input
                      type="range" min="2" max="40"
                      value={brushSize}
                      onChange={(e) => setBrushSize(parseFloat(e.target.value))}
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>
                </>
              )}
            </div>
          )}

          {show('asistente') && (
            <AiAssistantPanel
              elements={elements}
              canvas={{ w: PW, h: PH }}
              background={canvasBg.fill}
              selectedId={selectedId}
              fonts={FONT_LIBRARY.map((f) => f.name)}
              onApply={(els, bg) => {
                updatePageElements(() => els as any);
                if (bg) patchBg({ fill: bg, fillType: 'solid' } as any);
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
              pages={pages as any}
              kit={brandKit}
              onReplaceColor={designReplaceColor}
              onPalette={designPalette}
              onFontPair={designFontPair}
              onBackground={designBackground}
              onBrandAll={applyBrandAll}
            />
          )}

          {show('compartir') && (
            <SharePanel
              published={isPublished}
              link={publicLink()}
              productsCount={products.length}
              kit={brandKit}
              kitLoaded={kitLoaded}
              onTogglePublish={togglePublish}
              onCopy={copyLink}
              onPdf={exportToPDF}
              onQr={insertQRCode}
              onProducts={() => setActiveTab('productos')}
            />
          )}

          {show('marca') && (
            <div className="space-y-2">
              <h3 className={sectionTitle}>Marca</h3>
              <button onClick={applyMyBrand} className={`${panelBtn} flex items-center gap-2`}>
                <Palette size={16} /> Aplicar mi marca
              </button>
              <button onClick={() => { setSelectedId(null); setShowBgPanel(true); }} className={`${panelBtn} flex items-center gap-2`}>
                <PaintBucket size={16} /> Fondo de página
              </button>
              <button onClick={insertQRCode} className={`${panelBtn} flex items-center gap-2`}>
                <QrCode size={16} /> Insertar código QR
              </button>
            </div>
          )}

          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
        </div>

        {/* Canvas central */}
        <div
          ref={canvasWrapRef}
          data-tour="canvas"
          className={`flex-1 min-h-0 overflow-auto flex ${isMobile ? 'p-3' : 'p-8'}`}
          style={{
            touchAction: isMobile ? (drawMode ? 'none' : 'pan-x pan-y') : undefined,
            backgroundColor: T.bg,
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        >
          <div className="m-auto" style={{ width: PW * zoom, height: PH * zoom }}>
            <div
              className="bg-white shadow-2xl"
              style={{ position: 'relative', width: PW, height: PH, transform: `scale(${zoom})`, transformOrigin: 'top left' }}
            >
            <Stage
              ref={stageRef}
              width={PW}
              height={PH}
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
                <Rect x={0} y={0} width={PW} height={PH} {...getFillProps(canvasBg, PW, PH)} listening={false} />
                {elements.filter((el) => !el.hidden).map((el) => {
                  const commonShapeProps = {
                    opacity: el.opacity ?? 1,
                    stroke: el.strokeColor,
                    strokeWidth: el.strokeWidth || 0,
                    shadowColor: el.shadowColor,
                    shadowBlur: el.shadowBlur || 0,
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
                  if (el.type === 'table') {
                    return (
                      <TableNode
                        key={el.id}
                        el={el}
                        shapeRef={(node: any) => { shapeRefs.current[el.id] = node; }}
                        onSelect={() => setSelectedId(el.id)}
                        onChange={updateElement}
                      />
                    );
                  }
                  if (el.type === 'text') {
                    return (
                      <Text
                        key={el.id}
                        ref={(node) => { shapeRefs.current[el.id] = node; }}
                        x={el.x}
                        y={el.y}
                        width={el.width || 200}
                        text={applyWordSpacing(el.uppercase ? listDisplay(el.text || '', el.listStyle).toUpperCase() : listDisplay(el.text || '', el.listStyle), el.wordSpacing, el.fontSize || 24)}
                        fontSize={el.fontSize}
                        fontFamily={cssFamily(el.fontFamily)}
                        fontStyle={konvaFontStyle(el)}
                        lineHeight={el.lineHeight || 1.2}
                        letterSpacing={el.letterSpacing || 0}
                        align={el.align || 'left'}
                        {...getFillProps(el, el.width || 200, (el.fontSize || 24) * 1.4)}
                        rotation={el.rotation || 0}
                        opacity={el.opacity ?? 1}
                        wrap="word"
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
                        lineCap={el.brushStyle === 'calligraphy' ? 'square' : 'round'}
                        lineJoin={el.brushStyle === 'calligraphy' ? 'miter' : 'round'}
                        tension={el.brushStyle === 'pixel' ? 0 : 0.4}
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
                  if (e.key === 'Enter' && !e.shiftKey && (!editingElement.listStyle || e.ctrlKey || e.metaKey)) {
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

          <div className={simple && !showAllProps && selectedElement?.type !== 'table' ? 'hidden' : ''}>
          {selectedElement && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-[#F8FAFC]">
                  {selectedElement.type === 'text' ? 'Texto' : selectedElement.type === 'image' ? 'Imagen' : selectedElement.type === 'table' ? 'Tabla' : 'Forma'}
                </h3>
                <button onClick={() => setSelectedId(null)} className="text-[#A1A1B5] hover:text-white">✕</button>
              </div>

              {selectedElement.type === 'table' && (
                <TablePanel
                  el={selectedElement}
                  patch={(p) => patchSelected(p)}
                  fontPicker={<FontPicker value={selectedElement.fontFamily || 'Poppins'} onChange={(n) => { void ensureFont(n, { weights: [400, 700] }); patchSelected({ fontFamily: n }); }} />}
                />
              )}

              {selectedElement.type === 'text' && (
                <>
                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Lista</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {LIST_OPTIONS.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => patchSelected({ listStyle: o.id === 'none' ? undefined : (o.id as ListStyle) })}
                          className={`h-8 border border-[#30364A] rounded-md text-[11px] ${(selectedElement.listStyle || 'none') === o.id ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                    {selectedElement.listStyle && <p className="text-[10.5px] mt-1" style={{ color: T.textMuted }}>Escribe un punto por línea. Enter agrega otro punto; Ctrl + Enter o tocar fuera termina.</p>}
                  </div>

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
                    <label className="text-xs text-[#A1A1B5] block mb-1">Negrita</label>
                    <button
                      onClick={toggleBold}
                      className={`w-full h-9 border border-[#30364A] rounded-md font-bold ${weightOf(selectedElement) >= 600 ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}
                    >
                      B
                    </button>
                  </div>

                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Interlineado</label>
                    <input type="range" min="0.8" max="2.5" step="0.1" value={selectedElement.lineHeight || 1.2}
                      onChange={(e) => patchSelected({ lineHeight: parseFloat(e.target.value) })} className="w-full accent-[#7C3AED]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Interletra</label>
                    <input type="range" min="-2" max="20" step="0.5" value={selectedElement.letterSpacing || 0}
                      onChange={(e) => patchSelected({ letterSpacing: parseFloat(e.target.value) })} className="w-full accent-[#7C3AED]" />
                  </div>
                  <div>
                    <label className="text-xs text-[#A1A1B5] block mb-1">Espacio entre palabras</label>
                    <input type="range" min="0" max="40" step="1" value={selectedElement.wordSpacing || 0}
                      onChange={(e) => patchSelected({ wordSpacing: parseInt(e.target.value, 10) })} className="w-full accent-[#7C3AED]" />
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
                  className="w-full accent-[#7C3AED]"
                />
              </div>

              <div>
                <label className="text-xs text-[#A1A1B5] block mb-1">Orden</label>
                <div className="flex gap-2">
                  <button onClick={bringToFront} className="flex-1 border border-[#30364A] rounded-md py-2 text-xs hover:bg-white/10">Traer al frente</button>
                  <button onClick={sendToBack} className="flex-1 border border-[#30364A] rounded-md py-2 text-xs hover:bg-white/10">Enviar al fondo</button>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-[#30364A]">
                <button onClick={toggleLock} className={`flex-1 border border-[#30364A] rounded-md py-2 text-sm ${selectedElement.locked ? 'bg-[#7C3AED] text-white' : 'hover:bg-white/10'}`}>
                  {selectedElement.locked ? '🔒' : '🔓'}
                </button>
                <button onClick={duplicateSelected} className="flex-1 border border-[#30364A] rounded-md py-2 text-sm hover:bg-white/10">Duplicar</button>
                <button onClick={deleteSelected} className="flex-1 bg-red-600 text-white rounded-md py-2 text-sm hover:bg-red-700">Eliminar</button>
              </div>
            </div>
          )}
          </div>

        </div>
      </div>

      {isMobile && (
        <div className={`fixed ${isLandscape ? 'left-2' : 'right-2'} z-20 flex items-center gap-1 rounded-full px-1 py-1 shadow-lg border`} style={{ top: isLandscape ? 54 : 58, backgroundColor: T.panel, borderColor: T.border }}>
          <button onClick={() => setZoom((z) => Math.max(0.15, Math.round((z - 0.1) * 100) / 100))} className="h-9 w-9 flex items-center justify-center rounded-full active:bg-white/10" title="Alejar"><Minus size={16} /></button>
          <button onClick={fitToScreen} className="h-9 px-2 min-w-[48px] rounded-full text-xs font-semibold active:bg-white/10" title="Ajustar a la pantalla">{Math.round(zoom * 100)}%</button>
          <button onClick={() => setZoom((z) => Math.min(3, Math.round((z + 0.1) * 100) / 100))} className="h-9 w-9 flex items-center justify-center rounded-full active:bg-white/10" title="Acercar"><Plus size={16} /></button>
        </div>
      )}

      {isMobile && selectedElement && !panelOpen && !mobileProps && (
        <div className="fixed left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-2xl border" style={{ bottom: 132, backgroundColor: T.panel, borderColor: T.border }}>
          <button onClick={() => setMobileProps(true)} className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-sm font-semibold text-white" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}><Palette size={16} />Editar</button>
          <button onClick={duplicateSelected} className="h-10 w-10 rounded-xl flex items-center justify-center active:bg-white/10" title="Duplicar"><Copy size={18} /></button>
          <button onClick={bringToFront} className="h-10 w-10 rounded-xl flex items-center justify-center active:bg-white/10" title="Traer al frente"><ChevronUp size={18} /></button>
          <button onClick={deleteSelected} className="h-10 w-10 rounded-xl flex items-center justify-center text-red-400 active:bg-white/10" title="Eliminar"><Trash2 size={18} /></button>
        </div>
      )}

      {/* Barra inferior: páginas + zoom */}
      <div data-tour="pages" className={`${isMobile ? 'h-14 mb-16' : 'h-24'} shrink-0 flex items-center justify-between ${isMobile ? 'px-2' : 'px-4'} gap-4 border-t`} style={{ backgroundColor: T.bgAlt, borderColor: T.border }}>
        <div className="flex gap-3 items-center overflow-x-auto py-2 pr-2">
          {pages.map((page, index) => (
            <div key={page.id} className="relative group shrink-0">
              <button
                onClick={() => { setCurrentPageIndex(index); setSelectedId(null); }}
                className={`${isMobile ? 'w-16 h-10' : 'w-20 h-14'} rounded-md bg-white flex items-center justify-center text-xs font-medium transition`}
                style={{
                  border: `2px solid ${index === currentPageIndex ? T.violet : T.border}`,
                  color: index === currentPageIndex ? T.violet : '#6B7280',
                }}
              >
                Página {index + 1}
              </button>
              {pages.length > 1 && (
                <button
                  onClick={() => deletePage(index)}
                  className={`absolute -top-2 -right-2 ${isMobile ? 'w-6 h-6' : 'w-5 h-5'} bg-red-500 text-white rounded-full text-xs ${isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition`}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          <button
            onClick={() => setShowAddMenu(true)}
            title="Agregar hoja"
            className={`${isMobile ? 'w-16 h-10' : 'w-20 h-14'} shrink-0 rounded-md text-[#A1A1B5] hover:text-white hover:border-[#7C3AED] transition flex items-center justify-center text-xl`}
            style={{ border: `2px dashed ${T.border}` }}
          >
            +
          </button>
        </div>

        <div className={`${isMobile ? 'hidden' : 'flex'} items-center gap-1 shrink-0`}>
          <button onClick={() => movePage(currentPageIndex, -1)} disabled={currentPageIndex === 0} className={`${ui.iconBtn} !h-7 !w-7`} title="Mover hoja a la izquierda"><ChevronLeft size={14} /></button>
          <button onClick={() => movePage(currentPageIndex, 1)} disabled={currentPageIndex >= pages.length - 1} className={`${ui.iconBtn} !h-7 !w-7`} title="Mover hoja a la derecha"><ChevronRight size={14} /></button>
          <button onClick={() => duplicatePage(currentPageIndex)} className={`${ui.iconBtn} !h-7 !w-7`} title="Duplicar hoja"><Copy size={14} /></button>
          <span className="text-xs mx-3" style={{ color: T.textMuted }}>Página {currentPageIndex + 1} de {pages.length}</span>
          <button onClick={zoomOut} className={`${ui.iconBtn} !h-7 !w-7`} title="Alejar"><Minus size={14} /></button>
          <button onClick={() => setZoom(1)} className="px-2 h-7 rounded-md hover:bg-white/10 text-xs text-[#F8FAFC] min-w-[52px]" title="Restablecer zoom">{Math.round(zoom * 100)}%</button>
          <button onClick={zoomIn} className={`${ui.iconBtn} !h-7 !w-7`} title="Acercar"><Plus size={14} /></button>
        </div>
      </div>

      {showBulk && <BulkProductModal catalogId={catalogId} existingCount={products.length} onClose={() => setShowBulk(false)} onDone={onBulkDone} />}
      {showCatalogPicker && <CatalogPagePicker onClose={() => setShowCatalogPicker(false)} onAdd={insertCatalogPages} products={products} />}

      {productModal && (
        <ProductModal catalogId={catalogId} product={productModal === 'new' ? null : productModal} onClose={() => setProductModal(null)} onSaved={onProductSaved} />
      )}

      {showAddMenu && (
        <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-black/60" onClick={() => setShowAddMenu(false)}>
          <div className="w-full sm:w-[380px] rounded-t-2xl sm:rounded-2xl border overflow-hidden" style={{ backgroundColor: T.panel, borderColor: T.border }} onClick={(e) => e.stopPropagation()}>
            <div className="px-4 h-12 flex items-center justify-between border-b" style={{ borderColor: T.border }}>
              <span className="text-sm font-semibold">Agregar hoja</span>
              <button onClick={() => setShowAddMenu(false)} className={ui.iconBtn}>✕</button>
            </div>
            <div className="p-3 space-y-2 max-h-[70dvh] overflow-y-auto">
              <button onClick={() => { setShowAddMenu(false); setShowCatalogPicker(true); }} className="w-full px-3 py-3 rounded-lg text-sm font-semibold text-white flex items-center gap-2" style={{ background: `linear-gradient(135deg, ${T.violet}, ${T.violetBright})` }}>
                <BookOpen size={16} /> Con plantilla de catálogo…
              </button>
              <div className={sectionTitle + ' !mt-3'}>Hoja en blanco</div>
              {SIZE_CHOICES.map((sz) => (
                <button key={sz.id} onClick={() => addBlankPage(sz.w || undefined, sz.h || undefined)} className={`${panelBtn} flex items-center justify-between`}>
                  <span>{sz.label}</span>
                  <span className="text-[11px]" style={{ color: T.textMuted }}>{sz.w ? `${sz.w} × ${sz.h}` : `${PW} × ${PH}`}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showGallery && <ImageGallery onClose={() => setShowGallery(false)} onPick={addGalleryImage} />}

      {showLibrary && (
        <TemplateLibrary open={showLibrary} onClose={() => setShowLibrary(false)} onUse={applyLibraryTemplate} hasContent={false} />
      )}

      <EditorTour id="catalog" steps={CATALOG_TOUR} />
    </div>
  );
}

const CATALOG_TOUR: TourStep[] = [
  { title: 'Bienvenido al editor de catálogos', text: 'Te muestro lo básico en menos de un minuto. Puedes saltar la guía cuando quieras y volver a verla con el botón de ayuda.' },
  { target: 'rail', title: 'Tus herramientas', text: 'Aquí eliges qué agregar: tus productos, páginas de catálogo ya diseñadas, texto, imágenes, formas y el Asistente de IA.' },
  { target: 'canvas', title: 'Toca para editar', text: 'Toca cualquier texto, foto o forma para moverla o cambiarle el color. Si le das doble toque a un texto, puedes cambiar lo que dice.' },
  { target: 'mode', title: 'Modo Simple o Pro', text: 'Simple junta todo por tareas y con nombres claros. Pro muestra todas las herramientas sueltas. No pierdes nada al cambiar: puedes alternar cuando quieras.' },
  { target: 'pages', title: 'Tus páginas', text: 'Aquí ves todas las páginas de tu catálogo. Pulsa + para agregar otra y toca una para trabajar en ella.' },
  { target: 'undo', title: '¿Te equivocaste?', text: 'Con Deshacer y Rehacer vuelves atrás sin miedo (en el teclado: Ctrl+Z y Ctrl+Y). Tu trabajo también se guarda solo.' },
  { target: 'publish', title: 'Publica y comparte', text: 'Cuando esté listo, publícalo (en el celular está en el menú ⋯) y manda el enlace por WhatsApp. Tus clientes podrán hacerte pedidos.' },
];