// Llamada mínima a la API de Anthropic (sin dependencias nuevas, usa fetch de Node 18+).
// La clave va en la variable de entorno ANTHROPIC_API_KEY (en Render), nunca en el código.

export class AiUnavailable extends Error {}

export interface ToolDef { name: string; description: string; input_schema: Record<string, unknown> }

export async function callClaudeTool<T = any>(opts: {
  system: string;
  user: string;
  tool: ToolDef;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<T> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new AiUnavailable('ANTHROPIC_API_KEY no está configurada');
  const model = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 40000);
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model,
        max_tokens: opts.maxTokens ?? 2000,
        system: opts.system,
        tools: [opts.tool],
        tool_choice: { type: 'tool', name: opts.tool.name },
        messages: [{ role: 'user', content: opts.user }],
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      console.error('Anthropic API error', res.status, body.slice(0, 300));
      throw new AiUnavailable(`La IA respondió con error ${res.status}`);
    }
    const data: any = await res.json();
    const block = (data.content || []).find((b: any) => b.type === 'tool_use' && b.name === opts.tool.name);
    if (!block) throw new AiUnavailable('La IA no devolvió un resultado válido');
    return block.input as T;
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new AiUnavailable('La IA tardó demasiado en responder');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
