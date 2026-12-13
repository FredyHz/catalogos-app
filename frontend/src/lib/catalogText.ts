// Listas con viñetas / números: el texto se guarda sin símbolos y estos se dibujan al mostrarlo.
export type ListStyle = 'bullet' | 'dash' | 'check' | 'star' | 'number';

export const LIST_OPTIONS: { id: ListStyle | 'none'; label: string }[] = [
  { id: 'none', label: 'Sin lista' },
  { id: 'bullet', label: '• Viñetas' },
  { id: 'dash', label: '– Guiones' },
  { id: 'check', label: '✓ Check' },
  { id: 'star', label: '★ Estrellas' },
  { id: 'number', label: '1. Números' },
];

const PREFIX: Record<string, string> = { bullet: '• ', dash: '– ', check: '✓ ', star: '★ ' };

export function listDisplay(text: string, style?: string): string {
  if (!style || style === 'none') return text;
  let n = 0;
  return text
    .split('\n')
    .map((line) => {
      if (!line.trim()) return line;
      n += 1;
      return (style === 'number' ? `${n}. ` : PREFIX[style] || '') + line;
    })
    .join('\n');
}
